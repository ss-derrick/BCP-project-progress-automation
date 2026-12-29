import { test } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { crossLevelReinstate, suspendAndReinstate, type Rec } from '../../flows/changeCases';
import { KINDS } from '../../flows/statusChange';
import { MP_DATA as D, type MerchantLevel } from '../../../portals.config';

// Merchant Portal - Readers: suspend / reinstate / terminate (sheet RDR-023 - RDR-026, RDR-030 - RDR-032, RDR-034).
// CHANGES UAT data: only TD-05c (5608990001) is used, always reinstated at the end. Runs with ADM_ALLOW_UAT_CHANGES=true.
// TD-09 (PP01E54H10012) is suspended by the bank ON PURPOSE (Cher Lynn 28 Dec 2026: the bank-suspension case), so the cases
// on TD-09 wait for another TD-04 reader; TD-09b (5608990401, the reader that may be terminated) is not in UAT.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test merchantPortal/tests/manageReaders/readerChanges.spec.ts

const MODULE = 'Manage Readers';
const TD05C: Rec = { ...D.rdr.td05c, td: 'TD-05c' };
const K = KINDS.rdr;
const TD09_BLOCKED = `Precondition not met: TD-09 reader ${D.rdr.td09.id} is suspended by the bank on purpose (Cher Lynn 28 Dec 2026: the ` +
  'bank-suspension case), so it cannot be suspended / reinstated in the Merchant Portal. Needs another TD-04 reader S/N in Test Data (asked Cher Lynn)';

test.describe('Merchant Portal reader suspend / reinstate', { tag: '@changeData' }, () => {

  for (const [level, id] of [['Master', 'TC-FB-MP-RDR-023'], ['Merchant', 'TC-FB-MP-RDR-025']] as [MerchantLevel, string][]) {
    test(`Suspend and reinstate an in-scope reader - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }), async () => {
      test.skip(true, TD09_BLOCKED);
    });
  }
  test('Suspend and reinstate an in-scope reader - HQ', testCase({ id: 'TC-FB-MP-RDR-024', module: MODULE, priority: 'High', suite: ['smoke'] }), async ({ page, loginPage, consolePage, homePage }) => {
    const fx = { page, loginPage, consolePage, homePage };
    requireUatChanges(`suspends and reinstates ${TD05C.td} ${TD05C.id}`);
    await suspendAndReinstate(fx, 'TC-FB-MP-RDR-024', 'HQ', K, TD05C);
  });
  test('Reinstate Reader form - Merchant', testCase({ id: 'TC-FB-MP-RDR-026', module: MODULE, priority: 'Medium' }), async () => {
    test.skip(true, TD09_BLOCKED);
  });
  for (const [level, id] of [['Master', 'TC-FB-MP-RDR-030'], ['Merchant', 'TC-FB-MP-RDR-032']] as [MerchantLevel, string][]) {
    test(`A reader suspended at another level can be reinstated within scope - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }), async () => {
      test.skip(true, TD09_BLOCKED);
    });
  }
  test('A reader suspended at another level can be reinstated within scope - HQ', testCase({ id: 'TC-FB-MP-RDR-031', module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
    const fx = { page, loginPage, consolePage, homePage };
    requireUatChanges(`Master suspends ${TD05C.td} ${TD05C.id}, HQ reinstates it`);
    await crossLevelReinstate(fx, 'TC-FB-MP-RDR-031', 'Master', 'HQ', K, TD05C);
  });
  test('Reason Terminate makes the reader Permanently Suspended - Merchant', testCase({ id: 'TC-FB-MP-RDR-034', module: MODULE, priority: 'Low' }), async () => {
    test.skip(true, `Precondition not met: TD-09b reader ${D.rdr.td09b.id} (the reader that may be terminated) is not in UAT (search: "does not exist", 28 Dec 2026). ` +
      'Terminate makes a reader Permanently Suspended for good: needs a new disposable TD-04 reader in Test Data');
  });
});
