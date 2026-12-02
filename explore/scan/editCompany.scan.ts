// READ-ONLY scan of Edit Company Details on TD-07 (baseline CMP-061, 062, 063, 103): what Submit says with every
// mandatory field blank, with invalid values, with TD-06's business name; the review page of a valid change; the
// "Add another MID" row. Submit only - Confirm is NEVER clicked, the page is reloaded between probes: nothing is saved.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts editCompany
// Output: explore/scan/results/editCompany-<env>.json + screenshots (local only)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { workingCompanyFor, referenceCompanyFor } from '../../common/testdata/knownCompanies';

const OUT = `explore/scan/results/editCompany-${ENV_NAME.toLowerCase()}`;

test(`Edit Company scan on ${ENV_NAME}`, async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
  test.setTimeout(15 * 60_000);
  const page = cd.page;
  const td07 = workingCompanyFor(ENV_NAME)!;
  const td06 = referenceCompanyFor(ENV_NAME)!;
  const out: Record<string, unknown> = { env: ENV_NAME, td07: td07.businessName };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  await cd.openFor(td07.mid);
  const detailsUrl = page.url();
  await cd.openEdit();
  const editUrl = page.url();
  out.editUrl = editUrl.replace(/^https?:\/\/[^/]+/, '');

  const form = page.locator('#step1');
  const visibleErrors = () => page.evaluate(() => Array.from(document.querySelectorAll('[id$="Error"], .error, .errorMsg'))
    .filter((e) => (e as HTMLElement).offsetWidth > 0 && (e.textContent ?? '').trim())
    .map((e) => `${e.id || e.className}=${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 140)}`));
  const reviewOpen = () => page.locator('#step2').evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.left < window.innerWidth / 2; }).catch(() => false);
  const submit = page.locator('a[id="1"].next');
  const reopen = async () => { await page.goto(detailsUrl); await cd.openEdit(); };

  // fields (inputs / selects of step 1) with their values
  out.fields = await form.evaluate((root) => Array.from(root.querySelectorAll('input, select, textarea')).filter((e) => (e as HTMLElement).offsetWidth > 0)
    .map((e) => { const i = e as HTMLInputElement; return `${i.tagName}:${i.type}:${i.name}#${i.id} max=${i.getAttribute('maxlength')} value="${(i.type === 'checkbox' || i.type === 'radio') ? i.checked : i.value}"`.slice(0, 160); }));
  out.midRows = (await form.innerText()).match(/Merchant ID \(MID\)\s*:\s*\d+/g);
  save();

  // 1. every mandatory text field blank > Submit
  const MANDATORY = ['businessName', 'businessShortName', 'businessRegistrationNo', 'postcode', 'city', 'businessContact', 'fullName', 'email',
    'maxAmountPerTransac', 'maxAmountPerDay', 'maxAmountPerMonth', 'businessBankAccountNo', 'businessBankAccountHolderName', 'contact_body', 'address1'];
  for (const n of MANDATORY) { const f = form.locator(`[name="${n}"]`).first(); if (await f.count() && await f.isVisible()) await f.fill(''); }
  await submit.click(); await page.waitForTimeout(6000);
  out.blankSubmit = { errors: await visibleErrors(), reviewOpen: await reviewOpen() };
  await page.screenshot({ path: `${OUT}-blank.png`, fullPage: true });
  save();

  // 2. invalid values one at a time
  const probes: [string, string][] = [['postcode', '1234'], ['city', 'C'.repeat(16)], ['email', 'not-an-email'], ['businessName', td06.businessName], ['specialField1Value', 'a<b']];
  const results: unknown[] = [];
  out.invalid = results;
  for (const [n, v] of probes) {
    await reopen();
    const f = form.locator(`[name="${n}"]`).first();
    if (!(await f.count())) { results.push({ n, v, absent: true }); continue; }
    const before = await f.inputValue();
    await f.fill(''); await f.pressSequentially(v); await f.press('Tab'); await page.waitForTimeout(500);
    const kept = await f.inputValue();
    const onLeave = await visibleErrors();
    await submit.click(); await page.waitForTimeout(8000);
    results.push({ n, v, before, kept, onLeave, afterSubmit: await visibleErrors(), reviewOpen: await reviewOpen(), dialog: (await page.locator('.fancybox-wrap, .ui-dialog').innerText().catch(() => '')).slice(0, 200) });
    save();
  }

  // 3. business name unchanged + a valid change > Submit > review (labels), Back
  await reopen();
  await form.locator('[name="city"]').fill('Shah Alam');
  await form.locator('[name="maxAmountPerDay"]').fill('888888');
  await submit.click(); await page.waitForTimeout(10000);
  out.validReview = { reviewOpen: await reviewOpen(), errors: await visibleErrors(), text: (await page.locator('#step2').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 3000) };
  out.reviewPassIds = await page.locator('#step2 [id$=Pass]').evaluateAll((es) => es.map((e) => `${e.id}=${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50)}`));
  await page.screenshot({ path: `${OUT}-review.png`, fullPage: true });
  save();

  // 4. Add another MID: the new row's fields
  await reopen();
  const add = form.getByText('Add another MID', { exact: true }).first();
  out.addMidLink = await add.count();
  if (out.addMidLink) {
    const before = await form.locator('input, select').count();
    await add.click(); await page.waitForTimeout(2000);
    out.newMidRow = await form.evaluate((root) => Array.from(root.querySelectorAll('input, select')).filter((e) => (e as HTMLElement).offsetWidth > 0)
      .map((e) => `${(e as HTMLInputElement).type}:${(e as HTMLInputElement).name}#${e.id}`).slice(-40));
    out.addedControls = (await form.locator('input, select').count()) - before;
    await page.screenshot({ path: `${OUT}-addmid.png`, fullPage: true });
  }
  save();
  await page.goto(detailsUrl);   // leave without saving
});
