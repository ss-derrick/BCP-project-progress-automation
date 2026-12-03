// DRY RUN (1 Dec 2026) for baseline CMP-011 (AmBank, HM-AMB-01) and CMP-012 (Hong Leong Bank, HM-HLB-01 / 02), both
// sheets: same page objects and data helpers as TC-COMP-009 (common/tests/allCompanies/addCompany.spec.ts).
// Fills the form, reads each MID row (payment types ticked / disabled, card scheme options), Submits, reads Review &
// Confirm, then BACK. Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyAmbHlb
// Output: explore/scan/results/addCompanyAmbHlb-<env>.json (git-ignored)
import { test, type Page, type Locator } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { HomePage } from '../../common/pages/HomePage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost, withExtraMid } from '../../common/creation/hostCompanyData';
import type { NewHostCompany } from '../../common/creation/hostCompanyData';

const OUT = `explore/scan/results/addCompanyAmbHlb-${ENV_NAME.toLowerCase()}.json`;

// One MID row as the form shows it: every checkbox (ticked / disabled) and the card scheme list
async function readRow(row: Locator) {
  return row.evaluate((r) => ({
    checkboxes: Array.from(r.querySelectorAll('input[type=checkbox]')).map((c) => {
      const e = c as HTMLInputElement;
      return { id: e.id.replace(/\d+$/, ''), checked: e.checked, disabled: e.disabled, visible: !!(e.offsetWidth || e.offsetHeight) };
    }).filter((c) => c.visible),
    cardSchemeOptions: Array.from(r.querySelectorAll('select[id^=cardScheme] option, select[name^=cardScheme] option')).map((o) => (o.textContent ?? '').trim()),
    cardSchemeSelected: Array.from(r.querySelectorAll('select[id^=cardScheme] option:checked, select[name^=cardScheme] option:checked')).map((o) => (o.textContent ?? '').trim())
  }));
}

async function dryRun(page: Page, label: string, data: NewHostCompany) {
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const r: Record<string, unknown> = { label, host: data.host.name, mid1: { mid: data.mid, paymentTypes: data.paymentTypes, cardSchemes: data.cardSchemes },
    extraMids: (data.extraMids ?? []).map((m) => ({ mid: m.mid, paymentTypes: m.paymentTypes, cardSchemes: m.cardSchemes })) };
  await new HomePage(page).openAllCompanies();
  await form.open();
  try {
    await form.fillCompany(data);
    r.row1 = await readRow(form.midRow(0));
    if (data.extraMids?.length) { await form.fillExtraMids(data); r.row2 = await readRow(form.midRow(1)); }
    await page.screenshot({ path: `test-results/addCompanyAmbHlb-${label}-form.png`, fullPage: true });
    await form.submit();
    await page.waitForTimeout(1500);
    const errors = await page.evaluate(() => Array.from(document.querySelectorAll('[id$="Error"]')).filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`).filter((t) => !t.endsWith(': ')));
    r.errorsAfterSubmit = errors;
    const review = (await form.step2.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const at = review.indexOf('MID Settings');
    r.reviewMidSettings = at >= 0 ? review.slice(at, at + 700) : review.slice(0, 400);
    await page.screenshot({ path: `test-results/addCompanyAmbHlb-${label}-review.png`, fullPage: true });
  } catch (e) { r.error = String(e).slice(0, 300); }
  // never Confirm: leave the review / form
  await form.backButton.click({ timeout: 5_000 }).catch(() => undefined);
  return r;
}

test(`dry run Add a Company AmBank (CMP-011) + Hong Leong Bank (CMP-012) on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(300_000);
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };

  const amb = hostsFor().find((h) => h.code === 'AMB');
  if (amb) out.cmp011 = await dryRun(page, 'AMB', { ...createCompanyForHost(amb), cardSchemes: amb.cardSchemes, paymentTypes: ['retail', 'myDebit'] });   // HM-AMB-01
  else out.cmp011 = 'AMB not a host of this portal';

  const hlb = hostsFor().find((h) => h.code === 'HLB');
  if (hlb) {
    // Kai Wen 1 Dec 2026 (company 261201150000001): MID 2 = Pre Auth with card scheme HLB MyDebit (as TC-COMP-044)
    const data = withExtraMid(
      { ...createCompanyForHost(hlb), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] },   // HM-HLB-01
      { cardSchemes: ['HLB MyDebit'], paymentTypes: ['preAuth'] }                                                // HM-HLB-02
    );
    out.cmp012 = await dryRun(page, 'HLB', data);
  } else out.cmp012 = 'HLB not a host of this portal';

  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
