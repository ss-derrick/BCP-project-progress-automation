// READ-ONLY exploration (25 Nov 2026): Parent Company Summary > a record > Quicklink "View Details".
// What does a parent record show (MIDs, service provider, payment types, card schemes, linked companies)?
// Only View Details is opened; nothing is linked, unlinked or suspended.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentDetails
// Output: explore/scan/results/parent-details-<env>.json (local only, git-ignored), screenshots test-results/parent-details-<env>/
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/parent-details-${env}`;

test(`explore parent company details on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(10 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  await page.goto('/company');
  await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Parent Company Summary\s*$/ }).first().click();
  await page.waitForURL(/parentCompanyListing/, { timeout: 60_000 });
  const out: Record<string, unknown>[] = [];
  const rows = page.locator('#dataRow tr.dataListMid');
  // the first 3 records: View Details of each
  for (let i = 0; i < 3; i++) {
    const row = rows.nth(i);
    const name = (await row.locator('td').first().innerText()).trim();
    await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/${i + 1}-details.png`, fullPage: true });
    out.push({
      record: name, url: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title(),
      text: (await page.locator('#rightMainContent').innerText()).slice(0, 6000),
      buttons: await page.locator('#rightMainContent a, #rightMainContent button').evaluateAll((bs) =>
        bs.map((b) => (b.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean))
    });
    await page.goBack();
    await page.waitForLoadState('load');
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/parent-details-${env}.json`, JSON.stringify(out, null, 2));
});
