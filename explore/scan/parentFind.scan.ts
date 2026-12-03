// READ-ONLY: HTML of a parent's row on Parent Child Company Link search and on Parent Company Summary search (to open a
// parent's Link / Unlink / View Details reliably). Nothing is submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentFind
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { referenceParentsFor } from '../../common/testdata/knownCompanies';

test(`Parent row HTML on ${ENV_NAME}`, async ({ loginPage, consolePage, page }) => {
  const name = referenceParentsFor(ENV_NAME)!.master;
  await loginAs({ loginPage, consolePage });
  const out: string[] = [];
  await page.goto(`/company/registerParentCompanySearch?search=${encodeURIComponent(name)}&action=search`);
  await page.waitForLoadState('load');
  out.push('LINK SEARCH: ' + (await page.locator('#rightMainContent').evaluate((r) => {
    const t = Array.from(r.querySelectorAll('table')).pop(); return (t?.outerHTML ?? r.innerHTML).replace(/\s+/g, ' ').slice(0, 3000);
  })));
  await page.goto('/company/parentCompanyListing');
  await page.waitForLoadState('load');
  const forms = await page.locator('#rightMainContent form').evaluateAll((fs) => fs.map((f) => `${(f as HTMLFormElement).name} ${(f as HTMLFormElement).action} inputs=${Array.from(f.querySelectorAll('input,select')).map((i) => `${(i as HTMLInputElement).name}#${i.id}`).join(',')}`));
  out.push('LISTING FORMS: ' + forms.join(' || '));
  const box = page.locator('#rightMainContent #search').first();
  await box.fill(name);
  await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForLoadState('load');
  out.push('LISTING URL: ' + page.url());
  out.push('LISTING: ' + (await page.locator('#rightMainContent').evaluate((r) => {
    const t = Array.from(r.querySelectorAll('table')).pop(); return (t?.outerHTML ?? r.innerHTML).replace(/\s+/g, ' ').slice(0, 3000);
  })));
  fs.writeFileSync(`explore/scan/results/parentFind-${ENV_NAME.toLowerCase()}.txt`, out.join('\n\n'));
});
