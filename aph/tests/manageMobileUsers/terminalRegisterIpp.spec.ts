import { test } from '../../fixtures/pages';
import { testCase } from '../../../common/utils/testCase';
import { loginAs } from '../../../common/flows/loginFlow';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { groupAvailable, type MidRole } from '../../../common/testdata/terminalCompanies';
import { uploadAndCheck, newTid, E, type Row } from '../../../common/utils/terminalFlows';
import { AphAddCompanyFormPage } from '../../pages/AphAddCompanyFormPage';

// APH ONLY - Manage Mobile Users > Register New Terminal (SCR-TRM-S02), baseline TC-APH-BP-TRM-031.
// APH has no TENURE: its template is TID;MID;HOST;TIDTYPE;LEVEL. An IPP row is checked by its TID type against the
// MID's plan code type (Kai Wen 29 Dec 2026, confirmed with the developer). FassBayar checks TENURE instead
// (fassbayar/tests/manageMobileUsers/terminalRegisterTenure.spec.ts), so the two rules are kept apart.
// Upload-only probe 29 Dec 2026 (nothing registered): IPP006 approved on the GP IPP MID; refused on a Retail MID
// (GP, UOB, MBB, HLB) with "Unmatched TID type:IPP006 with MID plan code type: Retail", on the ACS Retail & QR MID with
// "... plan code type: Retail & QR"; CIMB answers "TID type must be Retail only" (TC-TRM-015).
// Upload only: nothing is registered. Uses the automation's TRM test companies (testdata/terminalCompanies.ts).
// Run:  $env:ENV_NAME='UAT-APH'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test aph/tests/manageMobileUsers/terminalRegisterIpp.spec.ts

const MODULE = 'Terminals';

test.describe('Manage Mobile Users > Register New Terminal (TRM) - APH IPP TID type', { tag: '@terminals' }, () => {

  test('IPP TID type must match the MID\'s plan code type (APH has no TENURE)', testCase({ id: 'TC-TRM-031', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, terminalRegisterPage: reg }) => {
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); Upload only');
      test.setTimeout(45 * 60_000);
      const form = new AphAddCompanyFormPage(page);
      await loginAs({ loginPage, consolePage });
      test.info().annotations.push({ type: 'finding', description: 'Portal correct (decision 29 Dec 2026): APH has no TENURE column (TID;MID;HOST;TIDTYPE;LEVEL); an IPP row is checked by its TID type against the MID\'s plan code type (developer). The sheet row still describes TENURE' });
      const rows: Row[] = [
        { tid: newTid(), role: 'GP_IPP', type: 'IPP006', expect: 'ok', what: 'GP IPP MID with IPP006' },
        { tid: newTid(), role: 'GP_R', type: 'IPP006', expect: E('unmatchedType'), what: 'GP Retail MID with IPP006' },
        { tid: newTid(), role: 'UOB', type: 'IPP006', expect: E('unmatchedType'), what: 'UOB Retail MID with IPP006' },
        ...(groupAvailable('ACS_RQ') ? [{ tid: newTid(), role: 'ACS_RQ' as MidRole, type: 'IPP006', expect: E('unmatchedType'), what: 'ACS Retail & QR MID with IPP006' }] : [])];
      // each row in its own file: one bad row can refuse the whole file, which counts as rejected
      for (const [n, row] of rows.entries()) {
        await test.step(`${n + 1}. ${row.what}: ${row.expect === 'ok' ? 'approved' : 'rejected'}`, async () => {
          await uploadAndCheck({ reg, form }, `TRM-031 ${n + 1} ${row.what}`, [row], { fileRejectCounts: true });
        });
      }
    });
});
