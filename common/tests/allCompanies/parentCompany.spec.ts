import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { PORTAL_PROFILE } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import {
  PARENT_SEARCH_HINT, PARENT_SECTION, PARENT_COLUMNS, PARENT_QUICKLINKS, PARENT_MERCHANT_TYPES
} from '../../pages/ParentCompanySummaryPage';

// All Companies > Parent Company Summary - SHARED: runs on APH and Fassbayar.
// Read-only: reads the list and its filters, opens nothing, creates nothing.
// Status options differ per portal: portals.config.ts companyScreens.parentStatuses.

const MODULE = 'All Companies';

test.describe('All Companies > Parent Company Summary', { tag: '@parent-company' }, () => {

  // Baseline TC-APH-BP-CMP-079 (SCR-CMP-S19) / TC-FB-BP-CMP-079 (SCR-CMP-S05), Tier S.
  // Soft checks: every difference from the Field Registry is listed, then the test fails.
  test(
    'Parent Company Summary shows search, filters, columns and Quicklink options',
    testCase({ id: 'TC-COMP-012', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc }) => {
      const statuses = PORTAL_PROFILE.companyScreens.parentStatuses;

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Quicklinks > Parent Company Summary', async () => {
        await homePage.openAllCompanies();
        await pc.open();
      });

      await test.step(`Search box hint "${PARENT_SEARCH_HINT}"; section "${PARENT_SECTION}"`, async () => {
        expect.soft(await pc.searchHint(), 'search box hint').toBe(PARENT_SEARCH_HINT);
        await expect.soft(pc.searchButton, 'Search button (search box)').toBeVisible();
        await expect.soft(pc.main.getByText(PARENT_SECTION, { exact: true }).first(), `section "${PARENT_SECTION}"`).toBeVisible();
      });

      await test.step(`Status options ${statuses.join(' / ')}; Date ${portalDate({ years: -10 })} - ${portalDate()}, picker only`, async () => {
        await pc.captureOptions('status', 'Status filter (Parent Company Summary)', statuses);
        expect.soft(await pc.options('status'), 'Status options (Field Registry)').toEqual(statuses);
        expect.soft(await pc.selected('status'), 'Status default').toBe('Select One');
        await expect.soft(pc.input('from'), 'Date from = today - 10 years').toHaveValue(portalDate({ years: -10 }));
        await expect.soft(pc.input('to'), 'Date to = today').toHaveValue(portalDate());
        await expect.soft(pc.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(pc.input('to'), 'Date to: picker only (read-only)').not.toBeEditable();
        await expect.soft(pc.filterSearchButton, 'Search button (filter)').toBeVisible();
      });

      await test.step(`Columns ${PARENT_COLUMNS.join(' | ')}`, async () => {
        await pc.expectColumns(PARENT_COLUMNS);
      });

      await test.step(`Only ${PARENT_MERCHANT_TYPES.join(' / ')} listed (first page)`, async () => {
        const rows = await pc.readParentRows();
        expect.soft(rows.length, 'parent companies listed').toBeGreaterThan(0);
        const other = rows.filter((r) => !PARENT_MERCHANT_TYPES.includes(r.merchantType));
        expect.soft(other.map((r) => `${r.businessName}: "${r.merchantType}"`), 'rows whose Merchant Type is not Master / HQ Merchant').toEqual([]);
        await pc.captureScreen('Parent Company Summary - list');
      });

      await test.step(`Quicklink of an Active parent: ${PARENT_QUICKLINKS.join(', ')}; Go; Export to CSV`, async () => {
        const row = await pc.firstRowWithStatus('Active');
        expect.soft(await pc.quicklinkOptions(row), 'Quicklink options (Active parent)').toEqual(PARENT_QUICKLINKS);
        await expect.soft(row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first(), 'Go button').toBeVisible();
        await expect.soft(pc.button('Export to CSV'), 'Export to CSV').toBeVisible();
        await pc.captureScreen('Parent Company Summary - Quicklink and export');
      });
    }
  );
});
