// READ ONLY (16 Dec 2026): for each parent in SCAN_PARENTS ('A|B'), its Parent Company Summary row, Quicklink options
// and the companies linked to it now (Unlink Companies list, opened only, never submitted).
//   ENV_NAME=UAT-FASSBAYAR SCAN_PARENTS='Master Auto Parent - Edit|HQ Auto Parent - Edit' npx playwright test --config explore/scan/scan.config.ts parentChildren
// Output: explore/scan/results/parentChildren-<env>.json (git-ignored)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { Credentials, ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/parentChildren-${ENV_NAME.toLowerCase()}.json`;
const PARENTS = (process.env.SCAN_PARENTS ?? '').split('|').filter(Boolean);
const clean = (t: string) => t.replace(/\s+/g, ' ').trim();

test(`parent children on ${ENV_NAME} (read only)`, async ({ page }) => {
  test.setTimeout(600_000);
  page.on('dialog', (d) => d.dismiss().catch(() => undefined));
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 2)); };
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();

  for (const name of PARENTS) {
    const r: Record<string, unknown> = {};
    out[name] = r;
    try {
      // through the menus, as a user does (a direct /company/searchParent?search= link gives the error page on Fassbayar)
      await page.goto('/company', { waitUntil: 'load', timeout: 90_000 });
      await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Parent Company Summary\s*$/ }).first().click();
      await page.waitForLoadState('load');
      r.listUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
      r.listFirstRows = (await page.locator('#dataRow tr.dataListMid').allInnerTexts()).slice(0, 5).map(clean);
      await page.locator('#search').fill(name);
      await page.getByRole('link', { name: 'Search', exact: true }).first().click();
      await page.waitForLoadState('load'); await page.waitForTimeout(2000);
      r.searchUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
      const rows = page.locator('#dataRow tr.dataListMid');
      r.rows = (await rows.allInnerTexts()).map(clean);
      const row = rows.filter({ hasText: name }).first();
      await row.waitFor({ timeout: 30_000 });
      r.quicklinks = (await row.locator('select.selectInTable option').allInnerTexts()).map((t) => t.trim());
      await row.locator('select.selectInTable').selectOption({ label: 'Unlink Companies' });
      await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
      await page.waitForLoadState('load'); await page.waitForTimeout(2000);
      r.unlinkUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
      r.linked = await page.locator('select[multiple]').evaluateAll((ss) => ss.map((s) =>
        `${(s as HTMLSelectElement).name}: ${Array.from((s as HTMLSelectElement).options).map((o) => o.text.trim()).join(' | ')}`));
      await page.screenshot({ path: `test-results/parentChildren-${name.replace(/\W+/g, '-')}.png`, fullPage: true });
    } catch (e) {
      r.error = String(e).split('\n')[0].slice(0, 300);
      await page.screenshot({ path: `test-results/parentChildren-${name.replace(/\W+/g, '-')}-error.png`, fullPage: true }).catch(() => undefined);
    }
    save();
  }
});
