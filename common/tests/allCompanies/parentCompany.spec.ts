import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { PORTAL_PROFILE, ENV_NAME } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import {
  PARENT_SEARCH_HINT, PARENT_SECTION, PARENT_COLUMNS, PARENT_QUICKLINKS, PARENT_MERCHANT_TYPES, PARENT_DETAILS_LABELS
} from '../../pages/ParentCompanySummaryPage';
import { PARENT_DUPLICATE_NAME } from '../../pages/AddParentCompanyFormPage';
import { createParentCompany, type MerchantType } from '../../creation/parentCompanyData';
import { parentTestDataFor } from '../../testdata/knownCompanies';
import { requireUatChanges, UAT_CHANGES_ALLOWED, humanAction } from '../../utils/uatChanges';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { fieldRegistry, checkFormAgainstRegistry, formRows, ruleFor, withDecisions, type Registry, type RegistryRow } from '../../utils/fieldRegistry';
import type { AddParentCompanyFormPage } from '../../pages/AddParentCompanyFormPage';
import type { EditParentCompanyPage } from '../../pages/EditParentCompanyPage';
import type { ParentCompanySummaryPage } from '../../pages/ParentCompanySummaryPage';
import type { HomePage } from '../../pages/HomePage';
import type { ReinstateFormPage, StatusForm } from '../../pages/ReinstateFormPage';

// All Companies > Parent Company Summary - SHARED: runs on APH and Fassbayar.
// TC-COMP-012 is read-only. TC-COMP-510 CREATES two parent companies; TC-COMP-511 presses Submit only (never Confirm).
// TC-COMP-512 SAVES an edit on a test parent; TC-COMP-513 links 2 companies to a test parent, suspends and reinstates it
// (both only with ADM_ALLOW_UAT_CHANGES=true). TC-COMP-514 .. 516: field validation from the workbook's Field Registry
// and Validation Rules, Submit only. TC-COMP-517 .. 520: the same for Edit Parent and the parent Suspend / Reinstate forms
// (520 suspends and reinstates the suspend test parent: ADM_ALLOW_UAT_CHANGES=true).
// Status options differ per portal: portals.config.ts companyScreens.parentStatuses.

const MODULE = 'All Companies';

// Parent company field validation (TC-COMP-514 .. 516): special characters for the search, and the fields that share one
// error element on the Add a Parent Company form (dry run 3 Dec 2026)
const SPECIALS = `'"<>%`;
const SHARED_ERROR: Record<string, string> = { contact_prefix: 'contactError', contact_body: 'contactError', address1: 'addressError', address2: 'addressError' };
const errorIdOf = (r: RegistryRow): string => SHARED_ERROR[r.id || r.name] ?? (r.error || `${r.id || r.name}Error`);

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
  // The parent TC-COMP-510 creates is the one TC-COMP-511 opens for its Edit Parent runs (Kai Wen 2 Dec 2026): run both
  // together (same file, this order):  -g "Add a Parent Company as|Parent company field rules"
  let createdParent = '';

  // Baseline TC-APH-BP-CMP-080 / TC-FB-BP-CMP-080 (Tier S (Smoke), Positive). !! CREATES 2 parent companies per run.
  test(
    'Add a Parent Company as Master Merchant and as HQ Merchant',
    testCase({ id: 'TC-COMP-510', module: MODULE, priority: 'High', suite: ['smoke'], manual: [{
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
        createdParent ||= name;   // TC-COMP-511 edits the Master Merchant one
      }
    }
  );

  // Baseline TC-APH-BP-CMP-081 / TC-FB-BP-CMP-081 (Tier F (Full), Boundary). Submit only: Confirm is never clicked.
  // Decisions Kai Wen 2 Dec 2026 (dry run): follow the portal, with a remark, where it differs from the sheet:
  //   - contact 7 digits accepted (Add + Edit, both portals; sheet: 8 digits)
  //   - Edit Parent City 16 accepted (Add refuses it; QA Lead: City 15 for both); APH refuses it since 29 Dec 2026 (parentEditCity16)
  //   - Edit Parent contact: behaviour only (APH refused 9 digits, Fassbayar accepts them); maxlength 12 noted, not failed.
  //     APH since 29 Dec 2026: the box stops at 8 digits, as on Add (parentEditContact9 'stopsAt8')
  test(
    'Parent company field rules: City 15, Postcode 5, contact digits, duplicate name',
    testCase({ id: 'TC-COMP-511', module: MODULE, priority: 'Medium' }),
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

      // an existing parent's name for the duplicate run: the one TC-COMP-510 made, else the list's first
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

      // ---- Edit Parent Company (S23) of the parent TC-COMP-510 created: Submit only, never Confirm ----
      if (!createdParent) {
        test.info().annotations.push({ type: 'info', description: 'Edit Parent runs not done: they open the parent TC-COMP-510 creates in the same run (run both: -g "Add a Parent Company as|Parent company field rules")' });
        return;
      }
      const contact9 = PORTAL_PROFILE.companyScreens.parentEditContact9;
      const city16 = PORTAL_PROFILE.companyScreens.parentEditCity16 ?? 'accepted';
      const editRuns: { label: string; id: string; value: string; accepted: boolean; message?: string; typed?: string; remark?: string }[] = [
        { label: 'City 15 characters', id: 'city', value: 'Kuala Lumpur Ab', accepted: true },
        { label: 'City 16 characters', id: 'city', value: 'Kuala Lumpur Abc', accepted: city16 === 'accepted', message: 'Please enter valid City',
          remark: city16 === 'accepted' ? 'Edit Parent Company accepts City 16 characters (Add refuses it; QA Lead 19/22 Nov: City 15 for both). Kai Wen 2 Dec 2026: follow the portal' : undefined },
        { label: 'Contact 7 digits', id: 'contact_body', value: '7654321', accepted: true,
          remark: 'Contact 7 digits is accepted (Edit Parent Company); the sheet expects 8 digits. Kai Wen 2 Dec 2026: follow the portal' },
        { label: 'Contact 8 digits', id: 'contact_body', value: '12345678', accepted: true },
        contact9 === 'stopsAt8'
          ? { label: 'Contact 9 digits (box stops at 8)', id: 'contact_body', value: '123456789', accepted: true, typed: '12345678' }
          : { label: 'Contact 9 digits', id: 'contact_body', value: '123456789', accepted: contact9 === 'accepted', message: 'Please enter valid Contact',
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
          const typed = await edit.setField(run.id, run.value);
          if (run.typed) expect.soft(typed, `Edit ${run.label}: the box keeps`).toBe(run.typed);
          const r = await edit.submitParent();
          await edit.captureScreen(`Edit Parent Company - ${run.label}: ${r.review ? 'Review & Confirm' : r.errors.join(' / ')}`);
          expectRun(`Edit ${run.label}`, r, run.accepted, run.message);
          if (run.remark) note(run.remark);
          if (r.review) await edit.backToForm();   // never Confirm
        });
      }
    }
  );

  // ---------- Parent Company Details / Edit, Suspend / Reinstate (dry run 2 Dec 2026: explore/scan/parentDetailsActions.scan.ts) ----------
  // Test data per portal: knownCompanies.ts parentTestData (Kai Wen 2 Dec 2026; Fassbayar to be provided).

  // Baseline TC-APH-BP-CMP-082 / TC-FB-BP-CMP-082 (Tier R (Regression), Positive). !! SAVES a Business Short Name change
  // on the edit test parent (a parent the tests created). TD-09 reference parents are only read.
  test(
    'Parent Company Details and Edit show the expected fields; edit saves',
    testCase({ id: 'TC-COMP-512', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, editParentCompanyPage: edit }) => {
      requireUatChanges('saves a Business Short Name change on the edit test parent');
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const { referenceParents, editParent } = data!;
      const notShown = PORTAL_PROFILE.companyScreens.parentDetailsNotShown;
      const expected = PARENT_DETAILS_LABELS.filter((l) => !notShown.includes(l));
      if (notShown.length) test.info().annotations.push({ type: 'finding', description:
        `Parent Company Details does not show ${notShown.join(', ')} (Field Registry lists it). Kai Wen 2 Dec 2026: follow the portal` });
      await loginAs({ loginPage, consolePage });

      for (const name of referenceParents) {
        await test.step(`TD-09 "${name}": Parent Company Details labels (read only)`, async () => {
          await homePage.openAllCompanies();
          await pc.open();
          await pc.quicklinkGo(await pc.searchParent(name), 'View Details');
          expect.soft(await pc.detailsLabels(), `Parent Company Details labels of ${name}`).toEqual(expected);
          expect.soft(await pc.detailsText(), 'Business Name').toContain(`Business Name ${name}`);
          await pc.captureScreen(`Parent Company Details - ${name}`);
        });
      }

      const newShort = `QAEdit${new Date().toISOString().replace(/\D/g, '').slice(2, 14)}`;   // 18 characters, unique
      await test.step(`"${editParent}": Edit Company Details, Business Short Name -> ${newShort}, Submit, Confirm (saves)`, async () => {
        await homePage.openAllCompanies();
        await pc.open();
        await pc.quicklinkGo(await pc.searchParent(editParent), 'View Details');
        expect.soft(await pc.detailsLabels(), `Parent Company Details labels of ${editParent}`).toEqual(expected);
        await edit.openFromDetails();
        await edit.setField('businessShortName', newShort);
        const r = await edit.submitParent();
        expect(r.errors, 'form messages after Submit').toEqual([]);
        expect(r.review, 'Review & Confirm opened').toBe(true);
        expect(await edit.reviewText(), 'Review: new Business Short Name').toContain(`Business Short Name ${newShort}`);
        await edit.confirmEdit();
      });
      await test.step(`Parent Company Details shows Business Short Name ${newShort}`, async () => {
        await homePage.openAllCompanies();
        await pc.open();
        await pc.quicklinkGo(await pc.searchParent(editParent), 'View Details');
        expect(await pc.detailsText(), 'saved and shown').toContain(`Business Short Name ${newShort}`);
        await pc.captureScreen(`Parent Company Details - ${editParent} after the edit`);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-083 / TC-FB-BP-CMP-083 (Tier R (Regression), Positive). !! LINKS the 2 test companies to the
  // suspend test parent (once; kept linked), SUSPENDS the parent and REINSTATES it (always reinstated at the end).
  // Linked companies must stay Active (no status cascade, QA Lead 19 Nov).
  test(
    'Suspend and reinstate a parent company; linked companies keep their status',
    testCase({ id: 'TC-COMP-513', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, linkCompaniesPage: link, companySummaryPage: cs, reinstateFormPage: rf }) => {
      requireUatChanges('links 2 companies to the suspend test parent, suspends and reinstates it');
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const { suspendParent: parent, linkCompanies } = data!;
      test.setTimeout(600_000);
      const openParentRow = async () => { await homePage.openAllCompanies(); await pc.open(); return pc.searchParent(parent); };
      await loginAs({ loginPage, consolePage });

      try {
        await test.step(`"${parent}" has ${linkCompanies.join(' + ')} linked (linked now if not yet)`, async () => {
          await pc.quicklinkGo(await openParentRow(), 'Unlink Companies');
          await link.expectOpened('Unlink Companies');
          const linked = await link.availableNames();
          const missing = linkCompanies.filter((n) => !linked.some((l) => l.includes(n)));
          test.info().annotations.push({ type: 'info', description: `Linked before the test: ${linked.join(', ') || 'none'}` });
          if (missing.length) {
            await pc.quicklinkGo(await openParentRow(), 'Link Companies');
            await link.expectOpened('Link Companies');
            await link.choose(missing);
            await link.submitAndConfirm(missing);
            await pc.quicklinkGo(await openParentRow(), 'Unlink Companies');
            const now = await link.availableNames();
            for (const n of linkCompanies) expect(now.join(' | '), `${n} linked to ${parent}`).toContain(n);
          }
        });

        await test.step(`Quicklink Suspend Company Access: Reason High Risk, remarks, Submit`, async () => {
          await pc.quicklinkGo(await openParentRow(), 'Suspend Company Access');
          await rf.submitWith('Suspend Company Access', 'High Risk', 'QA baseline parent suspend (CMP-083)');
        });
        await test.step(`"${parent}" Suspended (list + Quicklink Reinstate); Details show Suspended Date: ${portalDate()}`, async () => {
          const row = await openParentRow();
          expect.soft((await pc.readParentRow(row)).status, 'list Status').toMatch(/^suspended$/i);
          expect.soft(await pc.quicklinkMatching(row, /Reinstate/i), 'Quicklink Reinstate Company Access').not.toBe('');
          await pc.quicklinkGo(row, 'View Details');
          expect.soft(await pc.detailsText(), 'Suspended Date').toContain(`Suspended Date: ${portalDate()}`);
          await pc.captureScreen(`Parent Company Details - ${parent} suspended`);
        });
        await test.step(`Linked companies stay Active: ${linkCompanies.join(', ')}`, async () => {
          for (const n of linkCompanies) {
            await homePage.openAllCompanies();
            await cs.search(n);
            expect.soft((await cs.readRow(cs.row(n).first())).status, `${n} status`).toMatch(/^active$/i);
          }
          await cs.captureScreen(`All Companies - ${linkCompanies[linkCompanies.length - 1]} still Active`);
        });

        await test.step('Quicklink Reinstate Company Access: Reason Reinstate, remarks, Submit', async () => {
          const row = await openParentRow();
          await pc.quicklinkGo(row, await pc.quicklinkMatching(row, /Reinstate/i));
          await rf.submitWith('Reinstate Company Access', 'Reinstate', 'QA baseline parent reinstate (CMP-083)');
        });
        await test.step(`"${parent}" Active again; Details show Activation Date: ${portalDate()}; linked companies Active`, async () => {
          const row = await openParentRow();
          expect.soft((await pc.readParentRow(row)).status, 'list Status').toMatch(/^active$/i);
          await pc.quicklinkGo(row, 'View Details');
          expect.soft(await pc.detailsText(), 'Activation Date').toContain(`Activation Date: ${portalDate()}`);
          await pc.captureScreen(`Parent Company Details - ${parent} reinstated`);
          for (const n of linkCompanies) {
            await homePage.openAllCompanies();
            await cs.search(n);
            expect.soft((await cs.readRow(cs.row(n).first())).status, `${n} status`).toMatch(/^active$/i);
          }
        });
      } finally {
        // never leave the test parent suspended
        if (UAT_CHANGES_ALLOWED) {
          const row = await openParentRow().catch(() => undefined);
          const reinstate = row ? await pc.quicklinkMatching(row, /Reinstate/i).catch(() => '') : '';
          if (row && reinstate) {
            await pc.quicklinkGo(row, reinstate);
            await rf.submitWith('Reinstate Company Access', 'Reinstate', 'QA baseline cleanup').catch(() => undefined);
          }
        }
      }
    }
  );

  // ---------- Parent company field validation (dry run 3 Dec 2026: explore/scan/parentFieldValidation.scan.ts) ----------
  // Data-driven from THIS portal's workbook (common/utils/fieldRegistry.ts): Field Registry screens
  // (portals.config.ts companyScreens.parentScreens: APH S19 / S20, Fassbayar S05 / S06) and its Validation Rules sheet.
  // Submit only: Confirm is never clicked, nothing is created. No workbook on the PC: the tests skip.

  // Baseline TC-APH-BP-CMP-107 / TC-FB-BP-CMP-107 (Tier R (Regression), Negative). Read-only.
  test(
    'Parent Company Summary: search and filter field validation',
    testCase({ id: 'TC-COMP-514', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc }) => {
      test.setTimeout(6 * 60_000);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.summary;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      const page = pc.page;
      const errorPage = async () => /\/issue\//.test(page.url()) || /An error has occurred|Page not found/.test(await pc.main.innerText().catch(() => ''));
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await pc.open();

      await test.step(`1. Search box, Status, Date from / to as in the Field Registry (${screen}); dates picker only`, async () => {
        // Date defaults are "today - 10 years .. today" (Fassbayar writes {today ...}; APH has the capture day, 19 Nov)
        const rows = reg!.rows.filter((r) => /input/i.test(r.type) && (r.id || r.name)).map((r) =>
          r.name === 'from' || r.id === 'from' ? { ...r, default: portalDate({ years: -10 }) } : r.name === 'to' || r.id === 'to' ? { ...r, default: portalDate() } : r);
        const bad = await checkFormAgainstRegistry(pc.main, reg!, rows);
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
        await expect.soft(pc.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(pc.input('to'), 'Date to: picker only (read-only)').not.toBeEditable();
        test.info().annotations.push({ type: 'info', description: 'Date fields are checked read-only, not by typing: typing into them crashed Chromium on this page (dry run 3 Dec 2026)' });
        await pc.captureScreen('Parent Company Summary - search and filter fields');
      });

      for (const [label, value] of [[`special characters ${SPECIALS}`, SPECIALS], ['51 characters', 'M'.repeat(51)], ['101 characters', 'N'.repeat(101)]] as const) {
        await test.step(`2. Search with ${label}: plain text, no error page, no rows`, async () => {
          await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded' });
          await pc.searchInput.click();
          await pc.searchInput.fill(value);
          await pc.searchButton.click();
          await page.waitForLoadState('load');
          const err = await errorPage();
          expect.soft(err, `search ${label}: no error page`).toBe(false);
          if (!err) expect.soft(await pc.rows.count(), `search ${label}: no rows`).toBe(0);
          await pc.captureScreen(`Parent Company Summary - search ${label}: ${err ? 'ERROR PAGE' : `${await pc.rows.count()} rows`}`);
        });
      }

      await test.step(`3. Status / Date filter with ${SPECIALS} in the request: no error page`, async () => {
        const q = encodeURIComponent(SPECIALS);
        await page.goto(`/company/parentCompanyListing?status=${q}&from=${q}&to=${q}`, { waitUntil: 'domcontentloaded' });
        expect.soft(await errorPage(), `filter request with ${SPECIALS}: no error page`).toBe(false);
        await pc.captureScreen(`Parent Company Summary - filter request with ${SPECIALS}`);
      });

      await test.step('4. Quicklink options of an Active parent as in the Field Registry', async () => {
        const quickRow = reg!.rows.find((r) => /quicklink/i.test(r.label) && r.options);
        const expected = (quickRow?.options ?? PARENT_QUICKLINKS.join(' | ')).split(/\s\|\s|\s\/\s/).map((o) => o.trim()).filter(Boolean);
        await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded' });
        const row = await pc.firstRowWithStatus('Active');
        expect.soft(await pc.quicklinkOptions(row), `Quicklink options (${quickRow?.fieldId ?? 'registry'})`).toEqual(expected);
        await pc.captureScreen('Parent Company Summary - Quicklink options');
      });
    }
  );

  // Baseline TC-APH-BP-CMP-108 / TC-FB-BP-CMP-108 (Tier R (Regression), Negative). Submit only.
  // Kai Wen 3 Dec 2026: expect what the portal flags (companyScreens.parentRequiredErrors); the differences from the
  // sheet's Field IDs (BRN / Business Contact not mandatory; MID block not on the parent form; Address / Contact
  // mandatory but not listed) are written as a finding.
  test(
    'Add a Parent Company: mandatory fields',
    testCase({ id: 'TC-COMP-515', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addParentCompanyFormPage: form }) => {
      test.setTimeout(5 * 60_000);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.add;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      const expected = PORTAL_PROFILE.companyScreens.parentRequiredErrors;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await form.open();

      await test.step(`1. Every field blank (hint values cleared) > Submit: ${expected.length} messages, Review does not open`, async () => {
        for (const id of ['contact_prefix', 'contact_body', 'email']) await form.setField(id, '');
        const r = await form.submitParent();
        expect.soft(r.review, 'Review & Confirm must NOT open').toBe(false);
        expect.soft([...r.errors].sort(), 'messages after an empty Submit').toEqual([...expected].sort());
        await form.captureScreen(`Add a Parent Company - empty Submit: ${r.errors.length} messages`);
        // the sheet's Field IDs vs what the portal flags
        const listed = PORTAL_PROFILE.companyScreens.parentMandatoryFieldIds.map((id) => reg!.rows.find((x) => x.fieldId === id)).filter(Boolean) as RegistryRow[];
        const shownIds = Object.keys(await form.errorsById());
        const notFlagged = [] as string[];
        for (const row of listed) {
          const id = row.id || row.name;
          const visible = id ? await form.page.locator(`#${id}:visible`).count() : 0;
          if (!visible) notFlagged.push(`${row.label} (${row.fieldId}, not on the parent form)`);
          else if (!shownIds.includes(errorIdOf(row))) notFlagged.push(`${row.label} (${row.fieldId}, not mandatory)`);
        }
        const listedErrors = listed.map(errorIdOf);
        const extra = shownIds.filter((e) => !listedErrors.includes(e));
        if (notFlagged.length || extra.length) test.info().annotations.push({ type: 'finding', description:
          `Mandatory fields differ from the sheet's Field IDs: ${notFlagged.length ? `not flagged ${notFlagged.join(', ')}` : ''}${notFlagged.length && extra.length ? '; ' : ''}${extra.length ? `flagged but not listed ${extra.join(', ')}` : ''}. Kai Wen 3 Dec 2026: follow the portal` });
      });

      await test.step('2. Fill the fields one at a time: each message clears once its field is valid', async () => {
        const d = createParentCompany('Master Merchant');
        // BRN and Business Contact No.: mandatory on APH since 28 Dec 2026 (FR-CMP-S20-046 / 052); filled only where the form has them
        const valid: [string, string][] = [['businessName', d.business.businessName], ['businessShortName', d.business.businessShortName],
          ['businessRegistrationNo', d.business.registrationNo],
          ['address1', d.business.address1], ['postcode', d.business.postcode], ['city', d.business.city],
          ['businessContact', d.business.businessContact], ['fullName', d.authoriser.fullName],
          ['contact_prefix', d.authoriser.contactPrefix], ['contact_body', d.authoriser.contactBody], ['email', d.authoriser.email],
          ['partnerPrefix', d.authoriser.userIdPrefix ?? `qa${Date.now()}`.slice(0, 15)]];
        for (const [id, value] of valid) {
          if (!(await form.page.locator(`#${id}:visible`).count())) continue;   // not on this portal's parent form
          await form.setField(id, value);
          if (id === 'contact_prefix') continue;   // shares "contactError" with the number
          expect.soft(await form.errorText(SHARED_ERROR[id] ?? `${id}Error`), `${id}: message cleared once filled`).toBe('');
        }
        await form.captureScreen('Add a Parent Company - all mandatory fields filled: no message');
        const r = await form.submitParent();
        expect.soft(r.errors, 'no message once every mandatory field is filled').toEqual([]);
        expect.soft(r.review, 'Review & Confirm opens').toBe(true);
        if (r.review) await form.backToForm();   // never Confirm
      });
    }
  );

  // Baseline TC-APH-BP-CMP-109 / TC-FB-BP-CMP-109 (Tier R (Regression), Boundary). Submit only.
  // Kai Wen 3 Dec 2026: each workbook's own Validation Rules decide (a value must match the field's regex, else its
  // message shows); a box maxlength longer than the rule is a finding (APH OQ-APH-02/03/04, Fassbayar OQ-FB-02). Fields
  // with no rule bound: what the portal does is recorded, not judged.
  test(
    'Add a Parent Company: field format and length',
    testCase({ id: 'TC-COMP-516', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addParentCompanyFormPage: form }) => {
      test.setTimeout(12 * 60_000);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.add;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      const page = form.page;
      const d = createParentCompany('Master Merchant');
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await form.open();
      const rows = formRows(reg!.rows).filter((r) => /input/i.test(r.type) && (r.id || r.name));
      const shown: RegistryRow[] = [];
      const hidden: string[] = [];
      for (const r of rows) ((await page.locator(`#${r.id || r.name}:visible`).count()) ? shown : hidden).push(r as never);
      if (hidden.length) test.info().annotations.push({ type: 'info', description: `Not on the parent form (MID block etc.), not checked: ${(hidden as unknown as RegistryRow[]).map((r) => r.fieldId).join(', ')}` });

      await test.step(`1. Maxlength, defaults and options of the ${shown.length} fields on the form as in the Field Registry (${screen})`, async () => {
        // rows Kai Wen decided the portal is right for (portals.config companyScreens.registryDecisions): noted, not failed
        const decided = withDecisions(shown, PORTAL_PROFILE.companyScreens.registryDecisions);
        for (const note of decided.notes) test.info().annotations.push({ type: 'finding', description: `Portal correct (decision): ${note}` });
        const bad = await checkFormAgainstRegistry(page.locator('#rightMainContent'), reg!, decided.rows);
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
        await form.captureScreen('Add a Parent Company - fields vs Field Registry');
      });
      // defaults checked on the empty form above; now a valid parent, so only the field under test can show a message
      await form.fillParent(d);

      await judgeByValidationRules(form, reg!, screen, shown, { prefix: d.authoriser.contactPrefix, body: d.authoriser.contactBody });

      await test.step('3. Valid values everywhere > Submit: no message, Review & Confirm opens (never confirmed)', async () => {
        const r = await form.submitParent();
        expect.soft(r.errors, 'no message').toEqual([]);
        expect.soft(r.review, 'Review & Confirm opens').toBe(true);
        await form.captureScreen('Add a Parent Company - valid values: Review & Confirm');
        if (r.review) await form.backToForm();
      });
    }
  );

  // ---------- Edit Parent / parent Suspend & Reinstate forms: field validation (dry run 3 Dec 2026:
  // explore/scan/parentEditStatusForms.scan.ts). Same settings as TC-COMP-514..516 (Kai Wen 3 Dec): Field Registry +
  // Validation Rules of the local workbook decide; mandatory fields follow the portal (differences = finding).
  // Parents: knownCompanies.ts parentTestData (APH; Fassbayar to be provided -> "Not verified on UAT-Fassbayar").

  // Baseline TC-APH-BP-CMP-111 / TC-FB-BP-CMP-111 (Tier R (Regression), Negative). Submit only, never Confirm.
  test(
    'Edit Parent Company Details: mandatory fields',
    testCase({ id: 'TC-COMP-517', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, editParentCompanyPage: edit }) => {
      test.setTimeout(5 * 60_000);
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.edit;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      const expected = PORTAL_PROFILE.companyScreens.parentEditRequiredErrors;
      await loginAs({ loginPage, consolePage });
      await openEditParent(homePage, pc, edit, data!.editParent);
      const texts = await shownTextRows(edit, reg!);
      const prefilled: Record<string, string> = {};
      for (const r of texts) prefilled[r.id || r.name] = await edit.page.locator(`#${r.id || r.name}`).inputValue();

      await test.step(`1. Clear every text field > Submit: ${expected.length} messages, Review does not open`, async () => {
        for (const r of texts) await edit.setField(r.id || r.name, '');
        const res = await edit.submitParent();
        expect.soft(res.review, 'Review & Confirm must NOT open').toBe(false);
        expect.soft([...res.errors].sort(), 'messages after an empty Submit').toEqual([...expected].sort());
        await edit.captureScreen(`Edit Parent Company - every field blank: ${res.errors.length} messages`);
        const diff = await mandatoryDifferences(edit, reg!, PORTAL_PROFILE.companyScreens.parentEditMandatoryFieldIds);
        if (diff) test.info().annotations.push({ type: 'finding', description: `Edit Parent Company mandatory fields differ from the sheet's Field IDs: ${diff}. Kai Wen 3 Dec 2026: follow the portal` });
      });

      await test.step(`2. Put the values of "${data!.editParent}" back one at a time: each message clears`, async () => {
        for (const r of texts) {
          const id = r.id || r.name;
          await edit.setField(id, prefilled[id]);
          if (id === 'contact_prefix') continue;   // shares "contactError" with the number
          expect.soft(await edit.errorText(errorIdOf(r)), `${r.label}: message cleared once filled`).toBe('');
        }
        const res = await edit.submitParent();
        expect.soft(res.errors, 'no message once every field is filled').toEqual([]);
        expect.soft(res.review, 'Review & Confirm opens').toBe(true);
        await edit.captureScreen('Edit Parent Company - values back: Review & Confirm (not confirmed)');
        if (res.review) await edit.backToForm();   // never Confirm
      });
    }
  );

  // Baseline TC-APH-BP-CMP-112 / TC-FB-BP-CMP-112 (Tier R (Regression), Boundary). Submit only, never Confirm.
  test(
    'Edit Parent Company Details: field format and length',
    testCase({ id: 'TC-COMP-518', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, editParentCompanyPage: edit }) => {
      test.setTimeout(12 * 60_000);
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.edit;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      await loginAs({ loginPage, consolePage });
      await openEditParent(homePage, pc, edit, data!.editParent);
      const rows = formRows(reg!.rows).filter((r) => /input/i.test(r.type) && (r.id || r.name));
      const shown: RegistryRow[] = [];
      const hidden: string[] = [];
      for (const r of rows) {
        if (await edit.page.locator(`#${r.id || r.name}:visible`).count()) shown.push(r); else hidden.push(r.fieldId);
      }
      if (hidden.length) test.info().annotations.push({ type: 'info', description: `Not on the Edit Parent form, not checked: ${hidden.join(', ')}` });

      await test.step(`1. Maxlength and options of the ${shown.length} fields as in the Field Registry (${screen}); values are the record's`, async () => {
        // Edit shows the parent's own values: the registry's "(pre-filled from record)" / sample defaults are not compared
        // rows Kai Wen decided the portal is right for (portals.config companyScreens.registryDecisions): noted, not failed
        const decided = withDecisions(shown, PORTAL_PROFILE.companyScreens.registryDecisions);
        for (const note of decided.notes) test.info().annotations.push({ type: 'finding', description: `Portal correct (decision): ${note}` });
        const bad = await checkFormAgainstRegistry(edit.page.locator('#rightMainContent'), reg!, decided.rows.map((r) => ({ ...r, default: '' })));
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
        await edit.captureScreen('Edit Parent Company - fields vs Field Registry');
      });

      const contact = { prefix: await edit.page.locator('#contact_prefix').inputValue(), body: await edit.page.locator('#contact_body').inputValue() };
      await judgeByValidationRules(edit, reg!, screen, shown, contact);

      await test.step('3. The record\'s values everywhere > Submit: no message, Review & Confirm opens (never confirmed)', async () => {
        const res = await edit.submitParent();
        expect.soft(res.errors, 'no message').toEqual([]);
        expect.soft(res.review, 'Review & Confirm opens').toBe(true);
        await edit.captureScreen('Edit Parent Company - record values: Review & Confirm (not confirmed)');
        if (res.review) await edit.backToForm();
      });
    }
  );

  // Baseline TC-APH-BP-CMP-115 / TC-FB-BP-CMP-115 (Tier R (Regression), Negative). The form is only checked and submitted
  // with BLANK remarks, which the page itself refuses, so nothing is sent. Remarks of only spaces DO reach the server
  // (3 Dec 2026, APH: nothing suspended): a finding, never submitted again. A valid Submit suspends at once (no review
  // step): covered by TC-COMP-513.
  test(
    'Parent Suspend Company Access form: field validation',
    testCase({ id: 'TC-COMP-519', module: MODULE, priority: 'Medium', gaps: [{
      description: 'A valid Submit is not made here: it suspends the parent at once (no Review & Confirm to cancel).',
      impact: 'Suspending with a valid reason / remarks is covered by TC-COMP-513 (CMP-083).'
    }] }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, reinstateFormPage: rf }) => {
      test.setTimeout(5 * 60_000);
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.suspend;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await pc.open();
      await pc.quicklinkGo(await pc.searchParent(data!.suspendParent), 'Suspend Company Access');
      await expect(rf.page, 'Suspend Company Access form of the parent').toHaveURL(/\/company\/suspendParentCompany/);
      await checkStatusForm(rf, reg!, screen, 'Suspend Company Access', /\/company\/suspendParentCompany/);
      await test.step(`"${data!.suspendParent}" is still Active (nothing was submitted)`, async () => {
        await homePage.openAllCompanies();
        await pc.open();
        expect((await pc.readParentRow(await pc.searchParent(data!.suspendParent))).status, 'parent status').toMatch(/^active$/i);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-116 / TC-FB-BP-CMP-116 (Tier R (Regression), Negative). !! SUSPENDS the suspend test parent to
  // reach its Reinstate form, checks the form (blank remarks refused by the page), then REINSTATES it (always, at the end).
  test(
    'Parent Reinstate Company Access form: field validation',
    testCase({ id: 'TC-COMP-520', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, parentCompanySummaryPage: pc, reinstateFormPage: rf }) => {
      requireUatChanges('suspends the suspend test parent to reach its Reinstate form, then reinstates it');
      test.setTimeout(8 * 60_000);
      const data = parentTestDataFor(ENV_NAME);
      test.skip(!data, `Not verified on ${ENV_NAME}: parent test data to be provided (knownCompanies.ts parentTestData)`);
      const screen = PORTAL_PROFILE.companyScreens.parentScreens.reinstate;
      const reg = fieldRegistry(screen);
      test.skip(!reg, `No Field Registry ${screen}: the baseline workbook is not on this PC`);
      const parent = data!.suspendParent;
      const parentRow = async () => { await homePage.openAllCompanies(); await pc.open(); return pc.searchParent(parent); };
      await loginAs({ loginPage, consolePage });
      try {
        await test.step(`Suspend "${parent}" (High Risk) to reach its Reinstate form`, async () => {
          await pc.quicklinkGo(await parentRow(), 'Suspend Company Access');
          await rf.submitWith('Suspend Company Access', 'High Risk', 'QA baseline CMP-116 (to reach the Reinstate form)');
        });
        await test.step('Quicklink Reinstate Company Access opens the form', async () => {
          const row = await parentRow();
          await pc.quicklinkGo(row, await pc.quicklinkMatching(row, /Reinstate/i));
          await expect(rf.page, 'Reinstate Company Access form of the parent').toHaveURL(/\/company\/activateParentCompany/);
        });
        await checkStatusForm(rf, reg!, screen, 'Reinstate Company Access', /\/company\/activateParentCompany/);
        await test.step('Valid reason and remarks > Submit: the parent is Active again', async () => {
          await rf.submitWith('Reinstate Company Access', 'Reinstate', 'QA baseline reinstate (CMP-116)');
          expect.soft((await pc.readParentRow(await parentRow())).status, 'parent status').toMatch(/^active$/i);
          await pc.captureScreen(`Parent Company Summary - ${parent} Active again`);
        });
      } finally {
        if (UAT_CHANGES_ALLOWED) {   // never leave the test parent suspended
          const row = await parentRow().catch(() => undefined);
          const reinstate = row ? await pc.quicklinkMatching(row, /Reinstate/i).catch(() => '') : '';
          if (row && reinstate) {
            await pc.quicklinkGo(row, reinstate);
            await rf.submitWith('Reinstate Company Access', 'Reinstate', 'QA baseline cleanup').catch(() => undefined);
          }
        }
      }
    }
  );
});

// Each text field of a parent company form (Add / Edit) judged by THIS workbook's Validation Rules (TC-COMP-516 / 518):
// probes at the rule's and the box's limits plus special characters; a value is accepted when it matches the field's
// regex, else its message must show. Box longer than the rule = finding; no rule bound = recorded, not judged.
// Each field gets its valid value back afterwards (the contact pair: `contact`). Submit is not clicked here.
async function judgeByValidationRules(form: AddParentCompanyFormPage, reg: Registry, screen: string, shown: RegistryRow[],
  contact: { prefix: string; body: string }): Promise<void> {
  const findings: string[] = [];
  const unjudged: string[] = [];
  const decided: string[] = [];
  for (const r of shown.filter((x) => /^\d+$/.test(x.maxlength))) {
    const id = r.id || r.name;
    // portals.config companyScreens.ruleDecisions: the portal's max length replaces the workbook rule's (Kai Wen's decision)
    const base = ruleFor(reg, id, screen);
    const decision = PORTAL_PROFILE.companyScreens.ruleDecisions?.[id];
    const widened = base && decision ? base.re.source.replace(/\{(\d+),(\d+)\}(\)?\$)$/, `{$1,${decision.max}}$3`) : '';
    const rule = base && decision && widened !== base.re.source ? { ...base, re: new RegExp(widened), max: decision.max } : base;
    if (rule !== base && base && decision) decided.push(decision.why);
    const box = Number(r.maxlength);
    const isEmail = !!rule && rule.rule.regex.includes('@');
    await test.step(`2. ${r.label} (${r.fieldId}, box ${box}${rule ? `, ${rule.rule.rule}` : ', no Validation Rule'}): values judged by the rule`, async () => {
      const valid = await form.page.locator(`#${id}`).inputValue();
      const ch = rule && /\\d/.test(rule.rule.regex) && !/A-Z/.test(rule.rule.regex) ? '1' : 'A';
      const lengths = isEmail ? [] : [...new Set([rule?.min ? rule.min - 1 : 0, rule?.min ?? 0, rule?.max ?? 0, rule?.max ? rule.max + 1 : 0, box, box + 1])].filter((n) => n >= 1).sort((a, b) => a - b);
      const probes = [...lengths.map((n) => ch.repeat(n)), ...(isEmail ? ['abc@', 'qa@TEST.COM', 'qa.rule@test.com'] : ['KL#', 'AB 12'])];
      const errId = SHARED_ERROR[id] ?? (r.error || `${id}Error`);
      if (id === 'contact_body') await form.setField('contact_prefix', '012');
      if (id === 'contact_prefix') await form.setField('contact_body', '12345678');
      for (const probe of probes) {
        const kept = await form.setField(id, probe);
        const error = await form.errorText(errId);
        const label = `${probe.length > 12 ? `${probe.length} x '${probe[0]}'` : `'${probe}'`}${kept !== probe ? ` (box kept ${kept.length})` : ''}`;
        if (rule) {
          const ok = rule.re.test(kept);
          expect.soft(error === '', `${r.label} ${label}: ${ok ? 'accepted' : 'rejected'} by ${rule.rule.rule}`).toBe(ok);
        } else {
          unjudged.push(`${r.label} ${label}: ${error ? `"${error}"` : 'accepted'}`);
        }
      }
      if (rule && rule.max && !isEmail && box > rule.max) findings.push(`${r.label}: box takes ${box} but ${rule.rule.rule} allows ${rule.min}-${rule.max}`);
      await form.setField(id, valid);
      if (id === 'contact_body' || id === 'contact_prefix') await form.setField(id === 'contact_body' ? 'contact_prefix' : 'contact_body', id === 'contact_body' ? contact.prefix : contact.body);
      expect.soft(await form.errorText(errId), `${r.label}: valid value back, no message`).toBe('');
    });
  }
  if (findings.length) test.info().annotations.push({ type: 'finding', description: `Box maxlength longer than the Validation Rule (sheet: "Max length accepted"): ${findings.join('; ')}. Kai Wen 3 Dec 2026: the Validation Rules decide` });
  if (unjudged.length) test.info().annotations.push({ type: 'info', description: `No Validation Rule bound (recorded, not judged): ${unjudged.join('; ')}` });
  // the report shows one finding per test: added to an earlier finding if there is one
  if (decided.length) {
    const note = `Portal correct (decision): ${decided.join('; ')}`;
    const earlier = test.info().annotations.find((x) => x.type === 'finding');
    if (earlier) earlier.description = `${earlier.description} | ${note}`;
    else test.info().annotations.push({ type: 'finding', description: note });
  }
}

// Parent Company Summary > the parent > View Details > Edit Company Details (TC-COMP-517 / 518)
async function openEditParent(homePage: HomePage, pc: ParentCompanySummaryPage, edit: EditParentCompanyPage, name: string): Promise<void> {
  await homePage.openAllCompanies();
  await pc.open();
  await pc.quicklinkGo(await pc.searchParent(name), 'View Details');
  await edit.openFromDetails();
  await edit.captureScreen(`Edit Parent Company - ${name}`);
}

// The registry's text inputs (with a Max Length) that are on the form shown
async function shownTextRows(form: AddParentCompanyFormPage, reg: Registry): Promise<RegistryRow[]> {
  const out: RegistryRow[] = [];
  for (const r of formRows(reg.rows).filter((x) => /input/i.test(x.type) && /^\d+$/.test(x.maxlength) && (x.id || x.name))) {
    if (await form.page.locator(`#${r.id || r.name}:visible`).count()) out.push(r);
  }
  return out;
}

// The sheet's mandatory Field IDs vs the messages shown now: '' when they agree, else the differences (a finding)
async function mandatoryDifferences(form: AddParentCompanyFormPage, reg: Registry, fieldIds: string[]): Promise<string> {
  const listed = fieldIds.map((id) => reg.rows.find((x) => x.fieldId === id)).filter(Boolean) as RegistryRow[];
  const shownIds = Object.keys(await form.errorsById());
  const notFlagged: string[] = [];
  for (const row of listed) {
    const id = row.id || row.name;
    const visible = id ? await form.page.locator(`#${id}:visible`).count() : 0;
    if (!visible) notFlagged.push(`${row.label} (${row.fieldId}, not on the form)`);
    else if (!shownIds.includes(errorIdOf(row))) notFlagged.push(`${row.label} (${row.fieldId}, not mandatory)`);
  }
  const listedErrors = listed.map(errorIdOf);
  const extra = shownIds.filter((e) => !listedErrors.includes(e));
  return [notFlagged.length ? `not flagged ${notFlagged.join(', ')}` : '', extra.length ? `flagged but not listed ${extra.join(', ')}` : ''].filter(Boolean).join('; ');
}

// A parent's Suspend / Reinstate Company Access form (TC-COMP-519 / 520): fields vs the Field Registry, the remarks
// counter and limit, and a BLANK Submit that the page itself refuses (nothing is sent). Spaces only: finding, not sent
async function checkStatusForm(rf: ReinstateFormPage, reg: Registry, screen: string, form: StatusForm, url: RegExp): Promise<void> {
  const rows = reg.rows.filter((r) => /input/i.test(r.type) && (r.id || r.name));
  const max = Number(rows.find((r) => (r.id || r.name) === 'remarks')?.maxlength || 250);
  await test.step(`1. Reason, Remarks and counter as in the Field Registry (${screen}); Effective Date today`, async () => {
    const bad = await checkFormAgainstRegistry(rf.main, reg, rows);
    expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
    expect.soft((await rf.main.innerText()).replace(/\s+/g, ' '), `Effective Date ${portalDate()}`).toContain(`Effective Date ${portalDate()}`);
    await expect.soft(rf.input('countdown'), 'counter is read-only').not.toBeEditable();
    await rf.captureScreen(`${form} (parent) - fields vs Field Registry`);
  });
  await test.step(`2. Remarks: 10 characters -> "${max - 10}" remaining; ${max} accepted; the ${max + 1}th cut`, async () => {
    expect.soft(await rf.typeRemarks('abcdefghij'), `10 characters -> "${max - 10}" remaining`).toEqual([10, String(max - 10)]);
    expect.soft(await rf.typeRemarks('x'.repeat(max)), `${max} characters`).toEqual([max, '0']);
    expect.soft(await rf.typeRemarks('y'.repeat(max + 1)), `${max + 1} characters cut to ${max}`).toEqual([max, '0']);
    await rf.captureScreen(`${form} (parent) - Remarks at the limit`);
  });
  // Only BLANK remarks are submitted. Remarks of only spaces are NOT: on APH the page sent them to the server
  // (/company/doUpdateParentCompanyStatus, 3 Dec 2026 run; the parent stayed Active), so they are written as a finding.
  test.info().annotations.push({ type: 'finding', description: `${form} (parent): remarks of only spaces pass the page check and are sent to the server (APH 3 Dec 2026: nothing was suspended); not submitted again by the test` });
  for (const [label, value] of [['blank', '']] as const) {
    await test.step(`3. Remarks ${label} > Submit: the page shows its message, nothing is sent`, async () => {
      await rf.fillCounted('remarks', value);
      await rf.submitButton.click();
      await rf.page.waitForTimeout(1500);
      const err = rf.error('remarksError');
      const message = (await err.isVisible().catch(() => false)) ? (await err.innerText()).replace(/\s+/g, ' ').trim() : '';
      await rf.captureScreen(`${form} (parent) - remarks ${label} > Submit: ${message ? `"${message}"` : 'no message'}`);
      expect.soft(message, `remarks ${label}: message under Remarks`).not.toBe('');
      expect(rf.page.url(), `remarks ${label}: still on the form (nothing sent)`).toMatch(url);
      test.info().annotations.push({ type: 'info', description: `${form} (parent), remarks ${label}: "${message}"` });
    });
  }
  await rf.fillCounted('remarks', '');
}

// Baseline TC-APH-BP-CMP-084 / TC-FB-BP-CMP-084 (area 3.10 Parent company, sheet: HAR, TD-09 linked company + TD-19
// device): card and QR sales on a company linked to a SUSPENDED parent must fail. The portal part (suspend the parent,
// linked companies stay Active) is TC-COMP-513 (CMP-083); the sales need a payment device: listed, never run.
test.describe('All Companies > Parent company - payments on a device (HAR)', { tag: '@parent-company' }, () => {
  test(
    'Payments by a linked company fail while its parent is suspended',
    testCase({ id: 'TC-COMP-093', module: MODULE, priority: 'Medium' }),
    async () => {
      const linked = sheetTestsFor(ENV_NAME);
      test.skip(!linked.has('TC-COMP-093'), `Applicable for the other portal only: TC-COMP-093 is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
      const data = parentTestDataFor(ENV_NAME);
      const where = data
        ? `suspend test parent "${data.suspendParent}" (TC-COMP-513 suspends and reinstates it), then sell on linked company ${data.linkCompanies.map((c) => `"${c}"`).join(' / ')}`
        : 'suspend a test parent with a linked company (no suspend parent recorded for this portal yet: knownCompanies.ts parentTestData)';
      humanAction(`card sale and QR sale on a TD-19 device while the parent is suspended; both must be unsuccessful (record the response). Data: ${where} (sheet: HAR)`);
    }
  );

  // Baseline TC-APH-BP-CMP-100 / TC-FB-BP-CMP-100 (area 3.10 Parent company, sheet: HAR, TD-09 linked company + TD-19
  // device): after the parent is REINSTATED, card and QR sales on its linked company succeed again. Needs a payment
  // device: listed in every run, never run (Derrick 17 Dec 2026: part of the APH cases, shown as human action).
  // Moved here from companyLogo.spec.ts (17 Dec 2026): a parent company case, not a logo case.
  test(
    "Re-activated parent company: linked companies' payments succeed again",
    testCase({ id: 'TC-COMP-089', module: MODULE, priority: 'Medium' }),
    async () => {
      const linked = sheetTestsFor(ENV_NAME);
      test.skip(!linked.has('TC-COMP-089'), `Applicable for the other portal only: TC-COMP-089 is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
      const data = parentTestDataFor(ENV_NAME);
      const where = data
        ? `reinstate test parent "${data.suspendParent}" (TC-COMP-513 suspends and reinstates it), then sell on linked company ${data.linkCompanies.map((c) => `"${c}"`).join(' / ')}`
        : 'reinstate a suspended test parent with a linked company (no suspend parent recorded for this portal yet: knownCompanies.ts parentTestData)';
      humanAction(`card sale and QR sale on a TD-19 device after the parent is re-activated; both must succeed (record the response). Data: ${where} (sheet: HAR)`);
    }
  );
});
