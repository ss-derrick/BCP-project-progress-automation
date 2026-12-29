import { test } from '../../fixtures/pages';
import { testCase } from '../../../common/utils/testCase';
import { loginAs } from '../../../common/flows/loginFlow';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { groupAvailable, type MidRole } from '../../../common/testdata/terminalCompanies';
import { uploadAndCheck, newTid, T, E, type Row } from '../../../common/utils/terminalFlows';
import { FassbayarAddCompanyFormPage } from '../../pages/FassbayarAddCompanyFormPage';

// FASSBAYAR ONLY - Manage Mobile Users > Register New Terminal (SCR-TRM-S02), baseline TC-FB-BP-TRM-031.
// Derrick's TENURE test, moved unchanged from common/tests/manageMobileUsers/terminalRegister.spec.ts on 29 Dec 2026
// (Kai Wen): APH has no TENURE and checks the IPP TID type instead (aph/tests/manageMobileUsers/terminalRegisterIpp.spec.ts),
// so the two rules are kept apart.
// Derrick 23 Dec 2026 (with Hazirah): TENURE belongs to Maybank IPP only - required there, not allowed on any other row
// (Maybank AMEX included); non-numeric rejected. Another host's IPP row goes without TENURE, as the portal's
// register_terminal_sample does: "GP;IPP006;;". Upload only: nothing is registered.
// Run:  $env:ENV_NAME='UAT-Fassbayar'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test fassbayar/tests/manageMobileUsers/terminalRegisterTenure.spec.ts

const MODULE = 'Terminals';

test.describe('Manage Mobile Users > Register New Terminal (TRM) - FassBayar TENURE', { tag: '@terminals' }, () => {

  test('IPP row requires TENURE; TENURE not allowed on non-IPP rows', testCase({ id: 'TC-TRM-031', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, terminalRegisterPage: reg }) => {
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); Upload only');
      test.setTimeout(45 * 60_000);
      const form = new FassbayarAddCompanyFormPage(page);
      await loginAs({ loginPage, consolePage });
      const mbbIpp = groupAvailable('MBB_IPP');
      const rows: Row[] = [
        ...(mbbIpp ? [
          { tid: newTid(), role: 'MBB_IPP' as MidRole, type: 'IPP006', tenure: '', expect: E('tenure'), what: 'Maybank IPP006, blank TENURE (required)' },
          { tid: newTid(), role: 'MBB_IPP' as MidRole, type: 'IPP006', tenure: 'six', expect: E('tenure'), what: "Maybank IPP006 with TENURE 'six' (not a number)" }] : []),
        // Derrick 23 Dec 2026: Maybank AMEX takes no TENURE (portal: "TENURE is only applicable for IPP plan type, current: AMEX")
        ...(groupAvailable('MBB_AMEX') ? [{ tid: newTid(), role: 'MBB_AMEX' as MidRole, type: T('amex'), tenure: '6', expect: E('tenure'), what: 'Maybank AMEX with TENURE 6 (not allowed)' }] : []),
        { tid: newTid(), role: 'GP_IPP', type: 'IPP006', tenure: '', expect: 'ok', what: 'GP IPP006, blank TENURE (not Maybank: no TENURE)' },
        { tid: newTid(), role: 'GP_IPP', type: 'IPP006', tenure: '6', expect: E('tenure'), what: 'GP IPP006 with TENURE 6 (TENURE is Maybank only)' },
        { tid: newTid(), role: 'UOB', type: T('retail'), tenure: '6', expect: E('tenure'), what: 'UOB Retail with TENURE 6' }];
      // each row in its own file: one bad row can refuse the whole file ("Invalid CSV format."), which counts as rejected
      for (const [n, row] of rows.entries()) {
        await test.step(`${n + 1}. ${row.what}: ${row.expect === 'ok' ? 'approved' : 'rejected'}`, async () => {
          await uploadAndCheck({ reg, form }, `TRM-031 ${n + 1} ${row.what}`, [row], { fileRejectCounts: true });
        });
      }
    });
});
