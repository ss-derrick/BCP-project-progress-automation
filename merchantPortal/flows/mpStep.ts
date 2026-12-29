import { test, captureFailuresHere, currentTestPage, deferFailureShots } from '../../common/fixtures/base';
import { setFailFallback, type FailTarget } from '../../common/utils/failTargets';
import type { Page } from '@playwright/test';

// test.step for the Merchant Portal: when a check inside the step failed, its red failure card is taken at the END of the
// step, while the step's own screen is still shown, with the failing component outlined (Derrick 28 Dec 2026: the
// failure screenshot must show where it failed and what failed). Same arguments and result as test.step.
//
// What is outlined: the element of a failed element check (expect(locator)), else a value the check names that is on the
// screen (common/utils/screenMarks.ts), else the component of this failure type chosen here (fallbackFor below).

export async function mpStep<T>(title: string, body: () => Promise<T>): Promise<T> {
  return test.step(title, async () => {
    const before = errorCount();
    deferFailureShots(true);
    try {
      return await body();
    } finally {
      const fresh = test.info().errors.slice(before).map((e) => e.message ?? String(e.value ?? ''));
      const page = currentTestPage();
      if (fresh.length && page && !page.isClosed()) setFailFallback(await fallbackFor(page, fresh.join('\n')).catch(() => []));
      deferFailureShots(false);
      await captureFailuresHere();
      setFailFallback([]);     // not used (no new failure): never carried to a later card
    }
  });
}

const errorCount = () => { try { return test.info().errors.length; } catch { return 0; } };

// The component a failure is about, by its message and what is on the screen (first one that is visible)
async function fallbackFor(page: Page, message: string): Promise<FailTarget[]> {
  const pick = async (cands: [string, string][]): Promise<FailTarget[]> => {
    for (const [sel, label] of cands) {
      const loc = page.locator(sel).first();
      if (await loc.isVisible({ timeout: 500 }).catch(() => false)) return [{ locator: loc, label }];
    }
    return [];
  };
  const m = message.replace(/\s+/g, ' ');
  // a value the failure names (a MID / TID / ID of 6+ digits, a quoted value, or "Name (" before a bracket) that is in a
  // row of the list -> that row only (e.g. the out-of-scope company that must not be listed)
  const values = [...new Set([
    ...(m.match(/\b\d{6,}\b/g) ?? []),
    ...[...m.matchAll(/"([^"]{3,60})"/g)].map((x) => x[1]),
    ...[...m.matchAll(/(?:^|\d\) |: )([A-Z][\w .&'-]{3,60}?) \(/g)].map((x) => x[1].trim())
  ])].filter((v) => !/^(expected|got|portal|record listed)/i.test(v));
  const rowTargets: FailTarget[] = [];
  const seenRows = new Set<string>();
  for (const v of values) {
    const row = page.locator('#dataRow tr.dataListMid, #tblWhiteMid, #tblGreyMid').filter({ hasText: v }).first();
    if (!(await row.isVisible({ timeout: 300 }).catch(() => false))) continue;
    // the same row named twice (its MID and its name): outlined once
    const key = (await row.innerText().catch(() => v)).slice(0, 200);
    if (seenRows.has(key)) continue;
    seenRows.add(key);
    rowTargets.push({ locator: row, label: `Row with "${v}"` });
    if (rowTargets.length >= 3) break;
  }
  if (rowTargets.length) return rowTargets;
  // an element id the failure names (#userIdError ...): that element, or - when it is not shown (an error message that
  // should have appeared) - its field (#userId), where the message belongs
  for (const id of [...new Set([...m.matchAll(/#([A-Za-z][\w-]{2,40})/g)].map((x) => x[1]))]) {
    const own = await pick([[`#${id}`, `#${id}`]]);
    if (own.length) return own;
    const field = id.replace(/Error$/i, '');
    if (field !== id) {
      const f = await pick([[`#${field}`, `#${field}: the field whose message (#${id}) is missing`], [`[name="${field}"]`, `${field}: the field whose message (#${id}) is missing`]]);
      if (f.length) return f;
    }
  }
  // a list / Status History with the wrong columns -> its header row
  if (/column/i.test(m)) {
    const t = await pick([['#tblHeaderMid', 'Status History header (columns)'], ['#dataRow tr.dataTitleMid', 'List header (columns)'], ['table tr:has(th)', 'Table header (columns)']]);
    if (t.length) return t;
  }
  // a page that should have been refused (Access Denied) opened -> the page content that opened
  if (/Access Denied|refused|must not|should not|not be (found|listed|opened)/i.test(m) && !/issue\/401/.test(page.url())) {
    const rows = await pick([['#dataRow tr.dataListMid', 'Rows listed (should not be)']]);
    if (rows.length && /listed|found|rows/i.test(m)) return [{ locator: page.locator('#dataRow'), label: 'Rows listed (should not be)' }];
    return pick([['#rightMainContent', 'Page content that opened (should be Access Denied)']]);
  }
  // the browser title -> the page heading (the title itself is not on the screen)
  if (/browser title/i.test(m)) {
    const t = await pick([['#rightMainContent h1, #rightMainContent h2, #rightMainContent .pageTitle', 'Page heading (the browser title is wrong)']]);
    if (t.length) return t;
  }
  // otherwise: the message / result / list on the screen
  const noRecord = page.getByText(/No record found/i).first();
  if (await noRecord.isVisible({ timeout: 500 }).catch(() => false)) return [{ locator: noRecord, label: 'Result: "No record found"' }];
  const err = page.getByText(/An error has occurred|General Error|Internal Error|Access Denied/i).first();
  if (await err.isVisible({ timeout: 500 }).catch(() => false)) return [{ locator: err, label: 'Error / Access Denied page' }];
  return pick([
    ['#tblHeaderMid', 'Status History'],
    ['#dataRow', 'The list'],
    ['#rightMainContent form', 'The form'],
    ['#rightMainContent', 'The page content'],
    ['form', 'The form'],
    ['body', 'The page']
  ]);
}
