import { test, expect, captureFailuresHere } from '../../../common/fixtures/base';
import { markFailTarget } from '../../../common/utils/failTargets';
import type { Page } from '@playwright/test';
import { testCase } from '../../../common/utils/testCase';
import { runSearchStandard, type SearchCheck } from '../../../common/utils/searchStandard';
import { portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel } from '../../flows/levelLogin';
import { mpSearchListing, readList, searchBox, selectOptions } from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Search Standard (sheet tab "Search Standard", rules SR-01 - SR-07, match type Partial):
//   CMP-012/013, MU-013/014/015, RDR-013/014/015, TXN-013/014/015, STL-013/014/015, ADM-013/014/015, ADM-055/056/057
// and the search / filter field validation cases CMP-014, MU-016, RDR-016, STL-019 (run once: same form at every level).
// The sheet's rule (QA Lead 3 / 7 Dec 2026): partial from 1 character, spaces not trimmed, % and _ wildcards, * and ?
// plain text, blank = every record within the filters (mpScreens.searchStandard = 'wildcard').
// Read-only: only searches. Known defects named in the sheet: STL General Error (OQ-MP-15), Audit Trail prefix-only
// (OQ-MP-17), Master / HQ web users of linked companies (OQ-MP-30), Transaction search vs Date filter (OQ-MP-20).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/crossCutting/searchStandard.spec.ts

type Pri = 'High' | 'Medium' | 'Low';
interface Attr { name: string; value: string }
interface SearchCase {
  id: string; module: string; level: MerchantLevel; title: string; list: string; td: string;
  attrs: Attr[];
  // more attributes read from the first result row (e.g. the mobile user's TID): column title -> attribute name
  fromRow?: { column: RegExp; name: string }[];
  remark?: string;
}

const C = D.company, W = D.webUsers;
const tx = (d: string) => `/transaction/list?from=${encodeURIComponent(d)}&to=${encodeURIComponent(portalToday())}`;
const CASES: SearchCase[] = [
  ...(['Master', 'HQ'] as const).map((level, i) => ({ id: `TC-FB-MP-CMP-01${2 + i}`, module: 'All Companies', level, list: '/company/list', td: 'TD-05 / TD-05a',
    title: `Company Summary: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'MID', value: C.td05.mid }, { name: 'Name of Business', value: C.td05.name }, { name: 'Authoriser (name)', value: C.td05.authoriser }],
    remark: 'Authoriser User ID is not searchable (by design).' })),
  ...([['Master', D.mu.td08.id, 'TD-08'], ['HQ', D.mu.td06a.id, 'TD-06a'], ['Merchant', D.mu.td08.id, 'TD-08']] as const).map(([level, mu, td], i) => ({
    id: `TC-FB-MP-MU-01${3 + i}`, module: 'Manage Mobile Users', level, list: '/mobileUser/list', td,
    title: `Mobile users: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'Mobile User ID', value: mu }], fromRow: [{ column: /^TID$/, name: 'Terminal ID (TID)' }] })),
  ...([['Master', D.rdr.td09.id, 'TD-09'], ['HQ', D.rdr.td06b.id, 'TD-06b'], ['Merchant', D.rdr.td09.id, 'TD-09']] as const).map(([level, sn, td], i) => ({
    id: `TC-FB-MP-RDR-01${3 + i}`, module: 'Manage Readers', level, list: '/reader/list', td,
    title: `Readers: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'Serial Number', value: sn }] })),
  ...([['Master', D.td04a, 'TD-04a'], ['HQ', D.td06c, 'TD-06c'], ['Merchant', D.td04a, 'TD-04a']] as const).map(([level, t, td], i) => ({
    id: `TC-FB-MP-TXN-01${3 + i}`, module: 'Manage Transactions', level, list: tx(t.date), td,
    title: `Transactions: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'Transaction ID', value: t.txn }], remark: 'Step 8: the search respects the Date filter (OQ-MP-20, to confirm).' })),
  ...([['Master', D.stl.td04b, 'TD-04b'], ['HQ', D.stl.td06d, 'TD-06d'], ['Merchant', D.stl.td04b, 'TD-04b']] as const).map(([level, b, td], i) => ({
    id: `TC-FB-MP-STL-01${3 + i}`, module: 'Manage Credit Settlements', level, list: '/creditSettlement/list', td,
    title: `Credit Settlements: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'Batch No.', value: b.batch.padStart(6, '0') }], remark: 'Known defect: General Error for every search (OQ-MP-15).' })),
  ...([['Master', W.td02.id, 'TD-02'], ['HQ', W.td03a, 'TD-03a'], ['Merchant', W.td10.id, 'TD-10']] as const).map(([level, u, td], i) => ({
    id: `TC-FB-MP-ADM-01${3 + i}`, module: 'Administrator', level, list: '/admin/list', td,
    title: `Web users: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'User ID', value: u }] })),
  ...([['Master', W.td01, 'TD-01'], ['HQ', W.td03, 'TD-03'], ['Merchant', W.td04, 'TD-04']] as const).map(([level, u, td], i) => ({
    id: `TC-FB-MP-ADM-05${5 + i}`, module: 'Administrator', level, list: '/admin/auditTrail', td,
    title: `Audit Trail: search behaviour - full, partial, case, spaces, no match, wildcard and blank - ${level}`,
    attrs: [{ name: 'User ID', value: u }], remark: 'Known defect: prefix match only (OQ-MP-17).' }))
];
// Step 8 of ADM-013 / 014: a web user of a linked company is found at Master and HQ (Cherlynn 18 Dec; known defect OQ-MP-30)
const LINKED_USER: Partial<Record<string, { user: string; td: string }>> = {
  'TC-FB-MP-ADM-013': { user: W.td10.id, td: 'TD-10' }, 'TC-FB-MP-ADM-014': { user: W.td05a, td: 'TD-05a' }
};
// Step 8 of TXN-013 / 014 / 015: a Date range that excludes the transaction (today only; the transactions are older)
const TXN_STEP8: Partial<Record<string, { txn: string; date: string }>> = {
  'TC-FB-MP-TXN-013': D.td04a, 'TC-FB-MP-TXN-014': D.td06c, 'TC-FB-MP-TXN-015': D.td04a
};

const summary = (c: SearchCheck) => `${c.ok ? 'OK ' : 'NOT OK'} ${c.rule} ${c.value}: expected ${c.expected}, got ${c.actual}`;
// A failed search rule: circle the search box (what was searched) and the result ("No record found", the error page or the
// list), make the check, and take the red failure card NOW, on this result screen
async function failHere(page: Page, check: string, expected: string, actual: string) {
  markFailTarget(page.locator('#search').first(), 'Search box: the value that was searched');
  const noRecord = page.getByText(/No record found/i).first();
  if (await noRecord.isVisible().catch(() => false)) markFailTarget(noRecord, 'Result: "No record found"');
  else if (await page.locator('#dataRow').isVisible().catch(() => false)) markFailTarget(page.locator('#dataRow'), 'Result: the rows listed');
  else markFailTarget(page.locator('#rightMainContent, body').first(), 'Result: the page shown (error page)');
  expect.soft(actual, check).toBe(expected);     // the card: "Should be: <expected> / Portal shows: <actual>"
  await captureFailuresHere();
}

test.describe('Merchant Portal Search Standard', { tag: '@searchStandard' }, () => {
  for (const sc of CASES) {
    test(sc.title, testCase({ id: sc.id, module: sc.module, priority: 'Medium' as Pri }), async ({ page, loginPage, consolePage, homePage }) => {
      test.setTimeout(30 * 60_000);    // ~20 searches per attribute, wildcard / blank results read over several pages
      await loginAsLevel({ loginPage, consolePage }, sc.level);
      const attrs = [...sc.attrs];
      for (const f of sc.fromRow ?? []) {
        const r = await searchBox(page, sc.list, sc.attrs[0].value);
        const i = r.columns.findIndex((c) => f.column.test(c.trim()));
        // a mobile user can have several TIDs in the cell ("10000064, 19722344"): the first one is the known record
        const v = i >= 0 ? ((r.rows[0]?.[i] ?? '').split(/[,\s]+/).find(Boolean) ?? '') : '';
        if (v) attrs.push({ name: f.name, value: v });
        else expect.soft(v, `${f.name} of ${sc.attrs[0].value} read from the list`).not.toBe('');
      }
      for (const attr of attrs) {
        await mpStep(`${attr.name} "${attr.value}" (${sc.td}): SR-01 - SR-07`, async () => {
          // each failed rule is checked (and its failure card taken) while that search result is on the screen,
          // with the search box and the result circled
          const checks = await runSearchStandard(mpSearchListing(page, sc.list), attr.value, { standard: S.searchStandard,
            afterEach: async (c) => { if (!c.ok) await failHere(page, `${attr.name} ${c.rule} ${c.value}`, c.expected, c.actual); } });
          test.info().annotations.push({ type: 'search-standard', description: `${attr.name}: ${checks.map(summary).join(' | ')}` });
          await homePage.captureStep(`${sc.level}: ${attr.name} search (last: blank)`);
        });
      }
      const linked = LINKED_USER[sc.id];
      if (linked) {
        await mpStep(`Step 8: the web user of a linked company (${linked.td} ${linked.user}) is found`, async () => {
          const r = await searchBox(page, sc.list, linked.user);
          await homePage.captureStep(`${sc.level}: search ${linked.user}`);
          expect.soft(r.rows.some((c) => c.join(' ').includes(linked.user)), `${linked.td} ${linked.user} listed (Cherlynn 18 Dec; known defect OQ-MP-30)`).toBe(true);
        });
      }
      const s8 = TXN_STEP8[sc.id];
      if (s8) {
        await mpStep(`Step 8: Date range ${portalToday()} only (excludes ${s8.date}) -> ${s8.txn} not listed`, async () => {
          const r = await searchBox(page, `/transaction/list?from=${encodeURIComponent(portalToday())}&to=${encodeURIComponent(portalToday())}`, s8.txn);
          await homePage.captureStep(`${sc.level}: search with a Date range that excludes the transaction`);
          expect.soft(r.rows.some((c) => c.join(' ').includes(s8.txn)), `${s8.txn} listed although the Date range excludes ${s8.date} (OQ-MP-20: does the search respect the Date filter?)`).toBe(false);
        });
      }
    });
  }

  // Search / filter field validation: run once per form (sheet: same form at every level)
  const FORMS: { id: string; module: string; level: MerchantLevel; title: string; list: string; watermark: string; selects: [string, string[]][]; dates: string[]; texts?: string[] }[] = [
    { id: 'TC-FB-MP-CMP-014', module: 'All Companies', level: 'Master', title: 'Company Summary: search and filter field validation - Master', list: '/company/list',
      watermark: S.cmpSearch, selects: [['status', S.cmpStatus]], dates: ['from', 'to'] },
    { id: 'TC-FB-MP-MU-016', module: 'Manage Mobile Users', level: 'Merchant', title: 'Mobile users: search and filter field validation - Merchant', list: '/mobileUser/list',
      watermark: S.muSearch, selects: [['status', S.muStatus]], dates: ['from', 'to'] },
    { id: 'TC-FB-MP-RDR-016', module: 'Manage Readers', level: 'Merchant', title: 'Readers: search and filter field validation - Merchant', list: '/reader/list',
      watermark: S.rdrSearch, selects: [['status', S.rdrStatus]], dates: ['from', 'to'] },
    { id: 'TC-FB-MP-STL-019', module: 'Manage Credit Settlements', level: 'Merchant', title: 'Credit Settlements: search and filter field validation - Merchant', list: '/creditSettlement/list',
      watermark: S.stlSearch, selects: [['status', S.stlStatus]], dates: ['from'], texts: ['tid', 'muid'] }
  ];
  const SPECIAL = [`'`, `"`, '<', '>'];
  for (const f of FORMS) {
    test(f.title, testCase({ id: f.id, module: f.module, priority: 'Low' }), async ({ page, loginPage, consolePage, homePage }) => {
      test.setTimeout(10 * 60_000);
      await loginAsLevel({ loginPage, consolePage }, f.level);
      await page.goto(f.list);
      await mpStep(`Search box shows "${f.watermark}"; dropdowns; date fields picker-only (read-only)`, async () => {
        await expect.soft(page.locator('#search'), 'search box watermark').toHaveValue(f.watermark);
        for (const [name, opts] of f.selects) expect.soft(await selectOptions(page, name), `${name} options`).toEqual(opts);
        for (const d of f.dates) await expect.soft(page.locator(`form[name="filterForm"] [name="${d}"]`), `${d} is picker-only`).toHaveAttribute('readonly', /.*/);
        await homePage.captureStep(`${f.level}: search and filter fields`);
      });
      for (const ch of SPECIAL) {
        await mpStep(`Search ${ch} -> plain text: no error page, only rows that contain it`, async () => {
          const r = await searchBox(page, f.list, ch);
          expect.soft(r.error || r.url.includes('/issue/'), `search ${ch}: error page (${r.url})`).toBe(false);
          expect.soft(r.rows.filter((c) => !c.join(' ').includes(ch)).length, `search ${ch}: rows that do not contain it`).toBe(0);
        });
      }
      await mpStep('Search % -> wildcard: lists records (SR-06)', async () => {
        const r = await searchBox(page, f.list, '%');
        await homePage.captureStep(`${f.level}: search %`);
        expect.soft(r.error || r.url.includes('/issue/'), `search %: error page (${r.url})`).toBe(false);
        expect.soft(r.rows.length, 'search %: records listed').toBeGreaterThan(0);
      });
      for (const t of f.texts ?? []) {
        await mpStep(`Filter ${t} with ' " < > -> plain text: no error page`, async () => {
          for (const ch of SPECIAL) {
            await page.goto(`${f.list}?${t}=${encodeURIComponent(`1${ch}`)}`);
            const r = await readList(page);
            expect.soft(r.error || r.url.includes('/issue/'), `${t}=1${ch}: error page (${r.url})`).toBe(false);
          }
          await homePage.captureStep(`${f.level}: ${t} filter with special characters`);
        });
      }
    });
  }
});
