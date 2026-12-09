// READ ONLY (9 Dec 2026, APH CMP-122 step 5): does Add a Parent Company have a MID section / Host Swing Priority?
// Nothing is submitted.  $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentMidProbe
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
const OUT = `explore/scan/results/parentMidProbe-${ENV_NAME.toLowerCase()}`;
test(`Add a Parent Company MID section (${ENV_NAME})`, async ({ loginPage, consolePage, homePage, page }) => {
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  await page.goto('/company/registerMasterMerchant', { waitUntil: 'load' });
  const out = await page.evaluate(() => {
    const vis = (e: Element | null) => !!e && (e as HTMLElement).offsetWidth > 0;
    const hsp = Array.from(document.querySelectorAll('[name^="hostSwingPriority"], #hostSwingPriority'));
    return {
      hsp: hsp.map((e) => ({ name: (e as HTMLInputElement).name, visible: vis(e), section: e.closest('[id]')?.id })),
      serviceProviderVisible: Array.from(document.querySelectorAll('select[name^="serviceProvider"]')).map(vis),
      addAnotherMid: Array.from(document.querySelectorAll('a, span, div')).filter((e) => /^Add another MID$/.test((e.textContent ?? '').trim())).map(vis),
      headings: Array.from(document.querySelectorAll('#step1 h2, #step1 h3, #step1 h4, #step1 .title, #step1 legend')).filter(vis).map((e) => (e.textContent ?? '').trim()).slice(0, 20)
    };
  });
  fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await page.screenshot({ path: `${OUT}.png`, fullPage: true });
  console.log(JSON.stringify(out, null, 2));
});
