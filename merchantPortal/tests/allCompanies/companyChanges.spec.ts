import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { portalToday } from '../../../common/utils/portalDate';
import { LoginPage } from '../../../common/pages/LoginPage';
import { LinkCompaniesPage } from '../../../common/pages/LinkCompaniesPage';
import { loginAsLevel } from '../../flows/levelLogin';
import { mainText, searchBox } from '../../flows/listing';
import { historyRows, runRemark, submitStatusForm } from '../../flows/statusChange';
import { MP_DATA as D, MP_LEVELS, type MerchantLevel } from '../../../portals.config';
import type { Page } from '@playwright/test';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Companies: suspend / reinstate the authoriser (CMP-027 / 028), out-of-scope parent by URL (CMP-039),
// System Portal link / unlink seen in the Company Summary (CMP-041 / 042).
// CHANGES UAT data (ADM_ALLOW_UAT_CHANGES=true): the TD-05a authoriser (always reinstated) and the links of TD-16 Delima
// Store Holdings in the FassBayar System Portal (always unlinked at the end; Test Data: "Unlink after the run").
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test merchantPortal/tests/allCompanies/companyChanges.spec.ts

const MODULE = 'All Companies';
const C = D.company;
const TD05 = C.td05;
const DETAILS = `/company/viewDetails?itemid=${TD05.itemid}`;

const click = async (page: Page, text: RegExp) => Promise.all([
  page.waitForNavigation({ timeout: 60_000 }).catch(() => {}),
  page.locator('#rightMainContent a').filter({ hasText: text }).first().click()
]);
async function authoriserSuspended(page: Page): Promise<boolean> {
  await page.goto(DETAILS);
  return (await page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Authoriser\s*$/ }).count()) > 0;
}
async function authoriserAction(page: Page, action: 'Suspend' | 'Reinstate', remark: string): Promise<string> {
  await page.goto(DETAILS);
  await click(page, new RegExp(`^\\s*${action} Authoriser\\s*$`));
  await page.waitForLoadState('load');
  return submitStatusForm(page, remark);
}

test.describe('Merchant Portal company changes', { tag: '@changeData' }, () => {
  for (const [level, id] of [['Master', 'TC-FB-MP-CMP-027'], ['HQ', 'TC-FB-MP-CMP-028']] as [MerchantLevel, string][]) {
    test(`Suspend and reinstate the authoriser of an in-scope company - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        requireUatChanges(`suspends and reinstates the TD-05a authoriser (${D.webUsers.td05a}) of ${TD05.name}`);
        const user = MP_LEVELS[level].user;
        await loginAsLevel({ loginPage, consolePage }, level);
        try {
          if (await authoriserSuspended(page)) await authoriserAction(page, 'Reinstate', runRemark(id, 'restore before the run'));
          const sRemark = runRemark(id, 'suspend authoriser');
          await mpStep('Suspend Authoriser with remarks > Submit: result screen (no pop-up) with "Your request is successful", Effective Date, Reason, remarks, View Company Details', async () => {
            const t = await authoriserAction(page, 'Suspend', sRemark);
            await homePage.captureStep(`${level}: Suspend Authoriser result`);
            expect.soft(t, 'result').toContain('Your request is successful');
            expect.soft(t, 'Effective Date').toContain(portalToday());
            expect.soft(t, 'remarks').toContain(sRemark);
            await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' }), 'View Company Details').not.toHaveCount(0);
          });
          await mpStep(`Company Details: Suspended, Reinstate Authoriser instead of Suspend; Status History row by ${user}`, async () => {
            expect.soft(await authoriserSuspended(page), 'Reinstate Authoriser shown').toBe(true);
            expect.soft(await mainText(page), 'Authoriser Details Suspended').toMatch(/Authoriser Details\s*Suspended/);
            await homePage.captureStep(`${level}: Company Details after suspend`);
            const rows = await historyRows(page);
            expect.soft(rows.some((r) => r.includes(sRemark) && r.includes(user)), `Status History row "${sRemark}" by ${user} (rows: ${rows.slice(0, 3).join(' || ')})`).toBe(true);
          });
          const rRemark = runRemark(id, 'reinstate authoriser');
          await mpStep('Reinstate Authoriser with remarks > Submit: Active; Reinstate row', async () => {
            const t = await authoriserAction(page, 'Reinstate', rRemark);
            await homePage.captureStep(`${level}: Reinstate Authoriser result`);
            expect.soft(t, 'result').toContain('Your request is successful');
            expect.soft(await authoriserSuspended(page), 'Active again').toBe(false);
            const rows = await historyRows(page);
            expect.soft(rows.some((r) => r.includes(rRemark) && r.includes(user)), `Status History row "${rRemark}" by ${user}`).toBe(true);
          });
          test.info().annotations.push({ type: 'info', description: 'Audit Trail: the Action list has no Suspend / Reinstate Authoriser entry, so the audit part of the sheet is not checked' });
        } finally {
          if (await authoriserSuspended(page).catch(() => false)) await authoriserAction(page, 'Reinstate', runRemark(id, 'restore')).catch(() => {});
        }
      });
  }

  test('Out-of-scope parent company cannot be opened by direct URL - Master', testCase({ id: 'TC-FB-MP-CMP-039', module: MODULE, priority: 'Medium' }), async () => {
    test.skip(true, 'Precondition not met: the itemid of the TD-07 parent company is not in Test Data (TD-07 is outside every level\'s scope, so it ' +
      'cannot be read in the Merchant Portal). Add it to Test Data (from the System Portal), then the case opens /company/viewParentCompanyDetails?itemid={id} as the Master and expects Access Denied');
  });

  // CMP-041 (Master) / CMP-042 (HQ): link TD-16 to TD-01 in the System Portal, move it under TD-03, unlink it; check the level's list each time
  const LINK: [MerchantLevel, string, [boolean, boolean, boolean]][] = [['Master', 'TC-FB-MP-CMP-041', [true, true, false]], ['HQ', 'TC-FB-MP-CMP-042', [false, true, false]]];
  for (const [level, id, expected] of LINK) {
    test(`Linking and unlinking in the System Portal changes the ${level} Company Summary - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage, browser }) => {
        requireUatChanges(`links TD-16 ${C.td16.name} in the System Portal (TD-01, then TD-03) and unlinks it`);
        test.setTimeout(15 * 60_000);   // the System Portal Link page lists ~1000 companies
        const spUrl = process.env.UAT_FASSBAYAR_URL, spUser = process.env.UAT_FASSBAYAR_USERNAME, spPass = process.env.UAT_FASSBAYAR_PASSWORD;
        if (!spUrl || !spUser || !spPass) test.skip(true, 'Precondition not met: UAT_FASSBAYAR_URL / USERNAME / PASSWORD (FassBayar System Portal) not in .env');
        const ctx = await browser.newContext({ baseURL: spUrl, ignoreHTTPSErrors: true });
        const sp = await ctx.newPage();
        const link = new LinkCompaniesPage(sp);
        const P = { master: D.parents.td01, hq: D.parents.td03 };
        const isLinkedTo = async (parent: string) => {
          await sp.goto(`/company/unlinkCompanies?itemid=${parent}`);
          await link.expectOpened('Unlink Companies');
          return (await link.availableNames()).some((n) => n.includes(C.td16.mid) || n.includes(C.td16.name));
        };
        const linkTo = async (parent: string) => {
          await sp.goto(`/company/linkCompanies?itemid=${parent}`);
          await link.expectOpened('Link Companies');
          await link.choose([C.td16.name]);
          await link.submitAndConfirm([C.td16.name]);
        };
        const unlinkFrom = async (parent: string) => {
          if (!(await isLinkedTo(parent))) return;
          await link.choose([C.td16.name]);
          await link.submitAndConfirm([C.td16.name]);
        };
        const listed = async () => (await searchBox(page, '/company/list', C.td16.mid)).rows.some((r) => r.join(' ').includes(C.td16.mid));
        try {
          await mpStep('System Portal: log in; the parents are TD-01 and TD-03; TD-16 is linked to neither', async () => {
            const spLogin = new LoginPage(sp);
            await spLogin.open();
            await spLogin.login(spUser!, spPass!);
            await spLogin.verifyLoggedIn();
            for (const p of [P.master, P.hq]) {
              await sp.goto(`/company/viewParentCompanyDetails?itemid=${p.itemid}`);
              expect(await sp.locator('body').innerText(), `System Portal parent ${p.itemid} is ${p.name}`).toContain(p.name);
            }
            await unlinkFrom(P.master.itemid);
            await unlinkFrom(P.hq.itemid);
          });
          await loginAsLevel({ loginPage, consolePage }, level);
          const check = async (n: number, what: string) => {
            const want = expected[n];
            await mpStep(`${level} Company Summary after ${what}: TD-16 ${want ? 'listed' : 'NOT listed'}`, async () => {
              const got = await listed();
              await homePage.captureStep(`${level}: Company Summary after ${what}`);
              expect.soft(got, `TD-16 ${C.td16.mid} ${want ? 'listed' : 'not listed'} after ${what}`).toBe(want);
            });
          };
          await mpStep(`System Portal: link TD-16 directly to TD-01 (${P.master.name})`, async () => { await linkTo(P.master.itemid); });
          await check(0, 'linking to TD-01');
          await mpStep(`System Portal: move TD-16 under TD-03 (${P.hq.name})`, async () => { await unlinkFrom(P.master.itemid); await linkTo(P.hq.itemid); });
          await check(1, 'moving under TD-03');
          await mpStep('System Portal: unlink TD-16', async () => { await unlinkFrom(P.hq.itemid); });
          await check(2, 'unlinking');
        } finally {
          await unlinkFrom(P.master.itemid).catch(() => {});
          await unlinkFrom(P.hq.itemid).catch(() => {});
          await ctx.close();
        }
      });
  }
});
