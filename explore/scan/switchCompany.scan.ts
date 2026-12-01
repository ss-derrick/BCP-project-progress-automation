// READ-ONLY: what "Switch Company" on Company Details does (CMP-057 / FB CMP-117): the page after the click, every
// visible search box (id, maxlength, placeholder) and a search for the other company's MID. Nothing is changed.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts switchCompany
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const FB = /FASSBAYAR/i.test(ENV_NAME);
const FROM = FB ? '800019000000001' : '048800001853662';   // TD-06
const TO = FB ? '098821328347823' : '202610011060002';     // TD-07

test(`Switch Company probe on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(4 * 60_000);
  const out: Record<string, unknown> = {};
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto(`/company/search?search=${FROM}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: FROM }).first();
  await row.locator('select').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/viewDetails/, { timeout: 60_000 });
  const boxes = () => page.locator('input[type=text], input:not([type])').evaluateAll((is) => is.filter((i) => (i as HTMLElement).offsetWidth > 0)
    .map((i) => `${i.id}|${i.getAttribute('name')}|maxlength=${i.getAttribute('maxlength')}|ph=${(i as HTMLInputElement).placeholder}|value=${(i as HTMLInputElement).value}`));
  out.boxesOnDetails = await boxes();
  const link = page.locator('#rightMainContent a').filter({ hasText: /^\s*Switch Company\s*$/ }).first();
  out.linkHtml = await link.evaluate((a) => a.outerHTML.slice(0, 300));
  fs.writeFileSync(`explore/scan/results/switchCompany-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2));
  const popup = page.context().waitForEvent('page', { timeout: 8_000 }).catch(() => null);
  await link.click().catch((e) => { out.clickError = String(e).slice(0, 200); });
  const win = await popup;
  await page.waitForTimeout(2000);
  const frames = page.frames().map((f) => f.url()).filter((u) => u && u !== 'about:blank');
  out.afterClick = { newWindow: win ? win.url() : null, pageClosed: page.isClosed(), url: page.isClosed() ? '' : page.url(), frames,
    boxes: page.isClosed() ? [] : await boxes(),
    iframeText: page.isClosed() ? '' : await page.frameLocator('iframe').last().locator('body').innerText({ timeout: 4000 }).then((t) => t.replace(/\s+/g, ' ').slice(0, 600)).catch(() => '') };
  fs.writeFileSync(`explore/scan/results/switchCompany-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2));
  if (!page.isClosed()) await page.screenshot({ path: `test-results/switchCompany-${ENV_NAME.toLowerCase()}-after-click.png`, fullPage: true });
  if (page.isClosed()) return;
  // the Switch Company search page by its address
  await page.goto('/company/searchCompany');
  out.searchPage = { url: page.url(), boxes: await boxes(), text: (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500) };
  await page.screenshot({ path: `test-results/switchCompany-${ENV_NAME.toLowerCase()}-searchCompany.png`, fullPage: true });
  // search the other company there (first visible text box), read the result rows and their links
  const box = page.locator('#rightMainContent input[type=text], #search').first();
  if (await box.count()) {
    await box.fill(TO);
    await box.press('Enter');
    await page.waitForLoadState('load');
    await page.waitForTimeout(1000);
    out.searchResult = { url: page.url(), text: (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 600),
      links: await page.locator('#rightMainContent a').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').replace(/\s+/g, ' ').trim()} -> ${a.getAttribute('href') ?? ''}`).filter((t) => t.length > 4).slice(0, 15)) };
    await page.screenshot({ path: `test-results/switchCompany-${ENV_NAME.toLowerCase()}-result.png`, fullPage: true });
  }
  fs.writeFileSync(`explore/scan/results/switchCompany-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2));
});
