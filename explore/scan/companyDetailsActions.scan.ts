// READ-ONLY probe of Company Details actions for TC-APH-BP-CMP-046 .. 058 / TC-FB-BP-CMP-046 .. 058, 117 on the
// working company TD-07 (APH testcreate888, Fassbayar TEST COMPANY AUTOMATION 1): each setting toggle's pop-up is read
// and CANCELLED (sheet: "Cancel: pop-up closes, setting unchanged"); quick action links, Switch Company, Status History,
// Edit Mobile App Settings (opened, Cancel) and Fassbayar Edit Fasstap Setting (opened, Cancel). Nothing is confirmed.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyDetailsActions
// Output: explore/scan/results/companyDetailsActions-<env>.json (local only), written after every step
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const OUT = `explore/scan/results/companyDetailsActions-${env}.json`;
const TD07 = /FASSBAYAR/i.test(ENV_NAME) ? '098821328347823' : '202610011060002';
const TOGGLES = ['canSupportContactlessPayment', 'canOptInMccs', 'canEnableBillPayment', 'canDisableBypassLoginVoid', 'canDisableBypassConfirmVoid',
  'canDisableBypassLoginSettlement', 'canSSOLoginCheckbox', 'canEnableTerminalQRResponse', 'canEnablePrintReceipt', 'canEnableSkipReceipt',
  'canDisableSignature', 'onecardMembershipCheckbox', 'facepayCheckbox', 'apiAuthenticationSettingCheckbox'];

test(`Company Details actions probe on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(12 * 60_000);
  page.setDefaultTimeout(10_000);
  const out: Record<string, unknown> = { env: ENV_NAME, td07: TD07 };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  const openDetails = async (p: Page, mid: string) => {
    await p.goto(`/company/search?search=${mid}`);
    const row = p.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
    await row.locator('select').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await p.waitForURL(/viewDetails/, { timeout: 60_000 });
    await p.waitForLoadState('load');
  };
  await openDetails(page, TD07);
  const detailsUrl = page.url();
  out.detailsUrl = detailsUrl.replace(/^https?:\/\/[^/]+/, '');
  out.header = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 300);
  // buttons / links on the page
  out.links = await page.locator('#rightMainContent a').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').replace(/\s+/g, ' ').trim()} -> ${a.getAttribute('href') ?? ''} ${a.getAttribute('onclick') ?? ''}`.slice(0, 160)).filter((t) => t.length > 4));
  out.toggleStates = await page.locator('#rightMainContent input[type=checkbox]').evaluateAll((bs) => bs.map((b) => `${b.id}=${(b as HTMLInputElement).checked}${(b as HTMLInputElement).disabled ? ' (disabled)' : ''} onclick:${(b.getAttribute('onclick') ?? '').slice(0, 80)}`));
  out.selects = await page.locator('#rightMainContent select').evaluateAll((ss) => ss.map((s) => `${s.id}=${(s as HTMLSelectElement).value} onchange:${(s.getAttribute('onchange') ?? '').slice(0, 80)} [${[...(s as HTMLSelectElement).options].map((o) => o.text.trim()).join(' / ').slice(0, 120)}]`));
  await page.screenshot({ path: `test-results/companyDetailsActions-${env}-details.png`, fullPage: true });
  save();

  // each toggle: click -> pop-up (iframe) text -> Cancel -> state after reload
  const popups: unknown[] = [];
  out.popups = popups;
  for (const id of TOGGLES) {
    const box = page.locator(`#rightMainContent input[type=checkbox]#${id}`);
    if (!(await box.count())) continue;
    const before = await box.isChecked();
    try {
      await box.click();
      await page.waitForTimeout(1500);
      const frame = page.frameLocator('iframe').last();
      const text = (await frame.locator('body').innerText({ timeout: 8000 })).replace(/\s+/g, ' ').trim();
      const iframeSrc = await page.locator('iframe').last().getAttribute('src').catch(() => '');
      const buttons = await frame.locator('a, button, input[type=button], input[type=submit]').evaluateAll((bs) => bs.map((b) => `${(b.textContent || (b as HTMLInputElement).value || '').trim()}|${b.getAttribute('href') ?? ''}|${b.getAttribute('onclick') ?? ''}`.slice(0, 120)));
      await page.screenshot({ path: `test-results/companyDetailsActions-${env}-popup-${id}.png` });
      await frame.getByText(/^\s*Cancel\s*$/).first().click();
      await page.waitForLoadState('load');
      await page.waitForTimeout(1500);
      const after = await page.locator(`#rightMainContent input[type=checkbox]#${id}`).isChecked();
      popups.push({ id, before, after, iframeSrc, text, buttons, url: page.url().replace(/^https?:\/\/[^/]+/, '') });
    } catch (e) {
      popups.push({ id, before, error: String(e).slice(0, 200) });
      await page.goto(detailsUrl);
    }
    save();
  }

  // Status History
  await page.goto(detailsUrl);
  try {
    await page.locator('#rightMainContent a').filter({ hasText: /Status History/ }).first().click();
    await page.waitForTimeout(2000);
    const frames = page.frames().map((f) => f.url()).filter((u) => /statusHistory/.test(u));
    const fr = page.frameLocator('iframe').last();
    out.statusHistory = { frames, text: (await fr.locator('body').innerText({ timeout: 8000 }).catch(async () => page.locator('body').innerText())).replace(/\s+/g, ' ').slice(0, 1500), url: page.url() };
    await page.screenshot({ path: `test-results/companyDetailsActions-${env}-statusHistory.png`, fullPage: true });
  } catch (e) { out.statusHistory = { error: String(e).slice(0, 200) }; }
  save();

  // Switch Company
  await page.goto(detailsUrl);
  try {
    await page.locator('#rightMainContent a').filter({ hasText: /^\s*Switch Company\s*$/ }).first().click();
    await page.waitForLoadState('load');
    out.switchCompany = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 500),
      search: await page.locator('#rightMainContent input[type=text]').evaluateAll((is) => is.map((i) => `${i.id}|${i.getAttribute('name')}|maxlength=${i.getAttribute('maxlength')}|${(i as HTMLInputElement).placeholder}|value=${(i as HTMLInputElement).value}`)) };
    await page.screenshot({ path: `test-results/companyDetailsActions-${env}-switch.png`, fullPage: true });
  } catch (e) { out.switchCompany = { error: String(e).slice(0, 200) }; }
  save();

  // Edit Mobile App Settings: open, read, Cancel
  await page.goto(detailsUrl);
  try {
    await page.locator('#rightMainContent a').filter({ hasText: /Edit Mobile App Settings/ }).first().click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1000);
    out.editMobileApp = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 800),
      inputs: await page.locator('#rightMainContent input, #rightMainContent textarea').evaluateAll((is) => is.filter((i) => (i as HTMLElement).offsetWidth > 0 || (i as HTMLInputElement).type === 'file').map((i) => `${i.id}|${(i as HTMLInputElement).type}|checked=${(i as HTMLInputElement).checked}|maxlength=${i.getAttribute('maxlength')}`)) };
    await page.screenshot({ path: `test-results/companyDetailsActions-${env}-editMobileApp.png`, fullPage: true });
    await page.locator('#rightMainContent a').filter({ hasText: /^\s*Cancel\s*$/ }).first().click().catch(() => {});
    await page.waitForLoadState('load');
    (out.editMobileApp as Record<string, unknown>).afterCancel = page.url().replace(/^https?:\/\/[^/]+/, '');
  } catch (e) { out.editMobileApp = { error: String(e).slice(0, 200) }; }
  save();

  // Fassbayar: Edit Fasstap Setting pop-up: open, read, Cancel
  await page.goto(detailsUrl);
  const kob = page.locator('#rightMainContent a').filter({ hasText: /Edit Fasstap Setting/ }).first();
  if (await kob.count()) {
    try {
      await kob.click();
      await page.waitForTimeout(2000);
      const fr = page.frameLocator('iframe').last();
      out.editFasstap = { text: (await fr.locator('body').innerText({ timeout: 8000 })).replace(/\s+/g, ' ').slice(0, 600),
        inputs: await fr.locator('input, textarea').evaluateAll((is) => is.map((i) => `${i.id}|${(i as HTMLInputElement).type}|checked=${(i as HTMLInputElement).checked}|value=${(i as HTMLInputElement).value}|maxlength=${i.getAttribute('maxlength')}|visible=${(i as HTMLElement).offsetWidth > 0}`)),
        buttons: await fr.locator('a, button').evaluateAll((bs) => bs.map((b) => `${(b.textContent ?? '').trim()}|${b.getAttribute('href') ?? ''}|${b.getAttribute('onclick') ?? ''}`.slice(0, 120))) };
      await page.screenshot({ path: `test-results/companyDetailsActions-${env}-editFasstap.png` });
      await fr.getByText(/^\s*Cancel\s*$/).first().click().catch(() => {});
    } catch (e) { out.editFasstap = { error: String(e).slice(0, 200) }; }
    save();
  }
});
