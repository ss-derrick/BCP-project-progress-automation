// READ ONLY (8 Dec 2026): what Parent Company Summary returns for the TD-09 reference parents (searches only)
//   $env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts parentFindB
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { referenceParentsFor } from '../../common/testdata/knownCompanies';

test(`TD-09 parents on Parent Company Summary (${ENV_NAME}, read only)`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(4 * 60_000);
  await loginAs({ loginPage, consolePage });
  const ref = referenceParentsFor(ENV_NAME)!;
  for (const q of [ref.master, ref.master.split(' ')[0], ref.hq]) {
    await page.goto('/company/parentCompanyListing', { waitUntil: 'load' });
    const box = page.locator('#rightMainContent #search').first();
    await box.click(); await box.fill(q);
    await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).first().click();
    await page.waitForLoadState('load');
    const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
    const rows = await page.locator('#rightMainContent table tr').evaluateAll((trs) => trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' | ')).filter(Boolean).slice(0, 6));
    console.log(`SEARCH "${q}" -> ${page.url()} | ${text.match(/Total Records:\s*\d+/)?.[0] ?? (text.includes('No record found') ? 'No record found' : '?')}\n   ${rows.join('\n   ')}`);
  }
});
