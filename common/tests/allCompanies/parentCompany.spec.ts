import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { PORTAL_PROFILE } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import {
  PARENT_SEARCH_HINT, PARENT_SECTION, PARENT_COLUMNS, PARENT_QUICKLINKS, PARENT_MERCHANT_TYPES
} from '../../pages/ParentCompanySummaryPage';
import { PARENT_DUPLICATE_NAME } from '../../pages/AddParentCompanyFormPage';
import { createParentCompany, type MerchantType } from '../../creation/parentCompanyData';

// All Companies > Parent Company Summary - SHARED: runs on APH and Fassbayar.
// TC-COMP-012 is read-only. TC-COMP-075 CREATES two parent companies; TC-COMP-076 presses Submit only (never Confirm).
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
      const listShowsType = PORTAL_PROFILE.companyScreens.parentListMerchantType;   // APH: blank in the list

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

      // Merchant Type: in the list where the portal fills the column (Fassbayar); on APH the column is blank by
      // design (Kai Wen 30 Nov 2026), so it is checked on the parent's View Details (last step) instead.
      await test.step(listShowsType
        ? `Only ${PARENT_MERCHANT_TYPES.join(' / ')} listed (first page)`
        : 'Parent companies listed (Merchant Type column blank on this portal: checked on View Details)', async () => {
        const rows = await pc.readParentRows();
        expect.soft(rows.length, 'parent companies listed').toBeGreaterThan(0);
        if (listShowsType) {
          const other = rows.filter((r) => !PARENT_MERCHANT_TYPES.includes(r.merchantType));
          expect.soft(other.map((r) => `${r.businessName}: "${r.merchantType}"`), 'rows whose Merchant Type is not Master / HQ Merchant').toEqual([]);
        }
        await pc.captureScreen('Parent Company Summary - list');
      });

      await test.step(`Quicklink of an Active parent: ${PARENT_QUICKLINKS.join(', ')}; Go; Export to CSV; View Details Merchant Type`, async () => {
        const row = await pc.firstRowWithStatus('Active');
        expect.soft(await pc.quicklinkOptions(row), 'Quicklink options (Active parent)').toEqual(PARENT_QUICKLINKS);
        await expect.soft(row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first(), 'Go button').toBeVisible();
        await expect.soft(pc.button('Export to CSV'), 'Export to CSV').toBeVisible();
        await pc.captureScreen('Parent Company Summary - Quicklink and export');

        // View Details (read only): Merchant Type is Master / HQ Merchant
        await pc.quicklinkGo(row, 'View Details');
        expect.soft(await pc.detailsMerchantType(), `View Details: Merchant Type is ${PARENT_MERCHANT_TYPES.join(' / ')}`)
          .toMatch(new RegExp(`^(${PARENT_MERCHANT_TYPES.join('|')})$`));
      });
    }
  );

  // ---------- Add a Parent Company (dry run 2 Dec 2026: explore/scan/addParentCompany.scan.ts, both portals) ----------
  // The parent TC-COMP-075 creates is the one TC-COMP-076 opens for its Edit Parent runs (Kai Wen 2 Dec 2026): run both
  // together (same file, this order):  -g "Add a Parent Company as|Parent company field rules"
  let createdParent = '';

  // Baseline TC-APH-BP-CMP-080 / TC-FB-BP-CMP-080 (Tier S (Smoke), Positive). !! CREATES 2 parent companies per run.
  test(
    'Add a Parent Company as Master Merchant and as HQ Merchant',
    testCase({ id: 'TC-COMP-075', module: MODULE, priority: 'High', suite: ['smoke'], manual: [{
      title: 'Welcome email of both new parent companies (NTF-04)',
      reason: 'The email goes to the TD-18 team mailbox (ADM_TEST_EMAIL); the test cannot read a mailbox.',
      handling: 'Open the mailbox and compare subject, body and dynamic values of both emails with NTF-04 in the Notification Registry (no activation code).'
    }] }),
    async ({ loginPage, consolePage, homePage, addParentCompanyFormPage: form, parentCompanySummaryPage: pc }) => {
      test.setTimeout(300_000);
      const listShowsType = PORTAL_PROFILE.companyScreens.parentListMerchantType;   // APH: blank in the list
      await loginAs({ loginPage, consolePage });
      for (const type of PARENT_MERCHANT_TYPES as MerchantType[]) {
        const d = createParentCompany(type);
        const name = d.business.businessName;
        await test.step(`${type}: All Companies > Add a Parent Company, fill, Submit -> Review & Confirm`, async () => {
          await homePage.openAllCompanies();
          await form.open();
          await form.fillParent(d);
          const r = await form.submitParent();
          expect(r.errors, 'form messages after Submit').toEqual([]);
          expect(r.review, 'Review & Confirm opened').toBe(true);
          const review = await form.reviewText();
          expect(review, 'Review: business name').toContain(name);
          expect(review, `Review: Merchant Type ${type}`).toContain(`Merchant Type ${type}`);
        });
        await test.step(`${type}: Confirm (creates "${name}")`, async () => {
          await form.confirmParent(name);
        });
        await test.step(`${type}: Parent Company Summary lists "${name}"${listShowsType ? ` with Merchant Type ${type}` : ''}; View Details shows ${type}`, async () => {
          await homePage.openAllCompanies();
          await pc.open();
          const row = await pc.searchParent(name);
          const shown = await pc.readParentRow(row);
          test.info().annotations.push({ type: 'info', description: `${type} "${name}" listed: status ${shown.status}, created ${shown.date}` });
          if (listShowsType) expect.soft(shown.merchantType, 'Merchant Type in the list').toBe(type);
          await pc.quicklinkGo(row, 'View Details');
          expect.soft(await pc.detailsMerchantType(), 'View Details: Merchant Type').toBe(type);
          await pc.captureScreen(`Parent Company Details - ${name} (${type})`);
        });
        createdParent ||= name;   // TC-COMP-076 edits the Master Merchant one
      }
    }
  );

  // Baseline TC-APH-BP-CMP-081 / TC-FB-BP-CMP-081 (Tier F (Full), Boundary). Submit only: Confirm is never clicked.
  // Decisions Kai Wen 2 Dec 2026 (dry run): follow the portal, with a remark, where it differs from the sheet:
  //   - contact 7 digits accepted (Add + Edit, both portals; sheet: 8 digits)
  //   - Edit Parent City 16 accepted (Add refuses it; QA Lead: City 15 for both)
  //   - Edit Parent contact: behaviour only (APH refuses 9 digits, Fassbayar accepts them); maxlength 12 noted, not failed
  test(
    'Parent company field rules: City 15, Postcode 5, contact digits, duplicate name',
    testCase({ id: 'TC-COMP-076', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addParentCompanyFormPage: form, editParentCompanyPage: edit, parentCompanySummaryPage: pc }) => {
      test.setTimeout(600_000);
      const note = (description: string) => test.info().annotations.push({ type: 'finding', description });
      const expectRun = (label: string, r: { review: boolean; errors: string[] }, accepted: boolean, message?: string) => {
        if (accepted) {
          expect.soft(r.errors, `${label}: no field message`).toEqual([]);
          expect.soft(r.review, `${label}: Review & Confirm opens`).toBe(true);
        } else {
          expect.soft(r.review, `${label}: Review & Confirm must NOT open`).toBe(false);
          expect.soft(r.errors, `${label}: message`).toContain(message);
        }
      };
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();

      // an existing parent's name for the duplicate run: the one TC-COMP-075 made, else the list's first
      let existing = createdParent;
      if (!existing) {
        await pc.open();
        existing = (await pc.readParentRow(pc.rows.first())).businessName;
      }

      // ---- Add a Parent Company (S20): a valid form, one field changed per run ----
      const addRuns: { label: string; id: string; value: string; accepted: boolean; message?: string; typed?: string; remark?: string }[] = [
        { label: 'City 15 characters', id: 'city', value: 'Kuala Lumpur Ab', accepted: true },
        { label: 'City 16 characters', id: 'city', value: 'Kuala Lumpur Abc', accepted: false, message: 'Please enter valid City' },
        { label: 'Postcode 4 digits', id: 'postcode', value: '5048', accepted: false, message: 'Please enter valid Postcode' },
        { label: 'Postcode 5 digits', id: 'postcode', value: '50480', accepted: true },
        { label: 'Contact 7 digits', id: 'contact_body', value: '7654321', accepted: true,
          remark: 'Contact 7 digits is accepted (Add a Parent Company); the sheet expects 8 digits. Kai Wen 2 Dec 2026: follow the portal' },
        { label: 'Contact 8 digits', id: 'contact_body', value: '12345678', accepted: true },
        { label: 'Contact 9 digits (box stops at 8)', id: 'contact_body', value: '123456789', accepted: true, typed: '12345678' },
        { label: 'Existing parent company name', id: 'businessName', value: existing, accepted: false, message: PARENT_DUPLICATE_NAME }
      ];
      for (const run of addRuns) {
        await test.step(`Add a Parent Company - ${run.label}: ${run.accepted ? 'accepted' : `"${run.message}"`}`, async () => {
          await form.openFresh();
          await form.fillParent(createParentCompany('Master Merchant'));
          const typed = await form.setField(run.id, run.value);
          if (run.typed) expect.soft(typed, `${run.label}: the box keeps`).toBe(run.typed);
          const r = await form.submitParent();
          await form.captureScreen(`Add a Parent Company - ${run.label}: ${r.review ? 'Review & Confirm' : r.errors.join(' / ')}`);
          expectRun(run.label, r, run.accepted, run.message);
          if (run.remark) note(run.remark);
          if (r.review) await form.backToForm();   // never Confirm
        });
      }

      // ---- Edit Parent Company (S23) of the parent TC-COMP-075 created: Submit only, never Confirm ----
      if (!createdParent) {
        test.info().annotations.push({ type: 'info', description: 'Edit Parent runs not done: they open the parent TC-COMP-075 creates in the same run (run both: -g "Add a Parent Company as|Parent company field rules")' });
        return;
      }
      const contact9 = PORTAL_PROFILE.companyScreens.parentEditContact9;
      const editRuns: { label: string; id: string; value: string; accepted: boolean; message?: string; remark?: string }[] = [
        { label: 'City 15 characters', id: 'city', value: 'Kuala Lumpur Ab', accepted: true },
        { label: 'City 16 characters', id: 'city', value: 'Kuala Lumpur Abc', accepted: true,
          remark: 'Edit Parent Company accepts City 16 characters (Add refuses it; QA Lead 19/22 Nov: City 15 for both). Kai Wen 2 Dec 2026: follow the portal' },
        { label: 'Contact 7 digits', id: 'contact_body', value: '7654321', accepted: true,
          remark: 'Contact 7 digits is accepted (Edit Parent Company); the sheet expects 8 digits. Kai Wen 2 Dec 2026: follow the portal' },
        { label: 'Contact 8 digits', id: 'contact_body', value: '12345678', accepted: true },
        { label: 'Contact 9 digits', id: 'contact_body', value: '123456789', accepted: contact9 === 'accepted', message: 'Please enter valid Contact',
          remark: contact9 === 'accepted' ? 'Edit Parent Company accepts a 9-digit contact on this portal (contact 8 digits expected). Kai Wen 2 Dec 2026: follow the portal' : undefined }
      ];
      for (const run of editRuns) {
        await test.step(`Edit Parent Company - ${run.label}: ${run.accepted ? 'accepted' : `"${run.message}"`}`, async () => {
          await homePage.openAllCompanies();
          await pc.open();
          await pc.quicklinkGo(await pc.searchParent(createdParent), 'View Details');
          await edit.openFromDetails();
          if (run.label.startsWith('Contact 9')) {
            const max = await edit.maxLength('contact_body');
            if (max !== '8') note(`Edit Parent Company: contact box maxlength ${max} (Add: 8). Behaviour checked only (Kai Wen 2 Dec 2026)`);
          }
          await edit.setField(run.id, run.value);
          const r = await edit.submitParent();
          await edit.captureScreen(`Edit Parent Company - ${run.label}: ${r.review ? 'Review & Confirm' : r.errors.join(' / ')}`);
          expectRun(`Edit ${run.label}`, r, run.accepted, run.message);
          if (run.remark) note(run.remark);
          if (r.review) await edit.backToForm();   // never Confirm
        });
      }
    }
  );
});
