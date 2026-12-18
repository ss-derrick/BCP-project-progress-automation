import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { markedScreenshot } from './screenMarks';
import { nameParts } from './searchStandard';

// Search Standard runner for a listing with several "Searchable by" attributes (both baseline workbooks, tab
// "Search Standard", QA Lead 3 / 7 Dec 2026): SR-01 .. SR-07 against a known record, the record looked for on up to
// PAGE_CAP result pages. Used by TC-COMP-094..097 (CMP-118..121) and TC-MU-030 / 031. Read-only: only searches.
// SR-06 / SR-07 follow the developers' "Search standard (17 Dec 2026)" (Fassbayar failure cross-check): % _ * ? [ are
// plain text (only records that contain them), a blank search gives "No record found". SR-02 also searches each name
// by its parts: first word, middle word(s), last word, first + middle, middle + last (searchStandard.ts nameParts).
// (Kai Wen's searchStandard.ts runs the same rules for one value: TC-TRX-016, Credit Settlements.)

// pages looked through for the record; more = "not verified" (info), not a failure. Kept low: paging fast through a big
// result (1349 companies, 90 pages) crashed the browser on Fassbayar (8 Dec 2026), as LinkCompaniesPage notes
export const PAGE_CAP = 5;

export interface Listing {
  name: string;
  submit: (q: string) => Promise<void>;                // type q in the listing's own search box and click Search
  submitEnter?: (q: string) => Promise<void>;          // the same, pressing Enter instead (SR-07 information only)
  rowTexts: () => Promise<string[]>;                   // the result rows of the page shown
}
export interface Result { url: string; total: number; pages: number; noRecord: boolean; error: boolean }
export interface Check { rule: string; what: string; query: string; expected: string; ok: boolean | null; got: string }

export const main = (page: Page) => page.locator('#rightMainContent');
export async function readResult(page: Page): Promise<Result> {
  const text = (await main(page).innerText().catch(() => '')).replace(/\s+/g, ' ');
  return {
    url: page.url(),
    total: Number((text.match(/Total Records:\s*([\d,]+)/)?.[1] ?? '0').replace(/,/g, '')),
    pages: Number(text.match(/Page\s+\d+\s+of\s+(\d+)/)?.[1] ?? (/Total Records/.test(text) ? '1' : '0')),
    noRecord: /No record found/i.test(text),
    error: /An error has occurred|Page not found/i.test(text) || /\/issue\//.test(page.url())
  };
}
// Is the record on any page of the result? (page links are ?page=n on the same URL)
export async function listed(page: Page, l: Listing, r: Result, record: string): Promise<boolean | null> {
  const want = record.toLowerCase();
  for (let p = 1; p <= Math.min(Math.max(r.pages, 1), PAGE_CAP); p++) {
    if (p > 1) {
      const next = `${r.url.replace(/([?&])page=\d+/, '$1').replace(/[?&]$/, '')}${r.url.includes('?') ? '&' : '?'}page=${p}`;
      await page.goto(next, { waitUntil: 'load' }).catch(async () => { await page.waitForTimeout(2000); await page.goto(next, { waitUntil: 'load' }); });
      await page.waitForTimeout(300);
    }
    if ((await l.rowTexts()).some((t) => t.toLowerCase().includes(want))) return true;
  }
  return r.pages > PAGE_CAP ? null : false;
}

// opts.defaultTotal: "Total Records" of the listing as it opens (no search) = every record within the active filters
// (SR-06 / SR-07 expected it before 17 Dec 2026; now shown for information only); not given = no default list
// One check's evidence: a full-page screenshot that says WHICH page it is (screen title + address), what was searched,
// what the sheet expects and what the portal showed, with the parts of the page labelled ON the picture:
//   the search box ("SEARCHED: ..."), the result line ("PORTAL SHOWS: ..." / "ERROR: ..."), and the known record's row
//   ("RECORD ... LISTED") or, when it should be there and is not, the result table ("EXPECTED ... HERE - NOT LISTED").
// Green labels = as expected, red = the failure. Labels are removed right after the screenshot (the page is not changed).
async function evidenceShot(page: Page, l: Listing, record: string, c: Check): Promise<void> {
  const status = c.ok === false ? 'FAIL' : c.ok === null ? 'NOT VERIFIED' : 'ok';
  const where = await page.evaluate(() => {
    const h = Array.from(document.querySelectorAll('#rightMainContent h1, #rightMainContent h2, #rightMainContent .title, #rightMainContent .pageTitle'))
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).find(Boolean) ?? '';
    return { title: h || document.title.replace(/\s*\|.*$/, ''), path: location.pathname + location.search };
  }).catch(() => ({ title: l.name, path: page.url() }));
  const wantsRecord = /listed/.test(c.expected) && !/not listed/.test(c.expected);
  await page.evaluate(({ record, q, ok, got, expected, wantsRecord }) => {
    const color = ok === false ? '#d32f2f' : ok === null ? '#ef6c00' : '#2e7d32';
    // top: label offset above the element (-46 leaves room for the red "ERROR SHOWN" tag the screenshot helper adds)
    const tagIt = (el: Element | null | undefined, text: string, col = color, top = -24) => {
      if (!el) return;
      const h = el as HTMLElement;
      h.dataset.qaSs = h.getAttribute('style') ?? '';
      h.style.outline = `4px solid ${col}`; h.style.outlineOffset = '3px';
      // an <input> cannot hold the label: it goes on the parent, next to the box
      const holder = (['INPUT', 'SELECT', 'TEXTAREA'].includes(h.tagName) ? h.parentElement : h) as HTMLElement | null;
      if (!holder) return;
      holder.dataset.qaSs = holder.dataset.qaSs ?? (holder.getAttribute('style') ?? '');
      holder.style.position = holder.style.position || 'relative';
      const tag = document.createElement('span');
      tag.className = 'qa-ss-tag'; tag.textContent = text;
      tag.style.cssText = `position:absolute;top:${top}px;left:0;background:${col};color:#fff;font:bold 12px Arial;padding:3px 8px;border-radius:3px;z-index:99999;white-space:nowrap;max-width:900px;overflow:hidden;text-overflow:ellipsis;`;
      holder.appendChild(tag);
    };
    const main = document.querySelector('#rightMainContent') ?? document.body;
    tagIt(main.querySelector('#search'), `SEARCHED: ${q === '' ? '(blank)' : JSON.stringify(q)}`, '#1565c0');
    const leaf = (re: RegExp) => Array.from(main.querySelectorAll('div, span, td, p, b, font'))
      .find((e) => re.test((e.textContent ?? '').trim()) && (e.textContent ?? '').trim().length < 120 && Array.from(e.children).every((ch) => !re.test(ch.textContent ?? '')));
    const result = leaf(/No record found/i) ?? leaf(/Total Records:\s*[\d,]+/i);
    tagIt(result, `${ok === false ? 'ERROR' : 'PORTAL SHOWS'}: ${got}`.slice(0, 140), color, ok === false || /No record found/i.test(got) ? -46 : -24);
    if (wantsRecord) {
      const row = Array.from(main.querySelectorAll('#dataRow tr.dataListMid, #dataRow tr')).find((tr) => (tr.textContent ?? '').toLowerCase().includes(record.toLowerCase()));
      if (row) tagIt(row, `RECORD ${record} LISTED`, '#2e7d32');
      else tagIt(main.querySelector('#dataRow') ?? result, `EXPECTED "${record}" HERE - NOT LISTED (${expected})`.slice(0, 140), '#d32f2f');
    }
  }, { record, q: c.query, ok: c.ok, got: c.got, expected: c.expected, wantsRecord }).catch(() => {});
  const line = `${c.rule} ${c.what}: searched ${c.query === '' ? '(blank)' : JSON.stringify(c.query)} on page "${where.title}" (${where.path}); expected ${c.expected}; portal showed ${c.got}`;
  const body = await markedScreenshot(page, {
    caption: `${status} - ${c.rule} ${c.what} | page: ${where.title} (${where.path})`.slice(0, 300),
    failures: c.ok === false ? [line] : []
  });
  await page.evaluate(() => {
    document.querySelectorAll('.qa-ss-tag').forEach((t) => t.remove());
    document.querySelectorAll('[data-qa-ss]').forEach((e) => { const h = e as HTMLElement; h.setAttribute('style', h.dataset.qaSs ?? ''); delete h.dataset.qaSs; });
  }).catch(() => {});
  if (body) await test.info().attach(`screen: ${c.ok === false ? 'FAILED - ' : ''}${status} - ${c.rule} ${c.what} - ${where.title}`.slice(0, 200), { body, contentType: 'image/jpeg' });
}

export async function runStandard(page: Page, l: Listing, record: string, given: [string, string][], opts: { defaultTotal?: number; labelSentOk?: boolean } = {}): Promise<Check[]> {
  const checks: Check[] = [];
  const attributes = given.filter(([attr, v]) => {
    if (v.trim()) return true;
    test.info().annotations.push({ type: 'finding', description: `Test data: "${record}" has no ${attr} on ${l.name}; the ${attr} checks are not run` });
    return false;
  });
  // each check: kept, and a captioned screenshot of the result (the Test Execution Report shows every screenshot as a
  // step; passed steps are not listed otherwise)
  const add = async (c: Check) => {
    checks.push(c);
    await evidenceShot(page, l, record, c);
  };
  const expectListed = async (rule: string, what: string, q: string) => {
    await l.submit(q);
    const r = await readResult(page);
    const ok = r.error ? false : r.noRecord ? false : await listed(page, l, r, record);
    await add({ rule, what, query: q, expected: `"${record}" listed`, ok, got: r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records${ok === null ? `, not on the first ${PAGE_CAP} of ${r.pages} pages` : ok ? '' : `, "${record}" not among them`}` });
  };
  const expectNone = async (rule: string, what: string, q: string) => {
    await l.submit(q);
    const r = await readResult(page);
    const containsQ = !r.noRecord && (await l.rowTexts()).every((t) => t.toLowerCase().includes(q.trim().toLowerCase())) && /[*?]/.test(q);
    const ok = !r.error && (r.noRecord || containsQ);
    await add({ rule, what, query: q, expected: '"No record found" (no error page)', ok, got: r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records` });
  };
  const middle = (v: string, n: number) => v.slice(Math.max(0, Math.floor((v.length - n) / 2)), Math.max(0, Math.floor((v.length - n) / 2)) + n);

  for (const [attr, value] of attributes) {
    await expectListed('SR-01', `${attr}: full value`, value);
    for (const n of [1, 2, Math.min(4, value.length)]) {
      const q = middle(value, n);
      // Kai Wen 18 Dec 2026 (CMP-118 / 121): a middle part that is only spaces is an empty search, so "No record found"
      // is right (the record is not expected)
      if (!q.trim()) await expectNone('SR-02', `${attr}: ${n} character(s) from the middle = only spaces (an empty search: "No record found")`, q);
      else await expectListed('SR-02', `${attr}: ${n} character(s) from the middle`, q);
    }
    for (const [part, p] of nameParts(value)) await expectListed('SR-02', `${attr}: ${part} "${p}"`, p);
    await expectListed('SR-03', `${attr}: UPPER case`, value.toUpperCase());
    await expectListed('SR-03', `${attr}: lower case`, value.toLowerCase());
    // leading space: not trimmed, so the record itself is NOT listed (records that contain " value" may be)
    await l.submit(` ${value}`);
    const sp = await readResult(page);
    const spListed = sp.error || sp.noRecord ? false : await listed(page, l, sp, record);
    // the record may itself contain the text WITH the space (e.g. authoriser "AUTOMATION" and the name "TEST COMPANY
    // AUTOMATION 1"): then it is rightly listed (9 Dec 2026)
    const withSpace = attributes.some(([, v]) => v.toLowerCase().includes(` ${value.toLowerCase()}`));
    await add({ rule: 'SR-04', what: `${attr}: leading space`, query: ` ${value}`, expected: `"${record}" not listed ("No record found" unless another record contains the text with its space)`,
      ok: sp.error ? false : spListed === null ? null : !spListed || withSpace,
      got: sp.error ? 'error page' : sp.noRecord ? 'No record found' : `${sp.total} records${spListed ? (withSpace ? `, "${record}" among them (it contains " ${value}" itself)` : `, "${record}" among them (space trimmed)`) : ''}` });
  }
  await expectNone('SR-05', 'a value that does not exist', `ZZQX${Date.now().toString().slice(-6)}`);

  // SR-06 (17 Dec 2026): % _ * ? [ are plain text - only records that CONTAIN the text are listed, never an error page.
  // On the name (first attribute that is not a MID, else the first).
  const [, name] = attributes.find(([a]) => !/MID/.test(a)) ?? attributes[0];
  // Expected (Hazirah's rule, Derrick 18 Dec 2026): "No record found", OR only records that really contain the text
  // (e.g. "_" alone lists the user IDs with an underscore). Every record / rows without it = searched as a wildcard.
  const plainText = async (what: string, q: string) => {
    await l.submit(q);
    const r = await readResult(page);
    const rows = r.error || r.noRecord ? [] : await l.rowTexts();
    const allContain = rows.length > 0 && rows.every((t) => t.toLowerCase().includes(q.toLowerCase()));
    await add({ rule: 'SR-06', what, query: q, expected: `plain text: "No record found", or only records that contain ${JSON.stringify(q)} (no error page)`,
      ok: !r.error && (r.noRecord || allContain),
      got: r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records${allContain ? `, each contains ${JSON.stringify(q)}` : `, not all of them contain ${JSON.stringify(q)} (searched as a wildcard)`}` });
  };
  await plainText('% alone (plain text)', '%');
  await plainText('_ alone (plain text)', '_');
  const k = Math.floor(name.length / 2);
  await plainText('name with one character replaced by _ (plain text)', `${name.slice(0, k)}_${name.slice(k + 1)}`);
  await plainText('name with % in the middle (plain text)', `${name.slice(0, Math.min(3, k))}%${name.slice(-Math.min(3, name.length - k - 1))}`);
  await plainText('* alone (plain text)', '*');
  await plainText('? alone (plain text)', '?');
  await plainText('[ alone (plain text)', '[');

  // SR-07 blank (17 Dec 2026): clear the box and Search - "No record found"; the box's own label is never searched.
  // (opts.defaultTotal, "every record", is no longer the expectation; shown for information.)
  await l.submit('');
  const blank = await readResult(page);
  const viewing = async () => ((await main(page).innerText().catch(() => '')).replace(/\s+/g, ' ').match(/You are currently viewing (.*?)(?= Total Records| No record found|$)/)?.[1] ?? '').trim().slice(0, 80);
  const searchedText = decodeURIComponent((blank.url.match(/search=([^&]*)/)?.[1] ?? '').replace(/\+/g, ' '));
  const echo = await viewing();
  await add({ rule: 'SR-07', what: 'blank search (click Search): "No record found"', query: '', expected: `"No record found", the box's label not searched${opts.defaultTotal ? ` (the default listing has ${opts.defaultTotal})` : ''}`,
    // opts.labelSentOk (Kai Wen 18 Dec 2026, CMP-121 / MU-031): "No record found" is the expected answer even when the
    // portal sends the box's label as the search text; the label is then noted, not failed
    ok: !blank.error && blank.noRecord && (opts.labelSentOk || !searchedText.trim()),
    got: blank.error ? 'error page' : `${blank.noRecord ? 'No record found' : `${blank.total} records`} (searched "${searchedText}"${echo ? `; page: "You are currently viewing ${echo}"` : ''})` });
  if (opts.labelSentOk && blank.noRecord && searchedText.trim()) {
    test.info().annotations.push({ type: 'finding', description: `SR-07 blank search: "No record found" (expected), but the portal sent the box's label "${searchedText}" as the search text` });
  }
  if (l.submitEnter) {
    await l.submitEnter('');
    const viaEnter = await readResult(page);
    const enterNote = `SR-07 tried with Enter instead of Search (information only, not judged): ${viaEnter.error ? 'error page' : viaEnter.noRecord ? 'No record found' : `${viaEnter.total} records`} (searched "${decodeURIComponent((viaEnter.url.match(/search=([^&]*)/)?.[1] ?? '').replace(/\+/g, ' '))}")`;
    await test.step(enterNote, async () => {});
  }
  return checks;
}

export async function report(page: Page, l: Listing, checks: Check[]): Promise<void> {
  const bad = checks.filter((c) => c.ok === false);
  const unverified = checks.filter((c) => c.ok === null);
  const line = (c: Check) => `${c.rule} ${c.what} [${JSON.stringify(c.query)}]: expected ${c.expected}, portal: ${c.got}`;
  // every check as a step of its own, so the Test Execution Report lists them all (passed ones too)
  for (const c of checks) await test.step(`${c.ok === false ? 'FAIL' : c.ok === null ? 'NOT VERIFIED' : 'ok'} - ${line(c)}`, async () => {});
  for (const c of unverified) test.info().annotations.push({ type: 'finding', description: `Not verified: ${line(c)}` });
  const body = await markedScreenshot(page, { caption: `${l.name}: ${checks.length - bad.length - unverified.length} of ${checks.length} Search Standard checks as expected${unverified.length ? `, ${unverified.length} not verified` : ''}`, failures: bad.map(line).slice(0, 8) });
  if (body) await test.info().attach(`screen: ${bad.length ? 'FAILED - ' : ''}${l.name} - Search Standard summary`, { body, contentType: 'image/jpeg' });
  for (const c of bad) expect.soft(c.ok, line(c)).toBe(true);
}

// ---------- a listing with its own search box ----------
// timeout: page-load allowance (the full Fassbayar Mobile User Summary can take well over the default)
export function boxListing(page: Page, name: string, url: string, rowSelector: string, timeout?: number): Listing {
  return {
    name,
    submit: async (q) => {
      await page.goto(url, { waitUntil: 'load', timeout }).catch(async () => { await page.waitForTimeout(2000); await page.goto(url, { waitUntil: 'load', timeout }); });
      const box = main(page).locator('#search').first();
      await box.click(); await box.fill(q);
      // the box's own "Search" link (Company listings); screens without one submit with Enter (Mobile Users, 9 Dec 2026)
      const link = main(page).getByRole('link', { name: 'Search', exact: true }).first();
      if (await link.count()) await link.click(); else await box.press('Enter');
      await page.waitForLoadState('load', { timeout }); await page.waitForTimeout(500);
    },
    submitEnter: async (q) => {
      await page.goto(url, { waitUntil: 'load', timeout }).catch(async () => { await page.waitForTimeout(2000); await page.goto(url, { waitUntil: 'load', timeout }); });
      const box = main(page).locator('#search').first();
      await box.click(); await box.fill(q); await box.press('Enter');
      await page.waitForLoadState('load', { timeout }); await page.waitForTimeout(500);
    },
    rowTexts: () => main(page).locator(rowSelector).allInnerTexts()
  };
}
