// READ ONLY (8 Dec 2026): the four company listings of the Search Standard (baseline CMP-118 .. 121): what a search
// does (URL, Total Records, Page x of n, rows, "No record found") for the known record, a 1-character value and a value
// that does not exist. Only searches are run.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts searchStandard
// Output: explore/scan/results/searchStandard-<env>.json (git-ignored)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import type { Page } from '@playwright/test';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { referenceCompanyFor, referenceParentsFor, workingCompanyFor } from '../../common/testdata/knownCompanies';

const OUT = `explore/scan/results/searchStandard-${ENV_NAME.toLowerCase()}`;

async function snapshot(page: Page) {
  const main = page.locator('#rightMainContent');
  const text = (await main.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const rows = await main.locator('table tr').evaluateAll((trs) => trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' | ')).filter((t) => t.length > 0).slice(0, 6));
  return {
    url: page.url(), total: text.match(/Total Records:\s*[\d,]+/)?.[0] ?? '', pages: text.match(/Page\s+\d+\s+of\s+\d+/)?.[0] ?? '',
    noRecord: /No record found/i.test(text), error: /An error has occurred|Page not found/i.test(text) || /\/issue\//.test(page.url()),
    pageLinks: await main.locator('a[href*="page="]').evaluateAll((as) => as.slice(0, 4).map((a) => a.getAttribute('href'))),
    rows, textTail: text.slice(-300)
  };
}

test(`Search Standard listings scan on ${ENV_NAME} (read only)`, async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
  test.setTimeout(10 * 60_000);
  const page = homePage.page;
  const out: Record<string, unknown> = {};
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  const ref = referenceCompanyFor(ENV_NAME)!, parents = referenceParentsFor(ENV_NAME)!, td07 = workingCompanyFor(ENV_NAME)!;

  const typeAndSearch = async (box: ReturnType<Page['locator']>, q: string) => {
    await box.click(); await box.fill(q);
    await page.locator('#rightMainContent').getByRole('link', { name: 'Search', exact: true }).first().click();
    await page.waitForLoadState('load'); await page.waitForTimeout(1500);
  };

  const listings: [string, string, string][] = [
    ['allCompanies', '/company', ref.businessName],
    ['parentSummary', '/company/parentCompanyListing', parents.master],
    ['linkSearch', '/company/registerParentCompanySearch', td07.businessName]
  ];
  for (const [key, url, record] of listings) {
    const r: Record<string, unknown> = {};
    out[key] = r;
    for (const [label, q] of [['record', record], ['oneChar', record.slice(2, 3)], ['none', 'ZZQXNOTEXIST'], ['blank', '']]) {
      await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.waitForLoadState('load');
      await typeAndSearch(page.locator('#rightMainContent #search').first(), q);
      r[label] = { q, ...(await snapshot(page)) };
      save();
    }
  }
  // Switch Company: pop-up on Company Details; its search opens the results in the main page
  const r: Record<string, unknown> = {};
  out.switchCompany = r;
  for (const [label, q] of [['record', ref.businessName], ['oneChar', ref.businessName.slice(2, 3)], ['none', 'ZZQXNOTEXIST'], ['blank', '']]) {
    await homePage.openAllCompanies();
    await cd.openFor(td07.mid);
    await page.locator('#rightMainContent a').filter({ hasText: /^\s*Switch Company\s*$/ }).first().click();
    const fr = page.frameLocator('iframe').last();
    const box = fr.locator('input[type=text]').first();
    await box.waitFor({ timeout: 20_000 });
    await box.fill(q);
    await fr.getByRole('link', { name: 'Search', exact: true }).or(fr.getByRole('button', { name: 'Search', exact: true })).first().click();
    await page.waitForTimeout(3000); await page.waitForLoadState('load');
    r[label] = { q, ...(await snapshot(page)) };
    save();
  }
});
