// READ-ONLY probe for TC-COMP-019 (CMP-006): Active companies on every page vs "Total Records", rows whose MID cell
// has no 10-15 digit MID, and where company 202304080000002 (in the export) appears on the screen.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyExportRows
import { test } from '@playwright/test';
import { Credentials, ENV_NAME } from '../../portals.config';

test(`company export rows on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(8 * 60_000);
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto('/company');
  await page.locator('select[name="status"]').selectOption({ label: 'Active' });
  await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
  await page.waitForLoadState('load');
  const text = await page.locator('#rightMainContent').innerText();
  const total = text.match(/Total Records:\s*([\d,]+)/)?.[1];
  const pages = Number(text.match(/Page\s+\d+\s+of\s+(\d+)/)?.[1] ?? '1');
  const base = new URL(page.url());
  let rows = 0; const noMid: string[] = []; const hits: string[] = []; const perPage: number[] = [];
  for (let p = 1; p <= pages; p++) {
    base.searchParams.set('page', String(p));
    await page.goto(base.toString());
    const cells = await page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
    rows += cells.length; perPage.push(cells.length);
    for (const c of cells) {
      if (!/\d{10,15}/.test(c[0] ?? '')) noMid.push(`p${p}: ${c.slice(0, 4).join(' | ')}`);
      if ((c[0] ?? '').includes('202304080000002')) hits.push(`p${p}: ${c.slice(0, 4).join(' | ')}`);
    }
  }
  console.log(`PROBE url=${base.pathname}${base.search} total=${total} pages=${pages} rowsRead=${rows}`);
  console.log(`PROBE rows per page: ${perPage.join(',')}`);
  console.log(`PROBE rows without a 10-15 digit MID (${noMid.length}):\n  ${noMid.join('\n  ')}`);
  console.log(`PROBE 202304080000002 on screen: ${hits.join(' ; ') || 'not found'}`);
  await page.goto('/company/search?search=202304080000002');
  console.log('PROBE search 202304080000002:', (await page.locator('#dataRow tr.dataListMid').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ')).join(' ;; ') || 'no rows');
});
