// READ-ONLY exploration (25 Nov 2026) for baseline CMP-013 (Maybank: Retail MID + AMEX MID) and CMP-019
// (Fasspay QR Host: Fasspay Wallet + QR schemes). On Add a Company, per host chosen on MID row 0:
// card scheme options, payment types enabled, which boxes appear after ticking each payment type
// (QR schemes, Host Swing Priority), MID max length. Never submitted: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyHosts
// Output: explore/scan/results/add-company-hosts-<env>.json (local only, git-ignored), screenshots test-results/add-company-hosts-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/add-company-hosts-${env}`;

async function openForm(page: Page): Promise<void> {
  await page.goto('/company');
  await page.locator('#leftPanel').getByRole('link', { name: 'Add a Company', exact: true }).click();
  await page.waitForURL(/register/, { timeout: 60_000 });
  await page.waitForLoadState('load');
}

// Visible inputs of MID row 0 (name, type, checked)
const visibleRow = (page: Page) => page.locator('#step1 #paymentOption0').evaluate((row) =>
  Array.from(row.querySelectorAll('input, select')).filter((f) => (f as HTMLElement).offsetWidth > 0)
    .map((f) => `${(f as HTMLInputElement).name || f.id}${(f as HTMLInputElement).type === 'checkbox' ? ((f as HTMLInputElement).checked ? '[x]' : '[ ]') : ''}${(f as HTMLInputElement).disabled ? '(disabled)' : ''}`));

test(`explore Maybank / Fasspay QR Host MID rows on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(8 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  const out: Record<string, unknown> = {};

  for (const host of ['MBB', 'FP']) {
    await openForm(page);
    const row = page.locator('#step1 #paymentOption0');
    const r: Record<string, unknown> = {};
    r.midMaxlength = await row.locator('[name="mid0"]').getAttribute('maxlength');
    await row.locator('[name="serviceProvider0"]').selectOption(host);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);
    r.cardSchemeOptions = await row.locator('select[name="cardScheme0"] option').allInnerTexts();
    r.afterHost = await visibleRow(page);
    // tick each enabled payment type alone and see which extra boxes appear
    const types = await row.locator('input[type=checkbox][name$="Checkbox0"]').evaluateAll((bs) =>
      bs.filter((b) => (b as HTMLElement).offsetWidth > 0 && !(b as HTMLInputElement).disabled).map((b) => (b as HTMLInputElement).name));
    r.enabledTypes = types;
    const perType: Record<string, unknown> = {};
    for (const t of types) {
      const box = row.locator(`[name="${t}"]`);
      await box.check().catch(() => {});
      await page.waitForTimeout(1000);
      perType[t] = { visible: await visibleRow(page), cardSchemeOptions: await row.locator('select[name="cardScheme0"] option').allInnerTexts() };
      await page.screenshot({ path: `${SHOTS}/${host}-${t}.png`, fullPage: true });
      await box.uncheck().catch(() => {});
      await page.waitForTimeout(600);
    }
    r.perType = perType;
    // MID rule for this host (the page's own regex names)
    r.midRules = await page.evaluate(() => Object.keys(window).filter((k) => /^regex_mid/i.test(k))
      .map((k) => `${k}=${String((window as unknown as Record<string, unknown>)[k])}`));
    out[host] = r;
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/add-company-hosts-${env}.json`, JSON.stringify(out, null, 2));
});
