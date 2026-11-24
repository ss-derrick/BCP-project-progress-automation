import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { syncCompany, referenceCompanyFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import {
  COMPANY_SEARCH_HINT, COMPANY_COLUMNS, COMPANY_QUICKLINKS, COMPANY_QUICKLINKS_SUSPENDED,
  COMPANY_SECTION, COMPANY_FILTER_LABELS, type CompanySummaryPage
} from '../../pages/CompanySummaryPage';
import type { Locator } from '@playwright/test';

// MID(Business Name) cell layout (CMP-002 expected result): "{MID}-{HOST}" on the first line,
// the business name on its own line under it (the portal shows it in brackets)
async function expectMidCellLayout(cs: CompanySummaryPage, row: Locator, businessName: string): Promise<void> {
  const lines = await cs.midCellLines(row);
  expect.soft(lines[0] ?? '', 'first line "{MID}-{HOST}"').toMatch(/^\d{10,15}-[A-Z0-9]+/);
  expect.soft(lines.length, `business name on its own line (cell: ${lines.join(' | ')})`).toBeGreaterThan(1);
  expect.soft((lines[lines.length - 1] ?? '').replace(/^\(|\)$/g, '').trim().toLowerCase(), 'last line = business name')
    .toBe(businessName.toLowerCase());
}

// Every export button any portal has; the ones this portal does not have must not be shown
const ALL_EXPORT_BUTTONS = ['Export to CSV', 'Export SSO List'];

// All Companies > Company Summary - SHARED: runs on APH and Fassbayar.
// Read-only: searches existing companies, creates nothing.
// Run only this submodule:  npx playwright test --grep @company-summary

const MODULE = 'All Companies';

test.describe('All Companies > Company Summary', { tag: '@company-summary' }, () => {

  test.beforeEach(async ({ loginPage, consolePage, homePage, companySummaryPage }) => {
    await loginAs({ loginPage, consolePage });
    await test.step('Open All Companies > Company Summary', async () => {
      await homePage.openAllCompanies();
      await companySummaryPage.verifyOpened();
    });
  });

  test(
    'Search the sync company by MID',
    testCase({ id: 'TC-COMP-004', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage }) => {

      // Content: search with the plain MID (no -ACS suffix)
      await test.step(`Search MID ${syncCompany.mid}`, async () => {
        await companySummaryPage.search(syncCompany.mid);
      });

      // Validation: exactly this company comes back, with its data
      await test.step('Verify the sync company data is returned', async () => {
        expect(await companySummaryPage.getTotalRecords(), 'Total Records').toBe(1);

        const row = companySummaryPage.row(syncCompany.mid);
        await expect(row).toHaveCount(1);

        const shown = await companySummaryPage.readRow(row);
        expect(shown.mids, 'MIDs').toContain(syncCompany.midShown);
        expect(shown.businessName, 'Business Name').toBe(syncCompany.businessName);
        expect(shown.authoriser, 'Authoriser').toBe(syncCompany.authoriser);
        expect(shown.status.toUpperCase(), 'Status').toBe(syncCompany.status);

        await companySummaryPage.captureScreen(`Search result - ${syncCompany.mid}`);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-001 / TC-FB-BP-CMP-001 (Tier S). Expected content: Field Registry SCR-CMP-S01.
  // Soft checks: every difference from the sheet is listed, then the test fails.
  test(
    'All Companies page shows search, filters, columns, Quicklink and export',
    testCase({ id: 'TC-COMP-007', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage: cs }) => {

      await test.step(`Search box: hint "${COMPANY_SEARCH_HINT}" and its Search button`, async () => {
        expect.soft(await cs.searchHint(), 'search box hint').toBe(COMPANY_SEARCH_HINT);
        await expect.soft(cs.searchButton, 'Search button (search box)').toBeVisible();
      });

      await test.step(`Section "${COMPANY_SECTION}"; filter labels ${Object.values(COMPANY_FILTER_LABELS).join(', ')}`, async () => {
        await expect.soft(cs.main.getByText(COMPANY_SECTION, { exact: true }).first(), `section "${COMPANY_SECTION}"`).toBeVisible();
        for (const [name, label] of Object.entries(COMPANY_FILTER_LABELS)) {
          expect.soft(await cs.labelOf(name), `label next to the ${name} field`).toMatch(new RegExp(`\\b${label}\\b`));
        }
      });

      const statuses = PORTAL_PROFILE.companySummary.statuses;   // Fassbayar adds "Disabled"
      await test.step(`Status options ${statuses.join(' / ')}; Date ${portalDate({ years: -10 })} - ${portalDate()}, picker only`, async () => {
        await cs.captureOptions('status', 'Status filter (All Companies)', statuses);
        expect.soft(await cs.options('status'), 'Status options (Field Registry)').toEqual(statuses);
        expect.soft(await cs.selected('status'), 'Status default').toBe('Select One');
        await expect.soft(cs.input('from'), 'Date from = today - 10 years').toHaveValue(portalDate({ years: -10 }));
        await expect.soft(cs.input('to'), 'Date to = today').toHaveValue(portalDate());
        // Read-only = Y (FR-CMP-S01-005 / 006): cannot be typed into, only set from the date picker
        await expect.soft(cs.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(cs.input('to'), 'Date to: picker only (read-only)').not.toBeEditable();
        await expect.soft(cs.filterSearchButton, 'Search button (filter)').toBeVisible();
      });

      await test.step(`Columns ${COMPANY_COLUMNS.join(' | ')}`, async () => {
        await cs.expectColumns(COMPANY_COLUMNS);
      });

      await test.step('Quicklink of an Active company, in order, and its Go button', async () => {
        const row = await cs.firstRowWithStatus('Active');
        expect.soft(await cs.quicklinkOptions(row), 'Quicklink options (Active company)').toEqual(COMPANY_QUICKLINKS);
        await expect.soft(row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first(), 'Go button').toBeVisible();
      });

      // FR-CMP-S01-017 / 018: a suspended company offers Reinstate instead of Suspend.
      // Created Date: follows the PORTAL (Kai Wen, 24 Nov 2026) - both portals show only the created date
      // ("09 Jul 2026"), not the sheet's "{created} /{suspended}". Read-only: only the Status filter is used.
      await test.step('Suspended company: Reinstate instead of Suspend; Created Date = one date "DD Mon YYYY"', async () => {
        const row = await cs.firstRowWithStatus('Suspended');
        const shown = await cs.readRow(row);
        expect.soft(shown.status.toLowerCase(), 'Status column').toBe('suspended');
        expect.soft(await cs.quicklinkOptions(row), 'Quicklink options (Suspended company)').toEqual(COMPANY_QUICKLINKS_SUSPENDED);
        expect.soft(shown.date.replace(/\s+/g, ' '), 'Created Date = created date only "DD Mon YYYY"').toMatch(/\d{2}\s[A-Za-z]{3}\s\d{4}/);
        await cs.captureScreen(`Suspended company ${shown.mids[0] ?? ''}`);
      });

      await test.step(`Export buttons: ${PORTAL_PROFILE.companySummary.exportButtons.join(', ')}`, async () => {
        for (const name of ALL_EXPORT_BUTTONS) {
          const shown = PORTAL_PROFILE.companySummary.exportButtons.includes(name);
          if (shown) await expect.soft(cs.button(name), `${name} shown`).toBeVisible();
          else await expect.soft(cs.button(name), `${name} not on ${PORTAL_PROFILE.name}`).toHaveCount(0);
        }
        await cs.captureScreen('All Companies - search, filters, columns, Quicklink, export');
      });
    }
  );

  // Baseline TC-APH-BP-CMP-002 / TC-FB-BP-CMP-002 (Tier S) on the reference company (Test Data TD-06).
  // The sheet names only the company: found by part of its name first, then searched by its MID and authoriser.
  test(
    'Search companies by MID, by business name and by authoriser',
    testCase({ id: 'TC-COMP-008', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage: cs }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!ref) return;
      const isRef = (name: string) => name.trim().toLowerCase() === ref.businessName.toLowerCase();
      let mid = '';
      let authoriser = '';

      await test.step(`Part of the business name "${ref.partialName}": ${ref.businessName} is listed`, async () => {
        await cs.search(ref.partialName);
        const row = await cs.findRow((r) => isRef(r.businessName));   // every page of the results
        expect(row, `"${ref.businessName}" in the results of "${ref.partialName}" (${await cs.getTotalRecords()} records)`).not.toBeNull();
        const found = await cs.readRow(row!);
        await expectMidCellLayout(cs, row!, ref.businessName);
        mid = (found.mids.find((m) => /^\d{15}-/.test(m)) ?? found.mids[0]).split('-')[0];
        authoriser = found.authoriser;
        expect(authoriser, 'Authoriser column').not.toBe('');
        await cs.captureScreen(`Search "${ref.partialName}" - ${ref.businessName}`);
      });

      await test.step(`Full MID (read from the list): ${ref.businessName} is returned`, async () => {
        await cs.search(mid);
        const row = cs.row(mid);
        await expect(row.first(), `row with MID ${mid}`).toBeVisible();
        const shown = await cs.readRow(row.first());
        expect(isRef(shown.businessName), `business name "${shown.businessName}"`).toBe(true);
        expect(shown.authoriser, 'Authoriser').toBe(authoriser);
        await expectMidCellLayout(cs, row.first(), ref.businessName);
        await cs.captureScreen(`Search MID ${mid}`);
      });

      await test.step(`Authoriser (read from the list): ${ref.businessName} is returned`, async () => {
        await cs.search(authoriser);
        // A common authoriser name (Fassbayar "Tester": 71 companies, 5 pages) -> look on every page
        const total = await cs.getTotalRecords();
        const row = await cs.findRow((r) => isRef(r.businessName));
        expect(row, `"${ref.businessName}" in the results of "${authoriser}" (${total} records, all pages)`).not.toBeNull();
        expect((await cs.readRow(row!)).authoriser, 'Authoriser column').toBe(authoriser);
        await expectMidCellLayout(cs, row!, ref.businessName);
        await cs.captureScreen(`Search authoriser "${authoriser}"`);
      });
    }
  );
});
