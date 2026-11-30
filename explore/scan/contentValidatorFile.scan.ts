// READ-ONLY: does any company already have a content validator (.js)? Opens Company Details and the
// Edit Mobile App Settings page (no Submit) of the TD-06 / TD-07 companies and the first Active companies,
// records the Content Validation section, hidden currFileName / currJsVersion and any .js link, and fetches it.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts contentValidatorFile
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();

test(`content validator files on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(15 * 60_000);
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  // detail links of the first 4 pages of Active companies
  await page.goto('/company');
  await page.locator('select[name="status"]').selectOption({ label: 'Active' });
  await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
  await page.waitForLoadState('load');
  const base = new URL(page.url());
  const ids: string[] = [];
  for (let p = 1; p <= 8; p++) {
    base.searchParams.set('page', String(p));
    await page.goto(base.toString());
    ids.push(...(await page.locator('#dataRow input[name=itemid]').evaluateAll((is) => is.map((i) => (i as HTMLInputElement).value))).filter(Boolean));
  }
  const found: unknown[] = [];
  for (const v of ids.slice(0, 120)) {
    const url = `/company/viewDetails?itemid=${v}`;
    await page.goto(url);
    const text = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ');
    const cv = (text.match(/Content Validation.{0,160}/) ?? [''])[0];
    const links = await page.locator('a[href*=".js"], a[href*="Js"], a[href*="javascript" i]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href).filter((h) => !h.startsWith('javascript:')));
    if (!/No Content Validator|Disabled/i.test(cv) || links.length) found.push({ url, cv, links });
  }
  fs.writeFileSync(`explore/scan/results/contentValidatorFile-${env}.json`, JSON.stringify({ sample: ids.slice(0, 3), checked: Math.min(ids.length, 120), found }, null, 2));
});
