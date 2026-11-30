import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME } from '../../../portals.config';
import { referenceCompanyFor, reinstateAuthoriserCompanyFor } from '../../testdata/knownCompanies';
import { REINSTATE_REMARKS_ERROR, REINSTATE_REMARKS_MAX, type ReinstateForm, type ReinstateFormPage } from '../../pages/ReinstateFormPage';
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

  // Baseline TC-APH-BP-CMP-104 (SCR-CMP-S09) / TC-FB-BP-CMP-104 (SCR-CMP-S22), Tier R, Negative.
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

  // Baseline TC-APH-BP-CMP-105 (SCR-CMP-S11) / TC-FB-BP-CMP-105 (SCR-CMP-S24), Tier R, Negative.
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

  // Baseline TC-APH-BP-CMP-106 (SCR-CMP-S13) / TC-FB-BP-CMP-106 (SCR-CMP-S16), Tier R, Negative. TD-06 reference company.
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
      await test.step(`A .js without the required method: kept in the box, Submit -> "${MOBILE_APP_JS_METHOD_ERROR}", stays on the form`, async () => {
        expect.soft(await ma.chooseFile('no-method.js', 'var notTheRequiredMethod = 1;', 'application/javascript'), '.js kept in the box').toBe('no-method.js');
        await ma.submit();
        const review = await ma.reviewShown();
        if (review) await ma.backFromReview();     // never Confirm
        expect.soft(review, 'no Review & Confirm with a .js lacking the required method').toBe(false);
        expect.soft(await ma.jsError(), 'required method error').toBe(MOBILE_APP_JS_METHOD_ERROR);
      });
    }
  );
});
