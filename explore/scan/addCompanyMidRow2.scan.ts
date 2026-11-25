// READ-ONLY exploration (25 Nov 2026): the 2nd MID row of Add a Company ("Add another MID").
// Fields of rows 0 and 1 before / after choosing the Service Provider. Never submitted: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyMidRow2
// Output: explore/scan/results/mid-row2-<env>.json (local only, git-ignored), screenshots test-results/mid-row2-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/mid-row2-${env}`;

const dumpRow = (page: Page, n: number) => page.locator(`#step1 #paymentOption${n}`).evaluate((row) =>
  Array.from(row.querySelectorAll('input, select')).map((f) => {
    const el = f as HTMLInputElement;
    return { tag: f.tagName, type: el.type, name: el.name, id: el.id, visible: !!(el.offsetWidth || el.offsetHeight),
      label: (f.closest('tr, li, div')?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50) };
  })).catch((e) => `row ${n} not found: ${e.message}`);

test(`explore 2nd MID row on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(5 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto('/company');
  await page.locator('#leftPanel').getByRole('link', { name: 'Add a Company', exact: true }).click();
  await page.waitForURL(/register/, { timeout: 60_000 });
  await page.waitForLoadState('load');

  const out: Record<string, unknown> = { row0: await dumpRow(page, 0) };
  await page.locator('#step1').getByText('Add another MID', { exact: true }).click();
  await page.waitForTimeout(1500);
  out.rowIds = await page.locator('#step1 [id^=paymentOption]').evaluateAll((rs) => rs.map((r) => r.id));
  out.row1Before = await dumpRow(page, 1);
  // choose Aeon Credit on row 1 (as TC-COMP-009 does)
  const sp = page.locator('#step1 #paymentOption1 select[name^=serviceProvider]').first();
  out.spSelect = await sp.evaluate((s) => ({ name: (s as HTMLSelectElement).name, id: s.id })).catch(() => 'none');
  await sp.selectOption({ label: 'Aeon Credit' }).catch((e) => { out.spError = String(e); });
  await page.waitForTimeout(1500);
  out.row1After = await dumpRow(page, 1);
  // any Host Swing Priority box anywhere on step 1
  out.swingFields = await page.locator('#step1 [name*=wing i], #step1 [id*=wing i]').evaluateAll((fs) =>
    fs.map((f) => ({ name: (f as HTMLInputElement).name, id: f.id, visible: !!((f as HTMLElement).offsetWidth), row: f.closest('[id^=paymentOption]')?.id })));
  // Host Swing Priority shown for which payment type? Tick Member Info, then Retail (form only)
  const swing = page.locator('#step1 [name="hostSwingPriority1"]');
  const shown = async () => swing.isVisible();
  await page.locator('#step1 [name="memberCheckbox1"]').check().catch((e) => { out.memberError = String(e); });
  await page.waitForTimeout(800);
  out.swingAfterMember = await shown();
  await page.locator('#step1 [name="memberCheckbox1"]').uncheck().catch(() => {});
  await page.locator('#step1 [name="retailCheckbox1"]').check().catch((e) => { out.retailError = String(e); });
  await page.waitForTimeout(800);
  out.swingAfterRetail = await shown();
  await page.locator('#step1 [name="qrCheckbox1"]').check().catch(() => {});
  await page.waitForTimeout(800);
  out.swingAfterRetailQr = await shown();
  await page.locator('#step1 #paymentOption1').scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: `${SHOTS}/row2.png`, fullPage: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/mid-row2-${env}.json`, JSON.stringify(out, null, 2));
});
