import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { portalDaysAgo, portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { filterOnPage, fullPans, openDenied, rowsWith, searchBox, selectOptions, squash, transactionList } from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Transactions (sheet module TXN). Read-only: lists, searches, filters, details, export, direct URLs.
//   001-003 page elements | 004-006 own scope listed | 007-009 out-of-scope not found | 010-012 out-of-scope URL refused
//   016-018 filters | 019 field validation | 020-022 company / mobile user lists | 023-025 export | 026-028 details
//   032-033 no void at Master / HQ | 039-041 Bill Payment Report filters
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/manageTransactions

const MODULE = 'Manage Transactions';
type Sample = typeof D.td04a | typeof D.td06c;

// The sheet's hierarchy per level (Test Data): in-scope samples, out-of-scope transactions / MIDs / TIDs / itemids
const SCOPE: Record<MerchantLevel, { inScope: Sample[]; outTxn: string[]; outMids: string[]; outTids: string[]; outItemIds: string[]; note: string }> = {
  Master:   { inScope: [D.td04a, D.td06c], outTxn: [D.td07c.txn], outMids: [D.mids.td07, D.mids.td15], outTids: [D.td07c.tid], outItemIds: [],
    note: 'every company linked to the Master (through its HQs TD-05 / TD-06, and directly TD-04)' },
  HQ:       { inScope: [D.td06c], outTxn: [D.td04a.txn, D.td07c.txn], outMids: [D.mids.td04, D.mids.td07, D.mids.td15, D.mids.td17a], outTids: [D.td17bTid, D.td04a.tid, D.td07c.tid], outItemIds: [D.td04a.itemid],
    note: 'only the companies linked to this HQ (TD-05, TD-06)' },
  Merchant: { inScope: [D.td04a], outTxn: [D.td06c.txn, D.td07c.txn], outMids: [D.mids.td05, D.mids.td06, D.mids.td07, D.mids.td15, D.mids.td17a], outTids: [D.td17bTid, D.td06c.tid, D.td07c.tid], outItemIds: [D.td06c.itemid],
    note: 'only its own company (TD-04)' }
};
const detailsUrl = (itemid: string) => `/transaction/viewDetails?itemid=${itemid}&withinRange=true`;
const iCol = (cols: string[], re: RegExp) => cols.findIndex((c) => re.test(c.replace(/\s+/g, '')));

test.describe('Merchant Portal Transactions', { tag: '@transactions' }, () => {

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-001', HQ: 'TC-FB-MP-TXN-002', Merchant: 'TC-FB-MP-TXN-003' })) {
    test(`All Transactions page shows search, filters, columns and export - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/transaction');
        await mpStep('Search box "Transaction ID"; filters MID, TID, Mobile User, Third Party Reference No, Scheme Ref Id; Status; Date (default today)', async () => {
          await expect.soft(page.locator('#search'), 'search box shows "Transaction ID"').toHaveValue('Transaction ID');
          for (const [name, label] of S.txnFilters) {
            await expect.soft(page.locator(`form[name="filterForm"] [name="${name}"]`), `${label} filter`).toBeVisible();
            await expect.soft(page.locator('#rightMainContent'), `label "${label}"`).toContainText(label);
          }
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.txnStatus);
          await expect.soft(page.locator('form[name="filterForm"] [name="from"]'), 'Date from = today').toHaveValue(portalToday());
          await expect.soft(page.locator('form[name="filterForm"] [name="to"]'), 'Date to = today').toHaveValue(portalToday());
          await homePage.captureStep(`${level}: All Transactions (filters)`);
        });
        const s = SCOPE[level].inScope[0];
        await mpStep(`Columns and Export to CSV (list of ${s.date}, the day of ${s.txn})`, async () => {
          const r = await transactionList(page, { from: s.date, to: s.date });
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.txnColumns));
          await expect.soft(page.getByText('Export to CSV', { exact: true }), 'Export to CSV').toBeVisible();
          await homePage.captureStep(`${level}: list ${s.date} - ${r.total} transactions`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-004', HQ: 'TC-FB-MP-TXN-005', Merchant: 'TC-FB-MP-TXN-006' })) {
    const sc = SCOPE[level];
    test(`Transactions: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: '"Total Records equals the count for that scope" needs the expected count from the System Portal: here every listed row is checked against the out-of-scope MIDs / TIDs of the Test Data, and the in-scope samples must be found.',
      impact: 'A record of a company that is neither an in-scope sample nor a listed out-of-scope company is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`Last month's list: no row of an out-of-scope MID / TID (${[...sc.outMids, ...sc.outTids].join(', ')})`, async () => {
          const r = await transactionList(page);
          const companies = [...new Set(r.rows.map((c) => (c[1] ?? '').match(/\(([^)]*)\)\s*$/)?.[1] ?? ''))].filter(Boolean);
          test.info().annotations.push({ type: 'info', description: `${level}: ${r.total} transactions in the last month; companies: ${companies.join(', ') || '(none)'}` });
          for (const v of [...sc.outMids, ...sc.outTids]) expect.soft(rowsWith(r, v).length, `rows of out-of-scope ${v}`).toBe(0);
          await homePage.captureStep(`${level}: last month - ${r.total} transactions`);
        });
        for (const s of sc.inScope) {
          await mpStep(`In-scope sample ${s.txn} (${s.company}) is listed: ${sc.note}`, async () => {
            const found = rowsWith(await searchBox(page, '/transaction', s.txn), s.txn).length > 0;
            const r = await transactionList(page, { from: s.date, to: s.date });
            expect.soft(rowsWith(r, s.txn).length, `${s.txn} listed on ${s.date} (Search box ${found ? 'FINDS it' : 'does not find it either'})`).toBe(1);
            await homePage.captureStep(`${level}: ${s.date} - sample ${s.txn}`);
          });
        }
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-007', HQ: 'TC-FB-MP-TXN-008', Merchant: 'TC-FB-MP-TXN-009' })) {
    const sc = SCOPE[level];
    test(`Transactions: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const txn of sc.outTxn) {
          await mpStep(`Search "${txn}" -> "No record found"`, async () => {
            const r = await searchBox(page, '/transaction', txn);
            expect.soft(r.error, 'no error page').toBe(false);
            expect.soft(rowsWith(r, txn).length, `${txn} not found`).toBe(0);
            expect.soft(r.noRecord, '"No record found"').toBe(true);
            await homePage.captureStep(`${level}: search ${txn}`);
          });
        }
        for (const [name, values] of [['mid', sc.outMids], ['tid', sc.outTids]] as const) {
          for (const v of values) {
            await mpStep(`Filter ${name.toUpperCase()} = ${v} (last month) -> nothing`, async () => {
              const r = await transactionList(page, { [name]: v });
              expect.soft(r.rows.length, `${name} ${v}: rows`).toBe(0);
            });
          }
        }
        await homePage.captureStep(`${level}: out-of-scope filters`);
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-010', HQ: 'TC-FB-MP-TXN-011', Merchant: 'TC-FB-MP-TXN-012' })) {
    const sc = SCOPE[level];
    test(`Transactions: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        test.skip(!sc.outItemIds.length, `No itemid of an out-of-scope transaction for the ${level} level in the Test Data (TD-07c itemid to be noted from the System Portal)`);
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const itemid of sc.outItemIds) {
          for (const path of [detailsUrl(itemid), `/transaction/getItemReceipt?itemid=${itemid}&type=merchant&withinRange=true`]) {
            await mpStep(`${path} -> Access Denied (/issue/401)`, async () => {
              const r = await openDenied(page, path);
              expect.soft(r.denied, `${path}: Access Denied (got ${r.url})`).toBe(true);
              await homePage.captureStep(`${level}: ${path}`);
            });
          }
        }
        const own = sc.inScope[0];
        await mpStep(`Own record ${own.txn} opens normally`, async () => {
          const r = await openDenied(page, detailsUrl(own.itemid));
          expect.soft(r.denied, 'own record not refused').toBe(false);
          await expect.soft(page.locator('#rightMainContent')).toContainText(`Transaction ID: ${own.txn}`);
          await homePage.captureStep(`${level}: own record`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-016', HQ: 'TC-FB-MP-TXN-017', Merchant: 'TC-FB-MP-TXN-018' })) {
    const s = SCOPE[level].inScope[0];
    test(`Transactions: filter by MID, TID, Mobile User, Third Party Ref, Scheme Ref Id, Status and Date - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', gaps: [{
      description: `The sheet's sample is a sale made in the run (TD-11): the read-only sample ${s.txn} (${s.date}) is used instead. A filter whose value is empty on that sale (e.g. Scheme Ref Id) is not run.`,
      impact: 'Filters on values the sample does not have are not checked.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        const day = await transactionList(page, { from: s.date, to: s.date });
        const row = rowsWith(day, s.txn)[0] ?? [];
        expect(row.length, `${s.txn} listed on ${s.date}`).toBeGreaterThan(0);
        const cols = day.columns;
        const tidMid = row[iCol(cols, /^TID/)] ?? '';
        const values: Record<string, string> = {
          tid: tidMid.match(/^(\d+)/)?.[1] ?? '',
          mid: tidMid.match(/\((\d+)/)?.[1] ?? '',
          muid: row[iCol(cols, /^MobileUser/)] ?? '',
          thirdPartyReferenceNo: 'thirdPartyRef' in s ? s.thirdPartyRef : '',
          qrRefId: row[iCol(cols, /^SchemeRef/)] ?? '',
          status: s.status
        };
        for (const [name, v] of Object.entries(values)) {
          if (!v) { test.info().annotations.push({ type: 'info', description: `${name}: the sample has no value, not filtered` }); continue; }
          await mpStep(`Filter ${name} = "${v}" on ${s.date}: ${s.txn} listed, every row matches`, async () => {
            const r = await transactionList(page, { from: s.date, to: s.date, [name]: v });
            expect.soft(rowsWith(r, s.txn).length, `${name}: sample listed`).toBe(1);
            if (name === 'thirdPartyReferenceNo') {
              // the list has no Third Party Ref column (Hazirah 29 Dec): the reference is not in the row text.
              // A reference belongs to one sale, so the row must be that sale and no other.
              expect.soft(r.rows.filter((c) => !c.join(' ').includes(s.txn)).length, `${name}: rows other than ${s.txn}`).toBe(0);
            } else {
              const other = r.rows.filter((c) => !c.join(' ').includes(v));
              expect.soft(other.length, `${name}: rows without "${v}"`).toBe(0);
            }
            await homePage.captureStep(`${level}: filter ${name} = ${v} - ${r.total} rows`);
          });
        }
        await mpStep('Status = Approved + today: every row is Approved', async () => {
          const r = await transactionList(page, { status: 'Approved', from: portalToday(), to: portalToday() });
          const st = iCol(r.columns, /Status/);
          expect.soft(r.rows.filter((c) => !/^Approved/i.test(c[st] ?? '')).length, 'rows not Approved').toBe(0);
          expect.soft(r.error, 'no error page').toBe(false);
          await homePage.captureStep(`${level}: Approved today - ${r.total} rows`);
        });
      });
  }

  test('Transactions: search and filter field validation - Merchant', testCase({ id: 'TC-FB-MP-TXN-019', module: MODULE, priority: 'Low', gaps: [{
    description: 'The Field Registry gives no Max Length for these fields (the page sets none), so no length is checked. % as a wildcard (SR-06) waits for the Search Standard rule to be confirmed.',
    impact: 'Length limits and the % wildcard are not checked here.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      const special = `'"<>`;
      for (const [name, label] of S.txnFilters) {
        await mpStep(`${label}: ${special} is plain text (no error page, no rows)`, async () => {
          const r = await transactionList(page, { [name]: special });
          expect.soft(r.error, `${label}: no error page`).toBe(false);
          expect.soft(r.rows.length, `${label}: no rows`).toBe(0);
        });
      }
      await mpStep(`Search box: ${special} is plain text`, async () => {
        const r = await searchBox(page, '/transaction', special);
        expect.soft(r.error, 'no error page').toBe(false);
        expect.soft(r.rows.length, 'no rows').toBe(0);
      });
      await mpStep('Status options as the Field Registry; dates picker-only (read-only)', async () => {
        await page.goto('/transaction');
        expect.soft(await selectOptions(page, 'status')).toEqual(S.txnStatus);
        for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `${n} read-only`).toHaveAttribute('readonly', /.*/);
        await homePage.captureStep('Merchant: field validation');
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-020', HQ: 'TC-FB-MP-TXN-021', Merchant: 'TC-FB-MP-TXN-022' })) {
    const company = level === 'Merchant' ? { itemid: D.companies.td04, sample: D.td04a, name: D.td04a.company } : { itemid: D.companies.td06, sample: D.td06c, name: D.td06c.company };
    const mu = level === 'Merchant' ? D.mobileUsers.td08 : D.mobileUsers.td06a;
    test(`Company- and mobile-user-scoped transaction lists - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`/transaction/company?itemid=${company.itemid} (${company.name}) on ${company.sample.date}: only that company, same filters and columns`, async () => {
          await page.goto(`/transaction/company?itemid=${company.itemid}`);
          await expect.soft(page.locator('#rightMainContent')).toContainText(`Company: ${company.name}`);
          for (const [name] of S.txnFilters) await expect.soft(page.locator(`form[name="filterForm"] [name="${name}"]`), `${name} filter`).toBeVisible();
          const r = await filterOnPage(page, { from: company.sample.date, to: company.sample.date });
          expect.soft(rowsWith(r, company.sample.txn).length, `${company.sample.txn} listed`).toBe(1);
          expect.soft(r.rows.filter((c) => !c.join(' ').includes(company.name)).length, `rows of another company`).toBe(0);
          if (r.rows.length) expect.soft(squash(r.columns), 'columns').toEqual(squash(S.txnColumns));
          await homePage.captureStep(`${level}: ${company.name} transactions`);
        });
        await mpStep(`/transaction/mobileUser?itemid=${mu.itemid} (${mu.id}) last month: only that mobile user`, async () => {
          await page.goto(`/transaction/mobileUser?itemid=${mu.itemid}`);
          const r = await filterOnPage(page, { from: portalDaysAgo(S.monthDays), to: portalToday() });
          // this older page names the column "TID (Mobile User ID)" (All Transactions: "Mobile User"), value "10000841 (fpndps1)"
          const col = iCol(r.columns, /MobileUser/);
          if (r.rows.length) expect.soft(col, 'Mobile User column found').toBeGreaterThanOrEqual(0);   // no rows: no table
          const muOf = (cell: string) => (cell.match(/\(([^)]+)\)/)?.[1] ?? cell).trim();
          expect.soft(r.rows.filter((c) => muOf(c[col] ?? '') !== mu.id).map((c) => c[col]), `rows of another mobile user`).toEqual([]);
          expect.soft(r.error, 'no error page').toBe(false);
          test.info().annotations.push({ type: 'info', description: `${level}: ${mu.id} has ${r.total} transactions in the last month` });
          await homePage.captureStep(`${level}: ${mu.id} transactions`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-023', HQ: 'TC-FB-MP-TXN-024', Merchant: 'TC-FB-MP-TXN-025' })) {
    const s = SCOPE[level].inScope[0];
    // Export to CSV does NOT download: it EMAILS the list to the company authoriser ("Transaction List has been successfully
    // sent to <email>", 24 Dec 2026). So the test never clicks it: the button is checked, the file is a human check.
    test(`Transaction export holds the filtered rows with masked card data - ${level}`, testCase({ id, module: MODULE, priority: 'High', manual: [{
      title: `Transaction export (${level}): CSV content`,
      reason: 'Export to CSV emails the list to the company authoriser instead of downloading it; the automation does not click it, so no email is sent to a real person on every run.',
      handling: 'Click Export to CSV on a filtered list, open the email in the authoriser\'s mailbox and check: only the listed rows, Scheme Ref Id and Reference columns, PAN masked.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        let r = await transactionList(page);
        if (!r.rows.length) r = await transactionList(page, { from: s.date, to: s.date });
        await mpStep('Export to CSV shown on the filtered list (not clicked: it emails the list)', async () => {
          expect.soft(r.rows.length, 'rows listed (Export is shown only with rows)').toBeGreaterThan(0);
          const ex = page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }).first();
          await expect.soft(ex, 'Export to CSV').toBeVisible();
          await expect.soft(ex, 'Export opens the send pop-up').toHaveAttribute('href', /exportCSV/);
          await homePage.captureStep(`${level}: list with Export to CSV (${r.total} rows)`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-026', HQ: 'TC-FB-MP-TXN-027', Merchant: 'TC-FB-MP-TXN-028' })) {
    const s = SCOPE[level].inScope[0];
    test(`Transaction Details shows all fields with masked card data - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, transactionDetailsPage: td }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(detailsUrl(s.itemid));
        await mpStep(`Header "Transaction ID: ${s.txn}" and "Transaction Date / Time: dd Mon yyyy / hh:mm:ss"`, async () => {
          await expect.soft(td.content).toContainText(`Transaction ID: ${s.txn}`);
          await expect.soft(td.content).toContainText(/Transaction Date \/ Time:\s*\d{2} \w{3} \d{4} \/ \d{2}:\d{2}:\d{2}/);
        });
        await mpStep('Every field of the Field Registry; PAN first 6 / last 4; expiry xx/xx', async () => {
          const text = ((await td.content.textContent()) ?? '').replace(/\s+/g, ' ');   // sections are collapsed: textContent, not innerText
          for (const l of S.txnDetailLabels) expect.soft(text, `label "${l}"`).toContain(l);
          const v = await td.values(S.txnDetailLabels);
          // value = first word after the label (the next leaf may be another label not in the list, e.g. "PAN Sequence")
          const pan = (v['Primary Account No.(PAN)'] ?? '').split(' ')[0];
          const expiry = (v['Expiry Date'] ?? '').split(' ')[0];
          test.info().annotations.push({ type: 'info', description: `PAN shown "${pan}", Expiry "${expiry}"` });
          if (pan) expect.soft(pan, 'PAN first 6 / last 4, rest masked').toMatch(/^\d{6}[*xX•]+\d{4}$/);
          if (expiry) expect.soft(expiry, 'expiry masked').toMatch(/^[xX*]{2}\/[xX*]{2}$/);
          expect.soft(fullPans(pan), 'no full PAN').toEqual([]);
        });
        await mpStep('Merchant / Customer Receipt (PDF)', async () => {
          await expect.soft(page.getByRole('link', { name: 'Merchant Receipt (PDF)' })).toBeVisible();
          await expect.soft(page.getByRole('link', { name: 'Customer Receipt (PDF)' })).toBeVisible();
          await td.captureStep(`${level}: Transaction Details ${s.txn}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-TXN-032', HQ: 'TC-FB-MP-TXN-033' } as Record<MerchantLevel, string>)) {
    const s = SCOPE[level].inScope[0];
    test(`Void Payment Now shown only at merchant level on an unsettled sale - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: [{
      description: 'The sheet also opens an approved unsettled sale (TD-11, made in the run): only the read-only settled sample is opened here.',
      impact: 'The void button on an unsettled sale at this level is not checked until a TD-11 sale exists.'
    }] }),
      async ({ page, loginPage, consolePage, transactionDetailsPage: td }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`${s.txn} (${s.status}): no "Void Payment Now"`, async () => {
          await page.goto(detailsUrl(s.itemid));
          await expect.soft(td.voidPaymentNow).toHaveCount(0);
          await td.captureStep(`${level}: details without Void`);
        });
        await mpStep(`/transaction/void?itemid=${s.itemid} opened directly is refused`, async () => {
          const r = await td.openVoidUrl(s.itemid);
          expect.soft(r.result, `void page: ${r.text.slice(0, 120)}`).toBe('refused');
          await td.captureStep(`${level}: void URL`);
        });
      });
  }

  for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-TXN-039', HQ: 'TC-FB-MP-TXN-040', Merchant: 'TC-FB-MP-TXN-041' })) {
    test(`Bill Payment Report filters - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/transaction/billPaymentBatchList');
        await mpStep(profile.allCompanies ? 'Business Name, MID, Status, Date from / to' : 'Status and Date only (no Business Name / MID)', async () => {
          for (const n of ['businessName', 'mid']) await expect.soft(page.locator(`[name="${n}"]`), `${n} ${profile.allCompanies ? 'shown' : 'not shown'}`).toHaveCount(profile.allCompanies ? 1 : 0);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.billStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`[name="${n}"]`).first(), `${n} = today`).toHaveValue(portalToday());
          await homePage.captureStep(`${level}: Bill Payment Report`);
        });
        await mpStep('Date range limited to one month: picking From sets the latest To at one month later (the page\'s date picker)', async () => {
          const from = portalDaysAgo(40);
          const maxTo = await page.evaluate((d) => {
            const $ = (window as unknown as { jQuery: (s: string) => { datepicker: (...a: unknown[]) => unknown; 0: Element } }).jQuery;
            const f = $('.datepickFrom');
            f.datepicker('setDate', d);
            const onSelect = f.datepicker('option', 'onSelect') as ((this: Element, x: string) => void) | null;
            if (onSelect) onSelect.call(f[0], d);
            const m = $('.datepickTo').datepicker('option', 'maxDate') as Date | string | null;
            return m ? new Date(m as string).toISOString() : '';
          }, from);
          const days = maxTo ? Math.round((new Date(maxTo).getTime() - new Date(from).getTime()) / 86_400_000) : -1;
          test.info().annotations.push({ type: 'info', description: `From ${from}: latest To allowed ${maxTo || '(no limit)'} = ${days} days` });
          expect.soft(days, 'latest To within one month of From').toBeGreaterThan(0);
          expect.soft(days, 'latest To within one month of From').toBeLessThanOrEqual(31);
          await homePage.captureStep(`${level}: date range rule`);
        });
      });
  }
});

