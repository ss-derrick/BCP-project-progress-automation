// READ-ONLY scan of Bulk Company Upload (baseline CMP-072 .. 078): the page (/company/bulkupload, Fassbayar also
// /company/bulkEditUpload), its template download, and the answer to files that cannot create anything: a .xlsx, an
// empty CSV and a header-only CSV. No data row is ever uploaded.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts bulkUpload
// Output: explore/scan/results/bulkUpload-<env>.json + templates + screenshots (local only)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/bulkUpload-${ENV_NAME.toLowerCase()}`;

test(`Bulk upload scan on ${ENV_NAME}`, async ({ loginPage, consolePage, homePage }) => {
  test.setTimeout(10 * 60_000);
  const page = homePage.page;
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  out.quicklinks = await page.locator('#leftPanel a').allInnerTexts();
  save();

  const tmp = path.resolve('explore/scan/results');
  fs.writeFileSync(path.join(tmp, 'bulk-empty.csv'), '');
  fs.writeFileSync(path.join(tmp, 'bulk-not-csv.xlsx'), 'PK\u0003\u0004 not really a spreadsheet');

  for (const url of ['/company/bulkupload', '/company/bulkEditUpload']) {
    const key = url.split('/').pop()!;
    const r: Record<string, unknown> = {};
    out[key] = r;
    const resp = await page.goto(url);
    await page.waitForLoadState('load');
    r.status = resp?.status();
    r.title = (await page.title());
    r.text = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1500);
    r.controls = await page.locator('#rightMainContent').evaluate((root) => Array.from(root.querySelectorAll('input, a, button, select'))
      .filter((e) => (e as HTMLElement).offsetWidth > 0 || (e as HTMLInputElement).type === 'file')
      .map((e) => `${e.tagName}:${(e as HTMLInputElement).type ?? ''}:${(e as HTMLInputElement).name ?? ''}#${e.id} "${(e.textContent ?? '').trim().slice(0, 40)}" href=${e.getAttribute('href') ?? ''} accept=${e.getAttribute('accept') ?? ''}`)).catch(() => []);
    await page.screenshot({ path: `${OUT}-${key}.png`, fullPage: true });
    save();
    if (r.status && Number(r.status) >= 400) continue;
    // template
    const link = page.getByText(/download template/i).first();
    if (await link.count()) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }).catch(() => null), link.click()]);
      if (dl) {
        const file = path.join(tmp, `bulkUpload-${ENV_NAME.toLowerCase()}-${key}-${dl.suggestedFilename()}`);
        await dl.saveAs(file);
        r.template = { name: dl.suggestedFilename(), text: fs.readFileSync(file, 'utf8').slice(0, 3000) };
      } else r.template = 'no download';
      save();
    }
    // files that cannot create anything
    const probes: Record<string, string> = {};
    r.probes = probes;
    for (const [label, file] of [['xlsx', 'bulk-not-csv.xlsx'], ['empty', 'bulk-empty.csv']]) {
      await page.goto(url); await page.waitForLoadState('load');
      const input = page.locator('input[type=file]').first();
      if (!(await input.count())) { probes[label] = 'no file input'; continue; }
      await input.setInputFiles(path.join(tmp, file));
      await page.waitForTimeout(800);
      const pre = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
      const upload = page.locator('#rightMainContent').getByText(/^\s*Upload\s*$/).last();
      page.once('dialog', (d) => { probes[`${label}-dialog`] = d.message(); d.dismiss().catch(() => {}); });
      if (await upload.count()) await upload.click().catch(() => {});
      await page.waitForTimeout(6000);
      const post = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ');
      probes[label] = `url=${page.url().replace(/^https?:\/\/[^/]+/, '')} | before: ${pre.slice(0, 200)} | after: ${post.slice(0, 600)}`;
      await page.screenshot({ path: `${OUT}-${key}-${label}.png`, fullPage: true });
      save();
    }
  }
});
