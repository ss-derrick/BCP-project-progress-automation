// READ-ONLY probe for TC-APH-BP-CMP-040 / TC-FB-BP-CMP-040 (and CMP-032): what Submit
// (POST /company/checkItemsAvailability) answers for each content-validator file, and for the TD-06 business name.
// Fills a valid new company, uploads a file, Submit, reads the answer, Back. Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts contentValidator
// Output: explore/scan/results/contentValidator-<env>.json (local only)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { HomePage } from '../../common/pages/HomePage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost } from '../../common/creation/hostCompanyData';
import { referenceCompanyFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const DIR = `test-results/contentValidator-${env}`;
const NAMES = ['validate', 'validateDescription', 'validateContent', 'isValid', 'check', 'validator', 'checkDescription', 'validatePaymentDescription', 'main'];
const FILES: Record<string, string> = {
  'syntax-error.js': 'function validate( {',
  'no-function.js': 'var x = 1;\n',
  'all-names.js': NAMES.map((n) => `function ${n}(a, b, c) { return true; }`).join('\n') + '\n',
  ...Object.fromEntries(NAMES.map((n) => [`only-${n}.js`, `function ${n}(a, b, c) { return true; }\n`]))
};

test(`content validator probe on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(15 * 60_000);
  fs.mkdirSync(DIR, { recursive: true });
  for (const [n, body] of Object.entries(FILES)) fs.writeFileSync(`${DIR}/${n}`, body);
  const host = hostsFor().find((h) => h.code === 'GP') ?? hostsFor()[0];
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  await new HomePage(page).openAllCompanies();

  const out: Record<string, unknown> = { env: ENV_NAME, host: host.code };
  const submit = async () => {
    const answer = page.waitForResponse((r) => r.url().includes('/company/checkItemsAvailability'), { timeout: 60_000 }).then((r) => r.text()).catch((e) => `NO ANSWER: ${e}`);
    await form.submitButton.click();
    const text = await answer;
    await page.waitForTimeout(1_500);
    const msgs = await page.locator('#step1 *').evaluateAll((els) => els.filter((e) => e.children.length === 0 && (e as HTMLElement).offsetWidth > 0)
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter((t) => /^(Please|Duplicat|Required|Error|Invalid)/.test(t)));
    const review = await form.confirmButton.isVisible() && await form.confirmButton.evaluate((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.left < innerWidth; });
    return { answer: text.slice(0, 300), msgs, review };
  };
  const back = async () => { await page.locator('#step2 .prev, #step2 a.prev').first().click().catch(() => {}); await page.waitForTimeout(1_000); };

  // fresh valid company each time (unique name / MID)
  const fresh = async () => {
    await page.goto('/company/register');
    await form.open();
    await form.fillCompany(createCompanyForHost(host));
  };

  // 1. duplicate business name (TD-06)
  const ref = referenceCompanyFor(ENV_NAME);
  if (ref) {
    await fresh();
    await page.locator('#businessName').fill(ref.businessName);
    await page.locator('#businessName').press('Tab');
    out.duplicateName = { name: ref.businessName, ...(await submit()) };
    await page.screenshot({ path: `${DIR}/duplicate-name.png`, fullPage: true });
  }

  // 2. content validation: no file, .txt, each .js
  await fresh();
  await page.locator('#descriptionValidatorRadioOption').check();
  out.noFile = await submit();
  await page.screenshot({ path: `${DIR}/no-file.png`, fullPage: true });
  fs.writeFileSync(`${DIR}/notes.txt`, 'plain text, not JavaScript\n');
  await page.locator('#realupload').setInputFiles(`${DIR}/notes.txt`);
  await page.waitForTimeout(500);
  out.txt = { msgs: await page.locator('#javascError').innerText().catch(() => ''), fake: await page.locator('#fakeupload').inputValue() };
  await page.screenshot({ path: `${DIR}/txt.png`, fullPage: true });

  const files: Record<string, unknown> = {};
  for (const n of Object.keys(FILES)) {
    await fresh();
    await page.locator('#descriptionValidatorRadioOption').check();
    await page.locator('#realupload').setInputFiles(`${DIR}/${n}`);
    files[n] = await submit();
    await page.screenshot({ path: `${DIR}/${n}.png`, fullPage: true });
    if ((files[n] as { review: boolean }).review) await back();
    fs.writeFileSync(`explore/scan/results/contentValidator-${env}.json`, JSON.stringify({ ...out, files }, null, 2));
  }
  out.files = files;
  fs.writeFileSync(`explore/scan/results/contentValidator-${env}.json`, JSON.stringify(out, null, 2));
});
