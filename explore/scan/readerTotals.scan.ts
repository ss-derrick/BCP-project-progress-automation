// READ ONLY (9 Dec 2026): Reader Summary totals: default listing vs "%" search vs each Status filter (searches only)
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts readerTotals
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';

test('Reader Summary totals (read only)', async ({ loginPage, consolePage, page }) => {
  test.setTimeout(5 * 60_000);
  await loginAs({ loginPage, consolePage });
  const total = async () => ((await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').match(/Total Records:\s*([\d,]+)/)?.[1] ?? (/No record found/.test(await page.locator('#rightMainContent').innerText()) ? '0' : '?'));
  await page.goto('/reader', { waitUntil: 'load', timeout: 120_000 });
  const filters = await page.locator('#rightMainContent select[name="status"], #rightMainContent #fromdate2, #rightMainContent #todate2').evaluateAll((es) => es.map((e) => `${(e as HTMLInputElement).name}=${(e as HTMLSelectElement).selectedOptions ? (e as HTMLSelectElement).selectedOptions[0]?.text : (e as HTMLInputElement).value}`));
  console.log(`DEFAULT ${page.url()} total ${await total()} | filters ${filters.join(', ')}`);
  const statusCounts: Record<string, string> = {};
  for (const st of ['Active', 'Suspended', 'Permanently Suspended']) {
    await page.goto('/reader', { waitUntil: 'load', timeout: 120_000 });
    await page.locator('#rightMainContent select[name="status"]').selectOption({ label: st });
    await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).nth(1).click();
    await page.waitForLoadState('load'); statusCounts[st] = await total();
  }
  console.log(`STATUS FILTER ${JSON.stringify(statusCounts)}`);
  await page.goto('/reader', { waitUntil: 'load', timeout: 120_000 });
  const box = page.locator('#rightMainContent #search'); await box.click(); await box.fill('%');
  await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForLoadState('load');
  const rows = await page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.slice(0, 50).map((tr) => (tr.querySelectorAll('td')[1]?.textContent ?? '').trim()));
  const dates = await page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.slice(0, 50).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').trim()).join(' | ')).slice(0, 3));
  console.log(`SEARCH % ${page.url()} total ${await total()} | first statuses ${[...new Set(rows)].join(', ')}\n  sample rows: ${dates.join('\n  ')}`);
});
