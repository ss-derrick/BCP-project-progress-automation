// READ ONLY (8 Dec 2026): what the UOB card scheme list holds on Add a Company (row 1), read twice. Nothing is filled
// except the Service Provider; nothing is submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts uobSchemesProbe
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';
import { hostsFor, PORTAL } from '../../portals.config';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';

test('UOB card schemes (read only)', async ({ loginPage, consolePage, page }) => {
  test.setTimeout(5 * 60_000);
  await loginAs({ loginPage, consolePage });
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const uob = hostsFor().find((h) => h.code === 'UOB')!;
  for (const attempt of [1, 2]) {
    await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
    await form.open();
    await form.chooseHost(uob, 0);
    for (const wait of [1000, 5000]) {
      await page.waitForTimeout(wait);
      const select = await page.locator('#paymentOption0 select[name="cardScheme0"] option').evaluateAll((os) => os.map((o) => `${(o as HTMLOptionElement).text.trim()}${(o as HTMLOptionElement).disabled ? '(disabled)' : ''}`));
      await page.locator('#paymentOption0 .chosen-container').first().click().catch(() => {});
      const chosen = await page.locator('#paymentOption0 .chosen-results li').evaluateAll((ls) => ls.map((l) => `${(l.textContent ?? '').trim()}[${l.className}]`));
      await page.keyboard.press('Escape');
      console.log(`attempt ${attempt} +${wait}ms select: ${select.join(' | ')}\n   chosen list: ${chosen.join(' | ')}`);
    }
  }
});
