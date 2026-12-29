import { test, expect } from '../../../common/fixtures/base';
import type { Page } from '@playwright/test';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { FIREWALL_BLOCK_TEXT, LOGIN_HEADING, LOGIN_PATH, MP_LEVELS, merchantPortal as MP } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Login and logout (sheet module AUTH, areas 1.1 Login and 1.5 Logout).
//   TC-FB-MP-AUTH-001             login page elements
//   TC-FB-MP-AUTH-002 / 003 / 004 the level's authoriser logs in, Home opens - Master / HQ / Merchant
//   TC-FB-MP-AUTH-005             wrong password / unknown User ID / blank refused
//   TC-FB-MP-AUTH-020             script and SQL text in the login fields is plain text
//   TC-FB-MP-AUTH-045 / 046 / 047 logout ends the session - Master / HQ / Merchant
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/login

const MODULE = 'Login (AUTH)';

// Submit the login form and wait for the answer (Home, or the login page again)
async function submitLogin(page: Page, user: string, password: string): Promise<void> {
  await page.goto(LOGIN_PATH);
  await page.locator('#t_username').fill(user);
  await page.locator('#t_password').fill(password);
  await page.locator('#login_btn').click();
  await page.waitForLoadState('domcontentloaded');
  await page.waitForURL(/\/(console|auth\/login|issue\/)/, { timeout: 60_000 }).catch(() => {});
}

test.describe('Merchant Portal login', { tag: '@login' }, () => {

  test(
    'Login page shows the expected labels, buttons and footer',
    testCase({ id: 'TC-FB-MP-AUTH-001', module: MODULE, priority: 'Medium', suite: ['smoke'] }),
    async ({ loginPage }) => {
      await loginPage.open();
      await mpStep(`Browser title "${MP.loginTitle}", heading "${LOGIN_HEADING}"`, async () => {
        await expect.soft(loginPage.page).toHaveTitle(MP.loginTitle);
        await expect.soft(loginPage.title).toBeVisible();
      });
      await mpStep('User ID, Password, Submit, Forgot Password', async () => {
        await expect.soft(loginPage.usernameInput).toBeVisible();
        await expect.soft(loginPage.passwordInput).toBeVisible();
        await expect.soft(loginPage.passwordInput, 'password is masked').toHaveAttribute('type', 'password');
        await expect.soft(loginPage.submitButton).toBeVisible();
        await expect.soft(loginPage.page.getByText('User ID', { exact: true })).toBeVisible();
        await expect.soft(loginPage.page.getByText('Password', { exact: true })).toBeVisible();
        await expect.soft(loginPage.page.getByText('Forgot Password', { exact: true })).toBeVisible();
      });
      await mpStep('Footer: copyright and supported browsers', async () => {
        await expect.soft(loginPage.page.getByText(MP.footer)).toBeVisible();
        await expect.soft(loginPage.page.getByText(MP.supportedBrowsers)).toBeVisible();
        await loginPage.captureStep('Merchant Portal Login page');
      });
    }
  );

  for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-AUTH-002', HQ: 'TC-FB-MP-AUTH-003', Merchant: 'TC-FB-MP-AUTH-004' })) {
    test(
      `Authoriser logs in and Home opens for the ${level} level`,
      testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ loginPage, consolePage, homePage: home, page }) => {
        const started = Date.now();
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`Home opens: "Good Day, ${profile.user}", menu ${profile.allCompanies ? 'with' : 'without'} All Companies`, async () => {
          await expect(page).toHaveURL(/\/console/);
          await expect.soft(home.header).toContainText(`Good Day, ${profile.user}`);
          await expect.soft(home.page.locator('#topNavi a[href="/company"]'), 'All Companies menu').toHaveCount(profile.allCompanies ? 1 : 0);
          await home.captureStep(`${level}: Home after login`);
        });
        await mpStep('"Login to System" for this user in the Audit Trail', async () => {
          await page.goto('/admin/auditTrail');
          await page.waitForLoadState('domcontentloaded');
          const row = page.locator('table tbody tr').filter({ hasText: profile.user }).filter({ hasText: /Login to System/i }).first();
          await expect.soft(row, `Audit Trail row "Login to System" by ${profile.user}`).toBeVisible();
          if (await row.isVisible()) {
            test.info().annotations.push({ type: 'info', description: `Audit Trail: ${(await row.innerText()).replace(/\s+/g, ' ').trim()} (login at ${new Date(started).toISOString()})` });
          }
          await home.captureStep(`${level}: Audit Trail - Login to System`);
        });
      }
    );
  }

  test(
    'Wrong password or unknown User ID is rejected',
    testCase({ id: 'TC-FB-MP-AUTH-005', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ page, loginPage, consolePage }) => {
      const merchant = MP_LEVELS.Merchant;
      const runs = [
        { name: `Run 1: valid User ID (${merchant.td} ${merchant.user}) + wrong password`, user: merchant.user, password: 'Wrong#Pass1' },
        { name: 'Run 2: unknown User ID', user: `nosuchuser${Date.now() % 100000}`, password: 'Wrong#Pass1' },
        { name: 'Run 3: User ID and password blank', user: '', password: '' }
      ];
      for (const r of runs) {
        await mpStep(`${r.name}: stays on the login page with "${MP.wrongLogin}", no session`, async () => {
          await submitLogin(page, r.user, r.password);
          expect.soft(page.url(), `${r.name}: still on the login page`).toContain(LOGIN_PATH);
          await expect.soft(page.getByText(MP.wrongLogin), `${r.name}: message`).toBeVisible();
          await loginPage.captureStep(r.name);
          await page.goto('/console');
          expect.soft(page.url(), `${r.name}: no session (Home sends back to login)`).toContain(LOGIN_PATH);
        });
      }
      // Run 1 counted one failed login for the main Merchant user (TD-04, never to be suspended): a good login resets it to 0
      await mpStep(`Reset ${merchant.td}'s failed-login counter: log in with the right password, then log out`, async () => {
        await loginAsLevel({ loginPage, consolePage }, 'Merchant');
        await consolePage.logout();
      });
    }
  );

  test(
    'Script and SQL text in the login fields is treated as plain text',
    testCase({ id: 'TC-FB-MP-AUTH-020', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (d) => { dialogs.push(d.message()); await d.dismiss(); });
      for (const [name, user] of [['SQL', "' OR '1'='1"], ['Script', '<script>alert(1)</script>']] as const) {
        await mpStep(`${name}: User ID = ${user} -> refused like a wrong login, no script runs, no error page`, async () => {
          await submitLogin(page, user, "' OR '1'='1");
          // the office firewall (FortiGate IPS) may stop the request before it reaches the portal: Blocked (environment)
          if (await page.getByText(FIREWALL_BLOCK_TEXT).isVisible().catch(() => false)) {
            await loginPage.captureStep(`${name} text: blocked by the office firewall (FortiGate), not sent to the portal`);
            throw new Error(`Blocked by the office firewall ("${FIREWALL_BLOCK_TEXT}", FortiGate): the ${name} text never reached the portal. ` +
              'Run this case from a network without the firewall, or ask IT to allow it for the UAT portal.');
          }
          expect.soft(page.url(), `${name}: still on the login page`).toContain(LOGIN_PATH);
          expect.soft(page.url(), `${name}: no error page`).not.toMatch(/\/issue\//);
          await expect.soft(page.getByText(MP.wrongLogin), `${name}: "${MP.wrongLogin}"`).toBeVisible();
          await expect.soft(page.getByText(/An error has occurred|Exception|SQL/i), `${name}: no error text`).toHaveCount(0);
          await loginPage.captureStep(`${name} text refused`);
        });
      }
      expect(dialogs, 'no alert() pop-up (script did not run)').toEqual([]);
    }
  );

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-AUTH-045', HQ: 'TC-FB-MP-AUTH-046', Merchant: 'TC-FB-MP-AUTH-047' })) {
    test(
      `Logout ends the session - ${level}`,
      testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep('LOGOUT -> login page', async () => {
          await consolePage.logout();
          await page.waitForURL(/\/auth\/login/, { timeout: 60_000 });
          await loginPage.captureStep(`${level}: after LOGOUT`);
        });
        await mpStep('Back -> login page, no data', async () => {
          await page.goBack();
          await page.waitForLoadState('domcontentloaded');
          if (!/\/auth\/login/.test(page.url())) await page.reload();   // a page from the browser cache: reload asks the server
          expect.soft(page.url(), 'Back after logout').toMatch(/\/auth\/login/);
          await loginPage.captureStep(`${level}: Back after logout`);
        });
        await mpStep('Open /transaction directly -> login page', async () => {
          await page.goto('/transaction');
          await page.waitForLoadState('domcontentloaded');
          expect(page.url(), '/transaction without logging in').toMatch(/\/auth\/login/);
          await loginPage.captureStep(`${level}: /transaction after logout`);
        });
      }
    );
  }
});
