import { test, expect } from '../../fixtures/pages';
import { testCase } from '../../../common/utils/testCase';
import { loginAs } from '../../../common/flows/loginFlow';
import { ENV_NAME } from '../../../portals.config';
import { knownBillPaymentFor } from '../../../common/testdata/knownBillPayments';
import { checkFormAgainstRegistry, fieldRegistry } from '../../../common/utils/fieldRegistry';
import { portalDate } from '../../../common/pages/AdministratorPage';

// FASSBAYAR ONLY - Manage Transactions > Bill Payment Report.
// APH has no Bill Payment Report, so this spec is in fassbayar/tests and only
// runs when ENV_NAME is a Fassbayar environment.
// Read-only: search + view details.
// Run only this submodule:  $env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep @bill-payment-report

const MODULE = 'Manage Transactions';

test.describe('Manage Transactions > Bill Payment Report', { tag: ['@fassbayar', '@bill-payment-report'] }, () => {

  test.beforeEach(async ({ loginPage, consolePage, billPaymentReportPage }) => {
    await loginAs({ loginPage, consolePage });
    await test.step('Open Manage Transactions > Bill Payment Report', async () => {
      await billPaymentReportPage.open();
    });
  });

  test(
    'Search a bill payment by Business Name and date range, and view its details',
    testCase({ id: 'TC-BILL-001', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ billPaymentReportPage, billPaymentDetailsPage }) => {

      const bill = knownBillPaymentFor(ENV_NAME);
      test.skip(!bill, `No known bill payment for ${ENV_NAME} (common/testdata/knownBillPayments.ts)`);
      const { businessName, mid, from, to, status, dateTime, batchNo } = bill!;

      // Content: Business Name + Date from / to, Search
      await test.step(`Search Business Name ${businessName}, Date ${from} to ${to}`, async () => {
        await billPaymentReportPage.search({ businessName, from, to });
      });

      // Validation: the bill payment is returned with its data
      await test.step('Verify the bill payment is returned', async () => {
        expect(await billPaymentReportPage.getTotalRecords(), 'Total Records').toBeGreaterThanOrEqual(1);

        const row = billPaymentReportPage.row(`${businessName}(${mid})`).filter({ hasText: dateTime });
        await expect(row).toHaveCount(1);

        const shown = await billPaymentReportPage.readRow(row);
        expect(shown.businessName, 'Business Name').toBe(businessName);
        expect(shown.mid, 'MID').toBe(mid);
        expect(shown.status, 'Status').toBe(status);
        expect(shown.dateTime, 'Date/Time').toContain(dateTime);

        await billPaymentReportPage.captureScreen(`Search result - ${businessName}`);
      });

      // Content: View Details
      await test.step('Open View Details', async () => {
        await billPaymentReportPage.openDetails(
          billPaymentReportPage.row(`${businessName}(${mid})`).filter({ hasText: dateTime })
        );
      });

      // Validation: the details page is this batch
      await test.step(`Verify Bill Payment Details for Batch No. ${batchNo}`, async () => {
        await billPaymentDetailsPage.verifyOpenedFor(batchNo);
        await billPaymentDetailsPage.verifySettlementMessage(status);
        await billPaymentDetailsPage.captureScreen(`Bill Payment Details - Batch ${batchNo}`);
      });
    }
  );

  // Sheet TXN-022 (Tier R, Negative, field validation for every release, QA Lead 22 Nov; Kai Wen 10 Dec 2026, dry run
  // explore/scan/txnFbCases.scan.ts): data-driven from the Field Registry SCR-TXN-S05 (FR-TXN-S05-001..005).
  // Dry run: Business Name / MID have no maxlength on the portal and none in the registry; dates are read-only
  // pickers (default today); the filter is a GET search, so every check is read-only. Searches run inside the known
  // bill payment's date range (common/testdata/knownBillPayments.ts), so "no extra rows" and % can be judged.
  test(
    'Bill Payment Report: search and filter field validation',
    testCase({ id: 'TC-BILL-002', module: MODULE, priority: 'Medium' }),
    async ({ billPaymentReportPage: bp }) => {
      test.setTimeout(6 * 60_000);
      const reg = fieldRegistry('SCR-TXN-S05');
      test.skip(!reg, 'No Field Registry SCR-TXN-S05: the baseline workbook is not on this PC');
      const bill = knownBillPaymentFor(ENV_NAME);
      test.skip(!bill, `No known bill payment for ${ENV_NAME} (common/testdata/knownBillPayments.ts)`);
      const { from, to } = bill!;
      const content = bp.page.locator('#rightMainContent');
      const errorPage = async () => /\/issue\//.test(bp.page.url()) || /An error has occurred|Page not found|Internal Error/i.test(await content.innerText().catch(() => ''));
      const total = async () => {
        const m = (await content.innerText()).match(/Total Records:\s*([\d,]+)/);
        return m ? Number(m[1].replace(/,/g, '')) : await bp.rows.count();
      };
      const searchFor = async (values: { businessName?: string; mid?: string }) => {
        // fill (not key-by-key typing: 256 characters at the demo typing speed timed out, run 10 Dec)
        await bp.page.goto('/transaction/billPaymentBatchList', { waitUntil: 'load' });
        if (values.businessName) await bp.businessNameInput.fill(values.businessName);
        if (values.mid) await bp.midInput.fill(values.mid);
        await bp.setDateRange(from, to);
        await bp.searchButton.click();
        await bp.page.waitForURL(/billPaymentBatchList\?/);
        await bp.page.waitForLoadState('load');
      };

      await test.step('1. Fields as in the Field Registry (SCR-TXN-S05): names, Status options, dates today and picker only', async () => {
        const rows = reg!.rows.filter((r) => /input/i.test(r.type) && (r.id || r.name))
          .map((r) => /\{today\}/i.test(r.default) ? { ...r, default: portalDate() } : r);
        const bad = await checkFormAgainstRegistry(content, reg!, rows);
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
        const statusRow = reg!.rows.find((r) => r.name === 'status');
        if (statusRow?.options) {
          const shown = (await bp.statusSelect.locator('option').allInnerTexts()).map((o) => o.trim());
          expect.soft(shown, `Status options (${statusRow.fieldId})`).toEqual(statusRow.options.split(/\s*[/|]\s*/).filter(Boolean));
        }
        await expect.soft(bp.fromDate, 'Date from = today').toHaveValue(portalDate());
        await expect.soft(bp.toDate, 'Date to = today').toHaveValue(portalDate());
        await expect.soft(bp.fromDate, 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(bp.toDate, 'Date to: picker only (read-only)').not.toBeEditable();
        // No Max Length in the registry for Business Name / MID: record what the boxes take
        const kept: string[] = [];
        for (const [name, box] of [['Business Name', bp.businessNameInput], ['MID', bp.midInput]] as const) {
          await box.fill('X'.repeat(256));
          kept.push(`${name} keeps ${(await box.inputValue()).length} of 256 characters`);
          await box.fill('');
        }
        test.info().annotations.push({ type: 'info', description: `Field Registry SCR-TXN-S05 gives no Max Length for Business Name / MID; ${kept.join(', ')}` });
        await bp.captureScreen('Bill Payment Report - search and filter fields');
      });

      let all = 0;
      await test.step(`2. Blank search, ${from} - ${to}: the known bill payment period lists its records`, async () => {
        await searchFor({});
        all = await total();
        expect.soft(all, `records ${from} - ${to}`).toBeGreaterThan(0);
        await bp.captureScreen(`Blank search ${from} - ${to}: ${all} record(s)`);
      });

      for (const [field, key] of [['Business Name', 'businessName'], ['MID', 'mid']] as const) {
        for (const [label, value] of [['256 characters', 'Z'.repeat(256)], ["'", "'"], ['"', '"'], ['< >', '<b>x</b>']] as const) {
          await test.step(`3. ${field} = ${label}: plain text, no error page, no extra rows`, async () => {
            await searchFor({ [key]: value });
            const err = await errorPage();
            expect.soft(err, `${field} ${label}: no error page`).toBe(false);
            if (!err) expect.soft(await bp.rows.count(), `${field} ${label}: rows listed`).toBe(0);
            await bp.captureScreen(`${field} = ${label}: ${err ? 'ERROR PAGE' : `${await bp.rows.count()} row(s)`}`);
          });
        }
        await test.step(`4. ${field} = %: wildcard lists every record of the period (Search Standard SR-06)`, async () => {
          await searchFor({ [key]: '%' });
          const err = await errorPage();
          expect.soft(err, `${field} %: no error page`).toBe(false);
          expect.soft(err ? -1 : await total(), `${field} %: records (blank search: ${all})`).toBe(all);
          await bp.captureScreen(`${field} = %: ${err ? 'ERROR PAGE' : `${await total()} record(s)`}`);
        });
      }
    }
  );
});
