// READ ONLY (16 Dec 2026, TC-TRM-030 / Hazirah's cross-check): the company that owns SCAN_MID, and its Company Details
// MID block (payment types ticked: Retail / QR / ...). Nothing is changed.
//   ENV_NAME=UAT-FASSBAYAR SCAN_MID=261210121533133 npx playwright test --config explore/scan/scan.config.ts midSettings
// Output: explore/scan/results/midSettings-<env>.json, screenshot test-results/midSettings-<mid>.png
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { Credentials, ENV_NAME } from '../../portals.config';

const MID = process.env.SCAN_MID ?? '';
const clean = (t: string) => t.replace(/\s+/g, ' ').trim();

test(`MID settings of ${MID} on ${ENV_NAME} (read only)`, async ({ page }) => {
  test.setTimeout(300_000);
  const out: Record<string, unknown> = { env: ENV_NAME, mid: MID, at: new Date().toISOString() };
  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(`explore/scan/results/midSettings-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2)); };
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  try {
    await page.goto(`/company/search?search=${encodeURIComponent(MID)}`, { waitUntil: 'load', timeout: 90_000 });
    const rows = page.locator('#dataRow tr.dataListMid');
    out.rows = (await rows.allInnerTexts()).map(clean);
    const row = rows.filter({ hasText: MID }).first();
    await row.waitFor({ timeout: 30_000 });
    await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await page.waitForURL(/viewDetails/, { timeout: 60_000 });
    await page.waitForLoadState('load');
    const text = clean(await page.locator('#rightMainContent').innerText());
    const at = text.indexOf(MID);
    const ms = text.indexOf("MID Settings"); out.midBlock = ms >= 0 ? text.slice(ms, ms + 900) : at >= 0 ? text.slice(Math.max(0, at - 40), at + 700) : '(MID not found in the details text)';
    await page.screenshot({ path: `test-results/midSettings-${MID}.png`, fullPage: true });
  } catch (e) { out.error = String(e).split('\n')[0].slice(0, 300); }
  save();
});
