// READ-ONLY probe of Add a Company field validation for TC-APH-BP-CMP-032..035 / 040 (and the FB rows):
// the validation script (regex_* rules, messages, content-validator upload code), each field's maxlength,
// and what each test value shows after Tab. Submit is NOT clicked; Confirm is never clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyValidation
// Output: explore/scan/results/companyValidation-<env>.json + .js dumps (local only)
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const OUT = 'explore/scan/results';

const errorsNear = (page: Page, id: string) => page.evaluate((fid) => {
  const el = document.getElementById(fid);
  const shown = [...document.querySelectorAll('#step1 *')].filter((e) => e.children.length === 0 && (e as HTMLElement).offsetWidth > 0)
    .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter((t) => /^(Please|Invalid|Duplicat|Method|Maximum|Minimum)/i.test(t));
  return { value: (el as HTMLInputElement | null)?.value, cls: el?.className, err: document.getElementById(`${fid}Error`)?.textContent?.trim(), shown };
}, id);

test(`Add a Company validation probe on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(10 * 60_000);
  fs.mkdirSync(OUT, { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME };
  const scripts: string[] = [];
  page.on('response', async (r) => {
    if (/\.js(\?|$)/.test(r.url()) && !/jquery|bootstrap|chosen|datepicker/i.test(r.url())) scripts.push(r.url());
  });
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto('/company/register');
  await page.waitForLoadState('networkidle').catch(() => {});

  // 1. fields: maxlength, value/placeholder, error element
  out.fields = await page.locator('#step1 input, #step1 select, #step1 textarea').evaluateAll((els) => els
    .filter((e) => (e as HTMLElement).offsetWidth > 0 || (e as HTMLInputElement).type === 'file')
    .map((e) => { const i = e as HTMLInputElement; return { id: i.id, name: i.name, type: i.type, maxlength: i.getAttribute('maxlength'), value: i.value, placeholder: i.placeholder, onchange: i.getAttribute('onchange'), onblur: i.getAttribute('onblur') }; }));

  // 2. page scripts (inline + validator files)
  const inline = await page.locator('script:not([src])').allTextContents();
  fs.writeFileSync(`${OUT}/companyValidation-${env}-inline.js`, inline.join('\n\n/* ---- */\n\n'));
  const srcs = await page.locator('script[src]').evaluateAll((s) => s.map((x) => (x as HTMLScriptElement).src));
  out.scriptSrcs = srcs;
  for (const src of srcs.filter((s) => !/jquery|bootstrap|chosen|datepicker|moment/i.test(s))) {
    const body = await page.evaluate(async (u) => (await fetch(u)).text(), src).catch(() => '');
    fs.writeFileSync(`${OUT}/companyValidation-${env}-${src.split('/').pop()!.split('?')[0]}`, body);
  }

  // 3. content validation block
  const cv = page.locator('#descriptionValidatorRadioOption');
  out.contentValidation = { present: await cv.count(), html: await page.locator('#descriptionValidatorRadioOption').evaluate((e) => e.closest('div,td,tr')?.parentElement?.outerHTML?.slice(0, 3000)).catch(() => '') };
  if (await cv.count()) {
    await cv.check();
    await page.waitForTimeout(500);
    out.contentValidationTicked = await page.locator('#realupload').evaluate((e) => ({ visible: (e as HTMLElement).offsetWidth > 0, accept: e.getAttribute('accept'), onchange: e.getAttribute('onchange'), parent: e.parentElement?.parentElement?.outerHTML.slice(0, 2500) }));
    await cv.uncheck();
  }

  // 4. each test value after Tab (no Submit)
  const probes: [string, string][] = [
    ['postcode', '4000'], ['postcode', '4A000'], ['postcode', '50000'],
    ['city', 'K'], ['city', 'KL#'], ['city', 'Kuala Lumpur'],
    ['businessRegistrationNo', 'AB 12'], ['businessRegistrationNo', 'AB-12/34'],
    ['contact_prefix', '01'], ['contact_prefix', '012'],
    ['contact_body', '123456'], ['contact_body', '1234567'], ['contact_body', '12345678'], ['contact_body', '123456789'],
    ['email', 'abc@'], ['email', 'abc@test.com'],
    ['businessName', 'A'.repeat(25)], ['businessName', 'A'.repeat(26)], ['businessName', 'A'.repeat(50)], ['businessName', 'A'.repeat(51)],
    ['businessShortName', 'A'.repeat(25)], ['businessShortName', 'A'.repeat(26)],
    ['address1', 'A'.repeat(51)], ['address1', 'A'.repeat(250)], ['address1', 'A'.repeat(251)],
    ['fullName', 'A'.repeat(20)], ['fullName', 'A'.repeat(21)], ['fullName', 'A'.repeat(50)],
    ['partnerPrefix', 'A'.repeat(20)], ['partnerPrefix', 'A'.repeat(21)],
    ['city', 'A'.repeat(16)], ['businessContact', '1'.repeat(21)],
    ['maxAmountPerTransac', '9'], ['maxAmountPerTransac', '10'], ['maxAmountPerTransac', '999999999'], ['maxAmountPerTransac', '9999999999'],
    ['maxAmountPerTransac', '12.50'], ['maxAmountPerTransac', '-1'], ['maxAmountPerTransac', 'abc'], ['maxAmountPerTransac', ''],
    ['maxAmountPerDay', '9'], ['maxAmountPerMonth', '9'],
  ];
  // Fassbayar sheet CMP-033 / 034 / 037 / 038 / 039 test data (fields that exist only on Fassbayar are skipped elsewhere)
  if (/FASSBAYAR/i.test(ENV_NAME)) probes.push(
    ['postcode', 'ABCDE'], ['city', 'Kuala_Lumpur'], ['businessRegistrationNo', 'AB#12'], ['contact_body', '12ab5678'],
    ['email', 'a@b'], ['email', 'A@B.COM'], ['email', 'x@y.museum'],
    ['businessSST', 'S'.repeat(51)], ['businessTIN', 'T'.repeat(51)],
    ['businessBankAccountNo', '1234-5678'], ['businessBankAccountNo', '1'.repeat(30)], ['businessBankAccountNo', '1'.repeat(31)],
    ['businessBankAccountHolderName', 'H'.repeat(51)], ['businessBankAccountHolderName', 'Ahmad 2'],
    ['specialField1Value', 'R'.repeat(100)], ['specialField1Value', 'R'.repeat(101)], ['specialField1Value', 'a<b'],
    ['specialField1Value', ".,:;?!-_/()&@#%+*'$"],
    ['rentalPerMonth', '0'], ['rentalPerMonth', '9999.99'], ['rentalPerMonth', '10000'], ['rentalPerMonth', '12.345'], ['rentalPerMonth', 'abc'],
    ['remarks', 'abcdefghij'], ['remarks', 'M'.repeat(501)], ['remarks', 'note #1'],
  );
  const results: unknown[] = [];
  for (const [id, v] of probes) {
    const box = page.locator(`#${id}`);
    if (!(await box.count())) { results.push({ id, typed: v, missing: true }); continue; }
    await box.fill('');
    await box.pressSequentially(v, { delay: 0 }).catch(() => {});
    await box.press('Tab');
    await page.waitForTimeout(250);
    const errIds = await page.locator('[id$="Error"], [id$="error"]').evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => `${e.id}=${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 140)}`));
    const counter = id === 'remarks' ? await page.locator('#rightMainContent').innerText().then((t) => (t.match(/Max characters:[^\n]*/) ?? [''])[0]).catch(() => '') : '';
    results.push({ id, typed: v.length > 12 ? `${v[0]}x${v.length}` : v, ...(await errorsNear(page, id)), errIds, counter });
  }
  out.probes = results;
  await page.screenshot({ path: `test-results/companyValidation-${env}.png`, fullPage: true });
  fs.writeFileSync(`${OUT}/companyValidation-${env}.json`, JSON.stringify(out, null, 2));
});
