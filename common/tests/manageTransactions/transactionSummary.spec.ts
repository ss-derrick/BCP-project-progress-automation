import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { knownTransactionFor } from '../../testdata/knownTransactions';
import { checkFormAgainstRegistry, fieldRegistry } from '../../utils/fieldRegistry';
import { portalDaysAgo, portalToday } from '../../utils/portalDate';
import { runSearchStandard } from '../../utils/searchStandard';
import { sheetTestsFor } from '../../testdata/sheetTests';

// TXN-021: special characters typed in the search box (as TC-COMP-514)
const SPECIALS = `'"<>%`;

// Manage Transactions > Transaction Summary - SHARED: runs on APH and Fassbayar.
// Read-only: searches and views an existing transaction. Never voids it.
// Test data: the NEWEST transaction of today (the list opens on today), so it is not archived yet
// (APH shows archived transaction details only 22:00 - 06:00). None today -> the known transaction of
// the environment (common/testdata/knownTransactions.ts); archived -> Human action (time window).
// Run only this submodule:  npx playwright test --grep @transaction-summary

const MODULE = 'Manage Transactions';
// Tests that only one portal's sheet has (Kai Wen, 10 Dec 2026: Fassbayar TXN-007): skip on the other portal
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

test.describe('Manage Transactions > Transaction Summary', { tag: '@transaction-summary' }, () => {

  test.beforeEach(async ({ loginPage, consolePage, transactionSummaryPage }) => {
    await loginAs({ loginPage, consolePage });
    await test.step('Open Manage Transactions > Transaction Summary', async () => {
      await transactionSummaryPage.open();
    });
  });

  test(
    'Search a transaction by Transaction ID and view its details',
    testCase({ id: 'TC-TRX-001', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {

      // Test data: today's newest transaction, else the environment's known one
      const known = knownTransactionFor(ENV_NAME);
      let trxId = await transactionSummaryPage.newestTransactionId();
      if (trxId) {
        test.info().annotations.push({ type: 'test data', description: `Newest transaction of today: ${trxId}` });
      } else {
        test.skip(!known, `No transaction today and no known transaction for ${ENV_NAME} (common/testdata/knownTransactions.ts)`);
        trxId = known!.trxId;
      }
      let status = '';

      // Content: search the Transaction ID
      await test.step(`Search Transaction ID ${trxId}`, async () => {
        await transactionSummaryPage.search(trxId);
      });

      // Validation: exactly this transaction comes back
      await test.step('Verify exactly this transaction is returned', async () => {
        expect(await transactionSummaryPage.getTotalRecords(), 'Total Records').toBe(1);

        const row = transactionSummaryPage.row(trxId);
        await expect(row).toHaveCount(1);

        const shown = await transactionSummaryPage.readRow(row);
        expect(shown['Transaction ID'], 'Transaction ID').toBe(trxId);
        status = shown['Status'];
        expect(status, 'Status shown').not.toBe('');
        if (trxId === known?.trxId) expect(status, 'Status').toBe(known.status);

        await transactionSummaryPage.captureScreen(`Search result - ${trxId} (${status})`);
      });

      // Content: View Details
      await test.step('Open View Details', async () => {
        const opened = await transactionSummaryPage.openDetails(transactionSummaryPage.row(trxId));
        if (opened === 'archive') {
          await transactionSummaryPage.captureScreen('Archive hours message');
          test.skip(true, `Human action required: transaction ${trxId} is archived; its details can only be viewed 22:00 - 06:00`);
        }
      });

      // Validation: the details page is this transaction, Payment Status Approved
      await test.step('Verify the transaction details', async () => {
        await transactionDetailsPage.verifyOpenedFor(trxId);
        await transactionDetailsPage.verifyPaymentStatus(status);
        await transactionDetailsPage.captureScreen(`Transaction details - ${trxId}`);
      });
    }
  );

  // ---------- Sheet TXN-001 / 002 / 003 (APH + Fassbayar sheets, same cases; Kai Wen 7 Dec 2026) ----------
  // Dry run 7 Dec 2026 on both portals (explore/scan/transactionDateWindow.scan.ts): one read-only Date box,
  // today lists today's sales, an older date shows "No record found" or the archive-hours message.

  test(
    'Transaction Summary shows search, single date, columns and export',
    testCase({ id: 'TC-TRX-002', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage }) => {
      // Data-driven from THIS portal's workbook: Field Registry SCR-TXN-S01 (common/utils/fieldRegistry.ts)
      const reg = fieldRegistry('SCR-TXN-S01');
      test.skip(!reg, `No Field Registry SCR-TXN-S01 for ${ENV_NAME} (workbook not on this PC)`);
      test.skip(!(await transactionSummaryPage.rows.count()),
        'Human action required: no transaction today, so the columns and row links are not shown (sheet TD-16 live dates)');

      await test.step('Every Field Registry row of SCR-TXN-S01 is on the page', async () => {
        const rows = reg!.rows.map((r) => ({
          ...r,
          // the Date default is "today" (sheet: APH the capture date "19 Nov 2026", Fassbayar "{today}")
          default: /input/i.test(r.type) && /^(\{today\}|\d{1,2} \w{3} \d{4})$/i.test(r.default.trim()) ? portalToday() : r.default,
          // a two-line header ("Transaction Type" over "Status", Fassbayar) is written "Transaction Type / Status" in
          // the sheet; the page joins its two lines with no space ("Transaction TypeStatus", like "Date/" + "Time")
          ...(/column/i.test(r.type) && /\s\/\s/.test(r.label) ? { label: r.label.replace(/\s+\/\s+/g, ''), locator: '' } : {})
        }));
        const bad = await checkFormAgainstRegistry(transactionSummaryPage.content, reg!, rows);
        await transactionSummaryPage.captureScreen('Transaction Summary - search, Date, columns, Export to CSV');
        expect(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`),
          'Field Registry rows that differ from the page').toEqual([]);
      });

      await test.step('One Date box only: no MID / TID / status / amount filters', async () => {
        await expect(transactionSummaryPage.dateBox, 'one Date box').toHaveCount(1);
        expect(await transactionSummaryPage.otherFilters(), 'other filters next to the Date box').toEqual([]);
      });
    }
  );

  test(
    'Listing for today reads live data',
    testCase({ id: 'TC-TRX-003', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage }) => {
      await test.step(`Date = today (${portalToday()}) -> Search`, async () => {
        await transactionSummaryPage.searchDate(new Date());
      });

      await test.step("Today's transactions are listed", async () => {
        const dates = await transactionSummaryPage.rowDates();
        await transactionSummaryPage.captureScreen(`Transactions of today (${dates.length} on the page)`);
        test.skip(!dates.length, `Human action required: no transaction today on ${ENV_NAME} (sheet TD-16 live dates); ` +
          `the page shows "${await transactionSummaryPage.listMessageText()}"`);
        expect(await transactionSummaryPage.getTotalRecords(), 'Total Records').toBeGreaterThanOrEqual(dates.length);
        expect(dates.filter((d) => d !== portalToday()), `rows not dated today (${portalToday()})`).toEqual([]);
      });
    }
  );

  test(
    "Only today's transactions can be searched (1-day window)",
    testCase({ id: 'TC-TRX-004', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage }) => {
      // The archive opens at night (APH 22:00 - 06:00, Fassbayar 00:00 - 06:00): older data is then shown on purpose
      const hour = new Date().getHours();
      test.skip(hour >= 22 || hour < 6, 'Human action required: run between 06:00 and 22:00 (archive hours open older data at night)');
      const found: string[] = [];

      await test.step('1. Date = today -> Search: only today\'s sales', async () => {
        await transactionSummaryPage.searchDate(new Date());
        const dates = await transactionSummaryPage.rowDates();
        expect(dates.filter((d) => d !== portalToday()), `rows not dated today (${portalToday()})`).toEqual([]);
        await transactionSummaryPage.captureScreen(`Step 1 - today: ${dates.length} transaction(s)`);
      });

      // Kai Wen 8 Dec 2026: follow the portal, remark. APH lists yesterday's sales in the day (8 Dec: 07 Dec, 1 row);
      // the sheet expects no older data, so rows here are a finding, not a fail. Rows must still be yesterday's only.
      await test.step(`2. Date = yesterday (${portalDaysAgo(1)}) -> Search`, async () => {
        await transactionSummaryPage.searchDate(new Date(Date.now() - 86_400_000));
        const dates = await transactionSummaryPage.rowDates();
        const message = await transactionSummaryPage.listMessageText();
        await transactionSummaryPage.captureScreen(`Step 2 - yesterday: ${dates.length ? `${dates.length} transaction(s)` : `"${message}"`}`);
        expect(dates.filter((d) => d !== portalDaysAgo(1)), `rows not dated yesterday (${portalDaysAgo(1)})`).toEqual([]);
        found.push(dates.length
          ? `Step 2: Date = yesterday (${portalDaysAgo(1)}) lists ${dates.length} transaction(s) on this page (Total Records ${await transactionSummaryPage.getTotalRecords()}); the sheet expects no older data. Kai Wen 8 Dec 2026: follow the portal`
          : `Step 2 (yesterday ${portalDaysAgo(1)}): "${message || '(no message)'}"`);
      });

      // Step 3: yesterday's list is empty in the day, so the older ID is the environment's known transaction
      const known = knownTransactionFor(ENV_NAME);
      if (known) {
        await test.step(`3. Search an older Transaction ID (${known.trxId}) in the search box`, async () => {
          await transactionSummaryPage.search(known.trxId);
          const total = await transactionSummaryPage.getTotalRecords();
          await transactionSummaryPage.captureScreen(`Step 3 - older ID ${known.trxId}: Total Records ${total}`);
          // Kai Wen 7 Dec 2026: follow the portal, remark (the sheet expects no older data here)
          found.push(total
            ? `Step 3: older Transaction ID ${known.trxId} IS found by the search box (${total} row); the sheet expects no older data. Kai Wen 7 Dec 2026: follow the portal`
            : `Step 3: older Transaction ID ${known.trxId}: not found ("${await transactionSummaryPage.listMessageText()}")`);
        });
      } else {
        found.push(`Step 3 not run: no known older transaction for ${ENV_NAME} (common/testdata/knownTransactions.ts)`);
      }
      test.info().annotations.push({ type: 'finding', description: found.join('; ') });
    }
  );

  // Sheet TXN-004: TD-06 reference company (READ ONLY) and one of its mobile users -> "View Transactions"
  test(
    'Company and mobile user views list only their transactions',
    testCase({ id: 'TC-TRX-005', module: MODULE, priority: 'Medium' }),
    async ({ companyDetailsPage, mobileUsersPage, transactionSummaryPage }) => {
      const ref = PORTAL_PROFILE.mobileUsers.refCompany;
      const found: string[] = [];
      let listed = 0;

      await test.step(`1. Company Details of ${ref.name} (${ref.mid}) -> View Transactions`, async () => {
        await companyDetailsPage.openFor(ref.mid);
        await transactionSummaryPage.openViewTransactions();
        expect(transactionSummaryPage.page.url(), 'company view URL').toMatch(/\/transaction\/company\?itemid=\d+/);
        const viewing = await transactionSummaryPage.viewingText();
        expect(viewing.toLowerCase(), '"You are currently viewing" names the company').toContain(ref.name.toLowerCase());
        const rows = await transactionSummaryPage.rows.count();
        listed += rows;
        await transactionSummaryPage.captureScreen(`Step 1 - company view "${viewing}": ${rows} transaction(s)`);
        if (rows) {
          expect(await transactionSummaryPage.headers(), 'company view columns').toContainEqual(expect.stringMatching(/TID\s*\(\s*Mobile User ID\s*\)/i));
        } else {
          found.push(`Step 1: company view "${viewing}" - "${await transactionSummaryPage.listMessageText()}"`);
        }
      });

      await test.step(`2. A mobile user of ${ref.mid} -> View Transactions`, async () => {
        const users = await mobileUsersPage.usersOf(ref.mid);
        const muid = users[0]?.['Mobile User ID'] ?? '';
        test.skip(!muid, `Human action required: ${ref.name} (${ref.mid}) has no mobile user (sheet TD-06)`);
        await mobileUsersPage.openDetails(muid);
        await transactionSummaryPage.openViewTransactions();
        expect(transactionSummaryPage.page.url(), 'mobile user view URL').toMatch(/\/transaction\/mobileUser\?itemid=\d+/);
        const viewing = await transactionSummaryPage.viewingText();
        const rows = await transactionSummaryPage.rows.count();
        listed += rows;
        await transactionSummaryPage.captureScreen(`Step 2 - mobile user ${muid} view "${viewing}": ${rows} transaction(s)`);
        // The page header names the company MID (APH scan 8 Dec 2026), not the user: the user is checked in the rows
        expect(viewing, '"You are currently viewing" names the MID or the mobile user').toMatch(new RegExp(`${ref.mid}|${muid}`, 'i'));
        if (rows) {
          const tids = await transactionSummaryPage.columnValues(/TID|Mobile User/i);
          expect(tids.filter((t) => !t.toLowerCase().includes(muid.toLowerCase())), `rows of other users than ${muid}`).toEqual([]);
        } else {
          found.push(`Step 2: mobile user ${muid} view "${viewing}" - "${await transactionSummaryPage.listMessageText()}"`);
        }
      });

      if (found.length) test.info().annotations.push({ type: 'finding', description: found.join('; ') });
      test.skip(!listed, `Human action required: no transaction today for ${ref.name} (${ref.mid}); both views open, ` +
        'columns / own-rows-only not checked (needs a sale on TD-06 today)');
    }
  );

  // Sheet TXN-005 (PCI): today's listing and its page SOURCE carry no full card number, cardholder name or expiry
  test(
    'Listing does not show full PAN, cardholder name or expiry',
    testCase({ id: 'TC-TRX-006', module: MODULE, priority: 'High' }),
    async ({ transactionSummaryPage }) => {
      await test.step(`1. Date = today (${portalToday()}) -> Search`, async () => {
        await transactionSummaryPage.searchDate(new Date());
      });
      const rows = await transactionSummaryPage.rows.count();
      await transactionSummaryPage.captureScreen(`Today's listing: ${rows} transaction(s)`);
      test.skip(!rows, `Human action required: no card transaction today on ${ENV_NAME}; ` +
        `the page shows "${await transactionSummaryPage.listMessageText()}"`);

      await test.step('2. Inspect the rows and the page source', async () => {
        expect(await transactionSummaryPage.cardDataInSource(), 'card data in the listing / page source').toEqual([]);
      });
    }
  );

  // Sheet TXN-021 (Tier R, Negative): search / filter field validation, data-driven from the Field Registry (SCR-TXN-S01:
  // FR-TXN-S01-002 search box, FR-TXN-S01-004 Date), repeated on the company / mobile user views (Date only there).
  test(
    'All Transactions: search and filter field validation',
    testCase({ id: 'TC-TRX-015', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage: trx, companyDetailsPage, mobileUsersPage }) => {
      test.setTimeout(5 * 60_000);
      const reg = fieldRegistry('SCR-TXN-S01');
      test.skip(!reg, `No Field Registry SCR-TXN-S01 for ${ENV_NAME} (workbook not on this PC)`);
      const fields = reg!.rows.filter((r) => /input/i.test(r.type));
      const findings: string[] = [];

      await test.step('1. Placeholder, maxlength and default as in the Field Registry', async () => {
        const rows = fields.map((r) => ({ ...r,
          default: /^(\{today\}|\d{1,2} \w{3} \d{4})$/i.test(r.default.trim()) ? portalToday() : r.default }));
        const bad = await checkFormAgainstRegistry(trx.content, reg!, rows);
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`), 'Field Registry').toEqual([]);
        findings.push(`search box maxlength: sheet "${fields.find((r) => r.id === 'search')?.maxlength || '-'}", page "${await trx.searchInput.getAttribute('maxlength') ?? 'none'}"`);
        await trx.captureScreen('Transaction Summary - search box and Date');
      });

      const max = Number(fields.find((r) => r.id === 'search' || r.name === 'search')?.maxlength || (await trx.searchInput.getAttribute('maxlength')) || 0);
      for (const [label, value] of [[`Max Length + 1 (${max ? max + 1 : 'no maxlength: 101'} characters)`, '9'.repeat(max ? max + 1 : 101)], [`special characters ${SPECIALS}`, SPECIALS]] as const) {
        await test.step(`2. Search with ${label}: no error page, no extra rows`, async () => {
          await trx.searchRaw(value);
          const err = await trx.isErrorPage();
          if (max && value.length > max) expect.soft((await trx.searchInput.inputValue()).length, `search box keeps at most ${max} characters`).toBeLessThanOrEqual(max);
          expect.soft(err, `search ${label}: no error page`).toBe(false);
          if (!err) expect.soft(await trx.rows.count(), `search ${label}: no rows`).toBe(0);
          await trx.captureScreen(`Search ${label}: ${err ? 'ERROR PAGE' : `${await trx.rows.count()} rows, "${await trx.listMessageText()}"`}`);
        });
      }

      await test.step('3. Dropdowns: options as in the Field Registry', async () => {
        const selects = fields.filter((r) => /select/i.test(r.control));
        findings.push(selects.length ? `dropdowns: ${selects.map((r) => r.label).join(', ')}` : 'no dropdown on this screen (Field Registry SCR-TXN-S01)');
      });

      await test.step('4. Date picker only (read-only box) on the listing, the company view and the mobile user view', async () => {
        await trx.page.goto('/transaction/list');
        await expect.soft(trx.dateBox, 'listing Date box: picker only').not.toBeEditable();
        const ref = PORTAL_PROFILE.mobileUsers.refCompany;
        await companyDetailsPage.openFor(ref.mid);
        await trx.openViewTransactions();
        await expect.soft(trx.page.locator('input.filterDate').first(), 'company view Date box: picker only').not.toBeEditable();
        await expect.soft(trx.page.locator('input.filterDate').first(), 'company view Date default today').toHaveValue(portalToday());
        await trx.captureScreen('Company view - Date box');
        const muid = (await mobileUsersPage.usersOf(ref.mid))[0]?.['Mobile User ID'] ?? '';
        if (muid) {
          await mobileUsersPage.openDetails(muid);
          await trx.openViewTransactions();
          await expect.soft(trx.page.locator('input.filterDate').first(), 'mobile user view Date box: picker only').not.toBeEditable();
          await trx.captureScreen(`Mobile user ${muid} view - Date box`);
        } else findings.push(`no mobile user of ${ref.mid}: mobile user view not checked`);
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet TXN-022 (Tier R, Negative): the Search Standard (SR-01 ... SR-07) on the Transaction ID search box, with one
  // known transaction: today's newest, else yesterday's, else the environment's known one (common/utils/searchStandard.ts)
  test(
    'All Transactions: search behaviour (Search Standard SR-01 ... SR-07)',
    testCase({ id: 'TC-TRX-016', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage: trx }) => {
      test.setTimeout(8 * 60_000);
      let record = await trx.newestTransactionId();
      if (!record) { await trx.searchDate(new Date(Date.now() - 86_400_000)); record = await trx.newestTransactionId(); }
      if (!record) record = knownTransactionFor(ENV_NAME)?.trxId ?? '';
      test.skip(!record, `Human action required: no transaction to search for on ${ENV_NAME} (sheet TD-16a)`);
      test.info().annotations.push({ type: 'test data', description: `Known record: Transaction ID ${record}` });

      const checks = await runSearchStandard({
        search: (value) => trx.searchRaw(value),
        read: async (rec) => ({
          rows: await trx.rows.count(),
          hasRecord: (await trx.row(rec).count()) > 0,
          errorPage: await trx.isErrorPage(),
          message: await trx.listMessageText()
        })
      }, record, { noMatch: '99999999999999999999' });
      await trx.captureScreen('Search Standard - last search');
      // Kai Wen 8 Dec 2026: the portal's Transaction ID search is EXACT match (the sheet's Search Standard tab also notes
      // "Exact match; not trimmed" for this listing): rules it does not meet are a FINDING, not a failure. Only an error
      // page fails the test.
      const diffs = checks.filter((c) => !c.ok);
      test.info().annotations.push({ type: 'finding', description:
        `Search Standard: ${checks.length - diffs.length}/${checks.length} rules as the sheet; portal works as exact match. ` +
        checks.map((c) => `${c.ok ? 'OK' : 'DIFF'} ${c.rule} ${c.value}: expected ${c.expected}, portal ${c.actual}`).join('; ') });
      expect(checks.filter((c) => c.actual === 'ERROR PAGE').map((c) => `${c.rule} ${c.value}`), 'searches that end on an error page').toEqual([]);
    }
  );

  // Fassbayar sheet TXN-007 (Tier R, Positive, SSR-330; Kai Wen 10 Dec 2026, dry run explore/scan/txnFbCases.scan.ts):
  // the listing's "Scheme Ref Id" column and the details label show the value; the CSV export has the column; the
  // search box searches by Transaction ID only, so the Scheme Ref Id gives "No record found" (QA Lead 9 Dec), and the
  // filter form has no Scheme Ref Id filter. Test data: the newest sale with a Scheme Ref Id (QR sales have one) of
  // the last 14 days. Read-only (Export to CSV downloads the day's list).
  test(
    'Scheme Ref Id is shown but is not a search criterion (SSR-330)',
    testCase({ id: 'TC-TRX-018', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage: trx, transactionDetailsPage: details }) => {
      inThisSheet('TC-TRX-018');
      test.setTimeout(6 * 60_000);
      const idOf = (r: Record<string, string>) => (r[Object.keys(r).find((h) => h.startsWith('Transaction ID')) ?? ''] ?? '').split(/\s+/)[0];
      let sale: Record<string, string> | undefined;
      let day = new Date();

      await test.step('1. Find a sale with a Scheme Ref Id in the listing (newest first, last 14 days)', async () => {
        // Kai Wen 14 Dec 2026: follow the Fassbayar portal - a day with no sale shows only "No record found" (no table, so no
        // columns; run 11 Dec 6:07 AM failed on that). The columns are checked on the first day that lists rows.
        let columnsChecked = false;
        for (let d = 0; d < 14 && !sale; d++) {
          day = new Date(Date.now() - d * 86_400_000);
          await trx.searchDate(day);
          if (!columnsChecked && (await trx.rows.count()) > 0) {
            expect.soft(await trx.headers(), `listing columns (${day.toDateString()})`).toContain('Scheme Ref Id');
            columnsChecked = true;
          }
          for (const r of await trx.rows.all()) {
            const row = await trx.readRow(r);
            const ref = (row['Scheme Ref Id'] ?? '').trim();
            if (ref && ref !== '-') { sale = row; break; }
          }
        }
        test.skip(!sale, 'Human action required: no sale with a Scheme Ref Id in the last 14 days (make a QR sale, sheet TD-16c)');
        test.info().annotations.push({ type: 'test data', description: `Sale ${idOf(sale!)} of ${sale!['Date/ Time'] ?? ''}, Scheme Ref Id ${sale!['Scheme Ref Id']}` });
        await trx.captureScreen(`Listing: Scheme Ref Id ${sale!['Scheme Ref Id']} of ${idOf(sale!)}`);
      });
      const trxId = idOf(sale!);
      const ref = sale!['Scheme Ref Id'].trim();

      await test.step('2. Scheme Ref Id in the Transaction ID search box: "No record found" (search is by Transaction ID only)', async () => {
        await trx.searchRaw(ref);
        expect.soft(await trx.isErrorPage(), 'no error page').toBe(false);
        expect.soft(await trx.rows.count(), `search "${ref}": rows listed`).toBe(0);
        expect.soft(await trx.content.innerText(), 'message').toMatch(/No record found/i);
        await trx.captureScreen(`Search by Scheme Ref Id ${ref}: no record`);
        expect.soft((await trx.otherFilters()).filter((f) => /scheme/i.test(f)), 'a Scheme Ref Id filter').toEqual([]);
      });

      await test.step(`3. Details of ${trxId}: label "Scheme Ref Id" with the value`, async () => {
        expect(await trx.openDetailsOf(trxId), `details of ${trxId} open`).toBe('details');
        // the sections are collapsed (innerText hides them, run 10 Dec): read the label from the page source text
        expect.soft((await details.content.textContent()) ?? '', 'details label').toMatch(/Scheme Ref Id/);
        expect.soft((await details.values(['Scheme Ref Id']))['Scheme Ref Id'] ?? '', 'details value').toContain(ref);
        await details.captureScreen(`Details of ${trxId}: Scheme Ref Id ${ref}`);
      });

      await test.step('4. Export to CSV of that day: the file has a "Scheme Ref Id" column', async () => {
        await trx.page.goto('/transaction/list', { waitUntil: 'load' });
        await trx.searchDate(day);
        const csv = await trx.exportCsv();
        const header = csv.text.split(/\r?\n/)[0];
        expect.soft(header, `${csv.file} header`).toMatch(/"?Scheme Ref Id"?/);
        // dry run 10 Dec: the file held only today's rows, not the picked day's: noted, not failed (sheet asks for the column)
        if (!csv.text.includes(ref)) test.info().annotations.push({ type: 'finding', description: `Export to CSV after picking ${day.toDateString()}: ${csv.file} does not hold sale ${trxId} (Scheme Ref Id ${ref}); ${csv.text.split(/\r?\n/).filter(Boolean).length - 1} data row(s)` });
      });
    }
  );
});
