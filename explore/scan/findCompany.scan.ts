// READ-ONLY lookup (25 Nov 2026): find a company by name in All Companies and in Parent Company Summary,
// open its View Details and read it. Nothing is clicked besides search / View Details.
//   $env:ENV_NAME='UAT-APH'; $env:FIND='test_create_company'; npx playwright test --config explore/scan/scan.config.ts findCompany
// Output: explore/scan/results/find-company-<env>.json (local only, git-ignored), screenshots test-results/find-company-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/find-company-${env}`;
const FIND = process.env.FIND ?? 'test_create_company';

async function rowsText(page: Page): Promise<string[]> {
  return page.locator('#dataRow tr.dataListMid').evaluateAll((rs) =>
    rs.map((r) => Array.from(r.querySelectorAll('td')).slice(0, 5).map((td) => (td as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).join(' | ')));
}

test(`find "${FIND}" on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(5 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  const out: Record<string, unknown> = { find: FIND };

  // All Companies search
  await page.goto(`/company/search?search=${encodeURIComponent(FIND)}`);
  await page.waitForLoadState('load');
  out.allCompanies = await rowsText(page);
  await page.screenshot({ path: `${SHOTS}/1-all-companies.png`, fullPage: true });

  // Parent Company Summary search (same search box)
  await page.goto('/company');
  await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Parent Company Summary\s*$/ }).first().click();
  await page.waitForURL(/parentCompanyListing/, { timeout: 60_000 });
  await page.locator('#search').fill(FIND);
  await page.getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForLoadState('load');
  out.parentSearchUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.parents = await rowsText(page);
  await page.screenshot({ path: `${SHOTS}/2-parent-summary.png`, fullPage: true });

  // View Details of the first match (All Companies first, else parent)
  for (const [where, path] of [['allCompanies', `/company/search?search=${encodeURIComponent(FIND)}`], ['parent', String(out.parentSearchUrl)]] as const) {
    if (!(out[where === 'allCompanies' ? 'allCompanies' : 'parents'] as string[]).length) continue;
    await page.goto(path);
    await page.waitForLoadState('load');
    const row = page.locator('#dataRow tr.dataListMid').first();
    await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/3-${where}-details.png`, fullPage: true });
    out[`${where}Details`] = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await page.locator('#rightMainContent').innerText()).slice(0, 5000) };
  }
  // On a parent's details: "All Child Companies" list -> the first child's "View Details" (read-only)
  if (out.parentDetails) {
    const child = page.locator('#rightMainContent a').filter({ hasText: /^\s*View Details\s*$/ }).first();
    out.childLink = await child.evaluate((a) => a.outerHTML.slice(0, 300)).catch(() => 'none');
    if (await child.count()) {
      await child.click();
      await page.waitForLoadState('load');
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${SHOTS}/4-child-details.png`, fullPage: true });
      out.childDetails = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await page.locator('#rightMainContent').innerText()).slice(0, 7000) };
    }
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/find-company-${env}.json`, JSON.stringify(out, null, 2));
});
