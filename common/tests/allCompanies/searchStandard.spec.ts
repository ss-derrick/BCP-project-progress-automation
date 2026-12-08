import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { referenceCompanyFor, referenceParentsFor, workingCompanyFor } from '../../testdata/knownCompanies';
import { markedScreenshot } from '../../utils/screenMarks';
import type { Page } from '@playwright/test';

// SHARED: the Search Standard of both baseline workbooks (QA Lead 3 / 7 Dec 2026): every listing's search matches
// PARTIAL values down to 1 character, is case-insensitive, does not trim spaces, treats % and _ as wildcards and * ? as
// plain text, says "No record found" for no match, and lists every record for a blank search. One routine runs
// SR-01 .. SR-07 against a known record for each "Searchable by" attribute (sheet tab "Search Standard"):
//   TC-COMP-094 = CMP-118 All Companies (MID / Name of Business / Authoriser, TD-06)
//   TC-COMP-095 = CMP-119 Parent Company Summary (Name of Business / Authoriser, TD-09)
//   TC-COMP-096 = CMP-120 Parent Child Company Link - company search (Name of Business / Authoriser)
//   TC-COMP-097 = CMP-121 Switch Company search results (MID / Name of Business / Authoriser, TD-06)
// Read-only: only searches. Scan 8 Dec 2026 (explore/scan/searchStandard.scan.ts): results are GET pages
// (".../search?search=<q>&page=<n>", "Total Records: n", "Page x of n", "No record found"). The search box holds its
// hint as a real value. The Link search lists PARENT companies: the sheet's TD-07 (a company) is never listed there,
// so TC-COMP-096 uses the TD-09 reference parent (finding).

const MODULE = 'All Companies';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
// pages looked through for the record; more = "not verified" (info), not a failure. Kept low: paging fast through a big
// result (1349 companies, 90 pages) crashed the browser on Fassbayar (8 Dec 2026), as LinkCompaniesPage notes
const PAGE_CAP = 5;

interface Listing {
  name: string;
  submit: (q: string) => Promise<void>;                // type q in the listing's own search box and click Search
  rowTexts: () => Promise<string[]>;                   // the result rows of the page shown
}
interface Result { url: string; total: number; pages: number; noRecord: boolean; error: boolean }
interface Check { rule: string; what: string; query: string; expected: string; ok: boolean | null; got: string }

const main = (page: Page) => page.locator('#rightMainContent');
async function readResult(page: Page): Promise<Result> {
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
async function listed(page: Page, l: Listing, r: Result, record: string): Promise<boolean | null> {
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

async function runStandard(page: Page, l: Listing, record: string, given: [string, string][]): Promise<Check[]> {
  const checks: Check[] = [];
  const attributes = given.filter(([attr, v]) => {
    if (v.trim()) return true;
    test.info().annotations.push({ type: 'finding', description: `Test data: "${record}" has no ${attr} on ${l.name}; the ${attr} checks are not run` });
    return false;
  });
  const add = (c: Check) => { checks.push(c); };
  const expectListed = async (rule: string, what: string, q: string) => {
    await l.submit(q);
    const r = await readResult(page);
    const ok = r.error ? false : r.noRecord ? false : await listed(page, l, r, record);
    add({ rule, what, query: q, expected: `"${record}" listed`, ok, got: r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records${ok === null ? `, not on the first ${PAGE_CAP} of ${r.pages} pages` : ok ? '' : `, "${record}" not among them`}` });
  };
  const expectNone = async (rule: string, what: string, q: string) => {
    await l.submit(q);
    const r = await readResult(page);
    const containsQ = !r.noRecord && (await l.rowTexts()).every((t) => t.toLowerCase().includes(q.trim().toLowerCase())) && /[*?]/.test(q);
    const ok = !r.error && (r.noRecord || containsQ);
    add({ rule, what, query: q, expected: '"No record found" (no error page)', ok, got: r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records` });
  };
  const middle = (v: string, n: number) => v.slice(Math.max(0, Math.floor((v.length - n) / 2)), Math.max(0, Math.floor((v.length - n) / 2)) + n);

  for (const [attr, value] of attributes) {
    await expectListed('SR-01', `${attr}: full value`, value);
    for (const n of [1, 2, Math.min(4, value.length)]) await expectListed('SR-02', `${attr}: ${n} character(s) from the middle`, middle(value, n));
    await expectListed('SR-03', `${attr}: UPPER case`, value.toUpperCase());
    await expectListed('SR-03', `${attr}: lower case`, value.toLowerCase());
    // leading space: not trimmed, so the record itself is NOT listed (records that contain " value" may be)
    await l.submit(` ${value}`);
    const sp = await readResult(page);
    const spListed = sp.error || sp.noRecord ? false : await listed(page, l, sp, record);
    add({ rule: 'SR-04', what: `${attr}: leading space`, query: ` ${value}`, expected: `"${record}" not listed ("No record found" unless another record contains the text with its space)`,
      ok: sp.error ? false : spListed === null ? null : !spListed, got: sp.error ? 'error page' : sp.noRecord ? 'No record found' : `${sp.total} records${spListed ? `, "${record}" among them (space trimmed)` : ''}` });
  }
  await expectNone('SR-05', 'a value that does not exist', `ZZQX${Date.now().toString().slice(-6)}`);

  // SR-06 wildcards, on the name (first attribute that is not a MID, else the first)
  const [, name] = attributes.find(([a]) => !/MID/.test(a)) ?? attributes[0];
  await l.submit('%');
  const all = await readResult(page);
  add({ rule: 'SR-06', what: '% alone: every record', query: '%', expected: 'every record listed', ok: !all.error && !all.noRecord && all.total > 0, got: all.error ? 'error page' : all.noRecord ? 'No record found' : `${all.total} records` });
  await l.submit('_');
  const one = await readResult(page);
  add({ rule: 'SR-06', what: '_ alone: any single character (every record)', query: '_', expected: `every record (${all.total})`, ok: !one.error && !one.noRecord && (all.noRecord || one.total === all.total), got: one.error ? 'error page' : one.noRecord ? 'No record found' : `${one.total} records` });
  const k = Math.floor(name.length / 2);
  await expectListed('SR-06', 'name with one character replaced by _', `${name.slice(0, k)}_${name.slice(k + 1)}`);
  await expectListed('SR-06', 'name with % in the middle', `${name.slice(0, Math.min(3, k))}%${name.slice(-Math.min(3, name.length - k - 1))}`);
  await expectNone('SR-06', '* alone (plain text)', '*');
  await expectNone('SR-06', '? alone (plain text)', '?');

  // SR-07 blank: clear the box and Search
  await l.submit('');
  const blank = await readResult(page);
  add({ rule: 'SR-07', what: 'blank search: every record within the filters', query: '', expected: `every record${all.total ? ` (${all.total})` : ''}`, ok: !blank.error && !blank.noRecord && blank.total > 0, got: blank.error ? 'error page' : blank.noRecord ? `No record found (searched "${decodeURIComponent((blank.url.match(/search=([^&]*)/)?.[1] ?? '').replace(/\+/g, ' '))}")` : `${blank.total} records` });
  return checks;
}

async function report(page: Page, l: Listing, checks: Check[]): Promise<void> {
  const bad = checks.filter((c) => c.ok === false);
  const unverified = checks.filter((c) => c.ok === null);
  const line = (c: Check) => `${c.rule} ${c.what} [${JSON.stringify(c.query)}]: expected ${c.expected}, portal: ${c.got}`;
  for (const c of checks) test.info().annotations.push({ type: 'info', description: `${c.ok === false ? 'FAIL' : c.ok === null ? 'NOT VERIFIED' : 'ok'} - ${line(c)}` });
  for (const c of unverified) test.info().annotations.push({ type: 'finding', description: `Not verified: ${line(c)}` });
  const body = await markedScreenshot(page, { caption: `${l.name}: ${checks.length - bad.length - unverified.length} of ${checks.length} Search Standard checks as expected${unverified.length ? `, ${unverified.length} not verified` : ''}`, failures: bad.map(line).slice(0, 8) });
  if (body) await test.info().attach(`screen: ${bad.length ? 'FAILED - ' : ''}${l.name} - Search Standard summary`, { body, contentType: 'image/jpeg' });
  for (const c of bad) expect.soft(c.ok, line(c)).toBe(true);
}

// ---------- the four listings ----------
function boxListing(page: Page, name: string, url: string, rowSelector: string): Listing {
  return {
    name,
    submit: async (q) => {
      await page.goto(url, { waitUntil: 'load' }).catch(async () => { await page.waitForTimeout(2000); await page.goto(url, { waitUntil: 'load' }); });
      const box = main(page).locator('#search').first();
      await box.click(); await box.fill(q);
      await main(page).getByRole('link', { name: 'Search', exact: true }).first().click();
      await page.waitForLoadState('load'); await page.waitForTimeout(500);
    },
    rowTexts: () => main(page).locator(rowSelector).allInnerTexts()
  };
}

test.describe('All Companies > Search Standard (shared)', () => {

  test(
    'All Companies (Company Summary): search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-094', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, companySummaryPage: cs }) => {
      inThisSheet('TC-COMP-094');
      test.setTimeout(40 * 60_000);
      const ref = referenceCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      const l = boxListing(cs.page, 'All Companies', '/company', '#dataRow tr.dataListMid');
      await l.submit(ref.businessName);
      const row = await cs.findRow((r) => r.businessName.toLowerCase() === ref.businessName.toLowerCase());
      expect(row, `TD-06 "${ref.businessName}" found by its name`).not.toBeNull();
      const authoriser = (await cs.readRow(row!)).authoriser;
      await report(cs.page, l, await runStandard(cs.page, l, ref.businessName, [['MID', ref.mid], ['Name of Business', ref.businessName], ['Authoriser', authoriser]]));
    }
  );

  test(
    'Parent Company Summary: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-095', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-COMP-095');
      test.setTimeout(30 * 60_000);
      const parent = referenceParentsFor(ENV_NAME)!.master;
      await loginAs({ loginPage, consolePage });
      const l = boxListing(page, 'Parent Company Summary', '/company/parentCompanyListing', '#dataRow tr.dataListMid');
      await l.submit(parent);
      let record = parent;
      let cells = (await main(page).locator('#dataRow tr.dataListMid').filter({ hasText: parent }).first().locator('td').allInnerTexts().catch(() => [] as string[])).map((t) => t.trim());
      if (!cells.length) {
        // TD-09 not listed under that name: the first parent of the default listing is the known record (finding)
        await page.goto('/company/parentCompanyListing', { waitUntil: 'load' });
        cells = (await main(page).locator('#dataRow tr.dataListMid').first().locator('td').allInnerTexts().catch(() => [] as string[])).map((t) => t.trim());
        record = cells[0] ?? '';
        test.info().annotations.push({ type: 'finding', description: `Test data: TD-09 "${parent}" is not found on Parent Company Summary; the first listed parent "${record}" is used as the known record` });
      }
      expect(record, 'a known parent company on Parent Company Summary').not.toBe('');
      await report(page, l, await runStandard(page, l, record, [['Name of Business', record], ['Authoriser', cells[1] ?? '']]));
    }
  );

  test(
    'Parent Child Company Link – company search: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-096', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-COMP-096');
      test.setTimeout(30 * 60_000);
      const td07 = workingCompanyFor(ENV_NAME)!;
      const parent = referenceParentsFor(ENV_NAME)!.master;
      await loginAs({ loginPage, consolePage });
      const l = boxListing(page, 'Parent Child Company Link search', '/company/registerParentCompanySearch', 'tr');
      // the sheet's known record is TD-07 (a company); this search lists parent companies
      await l.submit(td07.businessName);
      const td07Result = await readResult(page);
      if (td07Result.noRecord) {
        test.info().annotations.push({ type: 'finding', description: `Test data: the sheet names TD-07 "${td07.businessName}" (a company), but this search lists parent companies ("No record found" for it); the TD-09 reference parent "${parent}" is used as the known record` });
      }
      await l.submit(parent);
      const row = main(page).locator('tr').filter({ hasText: parent }).last();
      const cells = (await row.locator('td').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
      // the authoriser: the cell after the business name (else read from Parent Company Summary)
      let authoriser = cells[cells.findIndex((c) => c.toLowerCase().includes(parent.toLowerCase())) + 1] ?? '';
      if (!authoriser || /link|unlink|select/i.test(authoriser)) {
        const p = boxListing(page, 'Parent Company Summary', '/company/parentCompanyListing', '#dataRow tr.dataListMid');
        await p.submit(parent);
        authoriser = ((await main(page).locator('#dataRow tr.dataListMid').filter({ hasText: parent }).first().locator('td').allInnerTexts())[1] ?? '').trim();
      }
      await report(page, l, await runStandard(page, l, parent, [['Name of Business', parent], ['Authoriser', authoriser]]));
    }
  );

  test(
    'Switch Company (search results): search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-097', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, companySummaryPage: cs }) => {
      inThisSheet('TC-COMP-097');
      test.setTimeout(60 * 60_000);
      const ref = referenceCompanyFor(ENV_NAME)!;
      const from = workingCompanyFor(ENV_NAME)!;   // Company Details of TD-07: the page with "Switch Company"
      const page = cd.page;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      let detailsUrl = '';
      const l: Listing = {
        name: 'Switch Company',
        submit: async (q) => {
          if (detailsUrl) { await page.goto(detailsUrl, { waitUntil: 'domcontentloaded' }); await page.waitForLoadState('load'); }
          else { await cd.openFor(from.mid); detailsUrl = page.url(); }
          await main(page).locator('a').filter({ hasText: /^\s*Switch Company\s*$/ }).first().click();
          const fr = page.frameLocator('iframe').last();
          const box = fr.locator('input[type=text]').first();
          await box.waitFor({ timeout: 20_000 });
          await box.fill(q);
          await fr.getByRole('link', { name: 'Search', exact: true }).or(fr.getByRole('button', { name: 'Search', exact: true })).first().click();
          await page.waitForURL((u) => !u.href.includes('viewDetails'), { timeout: 30_000 }).catch(() => {});
          await page.waitForLoadState('load'); await page.waitForTimeout(500);
        },
        rowTexts: () => main(page).locator('#dataRow tr.dataListMid').allInnerTexts()
      };
      await l.submit(ref.businessName);
      const row = await cs.findRow((r) => r.businessName.toLowerCase() === ref.businessName.toLowerCase());
      expect(row, `TD-06 "${ref.businessName}" in the Switch Company results`).not.toBeNull();
      const authoriser = (await cs.readRow(row!)).authoriser;
      await report(page, l, await runStandard(page, l, ref.businessName, [['MID', ref.mid], ['Name of Business', ref.businessName], ['Authoriser', authoriser]]));
    }
  );
});
