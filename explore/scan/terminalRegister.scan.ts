// READ ONLY (10 Dec 2026, APH + FB TRM-003 .. 038): Register New Terminal - how it is reached, its fields, the template,
// and the result page of ONE Upload with only invalid rows (MID not registered, 14-digit MID, 7-digit TID): Upload only
// validates, Submit is NEVER clicked, nothing is saved. Also: a Delete link's target page (opened, never submitted) and,
// on APH, the Fassbayar Sync History pop-up.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts terminalRegister
// Output: explore/scan/results/terminalRegister-<env>* (git-ignored: real TIDs / MIDs)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/terminalRegister-${ENV_NAME.toLowerCase()}`;

test(`Register New Terminal (${ENV_NAME}, Upload only)`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(10 * 60_000);
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  const main = page.locator('#rightMainContent');
  await loginAs({ loginPage, consolePage });
  await page.goto('/mobileUser', { waitUntil: 'load', timeout: 120_000 });
  out.mobileUserQuicklinks = await page.locator('#leftPanel a').allInnerTexts();
  const link = page.locator('#leftPanel a').filter({ hasText: /Register New Terminal/i }).first();
  if (await link.count()) await link.click(); else await page.goto('/terminal/register');
  await page.waitForLoadState('load');
  out.url = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.title = await page.title();
  out.text = (await main.innerText()).replace(/\s+/g, ' ').slice(0, 1500);
  out.inputs = await main.locator('input, select').evaluateAll((es) => es.map((e) => { const i = e as HTMLInputElement; return `${i.tagName}:${i.type}:${i.name}#${i.id} accept=${i.accept} visible=${i.offsetWidth > 0}`; }));
  out.links = await main.locator('a').evaluateAll((as) => as.filter((a) => (a as HTMLElement).offsetWidth > 0).map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href') ?? ''} ${a.getAttribute('onclick') ?? ''}`.slice(0, 160)));
  out.steps = await page.locator('#steps li').allInnerTexts().catch(() => []);
  await page.screenshot({ path: `${OUT}-1-register.png`, fullPage: true });
  save();

  // template
  const tpl = main.locator('a').filter({ hasText: /template/i }).first();
  if (await tpl.count()) {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }).catch(() => null), tpl.click()]);
    if (dl) { const p = await dl.path(); out.template = { name: dl.suggestedFilename(), text: p ? fs.readFileSync(p, 'utf8').slice(0, 2000) : '' }; }
    await page.goto(String(out.url), { waitUntil: 'load' });
  }
  save();

  // one Upload, only invalid rows (nothing can be approved)
  const fb = ENV_NAME.toUpperCase().includes('FASS');
  const header = fb ? 'TID;MID;HOST;TIDTYPE;TENURE;MUID' : 'TID;MID;HOST;TIDTYPE';
  const pad = fb ? ';;' : '';
  const csv = [header, `9${Date.now().toString().slice(-7)};999999999999901;UOB;Retail${pad}`, `8${Date.now().toString().slice(-7)};99999999999990;UOB;Retail${pad}`, `1234567;999999999999901;UOB;Retail${pad}`].join('\r\n') + '\r\n';
  const file = `${OUT}-upload.csv`; fs.writeFileSync(file, csv); out.uploaded = csv;
  const fileInput = page.locator('input[type=file]').first();
  await fileInput.setInputFiles(file);
  await page.screenshot({ path: `${OUT}-2-chosen.png`, fullPage: true });
  await main.locator('a, button, input[type=button], input[type=submit]').filter({ hasText: /^\s*Upload\s*$/ }).first().click().catch(async () => { await page.locator('#upload').click(); });
  await page.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => {});
  out.afterUploadUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.afterUploadText = (await main.innerText()).replace(/\s+/g, ' ').slice(0, 3000);
  out.afterUploadTables = await main.locator('table').evaluateAll((ts) => ts.map((t) => Array.from(t.querySelectorAll('tr')).slice(0, 8).map((tr) => Array.from(tr.querySelectorAll('th,td')).map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' | '))));
  out.afterUploadButtons = await main.locator('a, button').evaluateAll((as) => as.filter((a) => (a as HTMLElement).offsetWidth > 0).map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href') ?? ''} ${a.getAttribute('onclick') ?? ''}`.slice(0, 160)));
  await page.screenshot({ path: `${OUT}-3-after-upload.png`, fullPage: true });
  save();   // Submit / Register is NOT clicked

  // Terminal Summary: a Delete link (opened only if it leads to a form; never submitted) and APH Sync History
  await page.goto('/terminal', { waitUntil: 'load', timeout: 120_000 });
  out.summaryUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  const del = page.locator('#dataRow tr.dataListMid a[href*="deleteItem"]').first();
  out.deleteHref = await del.getAttribute('href').catch(() => null);
  out.deleteOnclick = await del.getAttribute('onclick').catch(() => null);
  out.deleteRow = await page.locator('#dataRow tr.dataListMid').filter({ has: page.locator('a[href*="deleteItem"]') }).first().innerText().catch(() => '');
  const sync = page.locator('#dataRow tr.dataListMid a[href*="syncHistory"], #dataRow tr.dataListMid a').filter({ hasText: /Sync History/i }).first();
  if (await sync.count()) {
    out.syncHref = await sync.getAttribute('href'); out.syncOnclick = await sync.getAttribute('onclick');
    await sync.click().catch(() => {}); await page.waitForTimeout(3000);
    out.syncPopup = (await page.locator('.fancybox-inner, .ui-dialog, iframe').first().innerText().catch(() => '')).slice(0, 800);
    out.syncFrames = page.frames().map((f) => f.url().replace(/^https?:\/\/[^/]+/, ''));
    for (const f of page.frames()) if (/syncHistory/i.test(f.url())) out.syncFrameText = (await f.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 1200);
    await page.screenshot({ path: `${OUT}-4-sync.png`, fullPage: true });
  }
  save();
  console.log(JSON.stringify(out, null, 2).slice(0, 9000));
});
