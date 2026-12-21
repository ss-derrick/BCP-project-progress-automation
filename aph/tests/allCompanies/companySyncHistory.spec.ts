import { test, expect } from '../../fixtures/pages';
import { testCase } from '../../../common/utils/testCase';
import { loginAs } from '../../../common/flows/loginFlow';
import { ENV_NAME } from '../../../portals.config';
import { editViewCompanyFor } from '../../../common/testdata/knownCompanies';
import { SYNC_HISTORY_COLUMNS, SYNC_HISTORY_TITLE, SYNC_STATUS_LABELS } from '../../pages/FassbayarSyncHistoryPage';

// APH ONLY - All Companies > Company Details > Fassbayar Sync Status / Sync History (AEON BCP, SSR-496).

// Fassbayar has no such section (no CMP-059 on the Fassbayar sheet), so this spec is in aph/tests and only runs
// when ENV_NAME is an APH environment. Baseline TC-APH-BP-CMP-059 (Tier R, Kai Wen 30 Nov 2026): presence only
// ("Sync behaviour is tested in SSR-496 plan"). READ ONLY: nothing is clicked except "View Sync History >>" and
// the pop-up's close X. Explored first with explore/scan/companySyncHistory.scan.ts (30 Nov 2026).
// Run:  $env:ENV_NAME='UAT-APH'; npx playwright test --grep @company-sync-history

const MODULE = 'All Companies';

test.describe('All Companies > Company Details > Fassbayar Sync History', { tag: ['@aph', '@company-sync-history'] }, () => {

  test(
    'Fassbayar Sync Status and Sync History are shown (AEON BCP)',
    testCase({ id: 'TC-COMP-028', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Presence only (as the sheet says): sync behaviour, history row contents and the per-row retry button belong to the SSR-496 plan.',
      impact: 'Whether a sync is recorded correctly is not covered here.'
    }] }),
    async ({ loginPage, consolePage, companyDetailsPage, fassbayarSyncHistoryPage: sh }) => {
      // Test data TD-07 (working company, the sheet's test data for CMP-059); same company TC-COMP-011 opens
      const company = editViewCompanyFor(ENV_NAME);
      test.skip(!company, `No TD-07 company for ${ENV_NAME} (common/testdata/knownCompanies.ts editViewCompanies)`);
      await loginAs({ loginPage, consolePage });

      await test.step(`Open TD-07 ${company!.businessName} (MID ${company!.mid}) > View Details`, async () => {
        await companyDetailsPage.openFor(company!.mid);
      });

      await test.step('Fassbayar Sync Status: Last Sync Date and Last Sync Status shown, "View Sync History >>" link', async () => {
        const text = (await companyDetailsPage.text());
        for (const l of SYNC_STATUS_LABELS) expect.soft(text, `label "${l}"`).toContain(l);
        const date = await companyDetailsPage.valueOf('Last Sync Date');
        // the value element also holds the "View Sync History >>" link (scan 30 Nov): keep only the status
        const status = (await companyDetailsPage.valueOf('Last Sync Status')).replace(/View Sync History\s*>>/i, '').trim();
        expect.soft(date, 'Last Sync Date has a value').not.toBe('');
        expect.soft(status, 'Last Sync Status has a value').not.toBe('');
        if (date === '-' || status === '-') {
          test.info().annotations.push({ type: 'finding', description: `Last Sync Date "${date}", Last Sync Status "${status}": ${company!.businessName} has not been synced to Fassbayar yet (Fassbayar UAT 503 since 26 Nov)` });
        }
        await expect.soft(sh.link, '"View Sync History >>"').toHaveText(/View Sync History\s*>>/);
      });

      await test.step(`View Sync History >>: pop-up "${SYNC_HISTORY_TITLE}" with ${SYNC_HISTORY_COLUMNS.join(', ')}`, async () => {
        await sh.open();
        expect.soft(await sh.text(), 'pop-up title').toContain(SYNC_HISTORY_TITLE);
        expect.soft(await sh.columnsInOrder(), 'columns, in this order').toEqual(SYNC_HISTORY_COLUMNS);
        const rows = await sh.rowsText();
        if (!rows) test.info().annotations.push({ type: 'finding', description: 'Sync History has no rows (company not synced yet)' });
      });

      await test.step('Close the pop-up (back on Company Details)', async () => {
        await sh.close();
        await expect(companyDetailsPage.main.getByText('MID Settings').first()).toBeVisible();
      });
    }
  );
});
