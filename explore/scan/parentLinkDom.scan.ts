// READ-ONLY: HTML of the Link Companies sub company picker (multiselect2side) of the reference parent (TD-09), and of
// its Selected-list buttons. Nothing is submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentLinkDom
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const ITEM: Record<string, string> = { 'UAT-APH': '1686', 'UAT-FASSBAYAR': '1539' };   // TD-09 reference parent ids (scan)

test(`Link Companies picker DOM on ${ENV_NAME}`, async ({ loginPage, consolePage, page }) => {
  await loginAs({ loginPage, consolePage });
  await page.goto(`/company/linkCompanies?itemid=${ITEM[ENV_NAME.toUpperCase()]}`);
  await page.waitForLoadState('load');
  const html = await page.locator('#rightMainContent').evaluate((root) => {
    const box = root.querySelector('.ms2side__div, [class*="ms2side"]')?.closest('div')?.parentElement ?? root;
    // options trimmed so the dump stays small
    const clone = box.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('select').forEach((s) => { Array.from(s.querySelectorAll('option')).slice(3).forEach((o) => o.remove()); });
    return clone.outerHTML.replace(/\s+/g, ' ').slice(0, 6000);
  });
  const submit = await page.locator('#rightMainContent a#\\31, a[id="1"]').first().evaluate((e) => e.outerHTML).catch(() => '');
  fs.writeFileSync(`explore/scan/results/parentLinkDom-${ENV_NAME.toLowerCase()}.html`, `${html}\n\nSUBMIT: ${submit}\n`);
});
