// DRY RUN (1 Dec 2026) for baseline CMP-023 (MID length: 15 digits, Maybank AMEX exactly 10) and CMP-025 (MID row needs
// a payment type, a card scheme, and on APH a Host Swing Priority), both sheets. Same page objects / data helpers as the
// Add a Company tests. Each run: fill a valid company with the value under test, read the MID box + its message, Submit,
// read the messages and whether Review opened (then Back). Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyMidRules
// Output: explore/scan/results/addCompanyMidRules-<env>.json (git-ignored)
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { HomePage } from '../../common/pages/HomePage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost, type NewHostCompany } from '../../common/creation/hostCompanyData';
import type { PaymentTypeKey } from '../../common/hosts';

const OUT = `explore/scan/results/addCompanyMidRules-${ENV_NAME.toLowerCase()}.json`;
type Run = { label: string; host: string; mid?: string; paymentTypes?: PaymentTypeKey[]; cardSchemes?: string[]; clearHsp?: boolean };

async function run(page: Page, r: Run) {
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const host = hostsFor().find((h) => h.code === r.host)!;
  const base = createCompanyForHost(host);
  const data: NewHostCompany = { ...base, mid: r.mid ?? base.mid, paymentTypes: r.paymentTypes ?? base.paymentTypes, cardSchemes: r.cardSchemes ?? base.cardSchemes };
  const out: Record<string, unknown> = { ...r, typed: data.mid };
  await new HomePage(page).openAllCompanies();
  await form.open();
  try {
    await form.fillCompany(data);
    const row = form.midRow(0);
    if (r.clearHsp) { await row.locator('[name="hostSwingPriority0"]').fill(''); await row.locator('[name="hostSwingPriority0"]').press('Tab'); }
    out.midKept = await row.locator('[name="mid0"]').inputValue();
    out.midMaxlength = await row.locator('[name="mid0"]').getAttribute('maxlength');
    out.messagesBeforeSubmit = await form.visibleMessages();
    await form.submitButton.scrollIntoViewIfNeeded();
    await form.submitButton.click();
    await page.waitForTimeout(2500);
    out.messagesAfterSubmit = await form.visibleMessages();
    out.errorElements = await page.evaluate(() => Array.from(document.querySelectorAll('#step1 [id$="Error"]'))
      .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`).filter((t) => !t.endsWith(': ')));
    out.reviewOpened = await form.confirmButton.isVisible() && await form.confirmButton.evaluate((b) => { const x = b.getBoundingClientRect(); return x.left >= 0 && x.right <= window.innerWidth; });
    await page.screenshot({ path: `test-results/addCompanyMidRules-${r.label.replace(/\W+/g, '-')}.png` });
    if (out.reviewOpened) await form.backButton.click({ timeout: 5_000 }).catch(() => undefined);   // never Confirm
  } catch (e) { out.error = String(e).split('\n')[0].slice(0, 220); }
  return out;
}

test(`dry run MID rules CMP-023 / CMP-025 on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(900_000);
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const stamp = () => `${Date.now()}`.slice(-15).padStart(15, '7');
  const runs: Run[] = [
    // CMP-023 (the sheet's five runs, plus its other test data: 16 digits, 15 characters with a letter, 15 / 10 digits OK)
    { label: '023-1 MBB AMEX 9 digits', host: 'MBB', mid: stamp().slice(0, 9), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] },
    { label: '023-2 MBB AMEX 11 digits', host: 'MBB', mid: stamp().slice(0, 11), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] },
    { label: '023-3 MBB AMEX 15 digits', host: 'MBB', mid: stamp(), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] },
    { label: '023-4 MBB Retail 10 digits', host: 'MBB', mid: stamp().slice(0, 10), paymentTypes: ['retail'], cardSchemes: ['MBB VISA', 'MBB Mastercard'] },
    { label: '023-5 UOB Retail 14 digits', host: 'UOB', mid: stamp().slice(0, 14), paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] },
    { label: '023-x UOB Retail 16 digits', host: 'UOB', mid: `${stamp()}9`, paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] },
    { label: '023-x UOB Retail 15 chars with a letter', host: 'UOB', mid: `${stamp().slice(0, 14)}A`, paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] },
    { label: '023-ok MBB AMEX 10 digits', host: 'MBB', mid: stamp().slice(0, 10), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] },
    // CMP-025
    { label: '025-1 no payment type', host: 'UOB', paymentTypes: [], cardSchemes: ['UOB VISA', 'UOB Mastercard'] },
    { label: '025-2 Retail, no card scheme', host: 'UOB', paymentTypes: ['retail'], cardSchemes: [] },
    { label: '025-3 Host Swing Priority blank', host: 'UOB', paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'], clearHsp: true }
  ];
  const out: Record<string, unknown>[] = [];
  // SCAN_ONLY='letter|10 digits' runs only the runs whose label matches (to repeat some)
  const only = process.env.SCAN_ONLY ? new RegExp(process.env.SCAN_ONLY, 'i') : null;
  for (const r of runs.filter((x) => !only || only.test(x.label))) {
    if (!hostsFor().some((h) => h.code === r.host)) { out.push({ ...r, skipped: `${r.host} not a host of ${ENV_NAME}` }); continue; }
    out.push(await run(page, r));
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ env: ENV_NAME, at: new Date().toISOString(), runs: out }, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
