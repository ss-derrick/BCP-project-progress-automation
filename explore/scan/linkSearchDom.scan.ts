// READ ONLY (8 Dec 2026): how the Parent Child Company Link search shows its results (searches only)
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts linkSearchDom
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { referenceParentsFor } from '../../common/testdata/knownCompanies';

test(`Link search results layout (${ENV_NAME}, read only)`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(3 * 60_000);
  await loginAs({ loginPage, consolePage });
  const q = referenceParentsFor(ENV_NAME)!.master;
  await page.goto('/company/registerParentCompanySearch', { waitUntil: 'load' });
  const box = page.locator('#rightMainContent #search').first();
  await box.click(); await box.fill(q);
  await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForLoadState('load'); await page.waitForTimeout(1500);
  console.log('URL', page.url());
  console.log('TEXT', (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 900));
  console.log('ROWS', JSON.stringify(await page.locator('#rightMainContent tr').allInnerTexts()).slice(0, 900));
  const html = await page.locator('#rightMainContent').innerHTML();
  const i = html.search(/Total Records/i);
  console.log('HTML', html.slice(Math.max(0, i - 200), i + 1800).replace(/\s+/g, ' '));
});
