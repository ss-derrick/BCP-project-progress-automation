// READ-ONLY exploration (25 Nov 2026): Edit Company Details of a company with a Fasspay QR Host MID
// (APH "test company 1", child of test_create_company, viewDetails?itemid=1): how the QR schemes of an
// existing MID row appear (checkbox ids / checked). The form is opened and read, never submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts editQrMid
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

test(`explore QR schemes on Edit Company Details (${ENV_NAME})`, async ({ page }) => {
  test.setTimeout(4 * 60_000);
  page.setDefaultTimeout(20_000);
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto(process.env.DETAILS ?? '/company/viewDetails?itemid=1');
  await page.locator('#rightMainContent a').filter({ hasText: /^\s*Edit Company Details\s*$/ }).first().click();
  await page.waitForURL(/\/company\/edit/, { timeout: 60_000 });
  await page.waitForTimeout(1500);
  const rows = await page.locator('#step1').evaluate((f) => {
    const t = (f as HTMLElement).innerText.replace(/\s+/g, ' ');
    const mids = [...t.matchAll(/Merchant ID \(MID\)\s*:\s*(\d+)\s*Service Provider\s*:\s*([A-Za-z ]+?)\s*Status/g)].map((m) => `${m[1]} ${m[2]}`);
    const boxes = Array.from(f.querySelectorAll('input[type=checkbox]')).filter((b) => /QR|Wallet/i.test(b.id))
      .map((b) => `${b.id}|${(b as HTMLInputElement).name}|${(b as HTMLInputElement).checked ? 'x' : ' '}|${(b as HTMLElement).offsetWidth ? 'vis' : 'hid'}|${(b as HTMLInputElement).disabled ? 'dis' : ''}`);
    return { mids, boxes, text: t.slice(t.indexOf('MID Settings'), t.indexOf('MID Settings') + 1500) };
  });
  await page.screenshot({ path: `test-results/edit-qr-mid-${ENV_NAME.toLowerCase()}.png`, fullPage: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/edit-qr-mid-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(rows, null, 2));
});
