// READ-ONLY scan of "Add a Company" > settings (baseline CMP-041 .. 044): every setting checkbox / select on the form
// (id, label, default), what ticking each one reveals, the FacePay check with a Retail-only MID (APH), and how the
// settings read on Review & Confirm. Submit only: Confirm is never clicked, nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanySettings
// Output: explore/scan/results/addCompanySettings-<env>.json + .png (local only)
import { test } from '../../common/fixtures/portal';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { hostsFor, ENV_NAME } from '../../portals.config';
import { createCompanyForHost } from '../../common/creation/hostCompanyData';

const OUT = `explore/scan/results/addCompanySettings-${ENV_NAME.toLowerCase()}`;

test(`Add a Company settings scan on ${ENV_NAME}`, async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
  test.setTimeout(10 * 60_000);
  const page = form.page;
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  await form.open();
  const host = hostsFor().find((h) => h.code === 'GP') ?? hostsFor()[0];
  await form.fillCompany(createCompanyForHost(host));

  // every checkbox / select of step 1 outside the MID rows, with the text around it
  const controls = () => page.locator('#step1').evaluate((root) => {
    const res: unknown[] = [];
    root.querySelectorAll('input[type=checkbox], select').forEach((e) => {
      const el = e as any;
      if (el.closest('[id^=midRow], .midRow, #midDetails')) return;
      const row = el.closest('tr, .form-group, .row, li, div');
      const label = (row?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
      res.push({
        id: el.id, name: el.name, tag: el.tagName, visible: el.offsetWidth > 0, disabled: el.disabled,
        checked: el.type === 'checkbox' ? el.checked : undefined,
        value: el.tagName === 'SELECT' ? `${el.value}=${el.selectedOptions[0]?.textContent?.trim()}` : undefined,
        options: el.tagName === 'SELECT' && el.options.length < 40 ? [...el.options].map((o) => `${o.value}=${o.textContent?.trim()}`) : el.tagName === 'SELECT' ? `${el.options.length} options` : undefined,
        label
      });
    });
    return res;
  });
  out.before = await controls();
  // MID row 1 payment types (QR present?)
  out.midPaymentTypes = await form.readPaymentTypes().catch((e) => String(e).slice(0, 200));
  save();

  // tick each unticked visible setting checkbox, record what appears
  const ticked: Record<string, string> = {};
  for (const c of out.before as { id: string; tag: string; visible: boolean; checked?: boolean; disabled: boolean }[]) {
    if (c.tag !== 'INPUT' || !c.id || !c.visible || c.checked || c.disabled) continue;
    const before = (await page.locator('#step1').innerText()).length;
    await page.locator(`#${c.id}`).check({ timeout: 5_000 }).catch((e) => { ticked[c.id] = `ERROR ${String(e).slice(0, 120)}`; });
    await page.waitForTimeout(400);
    // a confirm pop-up / dialog?
    const fancy = await page.locator('.fancybox-wrap, .fancybox-container, iframe').count();
    ticked[c.id] = ticked[c.id] ?? `ticked=${await page.locator(`#${c.id}`).isChecked()}, step1 text +${(await page.locator('#step1').innerText()).length - before}, overlays=${fancy}`;
  }
  out.ticked = ticked;
  out.after = await controls();
  save();
  if (await page.locator('#rentalPerMonth').isVisible().catch(() => false)) await page.locator('#rentalPerMonth').fill('10');

  // Submit: FacePay with a Retail-only MID (APH: expected refusal), else the review
  await form.submitButton.click();
  await page.waitForTimeout(8_000);
  out.messagesAfterSubmit = await form.visibleMessages();
  const review = await form.confirmButton.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
  out.reviewOpened = review;
  await page.screenshot({ path: `${OUT}-submit1.png`, fullPage: true });
  save();
  if (!review && (await page.locator('#facepayCheckbox').isChecked().catch(() => false))) {
    // tick QR on MID row 1 and try again
    const qr = page.locator('#qrCheckbox, [id^=qrCheckbox]').first();
    out.qrCheckbox = await qr.evaluate((e) => ({ id: e.id, checked: (e as HTMLInputElement).checked, disabled: (e as HTMLInputElement).disabled })).catch(() => null);
    await qr.check().catch((e) => { out.qrError = String(e).slice(0, 200); });
    await page.waitForTimeout(500);
    out.afterQr = await form.readPaymentTypes().catch(() => null);
    await form.submitButton.click();
    await page.waitForTimeout(10_000);
    out.messagesAfterQr = await form.visibleMessages();
    out.reviewOpened2 = await form.confirmButton.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
  }
  out.reviewText = (await page.locator('#step2').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 6000);
  out.reviewPassIds = await page.locator('#step2 [id$=Pass]').evaluateAll((es) => es.map((e) => `${e.id}=${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)}`));
  await page.screenshot({ path: `${OUT}-review.png`, fullPage: true });
  save();
});
