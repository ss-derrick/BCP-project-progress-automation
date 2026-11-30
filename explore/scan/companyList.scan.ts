// READ-ONLY exploration of All Companies > Company Summary for TC-APH-BP-CMP-003..006 / TC-FB-BP-CMP-003..006:
// Status + Created Date filters, a search with no match, every Quicklink (except Suspend) of the TD-06 reference
// company and how each listing shows its company, and the Export to CSV file (header, row count).
// Opens pages and downloads a file only: nothing is submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyList
// Output: explore/scan/results/companyList-<env>.json (local only), screenshots test-results/companyList-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { referenceCompanyFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/companyList-${env}`;
let n = 1;
const shot = (page: Page, label: string) => page.screenshot({ path: `${SHOTS}/${String(n++).padStart(2, '0')}-${label.replace(/[^\w-]+/g, '_').slice(0, 50)}.png`, fullPage: true }).catch(() => {});
const rowsOf = (page: Page) => page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
const textOf = async (page: Page) => (await page.locator('#rightMainContent').innerText()).replace(/[ \t]+/g, ' ');

test(`explore Company Summary list on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(10 * 60_000);
  page.setDefaultTimeout(30_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, scannedAt: new Date().toISOString() };
  const ref = referenceCompanyFor(ENV_NAME)!;
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  // 1. Status = Suspended (filter form), then the URL it used
  await page.goto('/company');
  await page.locator('select[name="status"]').selectOption({ label: 'Suspended' });
  await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
  await page.waitForLoadState('load');
  await shot(page, 'status-suspended');
  out.suspended = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), total: ((await textOf(page)).match(/Total Records:\s*[\d,]+/) ?? [''])[0],
    pageInfo: ((await textOf(page)).match(/Page\s+\d+\s+of\s+\d+/) ?? [''])[0], rows: (await rowsOf(page)).slice(0, 5) };

  // 2. the reference company's created date, then Active + that one day
  await page.goto(`/company/search?search=${ref.mid}`);
  const refRow = (await rowsOf(page))[0] ?? [];
  out.refRow = refRow;
  const created = (refRow[3] ?? '').match(/\d{2} \w{3} \d{4}/)?.[0] ?? '';
  if (created) {
    await page.goto('/company');
    await page.locator('select[name="status"]').selectOption({ label: 'Active' });
    for (const name of ['from', 'to']) await page.locator(`input[name="${name}"]`).first().evaluate((e, v) => { (e as HTMLInputElement).value = v; }, created);
    await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
    await page.waitForLoadState('load');
    await shot(page, 'active-one-day');
    out.activeOneDay = { created, url: page.url().replace(/^https?:\/\/[^/]+/, ''), total: ((await textOf(page)).match(/Total Records:\s*[\d,]+/) ?? [''])[0], rows: await rowsOf(page) };
  }

  // 3. no match
  await page.goto('/company/search?search=ZZNOMATCH999');
  await shot(page, 'no-match');
  out.noMatch = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), rows: (await rowsOf(page)).length, text: (await textOf(page)).slice(0, 600) };

  // 4. each Quicklink (except Suspend / Reinstate) of the reference company
  const quick: Record<string, unknown> = {};
  await page.goto(`/company/search?search=${ref.mid}`);
  const options = await page.locator('#dataRow tr.dataListMid').first().locator('select').evaluate((s) => [...(s as HTMLSelectElement).options].map((o) => o.text.trim()));
  for (const opt of options.filter((o) => !/Suspend|Reinstate/.test(o))) {
    await page.goto(`/company/search?search=${ref.mid}`);
    const row = page.locator('#dataRow tr.dataListMid').first();
    await row.locator('select').selectOption({ label: opt });
    const before = page.url();
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await page.waitForURL((u) => u.href !== before, { timeout: 30_000 }).catch(() => {});
    await page.waitForLoadState('load');
    await shot(page, `quicklink-${opt}`);
    const t = await textOf(page);
    quick[opt] = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title(), header: (t.match(/You are currently viewing[\s\S]{0,120}/) ?? [''])[0].replace(/\s+/g, ' '),
      columns: await page.locator('#dataRow tr.dataTitleMid th, #dataRow th').allInnerTexts().then((a) => a.map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)),
      total: (t.match(/Total Records:\s*[\d,]+/) ?? [''])[0], noRecord: /No record found/i.test(t), rows: (await rowsOf(page)).slice(0, 4), text: t.slice(0, 500) };
  }
  out.quicklinks = { options, pages: quick };

  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(`explore/scan/results/companyList-${env}.json`, JSON.stringify(out, null, 2)); };
  save();

  // 5. Export to CSV of Status = Active
  await page.goto('/company');
  await page.locator('select[name="status"]').selectOption({ label: 'Active' });
  await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
  await page.waitForLoadState('load');
  const screenTotal = ((await textOf(page)).match(/Total Records:\s*([\d,]+)/) ?? ['', '0'])[1];
  const exportLink = page.locator('#rightMainContent a').filter({ hasText: /^\s*Export to CSV\s*$/ }).first();
  const href = await exportLink.getAttribute('href');
  const t0 = Date.now();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 300_000 }), exportLink.click({ noWaitAfter: true })]);
  const file = `${SHOTS}/export-${dl.suggestedFilename()}`;
  await dl.saveAs(file);
  const csv = fs.readFileSync(file, 'utf8');
  const lines = csv.split(/\r?\n/).filter((l) => l.trim());
  out.export = { href, screenTotal, seconds: Math.round((Date.now() - t0) / 1000), file: dl.suggestedFilename(), header: lines[0], dataLines: lines.length - 1, sample: lines.slice(1, 3) };
  const sso = page.locator('#rightMainContent a').filter({ hasText: /^\s*Export SSO List\s*$/ });
  out.ssoButton = await sso.count();

  save();
});
