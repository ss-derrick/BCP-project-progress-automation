// DRY RUN (1 Dec 2026) for baseline APH CMP-015 (UOB, HM-UOB-01), CMP-016 (TPA, HM-TPA-01), CMP-018 (CIMB, HM-CIMB-01):
// same page objects and data helpers as TC-COMP-009 / 043 / 044 (common/tests/allCompanies/addCompany.spec.ts).
// Per host: which payment types the MID row allows and which exclude each other (tick one, read the row, untick),
// then the sheet's set-up: fill, Submit, read Review & Confirm, BACK. Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyUobTpaCimb
// Output: explore/scan/results/addCompanyUobTpaCimb-<env>.json (git-ignored)
import { test, type Page, type Locator } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { HomePage } from '../../common/pages/HomePage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost, type NewHostCompany } from '../../common/creation/hostCompanyData';
import type { HostProfile, PaymentTypeKey } from '../../common/hosts';

const OUT = `explore/scan/results/addCompanyUobTpaCimb-${ENV_NAME.toLowerCase()}.json`;
const ALL: PaymentTypeKey[] = ['retail', 'qr', 'member', 'ipp', 'fasspayWallet', 'myDebit', 'tpa', 'cashOut', 'preAuth', 'amex'];

const rowState = (row: Locator) => row.evaluate((r) => Array.from(r.querySelectorAll('input[type=checkbox]'))
  .filter((c) => (c as HTMLElement).offsetWidth || (c as HTMLElement).offsetHeight)
  .map((c) => `${(c as HTMLInputElement).id.replace(/Checkbox\d*$/, '')}${(c as HTMLInputElement).checked ? '[x]' : ''}${(c as HTMLInputElement).disabled ? '(off)' : ''}`).join(' '));

async function probe(page: Page, host: HostProfile) {
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  await new HomePage(page).openAllCompanies();
  await form.open();
  const row = form.midRow(0);
  await row.locator('select[name="serviceProvider0"], select[id^="serviceProvider"]').first().selectOption({ label: host.name });
  await page.waitForTimeout(800);
  const out: Record<string, string> = { 'after choosing the host': await rowState(row) };
  for (const t of ALL) {
    const box = row.locator(`[name="${t}Checkbox0"]`);
    if (!(await box.count()) || await box.isDisabled()) continue;
    await box.check();
    await page.waitForTimeout(300);
    out[`tick ${t}`] = await rowState(row);
    await box.uncheck();
    await page.waitForTimeout(300);
  }
  out.cardSchemeOptions = (await row.locator('select[name="cardScheme0"] option').allInnerTexts()).map((o) => o.trim()).join(' | ');
  return out;
}

async function dryRun(page: Page, data: NewHostCompany) {
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const r: Record<string, unknown> = { paymentTypes: data.paymentTypes, cardSchemes: data.cardSchemes };
  await new HomePage(page).openAllCompanies();
  await form.open();
  try {
    await form.fillCompany(data);
    r.row = await rowState(form.midRow(0));
    await form.submit();
    await page.waitForTimeout(2500);
    r.formMessages = await form.visibleMessages();
    const review = (await form.step2.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const at = review.indexOf('MID Settings');
    r.review = at >= 0 ? review.slice(at, at + 360) : '(no MID Settings on Review)';
  } catch (e) { r.error = String(e).split('\n')[0].slice(0, 240); }
  await form.backButton.click({ timeout: 5_000 }).catch(() => undefined);   // never Confirm
  return r;
}

test(`dry run Add a Company UOB / TPA / CIMB on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(600_000);
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  const sets: [string, string, (h: HostProfile) => NewHostCompany][] = [
    ['CMP-015', 'UOB', (h) => ({ ...createCompanyForHost(h), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] })],         // HM-UOB-01
    ['CMP-016', 'TPA', (h) => ({ ...createCompanyForHost(h), cardSchemes: h.cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] })],      // HM-TPA-01, profile schemes
    ['CMP-018', 'CIMB', (h) => ({ ...createCompanyForHost(h), cardSchemes: h.cardSchemes, paymentTypes: ['retail'] })]                          // HM-CIMB-01
  ];
  for (const [cmp, code, build] of sets) {
    const host = hostsFor().find((h) => h.code === code);
    if (!host) { out[cmp] = `${code} not a host of ${ENV_NAME}`; continue; }
    out[cmp] = { host: host.name, probe: await probe(page, host), dryRun: await dryRun(page, build(host)) };
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
