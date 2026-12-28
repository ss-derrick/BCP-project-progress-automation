import { test } from '@playwright/test';
import type { LoginPage } from '../../common/pages/LoginPage';
import type { ConsolePage } from '../../common/pages/ConsolePage';
import { ENV_NAME, MP_LEVELS, type MerchantLevel } from '../../portals.config';

// Merchant Portal: log in as one of the three levels (Master / HQ / Merchant) of the sheet's Test Data (TD-01 / 03 / 04).
// Same login form and Home as the System Portal: the shared LoginPage / ConsolePage do the work.
export async function loginAsLevel(pages: { loginPage: LoginPage; consolePage: ConsolePage }, level: MerchantLevel): Promise<void> {
  const l = MP_LEVELS[level];
  if (!l.password) {
    throw new Error(`HUMAN ACTION REQUIRED: no password for the ${level} level of ${ENV_NAME}. ` +
      `Fill in ${ENV_NAME.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_${level.toUpperCase()}_PASSWORD in the .env file (see .env.example).`);
  }
  await test.step(`Log in as the ${level} level (${l.td}, ${l.role}: ${l.user})`, async () => {
    await pages.loginPage.open();
    await pages.loginPage.verifyLoginPage();
    await pages.loginPage.login(l.user, l.password);
    await pages.consolePage.verifyLoggedIn();
  });
}

// One test per level: the sheet has one row per level (e.g. XCUT-001 Master, 002 HQ, 003 Merchant)
export const byLevel = (ids: Record<MerchantLevel, string>) =>
  (Object.keys(ids) as MerchantLevel[]).map((level) => ({ level, id: ids[level], profile: MP_LEVELS[level] }));
