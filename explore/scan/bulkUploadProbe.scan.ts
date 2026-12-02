// DIAGNOSTIC (creates data if the portal accepts it): upload ONE valid generated row to Bulk Company Upload and record
// what the server answers (requests, status codes, redirects, page text). Used to find why every upload answers
// "File upload failed, please contact administrator." (2 Dec 2026).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts bulkUploadProbe
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../portals.config';
import { parseTemplate, bulkRow, bulkCsv } from '../../common/testdata/bulkCompanyCsv';

const OUT = `explore/scan/results/bulkUploadProbe-${ENV_NAME.toLowerCase()}`;

test(`Bulk upload probe on ${ENV_NAME}`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(10 * 60_000);
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  await page.goto('/company/bulkupload');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByText(/download template/i).first().click()]);
  const tplFile = path.resolve(`${OUT}-template.csv`);
  await dl.saveAs(tplFile);
  const tpl = parseTemplate(fs.readFileSync(tplFile, 'utf8'));
  const row = bulkRow(tpl, PORTAL_PROFILE.bulkUpload.validHosts[0], 1);
  const csv = bulkCsv(tpl, [row.values]);
  const file = path.resolve(`${OUT}-one-row.csv`);
  fs.writeFileSync(file, csv);
  out.row = Object.fromEntries(tpl.header.map((h, i) => [`${i}:${h.trim()}`, row.values[i]]).filter(([, v]) => v));
  save();

  const net: string[] = [];
  page.on('response', async (r) => {
    if (!/\.(js|css|png|gif|jpg|woff2?)(\?|$)/.test(r.url())) net.push(`${r.request().method()} ${r.url().replace(/^https?:\/\/[^/]+/, '')} -> ${r.status()} ${r.headers()['location'] ?? ''}`);
  });
  await page.goto('/company/bulkupload');
  await page.locator('#realupload').setInputFiles(file);
  out.formAction = await page.locator('form[name="uploadForm"]').evaluate((f) => `${(f as HTMLFormElement).method} ${(f as HTMLFormElement).action} ${(f as HTMLFormElement).enctype}`).catch((e) => String(e));
  out.formFields = await page.locator('form[name="uploadForm"] input').evaluateAll((es) => es.map((e) => `${(e as HTMLInputElement).type}:${(e as HTMLInputElement).name}=${(e as HTMLInputElement).type === 'file' ? ((e as HTMLInputElement).files?.[0]?.name ?? '') : (e as HTMLInputElement).value}`)).catch(() => []);
  await page.locator('#rightMainContent').getByRole('link', { name: 'Upload', exact: true }).last().click();
  await page.waitForLoadState('load', { timeout: 300_000 });
  await page.waitForTimeout(4000);
  out.network = net;
  out.after = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1500);
  out.url = page.url();
  await page.screenshot({ path: `${OUT}-after.png`, fullPage: true });
  save();
});
