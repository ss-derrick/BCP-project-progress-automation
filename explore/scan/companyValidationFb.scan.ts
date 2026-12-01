// READ-ONLY probe of the Fassbayar-only Add a Company fields for TC-FB-BP-CMP-033 / 034 / 037 / 038 / 039:
// bank account, SST / TIN, Reference 1-5, and (after ticking "Enable PIN for Fasstap devices") Rental Per MUID and Remark.
// Each value is typed and the box left with Tab; Submit is NOT clicked, Confirm never: nothing is created.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts companyValidationFb
// Output: explore/scan/results/companyValidationFb-<env>.json (local only), written after every probe
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/companyValidationFb-${ENV_NAME.toLowerCase()}.json`;

test(`Fassbayar Add a Company field probe on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(8 * 60_000);
  page.setDefaultTimeout(5_000);
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto('/company/register');
  await page.waitForLoadState('networkidle').catch(() => {});

  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  const info = (id: string) => page.locator(`#${id}`).evaluate((e) => {
    const i = e as HTMLInputElement;
    return { tag: i.tagName, type: i.type, maxlength: i.getAttribute('maxlength'), visible: i.offsetWidth > 0, value: i.value };
  }).catch(() => null);
  const ids = ['businessSST', 'businessTIN', 'businessBankAccountNo', 'businessBankAccountHolderName', 'specialField1Value', 'specialField5Value',
    'merchantCategoryCode', 'enableKernelOnBoardPin', 'rentalPerMonth', 'remarks'];
  out.before = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await info(id)])));
  out.mccOptions = await page.locator('#merchantCategoryCode option').evaluateAll((os) => os.slice(0, 6).map((o) => `${(o as HTMLOptionElement).value}=${o.textContent?.trim()}`)).catch(() => []);
  out.mcc5411 = await page.locator('#merchantCategoryCode option').evaluateAll((os) => os.filter((o) => /5411/.test(o.textContent ?? '')).map((o) => `${(o as HTMLOptionElement).value}=${o.textContent?.trim()}`)).catch(() => []);
  save();

  // the Fasstap section (Rental, Remark) appears when "Enable PIN for Fasstap devices" is ticked
  await page.locator('#enableKernelOnBoardPin').check().catch((e) => { out.pinError = String(e).slice(0, 200); });
  await page.waitForTimeout(500);
  out.afterPin = Object.fromEntries(await Promise.all(['rentalPerMonth', 'remarks'].map(async (id) => [id, await info(id)])));
  out.fasstapText = (await page.locator('#kernelOnBoardOptions').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
  save();

  const probes: [string, string][] = [
    ['businessBankAccountNo', '1234-5678'], ['businessBankAccountNo', '1'.repeat(30)], ['businessBankAccountNo', '1'.repeat(31)],
    ['businessBankAccountHolderName', 'H'.repeat(50)], ['businessSST', 'S'.repeat(51)], ['businessTIN', 'T'.repeat(51)],
    ['specialField1Value', 'R'.repeat(100)], ['specialField1Value', 'R'.repeat(101)], ['specialField1Value', 'a<b'],
    ['specialField1Value', ".,:;?!-_/()&@#%+*'$"],
    ['rentalPerMonth', '0'], ['rentalPerMonth', '9999.99'], ['rentalPerMonth', '10000'], ['rentalPerMonth', '12.345'], ['rentalPerMonth', 'abc'],
    ['remarks', 'abcdefghij'], ['remarks', 'note #1'], ['remarks', 'M'.repeat(501)],
  ];
  const results: unknown[] = [];
  out.probes = results;
  for (const [id, v] of probes) {
    const box = page.locator(`#${id}`);
    try {
      await box.fill('');
      if (v.length > 120) await box.fill(v); else await box.pressSequentially(v);   // a long value is pasted (sheet: "Paste 501 characters")
      await box.press('Tab');
      await page.waitForTimeout(300);
      const value = await box.inputValue();
      const errs = await page.locator('[id$="Error"]').evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetWidth > 0)
        .map((e) => `${e.id}=${(e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 140)}`));
      const counter = (await page.locator('#rightMainContent').innerText()).match(/Max characters:[^\n]*/)?.[0] ?? '';
      results.push({ id, typed: v.length > 12 ? `${v[0]}x${v.length}` : v, kept: value.length > 12 ? value.length : value, errs, counter });
    } catch (e) {
      results.push({ id, typed: v.slice(0, 12), error: String(e).slice(0, 160) });
    }
    save();
  }
});
