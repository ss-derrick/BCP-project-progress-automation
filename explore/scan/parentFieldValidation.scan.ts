// DRY RUN (3 Dec 2026) for baseline CMP-107 (Parent Company Summary search / filter fields), CMP-108 (Add a Parent
// Company: mandatory fields) and CMP-109 (Add a Parent Company: field format and length). Data-driven from the
// workbook's Field Registry (common/utils/fieldRegistry.ts): APH SCR-CMP-S19 / S20, Fassbayar SCR-CMP-S05 / S06.
// Client rules: the workbook's Validation Rules sheet (regex_* rows bound to the S20 fields), typed here.
// Submit only: Confirm is NEVER clicked, nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentFieldValidation
// Output: explore/scan/results/parentFieldValidation-<env>.json (git-ignored)
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { fieldRegistry, checkFormAgainstRegistry, formRows } from '../../common/utils/fieldRegistry';
import { createCompanyForHost } from '../../common/creation/hostCompanyData';

const env = ENV_NAME.toLowerCase();
const OUT = `explore/scan/results/parentFieldValidation-${env}.json`;
const SCREENS = PORTAL === 'fassbayar' ? { summary: 'SCR-CMP-S05', add: 'SCR-CMP-S06' } : { summary: 'SCR-CMP-S19', add: 'SCR-CMP-S20' };
const SPECIALS = `'"<>%`;

const errorsShown = (page: Page) => page.evaluate(() => Array.from(document.querySelectorAll('#rightMainContent [id$="Error"]'))
  .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
  .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`).filter((t) => !t.endsWith(': ')));
const reviewOpen = (page: Page) => page.locator('#submitThis').evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);

test(`dry run parent field validation (CMP-107..109) on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(1_200_000);
  const out: Record<string, any> = { env: ENV_NAME, at: new Date().toISOString(), screens: SCREENS };
  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 2)); };
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();

  const PART = process.env.SCAN_PART ?? 'all';   // 'summary' | 'add' | 'all' (the date picker typing crashed Chromium: last)
  // ---------- CMP-107: Parent Company Summary ----------
  if (PART !== 'add') try {
    const reg = fieldRegistry(SCREENS.summary);
    out.summaryRegistry = reg ? reg.rows.filter((r) => /input/i.test(r.type)).map((r) => `${r.fieldId} ${r.label} [${r.name || r.id}] ml=${r.maxlength} def=${r.default} opt=${r.options} ro=${r.readOnly}`) : 'NO REGISTRY';
    await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
    const main = page.locator('#rightMainContent');
    if (reg) out.summaryMismatches = await checkFormAgainstRegistry(main, reg, reg.rows.filter((r) => /input/i.test(r.type) && (r.id || r.name)));
    out.summaryFields = await page.evaluate(() => ['search', 'status', 'from', 'to'].map((id) => {
      const e = document.getElementById(id) as HTMLInputElement | null;
      return e ? `${id}: value "${e.value}" placeholder "${e.getAttribute('placeholder') ?? ''}" maxlength ${e.getAttribute('maxlength')} readonly ${e.readOnly}` : `${id}: (none)`;
    }));
    const err = async () => /An error has occurred|Page not found/.test(await main.innerText().catch(() => '')) || /\/issue\//.test(page.url());
    const search = async (v: string) => {
      await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
      const box = page.locator('#search'); await box.click(); await box.fill(v);
      const kept = (await box.inputValue()).length;
      await page.getByRole('link', { name: 'Search', exact: true }).first().click();
      await page.waitForLoadState('load'); await page.waitForTimeout(1500);
      return { value: v.length > 20 ? `${v.length} chars` : v, kept, url: page.url().replace(/^https?:\/\/[^/]+/, '').slice(0, 120), error: await err(),
        rows: await page.locator('#dataRow tr.dataListMid').count(), text: (await main.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200) };
    };
    out.searchRuns = [await search(SPECIALS), await search('M'.repeat(51)), await search('N'.repeat(101))];
    await page.goto(`/company/parentCompanyListing?status=${encodeURIComponent(SPECIALS)}&from=${encodeURIComponent(SPECIALS)}&to=${encodeURIComponent(SPECIALS)}`, { waitUntil: 'domcontentloaded' });
    out.filterSpecials = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), error: await err() };
    await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded' });
    const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: /active/i }).first();
    out.quicklinkActive = await row.locator('select.selectInTable option').allInnerTexts().catch(() => []);
    save();
    const from = page.locator('#from'); const before = await from.inputValue();
    await from.click(); await page.keyboard.type('01 Jan 1999'); await page.keyboard.press('Escape');
    out.dateTyping = { before, after: await from.inputValue() };
  } catch (e) { out.summaryError = String(e).split('\n')[0].slice(0, 300); }
  save();

  // ---------- CMP-108 / 109: Add a Parent Company ----------
  const form = new AphAddCompanyFormPage(page);
  const fresh = async () => { await page.goto('/company/registerMasterMerchant', { waitUntil: 'domcontentloaded', timeout: 90_000 }); await page.locator('#businessName').waitFor(); };
  const submit = async () => { await page.locator('#rightMainContent [id="1"]:visible').first().click(); await page.waitForTimeout(3500); };
  const setField = async (id: string, v: string) => { const b = page.locator(`#${id}`); await b.fill(''); if (v) await b.pressSequentially(v, { delay: 5 }); await b.press('Tab'); return b.inputValue(); };
  if (PART !== 'summary') try {
    const reg = fieldRegistry(SCREENS.add);
    const rows = reg ? formRows(reg.rows) : [];
    out.addRegistry = rows.filter((r) => /input/i.test(r.type)).map((r) => `${r.fieldId} ${r.label} [${r.id || r.name}] ml=${r.maxlength} def=${r.default} opt=${r.options} err=${r.error} notes=${r.notes.slice(0, 60)}`);
    await fresh();
    if (reg) out.addMismatches = await checkFormAgainstRegistry(page.locator('#rightMainContent'), reg, rows);

    // CMP-108: everything blank (hint values cleared) -> Submit
    for (const id of ['contact_prefix', 'contact_body', 'email']) await setField(id, '');
    await submit();
    out.blankSubmit = { review: await reviewOpen(page), errors: await errorsShown(page) };
    if (out.blankSubmit.review) await page.locator('#rightMainContent [id="2"]:visible').first().click().catch(() => undefined);
    // fill the fields one at a time: which error clears
    const d = createCompanyForHost(hostsFor()[0]);
    const valid: [string, string][] = [['businessName', d.business.businessName], ['businessShortName', d.business.businessShortName],
      ['businessRegistrationNo', d.business.registrationNo], ['address1', d.business.address1], ['postcode', d.business.postcode],
      ['city', d.business.city], ['businessContact', d.business.businessContact], ['fullName', d.authoriser.fullName],
      ['contact_prefix', d.authoriser.contactPrefix], ['contact_body', d.authoriser.contactBody], ['email', d.authoriser.email],
      ['partnerPrefix', d.authoriser.userIdPrefix ?? 'qaprefix']];
    out.fillOneByOne = [];
    for (const [id, v] of valid) {
      await setField(id, v);
      out.fillOneByOne.push({ id, errorsNow: await errorsShown(page) });
    }
    await submit();
    out.allFilledSubmit = { review: await reviewOpen(page), errors: await errorsShown(page) };
    if (out.allFilledSubmit.review) await page.locator('#rightMainContent [id="2"]:visible').first().click().catch(() => undefined);
    save();

    // CMP-109: max / max+1 per text input with a numeric maxlength in the registry; then client-rule values
    await fresh(); await form.fillBusinessDetails(d.business); await form.fillAuthoriserDetails(d.authoriser);
    out.lengthRuns = [];
    for (const r of rows.filter((r) => /input/i.test(r.type) && /^\d+$/.test(r.maxlength) && (r.id || r.name))) {
      const id = r.id || r.name; const max = Number(r.maxlength);
      if (!(await page.locator(`#${id}:visible`).count())) { out.lengthRuns.push({ field: r.fieldId, id, note: 'not on the page' }); continue; }
      const orig = await page.locator(`#${id}`).inputValue();
      const atMax = await setField(id, (id === 'email' ? 'a'.repeat(max - 9) + '@test.com' : /postcode|contact|prefix_?/.test(id) && /\d/.test(orig) ? '1'.repeat(max) : 'A'.repeat(max)));
      const eMax = await errorsShown(page);
      const plus = await setField(id, (id === 'email' ? 'a'.repeat(max - 8) + '@test.com' : /postcode|contact/.test(id) ? '1'.repeat(max + 1) : 'A'.repeat(max + 1)));
      const ePlus = await errorsShown(page);
      out.lengthRuns.push({ field: r.fieldId, id, registryMax: max, htmlMax: await page.locator(`#${id}`).getAttribute('maxlength'), keptAtMax: atMax.length, errorsAtMax: eMax, keptAtMaxPlus1: plus.length, errorsAtMaxPlus1: ePlus });
      await setField(id, orig);
    }
    save();
    const rule: [string, string, string, string][] = [   // id, valid, invalid, Validation Rules rule
      ['businessName', 'Kedai Uji Satu', 'A'.repeat(26), 'regex_businessName 1-25'], ['businessShortName', 'KedaiUji', 'A'.repeat(26), 'regex_businessShortName 1-25'],
      ['businessRegistrationNo', 'AB-12/34', 'AB 12', 'regex_businessRegistrationNumber'], ['postcode', '50000', '4A000', 'regex_postcode 5 digits'],
      ['city', 'Kuala Lumpur', 'KL#', 'regex_city 2-15'], ['city', 'Kuala Lumpur', 'K', 'regex_city 2-15'], ['fullName', 'Ahmad Ali', 'Ab', 'regex_name 3-20'],
      ['fullName', 'Ahmad Ali', 'A'.repeat(21), 'regex_name 3-20'], ['contact_prefix', '012', '01', 'regex_contact_prefix_mobile 3 digits'],
      ['contact_body', '1234567', '123456', 'regex_contact_body 7-8'], ['email', 'qa.rule@test.com', 'abc@', 'regex_email'],
      ['email', 'qa.rule@test.com', 'qa@TEST.COM', 'regex_email lower-case domain'], ['partnerPrefix', 'qaprefix', 'Ab', 'regex_name 3-20 (User ID Prefix)'],
      ['partnerPrefix', 'qaprefix', 'A'.repeat(21), 'regex_name 3-20 (User ID Prefix)'], ['businessContact', '0312345678', 'abc', '(no rule in Validation Rules)']];
    out.ruleRuns = [];
    for (const [id, good, bad, ruleName] of rule) {
      const orig = await page.locator(`#${id}`).inputValue();
      const keptBad = await setField(id, bad); const eBad = await errorsShown(page);
      await setField(id, good); const eGood = await errorsShown(page);
      out.ruleRuns.push({ id, rule: ruleName, bad, keptBad, errorsBad: eBad, good, errorsGood: eGood });
      await setField(id, orig);
    }
    await submit();
    out.finalSubmit = { review: await reviewOpen(page), errors: await errorsShown(page) };
    if (out.finalSubmit.review) await page.locator('#rightMainContent [id="2"]:visible').first().click().catch(() => undefined);
  } catch (e) { out.addError = String(e).split('\n')[0].slice(0, 300); }
  save();
  console.log(`written ${OUT}`);
});
