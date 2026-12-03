// DRY RUN (2 Dec 2026) for baseline CMP-101 (both sheets): one company with a MID on every host of the Host Matrix
// (Aeon Credit Retail + QR and Member Info, AmBank, Hong Leong, Maybank Retail and 10-digit AMEX, Global Payment Retail
// and IPP, UOB, TPA, CIMB, Fasspay QR Host). Same page objects / data helpers as the Add a Company tests (extra MIDs
// with their own host). Fill, Submit, read messages + Review, BACK. Confirm is NEVER clicked: nothing is created.
// SCAN_VARIANT='split' gives Global Payment Retail VISA and IPP MasterCard (else both rows VISA + MasterCard).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyAllHosts
// Output: explore/scan/results/addCompanyAllHosts-<env>.json (git-ignored)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost, withExtraMid, tenDigitMid, type NewHostCompany } from '../../common/creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../../common/hosts';

const OUT = `explore/scan/results/addCompanyAllHosts-${ENV_NAME.toLowerCase()}.json`;

test(`dry run CMP-101 all hosts on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(1_200_000);
  const split = process.env.SCAN_VARIANT === 'split';
  const h = (code: string) => hostsFor().find((x) => x.code === code)!;
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);

  let d: NewHostCompany = { ...createCompanyForHost(h('ACS')), cardSchemes: h('ACS').cardSchemes, paymentTypes: ['retail', 'qr'] };
  const add = (row: Parameters<typeof withExtraMid>[1]) => { d = withExtraMid(d, row); };
  add({ host: h('ACS'), cardSchemes: [], paymentTypes: ['member'] });
  add({ host: h('AMB'), cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] });
  add({ host: h('HLB'), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] });
  add({ host: h('MBB'), cardSchemes: ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'], paymentTypes: ['retail'] });
  add({ host: h('MBB'), mid: tenDigitMid(d), midPattern: MAYBANK_AMEX_MID, cardSchemes: ['MBB AMEX'], paymentTypes: ['amex'] });
  add({ host: h('GP'), cardSchemes: split ? ['VISA'] : ['VISA', 'MasterCard'], paymentTypes: ['retail'] });
  add({ host: h('GP'), cardSchemes: split ? ['MasterCard'] : ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });
  add({ host: h('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] });
  add({ host: h('TPA'), cardSchemes: ['TPA MyDebit'], paymentTypes: ['tpa', 'preAuth', 'cashOut'] });
  add({ host: h('CIMB'), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });
  add({ host: h('FP'), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: ['duitNow', 'tng', 'boost', 'grabpay'] });

  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString(), variant: split ? 'split' : 'both GP rows VISA + MasterCard',
    rows: [{ mid: d.mid, host: 'ACS', pt: d.paymentTypes }, ...d.extraMids!.map((m) => ({ mid: m.mid, host: m.host?.code, pt: m.paymentTypes, cs: m.cardSchemes }))] };
  await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await form.open();
  try {
    await form.fillCompany(d);
    await form.fillExtraMids(d);
    // IPP row: anything extra it shows (plan code / tenure)?
    out.ippRowFields = await form.midRow(7).locator('input:visible, select:visible').evaluateAll((els) => els.map((e) => `${e.tagName.toLowerCase()} ${(e as HTMLInputElement).name}`));
    // card schemes each row really holds before Submit (the GP IPP row = 7)
    const held = async () => page.evaluate(() => Array.from(document.querySelectorAll('select[name^="cardScheme"]'))
      .map((s) => `${(s as HTMLSelectElement).name}: ${Array.from((s as HTMLSelectElement).selectedOptions).map((o) => o.text.trim()).join('+') || '-'}`));
    out.schemesBeforeSubmit = await held();
    await form.submitButton.scrollIntoViewIfNeeded();
    await form.submitButton.click();
    await page.waitForTimeout(4000);
    out.schemesAfterSubmit = await held();
    out.messages = await form.visibleMessages();
    out.errorBoxes = await page.evaluate(() => Array.from(document.querySelectorAll('#step1 [id$="Error"]'))
      .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`).filter((t) => !t.endsWith(': ')));
    out.reviewOpened = await form.confirmButton.evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);
    const review = (await form.step2.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const at = review.indexOf('MID Settings');
    out.reviewMidSettings = at >= 0 ? review.slice(at, review.indexOf('Contactless Payment Support', at)) : '';
    await page.screenshot({ path: `test-results/addCompanyAllHosts-${split ? 'split' : 'both'}.png`, fullPage: true });
    if (out.reviewOpened) await form.backButton.click({ timeout: 5_000 }).catch(() => undefined);   // never Confirm
  } catch (e) { out.error = String(e).split('\n')[0].slice(0, 300); }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
