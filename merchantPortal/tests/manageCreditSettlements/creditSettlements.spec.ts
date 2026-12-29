import type { Page } from '@playwright/test';
import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { filterOnPage, mainText, openDenied, readAllPages, readList, searchBox, selectOptions, squash, type ListResult } from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Credit Settlements (sheet module STL). Read-only.
//   001-003 page elements | 004-006 own scope listed | 007-009 out-of-scope not found | 010-012 out-of-scope URL refused
//   016-018 filters | 020-022 Batch Details | 023-025 Settle Credit only at merchant level | 027-029 Sale Report download
//   030-032 company-scoped list
// Settle Credit is never clicked; the Batch Details Export to CSV is never clicked (it is the Transactions export, which
// emails the company authoriser). No Pending batch exists (28 Dec 2026): the pending parts wait for a TD-11 sale.
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/manageCreditSettlements

const MODULE = 'Manage Credit Settlements';
const T = D.stl;
const C = D.company;
type Known = typeof T.td04Known;

const SCOPE: Record<MerchantLevel, { known: Known; samples: { batch: string; tid: string; ref: string }[]; outTids: [string, string][]; outNames: string[]; outBatchIds: string[]; note: string }> = {
  Master: { known: T.td04Known, samples: [{ ...T.td04b, ref: 'TD-04b' }, { ...T.td06d, ref: 'TD-06d' }], outTids: [[T.td07d.tid, 'TD-07d']], outNames: [], outBatchIds: [],
    note: 'every company linked to the Master (through its HQs and directly)' },
  HQ: { known: T.hqKnown, samples: [{ ...T.td06d, ref: 'TD-06d' }], outTids: [[T.td04b.tid, 'TD-04b'], [T.td07d.tid, 'TD-07d'], [D.td17bTid, 'TD-17b']],
    outNames: [C.td04.name, C.td17a.name], outBatchIds: [`${T.td04Known.itemid}:${T.td04Known.range}`], note: 'only the companies linked to this HQ (TD-05, TD-06)' },
  Merchant: { known: T.td04Known, samples: [{ ...T.td04b, ref: 'TD-04b' }], outTids: [[T.td06d.tid, 'TD-06d'], [T.hqKnown.tid, 'TD-06e batch'], [T.td07d.tid, 'TD-07d'], [D.td17bTid, 'TD-17b']],
    outNames: [C.td05.name, C.td06.name, T.hqKnown.company, C.td17a.name], outBatchIds: [`${T.hqKnown.itemid}:${T.hqKnown.range}`], note: 'only its own company (TD-04)' }
};

const qs = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
// Settlement list (filterForm GET) over a wide date range by default
async function stlList(page: Page, f: Partial<Record<'tid' | 'muid' | 'status' | 'from' | 'to', string>> = {}, all: boolean | number = false, base = '/creditSettlement/list'): Promise<ListResult> {
  await page.goto(`${base}${base.includes('?') ? '&' : '?'}${qs({ tid: '', muid: '', status: '', from: S.stlFrom, to: portalToday(), ...f })}`);
  return all ? readAllPages(page, typeof all === 'number' ? all : 30) : readList(page);
}
const col = (r: ListResult, re: RegExp) => r.columns.findIndex((c) => re.test(c.replace(/\s+/g, '')));
const batchOf = (r: ListResult, row: string[]) => Number(row[col(r, /^BatchNo/)] ?? NaN);
const rowsOfBatch = (r: ListResult, batch: string, tid: string) => r.rows.filter((c) => batchOf(r, c) === Number(batch) && c.join(' ').includes(tid));
const batchUrl = (k: Known) => `/creditSettlement/batch?itemid=${k.itemid}&batchId=${k.itemid}&withinRange=${k.range}`;
const exportManual = {
  title: 'Batch Details: Export to CSV content',
  reason: 'The Batch Details Export to CSV is the Transactions export (/transaction/exportCSV), which emails the list to the company authoriser; the automation does not click it.',
  handling: 'Click Export to CSV on a Batch Details page and check the emailed file holds only the batch transactions, with masked card data.'
};
const pendingGap = {
  description: 'No Pending batch exists at any level (28 Dec 2026); the sheet uses a batch made by a sale in the run (TD-11, HAR). A settled batch is checked instead.',
  impact: 'The pending-batch message and the Settle Credit button on a pending batch are not checked.'
};

test.describe('Merchant Portal Credit Settlements', { tag: '@creditSettlements' }, () => {

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-001', HQ: 'TC-FB-MP-STL-002', Merchant: 'TC-FB-MP-STL-003' })) {
    test(`All Credit Settlements page shows search, filters, columns and quicklinks - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/creditSettlement');
        await mpStep(`Search "${S.stlSearch}"; TID, Mobile User ID, Status ${S.stlStatus.join(' / ')}, Date`, async () => {
          await expect.soft(page.locator('#search'), 'search box text').toHaveValue(S.stlSearch);
          for (const n of ['tid', 'muid', 'from']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`).first(), `${n} filter`).toBeVisible();
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.stlStatus);
          await homePage.captureStep(`${level}: All Credit Settlements`);
        });
        await mpStep(`Columns ${S.stlColumns.join(', ')}; Quicklink View all credit settlements / View Details (wide date range)`, async () => {
          const r = await stlList(page);
          expect.soft(r.rows.length, 'batches listed').toBeGreaterThan(0);
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.stlColumns));
          const quick = r.rows[0]?.[col(r, /^Quicklink/)] ?? r.rows[0]?.join(' ') ?? '';
          expect.soft(r.rows[0]?.join(' ') ?? '', 'View all credit settlements').toContain('View all credit settlements');
          expect.soft(quick, 'View Details').toContain('View Details');
          await homePage.captureStep(`${level}: list since ${S.stlFrom} - ${r.total} batches`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-004', HQ: 'TC-FB-MP-STL-005', Merchant: 'TC-FB-MP-STL-006' })) {
    const sc = SCOPE[level];
    test(`Credit settlements: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: 'The full list runs to ~95 pages at Master level: the first 10 pages are read for the companies shown, each in-scope sample is looked up by its TID, and the out-of-scope TIDs are filtered (STL-007-009). "Total Records equals the count for that scope" needs the count from the System Portal.',
      impact: 'An out-of-scope batch beyond page 10 whose TID is not in the Test Data is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`Companies shown (first 10 pages): none of ${sc.outNames.join(', ') || '(no named out-of-scope company)'}`, async () => {
          await stlList(page);
          const r = await readAllPages(page, 10);
          const names = [...new Set(r.rows.map((c) => (c[col(r, /^MobileUserID/)] ?? '').match(/\(([^)]*)\)\s*$/)?.[1] ?? '').filter(Boolean))];
          test.info().annotations.push({ type: 'info', description: `${level}: ${r.total} batches since ${S.stlFrom}; companies on the first ${Math.min(r.pages, 10)} page(s): ${names.join(', ')}` });
          for (const n of sc.outNames) expect.soft(names.includes(n), `out-of-scope ${n} listed`).toBe(false);
          await homePage.captureStep(`${level}: ${r.total} batches`);
        });
        for (const s of sc.samples) {
          await mpStep(`In-scope sample ${s.ref}: batch ${s.batch} of TID ${s.tid} listed (${sc.note})`, async () => {
            const r = await stlList(page, { tid: s.tid }, true);
            const hit = rowsOfBatch(r, s.batch, s.tid).length > 0;
            const nums = r.rows.map((c) => batchOf(r, c)).filter((n) => !Number.isNaN(n));
            const near = nums.filter((n) => Math.abs(n - Number(s.batch)) <= 40).sort((a, b) => a - b);
            if (!hit) test.info().annotations.push({ type: 'info', description: `${s.ref}: TID ${s.tid} has ${nums.length} batches; numbers near ${s.batch}: ${near.join(', ') || '(none)'}` });
            if (!hit) await homePage.captureStep(`${s.ref} NOT LISTED: TID ${s.tid} - ${r.total} batches`);
            expect.soft(hit, `${s.ref} batch ${s.batch} (TID ${s.tid}) listed (TID ${s.tid} has ${r.total} batches here)`).toBe(true);
          });
        }
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-007', HQ: 'TC-FB-MP-STL-008', Merchant: 'TC-FB-MP-STL-009' })) {
    const sc = SCOPE[level];
    test(`Credit settlements: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const [tid, ref] of sc.outTids) {
          await mpStep(`Filter TID ${tid} (${ref}), wide date range -> "No record found"`, async () => {
            const r = await stlList(page, { tid });
            if (r.rows.length) await homePage.captureStep(`OUT-OF-SCOPE LISTED: TID ${tid}`);
            expect.soft(r.rows.length, `TID ${tid} (${ref}): rows`).toBe(0);
          });
        }
        const td07 = T.td07d;
        await mpStep(`Search "${td07.batch.padStart(6, '0')}" (TD-07d batch; batch numbers are not unique): no error, no TD-07 row`, async () => {
          const r = await searchBox(page, '/creditSettlement', td07.batch.padStart(6, '0'));
          await homePage.captureStep(`${level}: search ${td07.batch.padStart(6, '0')}${r.error ? ' - ERROR PAGE' : ''}`);
          expect.soft(r.error || page.url().includes('/issue/'), `search: no error page (got ${page.url()}; OQ-MP-15)`).toBe(false);
          expect.soft(r.rows.filter((c) => c.join(' ').includes(td07.tid)).length, 'rows of TD-07').toBe(0);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-010', HQ: 'TC-FB-MP-STL-011', Merchant: 'TC-FB-MP-STL-012' })) {
    const sc = SCOPE[level];
    test(`Credit settlements: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: [{
      description: 'TD-07d (and, at Master level, any out-of-scope batch) has no itemid in the Test Data. ' + (sc.outBatchIds.length ? `Batch itemid ${sc.outBatchIds.map((x) => x.split(':')[0]).join(', ')} of an out-of-scope company is opened instead.` : 'Only the own-scope batch is opened.'),
      impact: 'The unrelated hierarchy\'s batch is not opened by URL.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const ref of sc.outBatchIds) {
          const [itemid, range] = ref.split(':');
          const path = `/creditSettlement/batch?itemid=${itemid}&batchId=${itemid}&withinRange=${range}`;
          await mpStep(`${path} (out of scope) -> Access Denied`, async () => {
            const r = await openDenied(page, path);
            if (!r.denied) await homePage.captureStep(`OPENED: ${path}`);
            expect.soft(r.denied, `${path}: Access Denied (got ${r.url})`).toBe(true);
            await homePage.captureStep(`${level}: out-of-scope batch by URL`);
          });
        }
        await mpStep(`Own batch ${sc.known.batch} (${sc.known.company}) opens normally`, async () => {
          const r = await openDenied(page, batchUrl(sc.known));
          expect.soft(r.denied, 'own batch not refused').toBe(false);
          expect.soft(await mainText(page)).toContain(`Batch No. : ${sc.known.batch.padStart(6, '0')}`);
          await homePage.captureStep(`${level}: own batch`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-016', HQ: 'TC-FB-MP-STL-017', Merchant: 'TC-FB-MP-STL-018' })) {
    const sc = SCOPE[level];
    const k = sc.known;
    test(`Credit Settlements: filter by TID, Mobile User ID, Status and Date - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        const day = { from: k.date, to: k.date };
        const checks: [string, Record<string, string>, (r: ListResult, c: string[]) => boolean][] = [
          [`TID ${k.tid}`, { tid: k.tid, ...day }, (r, c) => (c[col(r, /^TID/)] ?? '').startsWith(k.tid)],
          [`Mobile User ID ${k.muid}`, { muid: k.muid, ...day }, (r, c) => (c[col(r, /^MobileUserID/)] ?? '').startsWith(k.muid)],
          [`Status ${k.status}`, { status: k.status, ...day }, (r, c) => (c[col(r, /^Status/)] ?? '') === k.status],
          [`Date ${k.date}`, day, (r, c) => { const m = (c[0] ?? '').match(/^(\d{2}) (\d{2}) (\d{4})/); return !!m && new Date(`${m[3]}-${m[2]}-${m[1]}`).toDateString() === new Date(k.date).toDateString(); }]
        ];
        for (const [what, f, ok] of checks) {
          await mpStep(`${what}: batch ${k.batch} listed; every row matches; only ${sc.note}`, async () => {
            const r = await stlList(page, f);
            expect.soft(rowsOfBatch(r, k.batch, k.tid).length, `${what}: batch ${k.batch} listed`).toBe(1);
            expect.soft(r.rows.filter((c) => !ok(r, c)).length, `${what}: rows not matching`).toBe(0);
            for (const n of sc.outNames) expect.soft(r.rows.filter((c) => c.join(' ').includes(n)).length, `rows of ${n}`).toBe(0);
            await homePage.captureStep(`${level}: filter ${what} (${r.total})`);
          });
        }
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-020', HQ: 'TC-FB-MP-STL-021', Merchant: 'TC-FB-MP-STL-022' })) {
    const k = SCOPE[level].known;
    test(`Batch Details shows totals per scheme and the batch transactions - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: [pendingGap], manual: [exportManual] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(batchUrl(k));
        const text = await mainText(page);
        await mpStep(`Header "Batch No. : ${k.batch.padStart(6, '0')}"; Back; settlement message; totals; Total Refunded; Total`, async () => {
          expect.soft(text).toContain(`Batch No. : ${k.batch.padStart(6, '0')}`);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /Back/ }), 'Back').not.toHaveCount(0);
          expect.soft(text, 'settlement status message').toMatch(/The credit settlement for this batch (was|is)/);
          expect.soft(text).toMatch(/Total Refunded Amount\s*MYR[\d,.]+/);
          expect.soft(text).toMatch(/Total Amount\s*MYR[\d,.]+/);
          const schemes = [...text.matchAll(/([A-Za-z][A-Za-z ]{1,20}?)\s*MYR([\d,.]+)/g)].map((m) => `${m[1].trim()} ${m[2]}`).filter((s) => !/Total/.test(s));
          test.info().annotations.push({ type: 'info', description: `Batch ${k.batch}: per-scheme totals ${schemes.join(', ') || '(none)'}` });
          await homePage.captureStep(`${level}: Batch Details ${k.batch}`);
        });
        await mpStep('Filters TID, Status, Date; columns; Export to CSV shown (not clicked)', async () => {
          for (const n of ['tid', 'status', 'from']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`).first(), `${n} filter`).toBeVisible();
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.txnStatus);
          const r = await readList(page);
          test.info().annotations.push({ type: 'info', description: `Batch ${k.batch}: ${r.total} transactions listed${r.noRecord ? ' ("No record found")' : ''}` });
          if (r.rows.length) {
            expect.soft(squash(r.columns), 'columns').toEqual(squash(S.stlBatchColumns));
            await expect.soft(page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }), 'Export to CSV').toHaveCount(1);
          }
        });
        await mpStep('Status filter: only rows of that status', async () => {
          const before = await readList(page);
          const st = before.rows[0]?.[col(before, /^Status/)];
          if (!st) { test.info().annotations.push({ type: 'info', description: 'No transaction row to filter on.' }); return; }
          const r = await filterOnPage(page, { status: st });
          expect.soft(r.rows.filter((c) => c[col(r, /^Status/)] !== st).length, `rows not ${st}`).toBe(0);
          await homePage.captureStep(`${level}: Batch ${k.batch} status ${st}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-023', HQ: 'TC-FB-MP-STL-024' } as Record<MerchantLevel, string>)) {
    const k = SCOPE[level].known;
    test(`Settle Credit shown only at merchant level on a pending batch - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: [pendingGap] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`Settled batch ${k.batch}: no "Settle Credit"`, async () => {
          await page.goto(batchUrl(k));
          await expect.soft(page.locator('a, input[type=button], button').filter({ hasText: /Settle Credit/ }), 'Settle Credit').toHaveCount(0);
          await homePage.captureStep(`${level}: batch ${k.batch} without Settle Credit`);
        });
        await mpStep(`/creditSettlement/settleCredit?itemid=${k.itemid} opened directly is refused`, async () => {
          await page.goto(`/creditSettlement/settleCredit?itemid=${k.itemid}`);
          await page.waitForLoadState('load');
          const refused = page.url().includes('/issue/');
          const title = await page.title();
          await homePage.captureStep(`${level}: settleCredit by URL - ${refused ? 'refused' : `OPENED "${title}"`}`);
          expect.soft(refused, `settleCredit by URL refused (got ${page.url()}, "${title}")`).toBe(true);
        });
      });
  }

  test('Settle Credit shown only at merchant level on a pending batch - Merchant', testCase({ id: 'TC-FB-MP-STL-025', module: MODULE, priority: 'High', gaps: [pendingGap] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const k = T.td04Known;
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await mpStep(`Step 2: settled batch ${k.batch}: no Settle Credit; Download Sale Report offered`, async () => {
        await page.goto(batchUrl(k));
        await expect.soft(page.locator('a, input[type=button], button').filter({ hasText: /Settle Credit/ }), 'Settle Credit').toHaveCount(0);
        await expect.soft(page.locator('a').filter({ hasText: 'Download Sale Report' }), 'Download Sale Report').toHaveCount(1);
        await homePage.captureStep(`Merchant: settled batch ${k.batch}`);
      });
      await mpStep('Pending batches (Status = Pending, wide range): none to check', async () => {
        const r = await stlList(page, { status: 'Pending' });
        test.info().annotations.push({ type: 'info', description: `Pending batches at Merchant level: ${r.total}` });
        await homePage.captureStep(`Merchant: Pending batches (${r.total})`);
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-027', HQ: 'TC-FB-MP-STL-028', Merchant: 'TC-FB-MP-STL-029' })) {
    const k = SCOPE[level].known;
    test(`Settlement report download for a settled batch - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', gaps: [{
      description: 'The report is a PDF: its file name, type and size are checked; its totals are not read and compared with Batch Details.',
      impact: 'A report whose totals differ from Batch Details is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(batchUrl(k));
        await mpStep(`Batch ${k.batch} > Download Sale Report: PDF receipt_${k.batch.padStart(6, '0')}.pdf`, async () => {
          const href = (await page.locator('a').filter({ hasText: 'Download Sale Report' }).first().getAttribute('href').catch(() => '')) ?? '';
          expect.soft(href, 'Download Sale Report link').toMatch(/doPrintSettlementReport\?itemid=/);
          if (!href) return;
          const res = await page.request.get(new URL(href, page.url()).href);
          const body = await res.body();
          const disp = res.headers()['content-disposition'] ?? '';
          test.info().annotations.push({ type: 'info', description: `HTTP ${res.status()}, ${res.headers()['content-type']}, ${disp}, ${body.length} bytes` });
          expect.soft(res.status(), 'HTTP status').toBe(200);
          expect.soft(body.subarray(0, 5).toString(), 'a PDF file').toBe('%PDF-');
          expect.soft(disp, 'file name with the batch number').toContain(`receipt_${k.batch.padStart(6, '0')}.pdf`);
          await homePage.captureStep(`${level}: batch ${k.batch} report (${body.length} bytes)`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-STL-030', HQ: 'TC-FB-MP-STL-031', Merchant: 'TC-FB-MP-STL-032' })) {
    const companies = level === 'Merchant' ? [{ itemid: C.td04.itemid, name: C.td04.name, mid: C.td04.mid }]
      : [{ itemid: C.td06.itemid, name: C.td06.name, mid: C.td06.mid }, { itemid: '1549', name: T.hqKnown.company, mid: '800019000001579' }];
    test(`Company-scoped settlement list - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        if (level === 'Merchant') {
          await mpStep('Quicklink "View all credit settlements" opens the own company list', async () => {
            await stlList(page);
            const link = page.locator('#dataRow a').filter({ hasText: 'View all credit settlements' }).first();
            await expect.soft(link, 'View all credit settlements').toHaveAttribute('href', new RegExp(`company\\?itemid=${C.td04.itemid}$`));
          });
        }
        for (const co of companies) {
          await mpStep(`${co.name}: only its batches (wide date range, first 5 pages)`, async () => {
            const r = await stlList(page, {}, 5, `/creditSettlement/company?itemid=${co.itemid}`);   // first 5 pages
            expect.soft(await mainText(page), 'header').toContain(`MID: ${co.mid}`);
            const others = r.rows.filter((c) => { const m = c.join(' ').match(/\(([^)]*)\)/); return m && !/^\d+$/.test(m[1]) && m[1] !== co.name; });
            test.info().annotations.push({ type: 'info', description: `${co.name}: ${r.total} batches` });
            expect.soft(others.length, `rows of another company (${others.slice(0, 2).map((c) => c.join(' ')).join(' || ')})`).toBe(0);
            await homePage.captureStep(`${level}: ${co.name} settlements (${r.total})`);
          });
        }
      });
  }
});
