// READ-ONLY exploration (30 Nov 2026) for baseline APH area 3.8 "Status & authoriser":
//   CMP-066 / 068 Suspend Company Access form (/company/suspend), CMP-092 / 094 Suspend Authoriser form
//   (/company/suspendAuthorizer), CMP-070 Reset Password button (read only), CMP-097 / 098 a Suspended company in
//   All Companies (Status filter, Quicklink, Created Date column), Company Details, Parent Company link list, Switch Company.
// NOTHING IS SAVED: Suspend forms are opened and read, blank / spaces remarks are checked with the page's own
// validateInput1() (no Submit); Reset Password, Suspend, Reinstate, Confirm are NEVER clicked.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyStatusAuthoriser
// Output: explore/scan/results/companyStatusAuthoriser-<env>.json (git-ignored), screenshots test-results/companyStatusAuthoriser-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { editViewCompanyFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/companyStatusAuthoriser-${env}`;
const OUT = `explore/scan/results/companyStatusAuthoriser-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();
const rel = (u: string) => u.replace(/^https?:\/\/[^/]+/, '');

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}
const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

async function openDetailsByMid(page: Page, mid: string): Promise<boolean> {
  await page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  if (!(await row.isVisible({ timeout: 20_000 }).catch(() => false))) return false;
  await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/\/company\/viewDetails\?itemid=\d+/, { timeout: 30_000 });
  await page.waitForLoadState('load');
  return true;
}

// Buttons / links of the details page with where they go (never clicked)
async function detailButtons(page: Page) {
  return page.locator('#rightMainContent').locator('a, button, input[type=button]').evaluateAll((els) => els.map((e) => ({
    text: (e.textContent || (e as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim(), id: e.id, cls: e.className,
    href: e.getAttribute('href'), onclick: e.getAttribute('onclick') })).filter((b) => b.text));
}

async function formFields(page: Page) {
  return page.locator('#rightMainContent').evaluate((root) => Array.from(root.querySelectorAll('input, select, textarea')).map((e) => {
    const el = e as HTMLInputElement;
    return { tag: el.tagName.toLowerCase(), type: el.type, name: el.name, id: el.id, visible: !!(el.offsetWidth || el.offsetHeight),
      maxlength: el.getAttribute('maxlength'), readOnly: el.readOnly, value: el.value, onkeyup: el.getAttribute('onkeyup'), onchange: el.getAttribute('onchange'),
      options: el.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()) : undefined,
      selected: el.tagName === 'SELECT' ? (e as HTMLSelectElement).selectedOptions[0]?.text.trim() : undefined };
  }).filter((f) => f.type !== 'hidden'));
}

const visibleErrors = (page: Page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('[id$="Error"], .error, .errorMsg'))
  .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
  .map((e) => [e.id || e.className, (e.textContent ?? '').replace(/\s+/g, ' ').trim()])));

// A Suspend form opened from Company Details: read it, counter at 10 / 250 / 251, page check for blank / spaces (no Submit)
async function readSuspendForm(page: Page, button: string) {
  const r: Record<string, unknown> = {};
  const b = page.locator('#rightMainContent').locator('a, button').filter({ hasText: new RegExp(`^\\s*${button}\\s*$`) }).first();
  if (!(await b.count())) return { error: `no "${button}" button` };
  r.buttonHref = await b.getAttribute('href');
  await b.click();
  await page.locator('#remarks').waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForLoadState('load');
  r.url = rel(page.url());
  const text = sp(await page.locator('#rightMainContent').innerText());
  r.textStart = text.slice(0, 700);
  r.steps = (await page.locator('#steps li').allInnerTexts().catch(() => [])).map(sp);
  r.fields = await formFields(page);
  r.pageFunctions = await page.evaluate(() => ['validateInput1', 'validateInput', 'limitText'].filter((n) => typeof (window as unknown as Record<string, unknown>)[n] === 'function'));
  r.buttons = (await page.locator('#rightMainContent').locator('a, button, input[type=button], input[type=submit]').allInnerTexts()).map(sp).filter(Boolean);
  const remarks = page.locator('#remarks');
  const counter = async () => page.locator('[name=countdown], #countdown').first().inputValue().catch(() => '?');
  const typeR = async (t: string) => { await remarks.fill(''); await remarks.pressSequentially(t.slice(0, 20), { delay: 0 }); if (t.length > 20) await remarks.fill(t); await remarks.press('End'); await remarks.dispatchEvent('keyup'); return { len: (await remarks.inputValue()).length, counter: await counter() }; };
  if (await remarks.count()) {
    r.counter10 = await typeR('abcdefghij');
    r.counter250 = await typeR('x'.repeat(250));
    r.counter251 = await typeR('y'.repeat(251));
    await shot(page, `${button.replace(/\s+/g, '-')}-at-limit`);
    for (const [k, v] of [['blank', ''], ['spaces', '   ']] as const) {
      await remarks.fill(v); await remarks.dispatchEvent('keyup');
      r[`pageCheck_${k}`] = await page.evaluate(() => { const f = (window as unknown as { validateInput1?: () => unknown }).validateInput1; try { return f ? String(f()) : 'no validateInput1'; } catch (e) { return `threw ${String(e)}`; } });
      r[`errors_${k}`] = await visibleErrors(page);
    }
    await remarks.fill('');
  }
  await shot(page, `${button.replace(/\s+/g, '-')}-form`);
  return r;
}

test('APH 3.8 Status & authoriser (read-only)', async ({ page }) => {
  test.setTimeout(300_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  page.on('dialog', async (d) => { (out.dialogs ??= [] as unknown[]) && (out.dialogs as unknown[]).push(`${d.type()}: ${d.message()}`); await d.dismiss(); });
  await login(page);

  // TD-07 (working company): details buttons, Suspend Company Access + Suspend Authoriser forms (read only)
  const td07 = editViewCompanyFor(ENV_NAME)!;
  out.td07 = td07;
  if (await openDetailsByMid(page, td07.mid)) {
    out.td07DetailsUrl = rel(page.url());
    out.td07Header = sp(await page.locator('#rightMainContent').innerText()).slice(0, 300);
    out.td07Buttons = await detailButtons(page);
    await shot(page, 'td07-details');
    out.suspendCompanyForm = await readSuspendForm(page, 'Suspend Company Access');
    await openDetailsByMid(page, td07.mid);
    out.suspendAuthoriserForm = await readSuspendForm(page, 'Suspend Authoriser');
  } else out.td07 = 'not found';

  // A Suspended company on All Companies (CMP-097 / 098): Status filter, Quicklink, Created Date column, details
  await page.goto('/company');
  await page.waitForLoadState('load');
  const statusSel = page.locator('#rightMainContent select').filter({ has: page.locator('option', { hasText: /suspend/i }) }).first();
  out.listFilters = await page.locator('#rightMainContent select, #rightMainContent input:not([type=hidden])').evaluateAll((els) => els.map((e) => ({ id: e.id, name: (e as HTMLInputElement).name, tag: e.tagName })).slice(0, 12));
  if (await statusSel.count()) {
    out.statusOptions = (await statusSel.locator('option').allInnerTexts()).map(sp);
    await statusSel.selectOption({ label: (out.statusOptions as string[]).find((o) => /^suspended$/i.test(o)) ?? 'Suspended' });
    // the Status / Date filter's own Search link = the second "Search" on the page (CompanySummaryPage.filterSearchButton)
    await page.getByRole('link', { name: 'Search', exact: true }).nth(1).click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1000);
    out.suspendedListUrl = rel(page.url());
    out.listHeaders = (await page.locator('#rightMainContent table th').allInnerTexts()).map(sp);
    const rows = page.locator('#dataRow tr.dataListMid');
    out.suspendedCount = await rows.count();
    out.suspendedRows = (await rows.allInnerTexts()).slice(0, 6).map(sp);
    out.hasDupChild = (await rows.filter({ hasText: '112233445566778' }).count()) > 0;
    const first = (await rows.filter({ hasText: '112233445566778' }).count()) ? rows.filter({ hasText: '112233445566778' }).first() : rows.first();
    if (await first.count()) {
      out.suspendedQuicklink = (await first.locator('select.selectInTable option').allInnerTexts()).map(sp);
      out.suspendedRowCells = (await first.locator('td').allInnerTexts()).map(sp);
      await shot(page, 'suspended-list');
      const mid = (out.suspendedRowCells as string[]).find((c) => /^\d{12,15}/.test(c))?.match(/^\d{12,15}/)?.[0];
      out.suspendedMid = mid;
      if (mid && (await openDetailsByMid(page, mid))) {
        out.suspendedDetailsHeader = sp(await page.locator('#rightMainContent').innerText()).slice(0, 400);
        out.suspendedDetailsButtons = (await detailButtons(page)).map((b) => b.text);
        await shot(page, 'suspended-details');
        // Switch Company list (CMP-097): does it show the status?
        const sw = page.locator('#rightMainContent').locator('a, button').filter({ hasText: /^\s*Switch Company\s*$/ }).first();
        if (await sw.count()) {
          out.switchCompanyHref = await sw.getAttribute('href');
          out.switchCompanyClass = await sw.getAttribute('class');
        }
      }
    }
  } else out.statusFilter = 'no Status select with Suspended';

  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2).slice(0, 200));
});
