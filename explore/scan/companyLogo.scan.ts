// READ ONLY (8 Dec 2026): Upload / Remove Company Logo (baseline FB CMP-088 / 089 / 090, screens SCR-CMP-S09 / S10).
// Every request that is not a GET is ABORTED, so nothing can be saved: the scan only reads the two pages, their
// controls and scripts, and what the page says to a .txt file, to "Next" with nothing chosen, and to a PNG + Next.
//   $env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts companyLogo
// Output: explore/scan/results/companyLogo-<env>.json + screenshots (git-ignored)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/companyLogo-${ENV_NAME.toLowerCase()}`;
// 1x1 transparent PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test(`Company logo scan on ${ENV_NAME} (read only)`, async ({ loginPage, consolePage, homePage }) => {
  test.setTimeout(10 * 60_000);
  const page = homePage.page;
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });

  const blocked: string[] = [];
  const dialogs: string[] = [];
  page.on('dialog', async (d) => { dialogs.push(`${d.type()}: ${d.message()}`); await d.dismiss().catch(() => {}); });
  await page.route('**/*', (route) => {
    const req = route.request();
    if (req.method() !== 'GET') { blocked.push(`${req.method()} ${req.url()}`); return route.abort(); }
    return route.continue();
  });
  out.blockedRequests = blocked;
  out.dialogs = dialogs;

  const dir = path.resolve('explore/scan/results');
  fs.mkdirSync(dir, { recursive: true });
  const txt = path.join(dir, 'logo-not-image.txt');
  const png = path.join(dir, 'logo-ok.png');
  fs.writeFileSync(txt, 'not an image');
  fs.writeFileSync(png, PNG);

  const read = async (key: string) => {
    const r: Record<string, unknown> = {};
    r.title = await page.title();
    r.url = page.url();
    r.text = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 2500);
    r.controls = await page.locator('#rightMainContent').evaluate((root) => Array.from(root.querySelectorAll('input, a, button, select, form'))
      .map((e) => {
        const el = e as HTMLInputElement;
        const vis = (e as HTMLElement).offsetWidth > 0;
        return `${vis ? '' : '(hidden) '}${e.tagName}:${el.type ?? ''}:${el.name ?? ''}#${e.id}.${(e.className || '').toString().slice(0, 40)} "${(e.textContent ?? '').trim().slice(0, 40)}"` +
          ` href=${e.getAttribute('href') ?? ''} accept=${e.getAttribute('accept') ?? ''} action=${e.getAttribute('action') ?? ''} onclick=${(e.getAttribute('onclick') ?? '').slice(0, 80)}`;
      })).catch(() => []);
    r.options = await page.locator('#snList option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).text.trim())).catch(() => []);
    r.visibleMessages = await page.locator('.error, .errorMsg, .alert, [id$="Error"], .help-block, .text-danger, label.error')
      .evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => (e.textContent ?? '').trim()).filter(Boolean)).catch(() => []);
    await page.screenshot({ path: `${OUT}-${key}.png`, fullPage: true });
    return r;
  };

  // ---- Upload Company Logo (SCR-CMP-S09)
  await page.goto('/company/uploadCompanyLogo'); await page.waitForLoadState('load');
  out.upload = await read('upload-1-open');
  out.uploadScripts = await page.evaluate(() => Array.from(document.scripts).map((s) => s.textContent ?? '')
    .filter((t) => /logo|fileData|realupload|snList|selectedSn|Please select|image|png|jpe?g|size/i.test(t))
    .map((t) => t.replace(/\s+/g, ' ').slice(0, 6000)));
  out.uploadForm = (await page.locator('#rightMainContent').innerHTML().catch(() => '')).replace(/\s+/g, ' ').slice(0, 12000);
  save();

  const next = page.locator('#rightMainContent').getByText(/^\s*Next\s*$/).first();
  if (await next.count()) {
    await next.click().catch((e) => { dialogs.push(`Next click failed: ${String(e).split('\n')[0]}`); });
    await page.waitForTimeout(2000);
    out.uploadNextNoFile = await read('upload-2-next-no-file');
    save();
  }

  // the page's own messages (hidden inputs read by its script)
  out.uploadMessages = await page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('input[id^="sm"]'))
    .map((e) => [e.id, (e as HTMLInputElement).value])));
  out.loaderAfterNext = await page.locator('#loader').innerText().catch(() => '');
  save();

  // Choosing a file posts it at once (doUploadImage): only with LOGO_SCAN_FILES=true (the POST is still aborted)
  const file = page.locator('input[type=file]').first();
  if (process.env.LOGO_SCAN_FILES === 'true' && await file.count()) {
    await page.goto('/company/uploadCompanyLogo'); await page.waitForLoadState('load');
    await file.setInputFiles(txt);
    await page.waitForTimeout(2000);
    out.uploadTxt = await read('upload-3-txt-chosen');
    if (await next.count()) { await next.click().catch(() => {}); await page.waitForTimeout(2000); out.uploadTxtNext = await read('upload-4-txt-next'); }
    save();

    await page.goto('/company/uploadCompanyLogo'); await page.waitForLoadState('load');
    await page.locator('input[type=file]').first().setInputFiles(png);
    await page.waitForTimeout(2000);
    out.uploadPng = await read('upload-5-png-chosen');
    if (await next.count()) { await next.click().catch(() => {}); await page.waitForTimeout(3000); out.uploadPngNext = await read('upload-6-png-next'); }
    save();
    // step 2 (if shown): Confirm with no company selected - a POST would be aborted
    const confirm = page.locator('#rightMainContent').getByText(/^\s*Confirm\s*$/).first();
    if (await confirm.count() && await confirm.isVisible()) {
      await confirm.click().catch(() => {}); await page.waitForTimeout(2000);
      out.uploadConfirmNoCompany = await read('upload-7-confirm-no-company');
      save();
    }
  }

  // ---- Remove Company Logo (SCR-CMP-S10)
  await page.goto('/company/removeCompanyLogo'); await page.waitForLoadState('load');
  out.remove = await read('remove-1-open');
  out.removeScripts = await page.evaluate(() => Array.from(document.scripts).map((s) => s.textContent ?? '')
    .filter((t) => /logo|snList|selectedSn|Please select|remove/i.test(t)).map((t) => t.replace(/\s+/g, ' ').slice(0, 6000)));
  const submit = page.locator('#rightMainContent').getByText(/^\s*Submit\s*$/).first();
  if (await submit.count()) {
    await submit.click().catch(() => {}); await page.waitForTimeout(2000);
    out.removeSubmitNoCompany = await read('remove-2-submit-no-company');
  }
  save();
});
