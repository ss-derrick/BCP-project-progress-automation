import type { Page } from '@playwright/test';
import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { LOGIN_PATH, MP_DATA as D, mpScreens as S } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Forgot Password and Change Password screens (sheet module AUTH, areas 1.2 and 1.4). Read-only.
//   TC-FB-MP-AUTH-021             Forgot Password pop-up elements; MID only for Merchant
//   TC-FB-MP-AUTH-025             wrong / mismatched User ID, MID, Merchant Type refused
//   TC-FB-MP-AUTH-026             Forgot Password field validation and Cancel
//   TC-FB-MP-AUTH-032 / 033 / 034 Change Password page - Master / HQ / Merchant (never submitted)
// AUTH-025 sends only wrong combinations, and only for disposable users (TD-10, TD-02): the automation logins
// TD-01 / 03 / 04 are never put in a reset request.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/login/password.spec.ts

const MODULE = 'Login (AUTH)';
const FP = '/auth/forgotPassword';     // the Forgot Password pop-up (fancybox iframe of the login page)

async function setType(page: Page, type: string) {
  await page.locator('#merchantType').evaluate((s, v) => {
    const el = s as HTMLSelectElement; el.value = v; el.dispatchEvent(new Event('change', { bubbles: true }));
    const jq = (window as unknown as { jQuery?: (e: Element) => { trigger: (n: string) => void } }).jQuery;
    jq?.(el).trigger('change');
  }, type);
}
const errText = (page: Page) => page.locator('#userIdError:not(.hidden), #midError:not(.hidden), .errorMsg:not(.hidden), .error:visible').allInnerTexts().then((a) => a.map((t) => t.trim()).filter(Boolean));

test.describe('Merchant Portal Forgot / Change Password', { tag: '@login' }, () => {

  test('Forgot Password pop-up shows Merchant Type, User ID and MID', testCase({ id: 'TC-FB-MP-AUTH-021', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage }) => {
      await mpStep('Login page: Forgot Password opens the pop-up', async () => {
        await page.goto(LOGIN_PATH);
        await expect.soft(page.locator('a').filter({ hasText: 'Forgot Password' }).first()).toHaveAttribute('href', FP);
      });
      await page.goto(FP);
      await mpStep(`Merchant Type ${S.forgotTypes.join(' | ')} (default Merchant), User ID, MID (15), Cancel, Submit`, async () => {
        const opts = await page.locator('#merchantType option').allInnerTexts();
        expect.soft(opts.map((o) => o.trim()), 'Merchant Type options').toEqual(S.forgotTypes);
        await expect.soft(page.locator('#merchantType'), 'default').toHaveValue('Merchant');
        await expect.soft(page.locator('#userId'), 'User ID').toBeVisible();
        await expect.soft(page.locator('#mid'), 'MID').toBeVisible();
        await expect.soft(page.locator('#mid'), 'MID maxlength').toHaveAttribute('maxlength', '15');
        await expect.soft(page.locator('a').filter({ hasText: /^\s*Cancel\s*$/ }), 'Cancel').toHaveCount(1);
        await expect.soft(page.locator('#submitForm'), 'Submit').toBeVisible();
        await loginPage.captureStep('Forgot Password (Merchant)');
      });
      for (const t of ['Master Merchant', 'HQ Merchant', 'Merchant']) {
        await mpStep(`Merchant Type ${t}: MID ${t === 'Merchant' ? 'shown' : 'hidden'}`, async () => {
          await setType(page, t);
          if (t === 'Merchant') await expect.soft(page.locator('#mid'), `${t}: MID shown`).toBeVisible();
          else await expect.soft(page.locator('#mid'), `${t}: MID hidden`).toBeHidden();
          await loginPage.captureStep(`Forgot Password (${t})`);
        });
      }
    });

  test('Wrong or mismatched User ID / MID / Merchant Type is refused', testCase({ id: 'TC-FB-MP-AUTH-025', module: MODULE, priority: 'High', gaps: [{
    description: `Run 4 (Merchant type with a Master User ID) uses TD-02 ${D.forgot.td02} instead of TD-01 (the automation login must never get a reset request). It was accepted on 28 Dec 2026 and emailed a real person, so it is not re-sent on every run (MP_FORGOT_RUN4=1 sends it). "No email" is read from the pop-up, not from a mailbox.`,
    impact: 'Run 4 is re-checked only when asked; an email sent despite an error pop-up is not detected.'
  }] }),
    async ({ page, loginPage }) => {
      const runs: [string, string, string, string][] = [
        ['Run 1: unknown User ID + valid MID (TD-04)', 'Merchant', D.forgot.unknownUser, D.company.td04.mid],
        [`Run 2: valid User ID (TD-10) + another company's MID (TD-05)`, 'Merchant', D.forgot.td10, D.company.td05.mid],
        ['Run 3: Master Merchant with a merchant User ID (TD-10)', 'Master Merchant', D.forgot.td10, '']
      ];
      const run4: [string, string, string, string] = [`Run 4: Merchant with a Master User ID (TD-02) + TD-04 MID`, 'Merchant', D.forgot.td02, D.company.td04.mid];
      // Run 4 was ACCEPTED on 28 Dec 2026 01:5x MYT: "Email has been sent to c***@softspace.com.my" (a real reset of wei002).
      // So it is only sent again when MP_FORGOT_RUN4=1 (each run would email a real person and open a reset on TD-02).
      const sendRun4 = process.env.MP_FORGOT_RUN4 === '1';
      for (const [what, type, user, mid] of sendRun4 ? [...runs, run4] : runs) {
        await mpStep(`${what}: error message, no email`, async () => {
          await page.goto(FP);
          await setType(page, type);
          await page.locator('#userId').fill(user);
          if (mid) await page.locator('#mid').fill(mid);
          await page.locator('#submitForm').click();
          await page.waitForLoadState('load');
          await page.waitForTimeout(2500);
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          test.info().annotations.push({ type: 'info', description: `${what}: "${body.slice(0, 200)}"` });
          await loginPage.captureStep(what);
          expect.soft(/Email has been sent/i.test(body), `${what}: no reset email ("${body.slice(0, 160)}")`).toBe(false);
          expect.soft(/unsuccessful|didn't match|incorrect|invalid|not found/i.test(body), `${what}: an error message is shown`).toBe(true);
        });
      }
      if (!sendRun4) {
        await mpStep(`${run4[0]}: not sent again (accepted on 28 Dec 2026)`, async () => {
          const seen = 'On 28 Dec 2026 (01:5x MYT) the portal accepted it: "Email has been sent to c***@softspace.com.my. Kindly follow the instructions in the email to reset your merchant portal password." It opened a real password reset of TD-02 wei002. Not re-sent on every run (it emails a real person); set MP_FORGOT_RUN4=1 to send it again.';
          test.info().annotations.push({ type: 'info', description: seen });
          expect.soft(false, `${run4[0]}: refused with an error - ${seen}`).toBe(true);
        });
      }
    });

  test('Forgot Password field validation and Cancel', testCase({ id: 'TC-FB-MP-AUTH-026', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage }) => {
      await mpStep('Submit blank: #userIdError and #midError', async () => {
        await page.goto(FP);
        await page.locator('#submitForm').click();
        await page.waitForTimeout(800);
        const uErr = ((await page.locator('#userIdError').textContent()) ?? '').trim();
        const mErr = ((await page.locator('#midError').textContent()) ?? '').trim();
        test.info().annotations.push({ type: 'info', description: `blank submit: #userIdError "${uErr}", #midError "${mErr}"` });
        expect.soft(uErr, 'User ID error message (#userIdError)').not.toBe('');
        expect.soft(mErr, 'MID error message (#midError)').not.toBe('');
        await loginPage.captureStep('Forgot Password: blank');
      });
      for (const mid of ['12345678901234', 'ABCDEFGHIJKLMNO']) {
        await mpStep(`MID "${mid}" -> "${S.invalidMid}" (15 digits)`, async () => {
          await page.goto(FP);
          await page.locator('#userId').fill(D.forgot.unknownUser);
          await page.locator('#mid').fill(mid);
          await page.locator('#submitForm').click();
          await page.waitForTimeout(800);
          await expect.soft(page.locator('#midError'), `MID ${mid}`).toContainText(S.invalidMid);
          await loginPage.captureStep(`Forgot Password: MID ${mid}`);
        });
      }
      await mpStep('Cancel closes the pop-up, nothing sent', async () => {
        await page.goto(LOGIN_PATH);
        await page.locator('a').filter({ hasText: 'Forgot Password' }).first().click();
        const frame = page.locator('iframe.fancybox-iframe, .fancybox-wrap iframe, iframe[src*="forgotPassword"]').first();
        await expect.soft(frame, 'pop-up opened').toBeVisible({ timeout: 15_000 });
        await page.frameLocator('iframe.fancybox-iframe, .fancybox-wrap iframe, iframe[src*="forgotPassword"]').first().locator('a').filter({ hasText: /^\s*Cancel\s*$/ }).click();
        await expect.soft(frame, 'pop-up closed').toBeHidden({ timeout: 10_000 });
        await loginPage.captureStep('Forgot Password: Cancel');
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-AUTH-032', HQ: 'TC-FB-MP-AUTH-033', Merchant: 'TC-FB-MP-AUTH-034' })) {
    test(`Change Password page shows the expected fields - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/setting/changePassword');
        await mpStep(`Current / New / Retype Password (maxlength ${S.passwordMax}), Submit; Quicklinks Change Password, Support`, async () => {
          for (const [n, l] of [['currPass', 'Current Password'], ['newPass', 'New Password'], ['retypePass', 'Retype Password']]) {
            const f = page.locator(`[name="${n}"]`);
            await expect.soft(f, l).toBeVisible();
            await expect.soft(f, `${l} is a password field`).toHaveAttribute('type', 'password');
            await expect.soft(f, `${l} maxlength`).toHaveAttribute('maxlength', String(S.passwordMax));
            await expect.soft(page.locator('#rightMainContent'), `label "${l}"`).toContainText(l);
          }
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }), 'Submit').toHaveCount(1);
          const quick = (await page.locator('a').allInnerTexts()).map((t) => t.trim());
          for (const q of ['Change Password', 'Support']) expect.soft(quick.includes(q), `Quicklink ${q}`).toBe(true);
          await homePage.captureStep(`${level}: Change Password`);
        });
      });
  }
});
