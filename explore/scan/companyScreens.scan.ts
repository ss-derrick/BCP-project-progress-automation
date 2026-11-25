// READ-ONLY exploration for the baseline cases CMP-031 / 045 / 060 / 079 (APH + Fassbayar, 25 Nov 2026):
//   Company Details of TD-06 (labels, buttons, toggles), Edit Company Details of the edit company (form
//   fields, maxlength, pre-filled values, read-only MID - NEVER submitted), Parent Company Summary
//   (filters, columns, Quicklink), Add a Company submitted EMPTY (validation errors only, nothing created).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyScreens
// Output: explore/scan/results/company-screens-<env>.json (local only), screenshots test-results/company-screens-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/company-screens-${env}`;
const TARGETS: Record<string, { details: string; edit: string }> = {
  'uat-aph': { details: 'onn parent company', edit: '202610011060002' },   // TD-07 testcreate888, by its MID
  'uat-fassbayar': { details: 'SS FP TEST', edit: 'SS FP TEST' }
};

async function dumpPage(page: Page) {
  return page.evaluate(() => {
    const txt = (e: Element | null | undefined) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vis = (e: Element) => !!((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
    const main = document.querySelector('#rightMainContent') ?? document.body;
    return {
      title: document.title,
      url: location.pathname + location.search,
      text: (main as HTMLElement).innerText.slice(0, 9000),
      buttons: Array.from(main.querySelectorAll('a, button, input[type=button], input[type=submit]')).filter(vis)
        .map((b) => ({ tag: b.tagName, id: b.id, text: txt(b) || (b as HTMLInputElement).value, href: b.getAttribute('href'), onclick: (b.getAttribute('onclick') ?? '').slice(0, 80) }))
        .filter((b) => b.text),
      fields: Array.from(main.querySelectorAll('input, select, textarea')).map((f) => {
        const el = f as HTMLInputElement;
        return {
          tag: f.tagName, type: el.type, name: el.name, id: el.id, visible: vis(f),
          maxlength: f.getAttribute('maxlength'), readonly: el.readOnly, disabled: el.disabled,
          value: f.tagName === 'SELECT' ? (f as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() : (el.type === 'checkbox' || el.type === 'radio' ? String(el.checked) : el.value),
          options: f.tagName === 'SELECT' ? Array.from((f as HTMLSelectElement).options).map((o) => o.textContent?.trim()).slice(0, 40) : undefined,
          label: txt(f.closest('tr, li, .row, div')?.querySelector('label, .label, td, span')).slice(0, 80)
        };
      }).filter((f) => f.type !== 'hidden'),
      headers: Array.from(main.querySelectorAll('th')).map(txt),
      errors: Array.from(main.querySelectorAll('[id$=Error], .error, .errorMsg, label.error')).filter(vis)
        .map((e) => ({ id: e.id, cls: e.className, text: txt(e) })).filter((e) => e.text)
    };
  });
}

async function openCompany(page: Page, name: string): Promise<boolean> {
  await page.goto(`/company/search?search=${encodeURIComponent(name)}`);
  await page.waitForLoadState('load');
  const rows = page.locator('#dataRow tr.dataListMid');
  const n = await rows.count();
  for (let i = 0; i < n; i++) {
    const cell = (await rows.nth(i).locator('td').first().innerText()).toLowerCase();
    if (cell.includes(`(${name.toLowerCase()})`) || cell.includes(name.toLowerCase())) {
      await rows.nth(i).locator('select.selectInTable').selectOption({ label: 'View Details' });
      await rows.nth(i).locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
      await page.waitForURL(/viewDetails/, { timeout: 60_000 });
      await page.waitForLoadState('load');
      return true;
    }
  }
  return false;
}

async function login(page: Page): Promise<void> {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}
// After a step: logged out? note it and log in again
async function loggedOut(page: Page, out: Record<string, unknown>, step: string): Promise<void> {
  if (await page.locator('#t_username').isVisible().catch(() => false)) {
    (out.loggedOutAfter as string[]).push(step);
    await login(page);
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/company-screens-${env}.json`, JSON.stringify(out, null, 2));
}

test(`explore company screens on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(10 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  const t = TARGETS[env];
  await login(page);
  const out: Record<string, unknown> = { env: ENV_NAME, scannedAt: new Date().toISOString(), loggedOutAfter: [] };

  // 1. Company Details of TD-06
  if (await openCompany(page, t.details)) {
    await page.screenshot({ path: `${SHOTS}/01-details.png`, fullPage: true });
    out.details = await dumpPage(page);
  } else out.details = `not found: ${t.details}`;
  await loggedOut(page, out, 'details');

  // 2. Edit Company Details of the edit company - opened, read, NEVER submitted
  if (await openCompany(page, t.edit)) {
    const editBtn = page.locator('#rightMainContent').getByText('Edit Company Details', { exact: true }).first();
    out.editButton = await editBtn.evaluate((e) => e.outerHTML.slice(0, 300)).catch(() => 'none');
    await editBtn.click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/02-edit.png`, fullPage: true });
    out.edit = await dumpPage(page);
  } else out.edit = `not found: ${t.edit}`;
  await loggedOut(page, out, 'edit');

  // 3. Parent Company Summary
  await page.goto('/company/parentCompanyListing');
  await page.waitForLoadState('load');
  await page.screenshot({ path: `${SHOTS}/03-parent-summary.png`, fullPage: true });
  out.parent = await dumpPage(page);
  out.parentRows = await page.locator('#dataRow tr.dataListMid').evaluateAll((rs) => rs.slice(0, 8).map((r) =>
    Array.from(r.querySelectorAll('td')).map((td) => (td as HTMLElement).innerText.replace(/\s+/g, ' ').trim())));
  out.parentQuicklinks = await page.locator('#dataRow tr.dataListMid select.selectInTable').evaluateAll((ss) =>
    ss.slice(0, 8).map((s) => Array.from((s as HTMLSelectElement).options).map((o) => o.textContent?.trim())));
  out.parentLeftPanel = await page.locator('#leftPanel a').allInnerTexts();
  await loggedOut(page, out, 'parent');

  // 4. Add a Company submitted empty: validation only (Confirm is never reached)
  await page.goto('/company');
  await page.waitForLoadState('load');
  await page.locator('#leftPanel').getByRole('link', { name: 'Add a Company', exact: true }).click();
  await page.waitForURL(/register/, { timeout: 60_000 });
  await page.waitForLoadState('load');
  await page.locator('a[id="1"].next').click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/04-empty-submit.png`, fullPage: true });
  out.emptySubmit = {
    url: page.url(),
    step2Visible: await page.locator('#step2').isVisible(),
    errors: await page.locator('#step1 *').evaluateAll((es) => es
      .filter((e) => e.children.length === 0 && /please|invalid|required/i.test(e.textContent ?? ''))
      .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => ({ id: e.id, cls: e.className, text: (e.textContent ?? '').replace(/\s+/g, ' ').trim() }))),
    stars: await page.locator('#step1').evaluate((s) => Array.from(s.querySelectorAll('*'))
      .filter((e) => e.children.length === 0 && /\*/.test(e.textContent ?? ''))
      .map((e) => (e.parentElement?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 70)))
  };
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/company-screens-${env}.json`, JSON.stringify(out, null, 2));
});
