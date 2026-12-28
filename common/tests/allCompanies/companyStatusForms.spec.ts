import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { editViewCompanyFor, referenceCompanyFor, reinstateAuthoriserCompanyFor, suspendTestCompanyFor, suspendedCompanyFor } from '../../testdata/knownCompanies';
import { REINSTATE_REMARKS_ERROR, REINSTATE_REMARKS_MAX, SUSPEND_REASONS, type ReinstateForm, type ReinstateFormPage, type SuspendForm } from '../../pages/ReinstateFormPage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import { COMPANY_QUICKLINKS_SUSPENDED } from '../../pages/CompanySummaryPage';
import { portalDate } from '../../pages/AdministratorPage';
import { UAT_CHANGES_ALLOWED, humanAction, requireUatChanges } from '../../utils/uatChanges';
import { MOBILE_APP_JS_ERROR, MOBILE_APP_JS_METHOD_ERROR, MOBILE_APP_JS_TYPE_ERROR } from '../../pages/MobileAppSettingsPage';

// All Companies > Reinstate Company Access / Reinstate Authoriser / Edit Mobile App Settings - SHARED (APH + Fassbayar).
// Baseline v1.1 field validation (QA Lead 22 Nov): CMP-104 / 105 / 106 on both sheets (APH rows 106-108, Fassbayar 120-122).
// NOTHING IS SAVED (Kai Wen 30 Nov 2026: real Submit, negative values only):
//   - Reinstate forms: Submit is clicked with BLANK remarks, which the page rejects; remarks of only spaces pass the page
//     check, so they are checked with the page's own validateInput1() and never submitted (it would reinstate).
//     Submit with valid remarks is not done: it would reinstate a real company / authoriser.
//   - Edit Mobile App Settings: Submit goes to Review & Confirm at most, then Back; Confirm is never clicked.
// Explored first with explore/scan/reinstateMobileApp.scan.ts (30 Nov 2026).

const MODULE = 'All Companies';

const NOT_SUBMITTED_GAP = {
  description: 'Submit with VALID remarks is not done (it would reinstate a real company / authoriser); remarks of only spaces are checked with the page check only, not submitted.',
  impact: 'Server-side checks on valid or whitespace-only remarks are not covered.'
};

// The checks both Reinstate forms share (the form is already open)
async function checkReinstateForm(rf: ReinstateFormPage, form: ReinstateForm): Promise<void> {
  await test.step(`${form}: Effective Date today, Reason "Reinstate" only (default), Remarks max ${REINSTATE_REMARKS_MAX}, counter read-only`, async () => {
    await rf.expectOpened(form);
    await rf.verifyFields();
  });
  await test.step(`Remarks counter: 10 -> ${REINSTATE_REMARKS_MAX - 10}; ${REINSTATE_REMARKS_MAX} accepted (0); ${REINSTATE_REMARKS_MAX + 1} cut to ${REINSTATE_REMARKS_MAX}`, async () => {
    expect.soft(await rf.typeRemarks('abcdefghij'), '10 characters').toEqual([10, String(REINSTATE_REMARKS_MAX - 10)]);
    expect.soft(await rf.typeRemarks('x'.repeat(REINSTATE_REMARKS_MAX)), `${REINSTATE_REMARKS_MAX} characters`).toEqual([REINSTATE_REMARKS_MAX, '0']);
    expect.soft(await rf.typeRemarks('y'.repeat(REINSTATE_REMARKS_MAX + 1)), `${REINSTATE_REMARKS_MAX + 1} characters`).toEqual([REINSTATE_REMARKS_MAX, '0']);
    await rf.captureStep(`${form}: remarks at the limit`);
  });
  await test.step(`Submit with blank remarks: "${REINSTATE_REMARKS_ERROR}", stays on the form (nothing saved)`, async () => {
    const r = await rf.submitBlank(form);
    expect.soft(r.error, 'remarks error').toBe(REINSTATE_REMARKS_ERROR);
    expect.soft(r.stayed, 'still on the form (not reinstated)').toBe(true);
  });
  await test.step('Remarks of only spaces: page check (not submitted)', async () => {
    if (await rf.spacesPassPageCheck()) {
      test.info().annotations.push({ type: 'finding', description: `${form}: remarks of only spaces pass the page check (not submitted, so the server's answer is unknown)` });
    }
  });
}

test.describe('All Companies > Reinstate forms and Edit Mobile App Settings', { tag: '@company-status-forms' }, () => {

  // Baseline TC-APH-BP-CMP-104 (SCR-CMP-S09) / TC-FB-BP-CMP-104 (SCR-CMP-S22), Tier R (Regression), Negative.
  test(
    'Reinstate Company Access form: field validation (blank remarks rejected, length, counter)',
    testCase({ id: 'TC-COMP-025', module: MODULE, priority: 'Medium', gaps: [NOT_SUBMITTED_GAP] }),
    async ({ loginPage, consolePage, homePage, companySummaryPage, reinstateFormPage: rf }) => {
      await loginAs({ loginPage, consolePage });
      await test.step('All Companies > Status Suspended > first company > Quicklink "Reinstate Company Access"', async () => {
        await homePage.openAllCompanies();
        const row = await companySummaryPage.firstRowWithStatus('Suspended');
        expect.soft(await companySummaryPage.quicklinkOptions(row), 'Quicklink of a Suspended company').toContain('Reinstate Company Access');
        await companySummaryPage.quicklinkGo(row, 'Reinstate Company Access');
      });
      await checkReinstateForm(rf, 'Reinstate Company Access');
    }
  );

  // Baseline TC-APH-BP-CMP-105 (SCR-CMP-S11) / TC-FB-BP-CMP-105 (SCR-CMP-S24), Tier R (Regression), Negative.
  // Test data: a company whose authoriser is suspended (knownCompanies.ts reinstateAuthoriserCompanies).
  test(
    'Reinstate Authoriser form: field validation (blank remarks rejected, length, counter)',
    testCase({ id: 'TC-COMP-026', module: MODULE, priority: 'Medium', gaps: [NOT_SUBMITTED_GAP] }),
    async ({ loginPage, consolePage, reinstateFormPage: rf }) => {
      const data = reinstateAuthoriserCompanyFor(ENV_NAME);
      test.skip(!data, `Test data: no company with a suspended authoriser for ${ENV_NAME} yet (Kai Wen will provide it, 30 Nov 2026)`);
      await loginAs({ loginPage, consolePage });
      await test.step(`Open ${data!.parent ? 'parent company' : 'company'} "${data!.businessName}" > View Details`, async () => {
        await rf.openCompanyDetails(data!.businessName, data!.parent);
      });
      const button = rf.formButton('Reinstate Authoriser');
      test.skip(!(await button.count()), `Test data: the authoriser of "${data!.businessName}" is not suspended, so there is no Reinstate Authoriser button (suspend it first)`);
      await test.step('Click "Reinstate Authoriser"', async () => {
        await button.click();
        await rf.page.waitForLoadState('load');
      });
      await checkReinstateForm(rf, 'Reinstate Authoriser');
    }
  );

  // Baseline TC-APH-BP-CMP-106 (SCR-CMP-S13) / TC-FB-BP-CMP-106 (SCR-CMP-S16), Tier R (Regression), Negative. TD-06 reference company.
  test(
    'Edit Mobile App Settings: defaults, content validator needs a .js file, Review & Confirm (not saved)',
    testCase({ id: 'TC-COMP-027', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Confirm is never clicked (it would change the TD-06 company); a VALID .js (TD-15 JS_01, test assets zip) belongs to CMP-054, not here; no text inputs, so the sheet\'s Max Length steps do not apply.',
      impact: 'Saving a setting or a real .js content validator is not covered.'
    }] }),
    async ({ loginPage, consolePage, companyDetailsPage, mobileAppSettingsPage: ma }) => {
      const mid = referenceCompanyFor(ENV_NAME)?.mid ?? '';
      await loginAs({ loginPage, consolePage });
      await test.step(`Company Details of TD-06 (${mid}) > Edit Mobile App Settings`, async () => {
        await companyDetailsPage.openFor(mid);
        await ma.openFromDetails();
      });
      await test.step('Steps, labels and defaults: "This Is Optional" checked, "This Is Mandatory" not, content validation not ticked', async () => {
        await ma.verifyDefaults();
      });
      await test.step('Submit as it is: Review & Confirm, then Back (not saved)', async () => {
        await ma.submit();
        expect.soft(await ma.reviewShown(), 'Review & Confirm shown').toBe(true);
        await ma.backFromReview();
      });
      await test.step('"This Is Mandatory" can be chosen: Submit -> Review & Confirm, then Back (not saved)', async () => {
        await ma.mandatory.check();
        await ma.submit();
        expect.soft(await ma.reviewShown(), 'Review & Confirm shown (Mandatory)').toBe(true);
        await ma.backFromReview();
        await ma.optional.check();
      });
      await test.step(`Content validation ticked, no file: "${MOBILE_APP_JS_ERROR}", stays on the form`, async () => {
        await ma.tickContentValidation();
        await ma.submit();
        expect.soft(await ma.jsError(), 'content validator error').toBe(MOBILE_APP_JS_ERROR);
        expect.soft(await ma.reviewShown(), 'no Review & Confirm without a .js file').toBe(false);
      });
      await test.step(`A .txt file is refused when chosen: box emptied, "${MOBILE_APP_JS_TYPE_ERROR}"`, async () => {
        expect.soft(await ma.chooseFile('not-a-validator.txt', 'not javascript', 'text/plain'), '.txt dropped from the box').toBe('');
        expect.soft(await ma.jsError(), 'file type error').toBe(MOBILE_APP_JS_TYPE_ERROR);
      });
      // the portal's own message where it differs from the sheet (portals.config.ts companyScreens.mobileAppJsMethodError)
      const methodError = PORTAL_PROFILE.companyScreens.mobileAppJsMethodError ?? MOBILE_APP_JS_METHOD_ERROR;
      if (methodError !== MOBILE_APP_JS_METHOD_ERROR) {
        test.info().annotations.push({ type: 'finding', description: `${PORTAL_PROFILE.name}: a .js without the required method is blocked with "${methodError}"; the sheet says "${MOBILE_APP_JS_METHOD_ERROR}" (Kai Wen 22 Dec 2026: follow the portal)` });
      }
      await test.step(`A .js without the required method: kept in the box, Submit -> "${methodError}", stays on the form`, async () => {
        expect.soft(await ma.chooseFile('no-method.js', 'var notTheRequiredMethod = 1;', 'application/javascript'), '.js kept in the box').toBe('no-method.js');
        await ma.submit();
        const review = await ma.reviewShown();
        if (review) await ma.backFromReview();     // never Confirm
        expect.soft(review, 'no Review & Confirm with a .js lacking the required method').toBe(false);
        expect.soft(await ma.jsError(), 'required method error').toBe(methodError);
      });
    }
  );
});

// ======================================================================================================================
// All Companies > Status & authoriser (baseline area 3.8, both sheets): CMP-066..071, 092..098 -> TC-COMP-029..041.
// Dry run 30 Nov 2026 (explore/scan/companyStatusAuthoriser.scan.ts). Kai Wen 30 Nov 2026: CMP-067 on APH uses
// test_create_aph (MID 202611391010001), knownCompanies.ts suspendTestCompanies.
//   - Read only: the Suspend forms are opened and read (066, 094), the counter is typed (068, 092), suspended
//     companies are only looked at (097, 098). Nothing is submitted.
//   - CHANGE UAT data, only with ADM_ALLOW_UAT_CHANGES=true (skipped otherwise; ADM_PREVIEW_CHANGES=true stops before
//     Submit): 067 suspends + reinstates the test company, 095 its authoriser, 068 / 092 Submit blank remarks on it
//     (the Suspend forms have no page check, so a blank Submit reaches the server; reinstated if it saved).
//   - Human action (listed, never run): 069 / 093 Merchant Portal login, 070 Reset Password email, 071 / 096 device.
// ======================================================================================================================

const SUSPEND_GAP = {
  description: 'Suspend forms have no page check (no validateInput1): blank remarks are only submitted when UAT changes are allowed, on the suspend test company.',
  impact: 'Without ADM_ALLOW_UAT_CHANGES the "empty remarks rejected" step is not checked.'
};
const REINSTATE_OF: Record<SuspendForm, ReinstateForm> = { 'Suspend Company Access': 'Reinstate Company Access', 'Suspend Authoriser': 'Reinstate Authoriser' };

// Suspend form read-only checks: header, View Company Details button, fields, reason options (Field Registry)
async function checkSuspendForm(rf: ReinstateFormPage, form: SuspendForm, mid: string): Promise<void> {
  await rf.openForm(form);
  expect.soft(await rf.headerText(), 'header "You are currently viewing MID: <mid>"').toContain(`You are currently viewing MID: ${mid}`);
  await expect.soft(rf.button('View Company Details'), '"View Company Details" button').toBeVisible();
  await rf.verifyFields(form);
}

// Counter at 10 / 250 / 251 (types only, nothing submitted)
async function checkCounter(rf: ReinstateFormPage): Promise<void> {
  expect.soft(await rf.typeRemarks('abcdefghij'), '10 characters -> "240 remaining"').toEqual([10, String(REINSTATE_REMARKS_MAX - 10)]);
  expect.soft(await rf.typeRemarks('x'.repeat(REINSTATE_REMARKS_MAX)), `${REINSTATE_REMARKS_MAX} characters`).toEqual([REINSTATE_REMARKS_MAX, '0']);
  expect.soft(await rf.typeRemarks('y'.repeat(REINSTATE_REMARKS_MAX + 1)), `${REINSTATE_REMARKS_MAX + 1} characters cut to ${REINSTATE_REMARKS_MAX}`).toEqual([REINSTATE_REMARKS_MAX, '0']);
  await rf.captureStep('Remarks at the limit');
  await rf.fillCounted('remarks', '');
}

// Blank-remarks Submit on the SUSPEND TEST company (UAT changes only); if it saved, reinstate at once and fail
async function blankSubmitOnTestCompany(rf: ReinstateFormPage, cd: CompanyDetailsPage, form: SuspendForm): Promise<void> {
  const company = suspendTestCompanyFor(ENV_NAME);
  if (!UAT_CHANGES_ALLOWED || !company) {
    test.info().annotations.push({ type: 'finding', description: `${form}: blank-remarks Submit not run (${company ? 'ADM_ALLOW_UAT_CHANGES is not true' : `no suspend test company for ${ENV_NAME}`}); the form has no page check, so it would reach the server` });
    return;
  }
  await test.step(`Submit with blank remarks on ${company.businessName} (${company.mid}): rejected, nothing suspended`, async () => {
    await cd.openFor(company.mid);
    await rf.openForm(form);
    const r = await rf.submitBlank(form);
    expect.soft(r.error, 'empty remarks rejected with a message').not.toBe('');
    expect.soft(r.stayed, 'still on the form (not suspended)').toBe(true);
    // safety net: if it was saved anyway, put it back
    await cd.openFor(company.mid);
    const back = REINSTATE_OF[form];
    if (await cd.button(back).count()) {
      expect.soft(`${company.businessName} suspended by blank remarks (reinstated again)`, 'blank remarks must not suspend').toBe('not suspended');
      await rf.openForm(back);
      await rf.submitWith(back, 'Reinstate', 'QA baseline: undo blank-remarks suspend');
    }
  });
}

// The newest Status History entry as one line
// A stamp (YYMMDDHHmmss) put in this run's remarks, so its Status History rows can be told apart from older entries
function runStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// The Status History row that contains `tag` (this run's unique remarks). Any row, not only the last one: the pop-up
// keeps every older entry of the test company (other runs, cleanups) and the last row was not always this run's
// (TC-COMP-038, 22 Dec 2026). Reopened up to 3 times in case the entry shows late. '' = not found.
async function historyRowWith(rf: ReinstateFormPage, tag: string): Promise<string> {
  for (let i = 0; i < 3; i++) {
    const row = (await rf.statusHistory()).rows.map((r) => Object.values(r).join(' | ')).find((t) => t.includes(tag));
    if (row) return row;
    await rf.page.waitForTimeout(3000);
  }
  return '';
}

// Never leave the test company (or its authoriser) suspended
async function reinstateIfSuspended(rf: ReinstateFormPage, cd: CompanyDetailsPage, mid: string, form: ReinstateForm): Promise<void> {
  if (!UAT_CHANGES_ALLOWED) return;
  await cd.openFor(mid).catch(() => undefined);
  if (await cd.button(form).count().catch(() => 0)) {
    await rf.openForm(form);
    await rf.submitWith(form, 'Reinstate', 'QA baseline cleanup');
  }
}

test.describe('All Companies > Status & authoriser (suspend / reinstate)', { tag: '@company-status-authoriser' }, () => {

  // Baseline CMP-066 Tier S (Smoke), (APH SCR-CMP-S08 / Fassbayar S21), UI. TD-07 working company (Fassbayar TD-06), read only.
  test(
    'Suspend Company Access form shows the expected fields',
    testCase({ id: 'TC-COMP-029', module: MODULE, suite: ['smoke'], priority: 'Medium' }),
    async ({ loginPage, consolePage, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      const c = editViewCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await test.step(`Company Details of ${c.businessName} (${c.mid}) > Suspend Company Access (not submitted)`, async () => {
        await cd.openFor(c.mid);
        await checkSuspendForm(rf, 'Suspend Company Access', c.mid);
      });
    }
  );

  // Baseline CMP-067 Tier S (Smoke), (S08 / S09), Positive: REALLY suspends and reinstates the suspend test company, with each reason.
  test(
    'Suspend Company Access with reason and remarks, then reinstate',
    testCase({ id: 'TC-COMP-030', module: MODULE, suite: ['smoke'], priority: 'High', gaps: [{
      description: 'Both reasons are run in turn on one test company (the sheet repeats "Others" on another record).',
      impact: 'None expected.'
    }] }),
    async ({ loginPage, consolePage, homePage, companySummaryPage: cs, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      requireUatChanges('suspends and reinstates the suspend test company');
      const company = suspendTestCompanyFor(ENV_NAME);
      test.skip(!company, `Test data: no suspend test company for ${ENV_NAME} yet (knownCompanies.ts suspendTestCompanies; Kai Wen to provide)`);
      const { mid } = company!;
      await loginAs({ loginPage, consolePage });
      const stamp = runStamp();
      try {
        for (const reason of SUSPEND_REASONS['Suspend Company Access']) {
          const remarks = `QA baseline suspend (${reason}) ${stamp}`;
          const reinstateRemarks = `QA baseline reinstate (${reason}) ${stamp}`;
          await test.step(`Suspend Company Access: Reason ${reason}, remarks "${remarks}", Submit`, async () => {
            await cd.openFor(mid);
            await rf.openForm('Suspend Company Access');
            await rf.submitWith('Suspend Company Access', reason, remarks);
          });
          await test.step('Suspended: details "Suspended Date: today" + Reinstate button, Status History, list Status + Quicklink', async () => {
            await cd.openFor(mid);
            const text = await cd.text();
            expect.soft(text, 'header shows Suspended').toContain(`MID: ${mid} Suspended`);
            expect.soft(text, `Suspended Date: ${portalDate()}`).toContain(`Suspended Date: ${portalDate()}`);
            await expect.soft(cd.button('Reinstate Company Access'), 'Reinstate Company Access').toBeVisible();
            await expect.soft(cd.button('Suspend Company Access'), 'no Suspend Company Access').toHaveCount(0);
            const hist = await historyRowWith(rf, remarks);
            expect.soft(hist, `Status History: a row with this run's remarks "${remarks}"`).not.toBe('');
            expect.soft(hist, 'Status History: Suspended').toContain('Suspended');
            expect.soft(hist, `Status History: ${reason}`).toContain(reason);
            await homePage.openAllCompanies();
            await cs.search(mid);
            const row = cs.row(mid).first();
            expect.soft((await cs.readRow(row)).status, 'list Status').toMatch(/^suspended$/i);
            expect.soft(await cs.quicklinkOptions(row), 'Quicklink').toContain('Reinstate Company Access');
          });
          await test.step('Reinstate Company Access: Reason Reinstate, Submit -> Suspend button back, Status History Reinstate', async () => {
            await cd.openFor(mid);
            await rf.openForm('Reinstate Company Access');
            expect.soft(await rf.headerText(), '"Suspended" badge on the reinstate form').toContain('Suspended');
            await rf.submitWith('Reinstate Company Access', 'Reinstate', reinstateRemarks);
            await cd.openFor(mid);
            await expect.soft(cd.button('Suspend Company Access'), 'Suspend Company Access back').toBeVisible();
            expect.soft(await cd.text(), 'header no longer Suspended').not.toContain(`MID: ${mid} Suspended`);
            const back = await historyRowWith(rf, reinstateRemarks);
            expect.soft(back, `Status History: a row with this run's remarks "${reinstateRemarks}"`).not.toBe('');
            expect.soft(back, 'Status History: Reinstate').toContain('Reinstate');
          });
        }
      } finally {
        await reinstateIfSuspended(rf, cd, mid, 'Reinstate Company Access');
      }
    }
  );

  // Baseline CMP-068 Tier F (Full), (S08), Boundary: counter (read only) + blank Submit (UAT changes only)
  test(
    'Suspend Company Access: remarks limit and counter',
    testCase({ id: 'TC-COMP-031', module: MODULE, priority: 'Medium', gaps: [SUSPEND_GAP] }),
    async ({ loginPage, consolePage, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      const c = editViewCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await test.step(`Counter on ${c.businessName}: 10 -> 240, 250 accepted, 251 cut to 250 (not submitted)`, async () => {
        await cd.openFor(c.mid);
        await rf.openForm('Suspend Company Access');
        await checkCounter(rf);
      });
      await blankSubmitOnTestCompany(rf, cd, 'Suspend Company Access');
    }
  );

  // Baseline CMP-069 Tier R (Regression), (S10 / S11): needs the Merchant Portal
  test(
    'Suspend Authoriser blocks the authoriser from the Merchant Portal',
    testCase({ id: 'TC-COMP-032', module: MODULE, priority: 'High', manual: [{
      title: 'Merchant Portal login of a suspended authoriser',
      reason: 'The Merchant Portal is not in this framework (later phase); needs the authoriser\'s password',
      handling: 'Tester: APH test data test_automation_suspended (MID 202611391011231, authoriser 6243532464776001 Suspended, company Active, Kai Wen 1 Dec 2026): log in to the Merchant Portal as that authoriser (refused); the company stays Active. Dry run 1 Dec: the System Portal login answers "Invalid User Name or Password" for any user, so it cannot show this'
    }] }),
    async () => { humanAction('Merchant Portal login as the suspended authoriser (Merchant Portal not in this framework yet)'); }
  );

  // Baseline CMP-070 Tier R (Regression), (S12), HAR: Reset Password sends an email
  test(
    'Reset Password asks for confirmation and emails the authoriser',
    testCase({ id: 'TC-COMP-033', module: MODULE, priority: 'Medium', manual: [{
      title: 'Reset Password pop-up and email',
      reason: 'Sheet: HAR (TD-18 mailbox); Confirm sends a real email',
      handling: 'Tester: Reset Password > read the pop-up > Cancel; then Confirm and check the mailbox (NTF-05)'
    }] }),
    async () => { humanAction('Reset Password confirmation + authoriser email (sheet HAR, TD-18 mailbox)'); }
  );

  // Baseline CMP-071 Tier R (Regression), (S08), HAR: device
  test(
    'Mobile user of a suspended company cannot log in or pay',
    testCase({ id: 'TC-COMP-034', module: MODULE, priority: 'Medium', manual: [{
      title: 'Mobile app login / sale while the company is suspended',
      reason: 'Sheet: HAR (TD-19 device); expected effect not confirmed in FSD (OQ-APH-16)',
      handling: 'Tester on the device while the company is suspended'
    }] }),
    async () => { humanAction('Mobile app / terminal login and sale of a suspended company (sheet HAR, device)'); }
  );

  // Baseline CMP-092 Tier F (Full), (S10), Boundary
  test(
    'Suspend Authoriser: remarks limit and counter',
    testCase({ id: 'TC-COMP-035', module: MODULE, priority: 'Medium', gaps: [SUSPEND_GAP] }),
    async ({ loginPage, consolePage, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      const c = editViewCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await test.step(`Counter on the authoriser of ${c.businessName}: 10 -> 240, 250 accepted, 251 cut to 250 (not submitted)`, async () => {
        await cd.openFor(c.mid);
        await rf.openForm('Suspend Authoriser');
        await checkCounter(rf);
      });
      await blankSubmitOnTestCompany(rf, cd, 'Suspend Authoriser');
    }
  );

  // Baseline CMP-093 Tier R (Regression), (S04): needs the Merchant Portal
  test(
    'Suspended authoriser cannot log in to the Merchant Portal; reinstated authoriser can',
    testCase({ id: 'TC-COMP-036', module: MODULE, priority: 'High', manual: [{
      title: 'Merchant Portal login before / after reinstating the authoriser',
      reason: 'The Merchant Portal is not in this framework (later phase); needs the authoriser\'s password',
      handling: 'Tester with TC-COMP-038: log in while suspended (refused), reinstate, log in again (succeeds)'
    }] }),
    async () => { humanAction('Merchant Portal login of a suspended / reinstated authoriser (Merchant Portal not in this framework yet)'); }
  );

  // Baseline CMP-094 Tier S (Smoke), (S10 / Fassbayar S23), UI, read only. Follows the portal since 15 Dec: Resigned / Others, default Resigned.
  test(
    'Suspend Authoriser form shows the expected fields',
    testCase({ id: 'TC-COMP-037', module: MODULE, suite: ['smoke'], priority: 'Medium' }),
    async ({ loginPage, consolePage, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      const c = editViewCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await test.step(`Company Details of ${c.businessName} (${c.mid}) > Suspend Authoriser: Reason Resigned / Others (default Resigned, as the portal), not submitted`, async () => {
        await cd.openFor(c.mid);
        await checkSuspendForm(rf, 'Suspend Authoriser', c.mid);
      });
    }
  );

  // Baseline CMP-095 Tier S (Smoke), (S10 / S11), Positive: REALLY suspends and reinstates the test company's authoriser.
  test(
    'Suspend Authoriser with reason and remarks, then reinstate',
    testCase({ id: 'TC-COMP-038', module: MODULE, suite: ['smoke'], priority: 'High' }),
    async ({ loginPage, consolePage, companyDetailsPage: cd, reinstateFormPage: rf }) => {
      requireUatChanges('suspends and reinstates the authoriser of the suspend test company');
      const company = suspendTestCompanyFor(ENV_NAME);
      test.skip(!company, `Test data: no suspend test company for ${ENV_NAME} yet (knownCompanies.ts suspendTestCompanies)`);
      const { mid } = company!;
      // unique remarks per run: the Status History check looks for THIS run's rows, whatever older entries it holds
      const stamp = runStamp();
      const suspendRemarks = `QA baseline suspend ${stamp}`;
      const reinstateRemarks = `QA baseline reinstate ${stamp}`;
      // Developers' decision per portal (portals.config.ts): the authoriser's Status History rows are not checked
      const historyIgnored = PORTAL_PROFILE.companyScreens.authoriserHistoryIgnored;
      if (historyIgnored) test.info().annotations.push({ type: 'finding', description: `Status History not checked (decision): ${historyIgnored}` });
      await loginAs({ loginPage, consolePage });
      try {
        await test.step(`Suspend Authoriser: Reason Others, remarks "${suspendRemarks}", Submit`, async () => {
          await cd.openFor(mid);
          await rf.openForm('Suspend Authoriser');
          await rf.submitWith('Suspend Authoriser', 'Others', suspendRemarks);
        });
        await test.step('Authoriser suspended: Reinstate Authoriser button, company itself still Active, Status History', async () => {
          await cd.openFor(mid);
          await expect.soft(cd.button('Reinstate Authoriser'), 'Reinstate Authoriser').toBeVisible();
          await expect.soft(cd.button('Suspend Authoriser'), 'no Suspend Authoriser').toHaveCount(0);
          await expect.soft(cd.button('Suspend Company Access'), 'company itself stays Active').toBeVisible();
          if (historyIgnored) return;
          const hist = await historyRowWith(rf, suspendRemarks);
          expect.soft(hist, `Status History: a row with this run's remarks "${suspendRemarks}"`).not.toBe('');
          expect.soft(hist, 'Status History: Suspended').toContain('Suspended');
        });
        await test.step('Reinstate Authoriser: Reason Reinstate, Submit -> Suspend Authoriser back', async () => {
          await rf.openForm('Reinstate Authoriser');
          await rf.submitWith('Reinstate Authoriser', 'Reinstate', reinstateRemarks);
          await cd.openFor(mid);
          await expect.soft(cd.button('Suspend Authoriser'), 'Suspend Authoriser back').toBeVisible();
          if (historyIgnored) return;
          const back = await historyRowWith(rf, reinstateRemarks);
          expect.soft(back, `Status History: a row with this run's remarks "${reinstateRemarks}"`).not.toBe('');
          expect.soft(back, 'Status History: Reinstate').toContain('Reinstate');
        });
      } finally {
        await reinstateIfSuspended(rf, cd, mid, 'Reinstate Authoriser');
      }
    }
  );

  // Baseline CMP-096 Tier R (Regression), (S04), HAR: device
  test(
    'Re-activated company: mobile users and payments work again',
    testCase({ id: 'TC-COMP-039', module: MODULE, priority: 'Medium', manual: [{
      title: 'Login, card + QR sale and settlement after reinstating',
      reason: 'Sheet: HAR (TD-19 device)',
      handling: 'Tester on the device after the company is reinstated (TC-COMP-030)'
    }] }),
    async () => { humanAction('Mobile app / terminal after re-activation (sheet HAR, device)'); }
  );

  // Baseline CMP-097 Tier F (Full), (S01), read only: any Suspended company (instead of TD-07 suspended by CMP-065)
  test(
    'Suspended company is shown as Suspended everywhere it is listed',
    testCase({ id: 'TC-COMP-040', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Uses the first Suspended company on the list, not TD-07 suspended by CMP-065; the Parent Company link list and Switch Company list are not checked yet (not explored).',
      impact: 'Status shown on those two lists is not covered.'
    }] }),
    async ({ loginPage, consolePage, homePage, companySummaryPage: cs }) => {
      await loginAs({ loginPage, consolePage });
      let mid = '';
      await test.step('All Companies, Status filter Suspended: the first company shows Status Suspended', async () => {
        await homePage.openAllCompanies();
        const r = await cs.readRow(await cs.firstRowWithStatus('Suspended'));
        expect.soft(r.status, 'Status column').toMatch(/^suspended$/i);
        mid = (r.mids[0] ?? '').replace(/-\w+$/, '');
      });
      await test.step(`Still searchable: search ${mid} -> listed as Suspended`, async () => {
        await homePage.openAllCompanies();
        await cs.search(mid);
        const row = cs.row(mid).first();
        await expect(row, `${mid} found by search`).toBeVisible();
        expect.soft((await cs.readRow(row)).status, 'Status column (search)').toMatch(/^suspended$/i);
      });
    }
  );

  // Baseline CMP-098 Tier R (Regression), (S01 / S04), read only on an already Suspended company (knownCompanies.ts suspendedCompanies)
  test(
    'Suspended company shows the reinstate options and suspended date',
    testCase({ id: 'TC-COMP-041', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companySummaryPage: cs, companyDetailsPage: cd }) => {
      const data = suspendedCompanyFor(ENV_NAME);
      test.skip(!data, `Test data: no Suspended company for ${ENV_NAME} (knownCompanies.ts suspendedCompanies)`);
      const { mid, parent, authoriserSuspended, note } = data!;
      test.info().annotations.push({ type: 'finding', description: `Test data ${mid}: ${note}` });
      await loginAs({ loginPage, consolePage });
      await test.step(`All Companies: ${mid} Status Suspended, Created Date "{created} /{suspended}", Quicklink with Reinstate (no Suspend)`, async () => {
        await homePage.openAllCompanies();
        await cs.search(mid);
        const row = cs.row(mid).first();
        await expect(row, `${mid} listed`).toBeVisible();
        const r = await cs.readRow(row);
        expect.soft(r.status, 'Status').toMatch(/^suspended$/i);
        expect.soft(r.date, 'Created Date column = "{created} /{suspended}"').toMatch(/\d{2} \w{3} \d{4}\s*\/\s*\d{2} \w{3} \d{4}/);
        expect.soft(await cs.quicklinkOptions(row), 'Quicklink of a Suspended company').toEqual(COMPANY_QUICKLINKS_SUSPENDED);
      });
      const extra = `${authoriserSuspended ? ', Reinstate Authoriser' : ''}${parent ? ', View Parent' : ''}`;
      await test.step(`Company Details: "Suspended Date:", Reinstate Company Access${extra}`, async () => {
        await cd.openFor(mid);
        expect.soft(await cd.text(), '"Suspended Date:"').toMatch(/Suspended Date:\s*\d{2} \w{3} \d{4}/);
        await expect.soft(cd.button('Reinstate Company Access'), 'Reinstate Company Access').toBeVisible();
        await expect.soft(cd.button('Suspend Company Access'), 'no Suspend Company Access').toHaveCount(0);
        if (authoriserSuspended) await expect.soft(cd.button('Reinstate Authoriser'), 'Reinstate Authoriser').toBeVisible();
        if (parent) await expect.soft(cd.button('View Parent'), 'View Parent').toBeVisible();
      });
    }
  );
});
