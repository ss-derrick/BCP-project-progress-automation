import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { fieldRegistry } from '../../utils/fieldRegistry';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';

// Manage Transactions > Reporting (billing report) - SHARED page (both portals have it); Kai Wen, 10 Dec 2026.
// Fassbayar sheet TXN-018 (Tier R, Positive, M08-05; Field Registry SCR-TXN-S04): billing reports are listed, or
// "There is no billing report". The APH sheet has no case for it, so the test skips there. Read-only.
// Dry run: explore/scan/txnFbCases.scan.ts (10 Dec 2026, Fassbayar: "There is no billing report").
// Run:  $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/manageTransactions/billingReport.spec.ts

const MODULE = 'Manage Transactions';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

test.describe('Manage Transactions > Reporting', { tag: '@billing-report' }, () => {

  test(
    'Reporting (billing) shows reports or the empty message',
    testCase({ id: 'TC-TRX-019', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, billingReportPage: rep }) => {
      inThisSheet('TC-TRX-019');
      await loginAs({ loginPage, consolePage });

      await test.step('1. Open Manage Transactions > Reporting', async () => {
        await rep.open();
        expect.soft(await rep.isErrorPage(), 'no error page').toBe(false);
        // the title carries extra white space (run 10 Dec): compare with spaces collapsed
        expect.soft((await rep.page.title()).replace(/\s+/g, ' ').trim(), 'browser title').toBe('Reporting | Soft Space');
      });

      await test.step('2. Billing reports listed, or "There is no billing report" (Field Registry SCR-TXN-S04)', async () => {
        const reg = fieldRegistry('SCR-TXN-S04');
        const emptyText = reg?.rows.find((r) => /display label|empty/i.test(`${r.type} ${r.control}`))?.label || 'There is no billing report';
        const empty = (await rep.content.innerText()).includes(emptyText);
        const reports = await rep.reportEntries.count();
        expect.soft(empty || reports > 0, `billing reports listed (${reports}) or "${emptyText}"`).toBe(true);
        expect.soft(empty && reports > 0, 'the empty message only when no report is listed').toBe(false);
        test.info().annotations.push({ type: 'info', description: empty ? `"${emptyText}" shown (no billing report on ${ENV_NAME})` : `${reports} billing report entr(y/ies) listed` });
        await rep.captureScreen(empty ? `Reporting: ${emptyText}` : `Reporting: ${reports} report(s)`);
      });
    }
  );
});
