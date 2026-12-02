// DIAGNOSTIC (Fassbayar; changes Reference 1-5 of the given TEST company only): upload a one-row Bulk Company Upload
// (Edit) CSV and record what the server answers (requests, status codes, page text) and the references after.
//   $env:ENV_NAME='UAT-Fassbayar'; $env:PROBE_MID='<mid of a test company>'; npx playwright test --config explore/scan/scan.config.ts bulkEditProbe
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/bulkEditProbe-${ENV_NAME.toLowerCase()}`;

test(`Bulk edit probe on ${ENV_NAME}`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(8 * 60_000);
  const mid = process.env.PROBE_MID!;
  const out: Record<string, unknown> = { env: ENV_NAME, mid };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  const open = async () => {
    await page.goto(`/company/search?search=${mid}`);
    const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
    await row.locator('select').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await page.waitForURL(/viewDetails\?itemid=\d+/);
    const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
    return { id: new URL(page.url()).searchParams.get('itemid'), name: text.match(/Business Name\s+(.*?)\s+Business Short Name/)?.[1] ?? '', special: text.match(/Special Fields.*?(?=MID Settings)/)?.[0] ?? '' };
  };
  const before = await open();
  out.before = before;
  const csv = `CompanyID;Business Name;Reference1;Reference2;Reference3;Reference4;Reference5\r\n${before.id};${before.name};PROBE1;PROBE2;PROBE3;PROBE4;PROBE5\r\n`;
  const file = path.resolve(`${OUT}.csv`);
  fs.writeFileSync(file, csv);
  out.csv = csv;
  const net: string[] = [];
  page.on('response', (r) => { if (!/\.(js|css|png|gif|jpg|ttf|woff2?)(\?|$)/.test(r.url())) net.push(`${r.request().method()} ${r.url().replace(/^https?:\/\/[^/]+/, '')} -> ${r.status()}`); });
  await page.goto('/company/bulkEditUpload');
  await page.locator('#realupload').setInputFiles(file);
  await page.waitForTimeout(800);
  out.form = await page.locator('form').evaluateAll((fs) => fs.map((f) => `${(f as HTMLFormElement).name} ${(f as HTMLFormElement).method} ${(f as HTMLFormElement).action}`));
  await page.locator('#rightMainContent').getByRole('link', { name: 'Upload', exact: true }).last().click();
  await page.waitForLoadState('load', { timeout: 300_000 });
  await page.waitForTimeout(4000);
  out.network = net;
  out.after = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ');
  await page.screenshot({ path: `${OUT}-after.png`, fullPage: true });
  out.afterRefs = (await open()).special;
  save();
});
