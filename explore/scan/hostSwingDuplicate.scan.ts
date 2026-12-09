// DRY RUN (8 Dec 2026, Cher Lynn's question on "Bunga Raya 261208101104"): Add a Company filled exactly as TC-COMP-509
// fills it (12 MID rows, one per host, Host Swing Priority 1 on every row that shows the box), then Submit ONLY.
// Records each row's Host Swing Priority, every message after Submit and whether Review & Confirm opened.
// Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts hostSwingDuplicate
// Output: explore/scan/results/hostSwingDuplicate-<env>*.png / .json (git-ignored)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME, PORTAL, PORTAL_PROFILE, hostsFor } from '../../portals.config';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { createCompanyForHost, withExtraMid, tenDigitMid, type NewHostCompany, type QrSchemeKey } from '../../common/creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../../common/hosts';
import { markedScreenshot } from '../../common/utils/screenMarks';

const OUT = `explore/scan/results/hostSwingDuplicate-${ENV_NAME.toLowerCase()}`;

test(`Host Swing Priority duplicates on Add a Company (${ENV_NAME}, Submit only)`, async ({ loginPage, consolePage, homePage, page }) => {
  test.setTimeout(15 * 60_000);
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const h = (code: string) => hostsFor().find((x) => x.code === code)!;
  // the same rows as TC-COMP-509 (addCompany.spec.ts)
  let data: NewHostCompany = { ...createCompanyForHost(h('ACS')), cardSchemes: h('ACS').cardSchemes, paymentTypes: ['retail', 'qr'] };
  const add = (row: Parameters<typeof withExtraMid>[1]) => { data = withExtraMid(data, row); };
  add({ host: h('ACS'), cardSchemes: [], paymentTypes: ['member'] });
  add({ host: h('AMB'), cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] });
  add({ host: h('HLB'), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] });
  add({ host: h('MBB'), cardSchemes: ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'], paymentTypes: ['retail'] });
  add({ host: h('MBB'), mid: tenDigitMid(data), midPattern: MAYBANK_AMEX_MID, cardSchemes: ['MBB AMEX'], paymentTypes: ['amex'] });
  add({ host: h('GP'), cardSchemes: ['VISA', 'MasterCard'], paymentTypes: ['retail'] });
  add({ host: h('GP'), cardSchemes: PORTAL_PROFILE.form.gpSecondMidCardSchemes ?? ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });
  add({ host: h('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] });
  add({ host: h('TPA'), cardSchemes: h('TPA').cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] });
  add({ host: h('CIMB'), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });
  add({ host: h('FP'), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: ['duitNow', 'tng', 'boost', 'grabpay'] as QrSchemeKey[] });

  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  await form.open();
  await form.fillCompany(data);
  await form.fillExtraMids(data);

  // every row: host, payment types, Host Swing Priority shown / value
  const rows = await page.locator('#step1 [id^="paymentOption"]').evaluateAll((els) => els.map((el, i) => {
    const sel = el.querySelector('select[name^="serviceProvider"]') as HTMLSelectElement | null;
    const hsp = el.querySelector('input[name^="hostSwingPriority"]') as HTMLInputElement | null;
    const ticked = Array.from(el.querySelectorAll('input[type=checkbox]:checked')).map((c) => (c as HTMLInputElement).name.replace(/Checkbox\d+$/, ''));
    return { row: i + 1, mid: (el.querySelector('input[name^="mid"]') as HTMLInputElement | null)?.value ?? '', host: sel?.selectedOptions[0]?.text ?? '',
      types: ticked.filter((t) => !/QR$/.test(t)).join('+'), hostSwingPriority: hsp && (hsp as HTMLElement).offsetWidth > 0 ? hsp.value : '(no box)' };
  }));
  const withBox = rows.filter((r) => r.hostSwingPriority !== '(no box)');
  console.log('ROWS\n' + rows.map((r) => `  row ${r.row}: ${r.host} ${r.types} MID ${r.mid} -> Host Swing Priority ${r.hostSwingPriority}`).join('\n'));

  // Submit only
  await form.submitButton.scrollIntoViewIfNeeded();
  await form.submitButton.click();
  let review = false; let messages: string[] = [];
  for (let k = 0; k < 60 && !review; k++) {
    await page.waitForTimeout(1000);
    review = await form.confirmButton.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
    messages = await form.visibleMessages();
    if (k > 4 && messages.length) break;
  }
  const hspErrors = await page.locator('#step1 [id^="hostSwingPriority"][id$="Error"]').evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => `${e.id}: ${(e.textContent ?? '').trim()}`));
  const result = { env: ENV_NAME, rows, rowsWithHostSwingPriority: withBox.length, allPriorityOne: withBox.every((r) => r.hostSwingPriority === '1'), messagesAfterSubmit: messages, hostSwingErrors: hspErrors, reviewOpened: review };
  fs.writeFileSync(`${OUT}.json`, JSON.stringify(result, null, 2));
  console.log(`RESULT ${withBox.length} rows with Host Swing Priority (${withBox.map((r) => r.hostSwingPriority).join(', ')}); messages after Submit: ${messages.length ? messages.join(' | ') : 'none'}; Host Swing errors: ${hspErrors.length ? hspErrors.join(' | ') : 'none'}; Review & Confirm opened: ${review}`);

  // evidence: the review (or the form with its messages), then each row with a Host Swing Priority box
  const caption = `Submit with ${withBox.length} MIDs on Host Swing Priority 1: ${messages.length ? messages.join(' / ') : 'NO message'}; Review & Confirm ${review ? 'OPENED' : 'not opened'}`;
  fs.writeFileSync(`${OUT}-1-after-submit.jpg`, (await markedScreenshot(page, { caption, failures: review ? ['No "Duplicate Host Swing Priority in form": the review opened'] : [] }))!);
  if (review) await form.backButton.click().catch(() => {});   // never Confirm
  await page.waitForTimeout(1500);
  let i = 2;
  for (const r of withBox) {
    const rowEl = page.locator(`#step1 #paymentOption${r.row - 1}`);
    await rowEl.scrollIntoViewIfNeeded();
    fs.writeFileSync(`${OUT}-${i++}-row${r.row}.png`, await rowEl.screenshot());
  }
});
