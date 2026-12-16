// READ-ONLY check (15 Dec 2026) for baseline XCUT-003 on the 5 screens whose browser title differed in the dry run.
// Kai Wen checked them by hand and sees the Excel names. For each URL this reads: the screen title on the page
// (.barPaddTitle), the <title> in the HTML the server sent, document.title right after load, and document.title again
// after the network is quiet + 3 s (in case a script sets it late). Opens pages only; never clicks anything.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts xcut003Titles
// Output: explore/scan/results/xcut003Titles-<env>.json (git-ignored), screenshots test-results/xcut003Titles-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/xcut003Titles-${env}`;
const OUT = `explore/scan/results/xcut003Titles-${env}.json`;
const URLS = ['/company/parentCompanyListing', '/company/registerMasterMerchant', '/company/registerParentCompanySearch', '/admin/getIppRegister', '/fasstap/list'];
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}

test('XCUT-003 titles of 5 screens (read only)', async ({ page }) => {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  await login(page);
  const out: Record<string, unknown>[] = [];
  for (const url of URLS) {
    const resp = await page.goto(url, { waitUntil: 'load' });
    const html = (await resp?.text().catch(() => '')) ?? '';
    const htmlTitle = sp((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/&amp;/g, '&'));
    const atLoad = sp(await page.title());
    const heading = sp(await page.locator('.barPaddTitle').first().innerText({ timeout: 3_000 }).catch(() => ''));
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(3_000);
    const later = sp(await page.title());
    const titleTags = await page.evaluate(() => document.querySelectorAll('title').length);
    out.push({ url, finalUrl: new URL(page.url()).pathname, heading, htmlTitle, atLoad, later, titleTags });
    await page.screenshot({ path: `${SHOTS}/${url.replace(/\W+/g, '_')}.png` });
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
