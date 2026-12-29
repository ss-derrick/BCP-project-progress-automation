import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { auditRows } from '../../flows/statusChange';
import { mainText } from '../../flows/listing';
import { MP_LEVELS } from '../../../portals.config';
import type { Page } from '@playwright/test';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Change Password refused (sheet AUTH-039 / 040 / 041) on the automation logins TD-01 / 03 / 04.
// These logins must never change password: Run 1 is a retype mismatch, and Run 2 (wrong current password) sends the
// CURRENT password as the new one, so even if the portal wrongly accepted it nothing would change.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/login/changePasswordErrors.spec.ts

const MODULE = 'Login (AUTH)';

// messages = pop-ups + inline errors + the result text below the form (not the form labels); page = the whole page text
async function submitChange(page: Page, curr: string, next: string, retype: string): Promise<{ messages: string; page: string }> {
  await page.goto('/setting/changePassword');
  await page.locator('[name="currPass"]').fill(curr);
  await page.locator('[name="newPass"]').fill(next);
  await page.locator('[name="retypePass"]').fill(retype);
  const messages: string[] = [];
  const onDialog = (d: import('@playwright/test').Dialog) => { messages.push(d.message()); d.dismiss().catch(() => {}); };
  page.on('dialog', onDialog);
  await Promise.all([
    page.waitForNavigation({ timeout: 15_000 }).catch(() => {}),
    page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }).first().click()
  ]);
  await page.waitForTimeout(1500);
  page.off('dialog', onDialog);
  const inline = await page.locator('.error:visible, label.error:visible, [id$="Error"]:visible').allInnerTexts().catch(() => []);
  const whole = await mainText(page);
  const result = whole.match(/Your request is[^|]*/i)?.[0] ?? '';
  return { messages: [...messages, ...inline.map((t) => t.trim()).filter(Boolean), result].filter(Boolean).join(' | '), page: whole };
}

test.describe('Merchant Portal Change Password refused', { tag: '@login' }, () => {
  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-AUTH-039', HQ: 'TC-FB-MP-AUTH-040', Merchant: 'TC-FB-MP-AUTH-041' })) {
    test(`Retype mismatch and wrong current password are refused - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        const l = MP_LEVELS[level];
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep('Run 1: Retype different from New -> "Your passwords does not match"', async () => {
          const t = await submitChange(page, l.password, `${l.password}A1`, `${l.password}B2`);
          await homePage.captureStep(`${level}: retype mismatch`);
          expect.soft(t.messages, 'mismatch message').toMatch(/passwords? (does|do) not match/i);
          expect.soft(t.page, 'not changed').not.toContain('Your request is successful');
        });
        await mpStep('Run 2: wrong current password in a valid format -> an error that the current password is wrong; nothing changes', async () => {
          const t = await submitChange(page, 'Wrong#Current12', l.password, l.password);
          await homePage.captureStep(`${level}: wrong current password`);
          expect.soft(t.page, 'not changed').not.toContain('Your request is successful');
          expect.soft(t.messages, 'current password error (known defect OQ-MP-16: no message)').toMatch(/current password|incorrect|invalid|wrong/i);
        });
        await mpStep(`Audit Trail: "Company user change password" attempt by ${l.user} (known defect OQ-MP-16: none)`, async () => {
          const rows = await auditRows(page, 'Company user change password', l.user);
          await homePage.captureStep(`${level}: Audit Trail change password`);
          expect.soft(rows.length, 'attempt logged').toBeGreaterThan(0);
        });
      });
  }
});
