// READ-ONLY exploration (30 Nov 2026) for baseline CMP-104 / 105 / 106 (APH SCR-CMP-S09 / S11 / S13):
//   Reinstate Company Access form (/company/activate), Reinstate Authoriser form (/company/activateAuthorizer),
//   Edit Mobile App Settings (/company/editMobileAppSetting).
// What fields, options, defaults, max lengths, counters and errors do they have, and which test data opens them?
// NOTHING IS SAVED: the Reinstate forms are never submitted (blank remarks checked with the page's own
// validateInput1(), as Derrick's TC-MU-017 / 029 do); Edit Mobile App Settings goes to Review & Confirm at most,
// then Back (Confirm is never clicked).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts reinstateMobileApp
// Output: explore/scan/results/reinstate-mobileapp-<env>.json (local only, git-ignored), screenshots test-results/reinstate-mobileapp-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { referenceCompanyFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/reinstate-mobileapp-${env}`;
const OUT = `explore/scan/results/reinstate-mobileapp-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}

// Every input / select / textarea / radio / checkbox / file on the form, as the page has it
async function formFields(page: Page) {
  return page.locator('#rightMainContent').evaluate((root) => Array.from(root.querySelectorAll('input, select, textarea')).map((e) => {
    const el = e as HTMLInputElement;
    return {
      tag: el.tagName.toLowerCase(), type: el.type, name: el.name, id: el.id,
      visible: !!(el.offsetWidth || el.offsetHeight), maxlength: el.getAttribute('maxlength'), readOnly: el.readOnly,
      disabled: el.disabled, checked: (el as HTMLInputElement).checked, value: el.value, accept: el.getAttribute('accept'),
      options: el.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()) : undefined,
      selected: el.tagName === 'SELECT' ? (e as HTMLSelectElement).selectedOptions[0]?.text.trim() : undefined,
      onchange: el.getAttribute('onchange'), onkeyup: el.getAttribute('onkeyup'), onclick: el.getAttribute('onclick')
    };
  }).filter((f) => f.type !== 'hidden'));
}

async function visibleErrors(page: Page) {
  return page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('[id$="Error"], .error, .errorMsg'))
    .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
    .map((e) => [e.id || e.className, (e.textContent ?? '').replace(/\s+/g, ' ').trim()])));
}

async function pageFunctions(page: Page) {
  return page.evaluate(() => ['validateInput1', 'validateInput', 'validateForm', 'submitForm', 'countChar', 'limitText']
    .filter((n) => typeof (window as unknown as Record<string, unknown>)[n] === 'function'));
}

// Reinstate form (company or authoriser): read it, blank check with validateInput1(), counter at 10 / 250 / 251. Never submitted.
async function readReinstateForm(page: Page, label: string) {
  const r: Record<string, unknown> = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title() };
  r.text = sp(await page.locator('#rightMainContent').innerText()).slice(0, 1500);
  r.fields = await formFields(page);
  r.functions = await pageFunctions(page);
  r.buttons = await page.locator('#rightMainContent a:visible, #rightMainContent button:visible, #rightMainContent input[type=button]:visible, #rightMainContent input[type=submit]:visible')
    .evaluateAll((bs) => bs.map((b) => ((b as HTMLElement).innerText || (b as HTMLInputElement).value || '').trim()).filter(Boolean));
  await shot(page, `${label}-1-form`);
  const remarks = page.locator('#rightMainContent textarea').first();
  const counter = page.locator('[name="countdown"]').first();
  if (await remarks.count()) {
    await remarks.fill('');
    r.blankValidate = await page.evaluate(() => { const f = (window as unknown as { validateInput1?: () => boolean }).validateInput1; return f ? Boolean(f()) : 'no validateInput1'; });
    r.blankErrors = await visibleErrors(page);
    await shot(page, `${label}-2-blank-validate`);
    await remarks.fill('abcdefghij'); await remarks.press('End');
    r.counterAfter10 = await counter.inputValue().catch(() => '(no counter)');
    await remarks.fill('x'.repeat(250)); await remarks.press('End');
    r.lengthAfter250 = (await remarks.inputValue()).length; r.counterAfter250 = await counter.inputValue().catch(() => '');
    await remarks.fill('y'.repeat(251)); await remarks.press('End');
    r.lengthAfter251 = (await remarks.inputValue()).length; r.counterAfter251 = await counter.inputValue().catch(() => '');
    await remarks.fill('   '); await remarks.press('End');
    r.spacesValidate = await page.evaluate(() => { const f = (window as unknown as { validateInput1?: () => boolean }).validateInput1; return f ? Boolean(f()) : 'no validateInput1'; });
    r.spacesErrors = await visibleErrors(page);
    await remarks.fill('<script>&%$#@!'); await remarks.press('End');
    r.specialValidate = await page.evaluate(() => { const f = (window as unknown as { validateInput1?: () => boolean }).validateInput1; return f ? Boolean(f()) : 'no validateInput1'; });
    r.specialErrors = await visibleErrors(page);
    await shot(page, `${label}-3-special`);
    await remarks.fill('');
  }
  return r;
}

async function companyList(page: Page, status: string) {
  await page.goto('/company');
  await page.locator('select[name="status"]').first().selectOption({ label: status });
  await page.locator('#rightMainContent').getByRole('button', { name: /search/i }).last().click().catch(async () => {
    await page.locator('#rightMainContent a, #rightMainContent input[type=button]').filter({ hasText: /^\s*Search\s*$/ }).last().click();
  });
  await page.waitForLoadState('load');
  return page.locator('#dataRow tr.dataListMid');
}

async function quicklink(page: Page, row: ReturnType<Page['locator']>, action: string) {
  await row.locator('select.selectInTable').selectOption({ label: action });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(1000);
}

test(`explore Reinstate Company / Authoriser and Edit Mobile App Settings on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(15 * 60_000);
  page.setDefaultTimeout(20_000);
  page.on('dialog', (d) => d.dismiss().catch(() => {}));   // never accept a confirm box
  fs.mkdirSync(SHOTS, { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  await login(page);

  // ---- CMP-104: Reinstate Company Access (needs a SUSPENDED company) ----
  const suspended = await companyList(page, 'Suspended');
  const nSusp = await suspended.count();
  out.suspendedCompaniesOnPage1 = nSusp;
  out.suspendedCompanies = [];
  for (let i = 0; i < Math.min(nSusp, 10); i++) (out.suspendedCompanies as string[]).push(sp(await suspended.nth(i).locator('td').first().innerText()));
  if (nSusp) {
    const row = suspended.first();
    out.reinstateCompanyQuicklinks = (await row.locator('select.selectInTable option').allInnerTexts()).map((t) => t.trim());
    await quicklink(page, row, 'Reinstate Company Access');
    out.reinstateCompany = { company: (out.suspendedCompanies as string[])[0], ...(await readReinstateForm(page, 'cmp104')) };
  }

  // ---- CMP-105: Reinstate Authoriser (needs a company whose AUTHORISER is suspended) ----
  // No list filter for it: open Company Details of companies (suspended ones first, then active) and look for the button.
  const found: Record<string, unknown> = { checked: [] as string[] };
  for (const status of ['Suspended', 'Active']) {
    if (found.company) break;
    for (let i = 0; i < 15 && !found.company; i++) {
      const rows = await companyList(page, status);
      if (i >= await rows.count()) break;
      const name = sp(await rows.nth(i).locator('td').first().innerText());
      await quicklink(page, rows.nth(i), 'View Details');
      (found.checked as string[]).push(`${status}: ${name}`);
      const btn = page.locator('#rightMainContent a, #rightMainContent button').filter({ hasText: /^\s*Reinstate Authori[sz]er\s*$/ }).first();
      if (await btn.count()) {
        found.company = name;
        await shot(page, 'cmp105-0-details');
        await btn.click();
        await page.waitForLoadState('load');
        await page.waitForTimeout(1000);
        Object.assign(found, await readReinstateForm(page, 'cmp105'));
      }
    }
  }
  out.reinstateAuthoriser = found;

  // ---- CMP-106: Edit Mobile App Settings (TD-06 reference company; Review at most, then Back) ----
  const mid = referenceCompanyFor(ENV_NAME)?.mid ?? '';
  out.mobileAppCompanyMid = mid;
  await page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  await quicklink(page, row, 'View Details');
  out.detailsMobileAppText = sp(((await page.locator('#rightMainContent').innerText()).match(/Mobile App Settings[\s\S]{0,400}/) ?? [''])[0]);
  await page.locator('#rightMainContent a, #rightMainContent button').filter({ hasText: /^\s*Edit Mobile App Settings\s*$/ }).first().click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(1000);
  const m: Record<string, unknown> = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title() };
  m.text = sp(await page.locator('#rightMainContent').innerText()).slice(0, 2000);
  m.fields = await formFields(page);
  m.functions = await pageFunctions(page);
  await shot(page, 'cmp106-1-form');
  const submit = page.locator('#rightMainContent a, #rightMainContent button, #rightMainContent input[type=button]').filter({ hasText: /^\s*Submit\s*$/ }).first();
  const back = page.locator('#rightMainContent a, #rightMainContent button, #rightMainContent input[type=button]').filter({ hasText: /^\s*Back\s*$/ }).first();
  const toReview = async (label: string) => {
    await submit.click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    const review = sp(await page.locator('#rightMainContent').innerText());
    const r = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), errors: await visibleErrors(page), reviewShown: /Review & Confirm/.test(review) && (await back.count()) > 0, text: review.slice(0, 800) };
    await shot(page, `cmp106-${label}`);
    if (r.reviewShown) { await back.click(); await page.waitForLoadState('load'); await page.waitForTimeout(1000); }
    return r;
  };
  // a) as it is (defaults)
  m.submitAsIs = await toReview('2-submit-as-is');
  // b) content validation ticked, no file
  const cb = page.locator('#descriptionValidatorRadioOption');
  if (await cb.count()) {
    if (!(await cb.isChecked())) await cb.check().catch(() => cb.click());
    m.afterTickFields = await formFields(page);
    m.submitTickedNoFile = await toReview('3-ticked-no-file');
    // c) a .txt file instead of .js
    const real = page.locator('#realupload');
    if (await real.count()) {
      const txt = `${SHOTS}/not-js.txt`;
      fs.writeFileSync(txt, 'not a javascript file');
      if (!(await cb.isChecked())) await cb.check().catch(() => cb.click());
      await real.setInputFiles(txt).catch((e) => { m.txtUploadError = String(e).slice(0, 200); });
      m.fakeuploadAfterTxt = await page.locator('#fakeupload').inputValue().catch(() => '');
      m.submitTxtFile = await toReview('4-txt-file');
    }
  }
  // Mandatory radio
  const mand = page.locator('#paymentDescConfigRadioMandatory');
  if (await mand.count()) {
    m.radioDefaults = { optional: await page.locator('#paymentDescConfigRadioOptional').isChecked().catch(() => null), mandatory: await mand.isChecked() };
  }
  out.editMobileApp = m;

  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(`written ${OUT}`);
});
