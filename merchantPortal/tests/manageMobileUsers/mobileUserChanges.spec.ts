import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { portalToday } from '../../../common/utils/portalDate';
import { crossLevelReinstate, reinstateForm, suspendAndReinstate, type Rec } from '../../flows/changeCases';
import { KINDS } from '../../flows/statusChange';
import { selectOptions, submitEmpty } from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Mobile users: suspend / reinstate (sheet MU-032 - MU-038). CHANGES UAT data: only the disposable
// mobile users of the Test Data (TD-08 hhacs, TD-05b automation1), always reinstated at the end (Test Data rule).
// Runs only with ADM_ALLOW_UAT_CHANGES=true (Cher Lynn 28 Dec 2026: "u can run anytime, these are test acc").
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test merchantPortal/tests/manageMobileUsers/mobileUserChanges.spec.ts

const MODULE = 'Manage Mobile Users';
const TD08: Rec = { ...D.mu.td08, td: 'TD-08' };
const TD05B: Rec = { ...D.mu.td05b, td: 'TD-05b' };
const K = KINDS.mu;

test.describe('Merchant Portal mobile user suspend / reinstate', { tag: '@changeData' }, () => {

  for (const [level, id, rec] of [['Master', 'TC-FB-MP-MU-032', TD08], ['HQ', 'TC-FB-MP-MU-033', TD05B], ['Merchant', 'TC-FB-MP-MU-034', TD08]] as [MerchantLevel, string, Rec][]) {
    test(`Suspend and reinstate an in-scope mobile user - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }), async ({ page, loginPage, consolePage, homePage }) => {
    const fx = { page, loginPage, consolePage, homePage };
      requireUatChanges(`suspends and reinstates ${rec.td} ${rec.id}`);
      await suspendAndReinstate(fx, id, level, K, rec);
    });
  }

  test('Reinstate Mobile User Access form - Merchant', testCase({ id: 'TC-FB-MP-MU-035', module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
    const fx = { page, loginPage, consolePage, homePage };
    requireUatChanges(`suspends ${TD08.td} ${TD08.id} to see the Reinstate form, then reinstates it`);
    await reinstateForm(fx, 'TC-FB-MP-MU-035', 'Merchant', K, TD08, async (text) => {
      await mpStep(`Mobile User ID ${TD08.id}, Effective Date today, Reason "Reinstate" only, Description 250 + counter; Submit empty -> "${S.emptyDescription}"`, async () => {
        expect.soft(text).toMatch(new RegExp(`Mobile User ID\\s*:?\\s*${TD08.id}`));
        expect.soft(text).toContain(portalToday());
        expect.soft(await selectOptions(fx.page, 'reason'), 'Reason options').toEqual(['Reinstate']);
        await expect.soft(fx.page.locator('#rightMainContent textarea').first(), 'maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
        const formName = (await fx.page.locator('#rightMainContent form').filter({ has: fx.page.locator('textarea') }).first().getAttribute('name')) ?? '';
        const r = await submitEmpty(fx.page, formName);
        expect.soft(r.messages.join(' | '), 'empty description message').toContain(S.emptyDescription);
        expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
      });
    });
  });

  // suspended at another level, reinstated within scope (Cherlynn 18 Dec): Merchant / Master suspends, the level reinstates
  for (const [level, id, by, rec] of [['Master', 'TC-FB-MP-MU-036', 'Merchant', TD08], ['HQ', 'TC-FB-MP-MU-037', 'Master', TD05B], ['Merchant', 'TC-FB-MP-MU-038', 'Master', TD08]] as [MerchantLevel, string, MerchantLevel, Rec][]) {
    test(`A mobile user suspended at another level can be reinstated within scope - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
    const fx = { page, loginPage, consolePage, homePage };
      requireUatChanges(`${by} suspends ${rec.td} ${rec.id}, ${level} reinstates it`);
      await crossLevelReinstate(fx, id, by, level, K, rec);
    });
  }
});
