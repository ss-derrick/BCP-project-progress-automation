// DRY RUN (2 Dec 2026) for baseline CMP-080 / CMP-081 (Add a Parent Company, SCR-CMP-S20; Edit Parent, SCR-CMP-S23).
// SCAN_STEP='inventory' (default): open Add a Parent Company and record every visible field (name, id, type, maxlength,
//   label, options / radio labels), the sections and buttons. Nothing is typed or submitted.
// SCAN_STEP='runs': Submit -> Review -> Back runs for CMP-080 / 081 (SKIP_ADD=true: only the Edit Parent part).
// Confirm is NEVER clicked by this scan: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addParentCompany
// Output: explore/scan/results/addParentCompany-<step>-<env>.json (git-ignored), screenshot test-results/
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { Credentials, ENV_NAME, hostsFor } from '../../portals.config';
import { createCompanyForHost } from '../../common/creation/hostCompanyData';

const STEP = process.env.SCAN_STEP ?? 'inventory';
const OUT = `explore/scan/results/addParentCompany-${STEP}-${ENV_NAME.toLowerCase()}.json`;

test(`dry run Add a Parent Company (${STEP}) on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(600_000);
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString(), step: STEP };

  // how the portal reaches it: All Companies > Quicklinks
  await page.goto('/company', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  out.leftPanel = await page.locator('#leftPanel a:visible').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href')}`));
  const link = page.locator('#leftPanel a:visible').filter({ hasText: /Add a Parent Company/i }).first();
  if (await link.count()) await link.click(); else await page.goto('/company/registerMasterMerchant');
  await page.waitForLoadState('load');
  out.url = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.title = await page.title();

  if (STEP === 'inventory') {
    out.fields = await page.locator('#rightMainContent').evaluate((root) => {
      const vis = (e: Element) => !!((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
      const labelOf = (e: Element) => {
        const id = e.getAttribute('id');
        const l = id ? root.querySelector(`label[for="${id}"]`) : null;
        if (l) return (l.textContent ?? '').replace(/\s+/g, ' ').trim();
        const row = e.closest('tr, .form-group, li, div');
        return (row?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 90);
      };
      return Array.from(root.querySelectorAll('input, select, textarea')).filter(vis).map((e) => {
        const i = e as HTMLInputElement;
        const sel = e.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()) : undefined;
        return { tag: e.tagName.toLowerCase(), type: i.type, name: i.name, id: i.id, maxlength: i.getAttribute('maxlength'),
          value: i.type === 'radio' || i.type === 'checkbox' ? `${i.value}${i.checked ? ' (checked)' : ''}` : i.value,
          placeholder: i.placeholder, readOnly: i.readOnly, label: labelOf(e), options: sel };
      });
    });
    out.text = (await page.locator('#rightMainContent').innerText()).slice(0, 8000);
    out.buttons = await page.locator('#rightMainContent a:visible, #rightMainContent button:visible, #rightMainContent input[type=button]:visible, #rightMainContent input[type=submit]:visible')
      .evaluateAll((bs) => bs.map((b) => `${(b.textContent || (b as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim()} #${b.id}`));
    await page.screenshot({ path: `test-results/addParentCompany-inventory-${ENV_NAME.toLowerCase()}.png`, fullPage: true });
  }

  // SCAN_STEP='runs': valid Master / HQ, then one field changed per run (CMP-081). Submit -> read -> Back. NEVER Confirm.
  if (STEP === 'runs') {
    const form = new AphAddCompanyFormPage(page);
    const dialogs: string[] = [];
    page.on('dialog', async (d) => { dialogs.push(d.message()); await d.dismiss().catch(() => undefined); });
    const posts: string[] = [];
    page.on('request', (r) => { if (r.method() === 'POST') posts.push(r.url().replace(/^https?:\/\/[^/]+/, '')); });

    // an existing parent company name (duplicate run) and an Active parent for Edit (S23)
    await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
    const firstRow = page.locator('#dataRow tr.dataListMid').first();
    const existingParent = (await firstRow.locator('td').first().innerText()).trim();
    out.existingParent = existingParent;

    const fresh = async () => {
      await page.goto('/company/registerMasterMerchant', { waitUntil: 'domcontentloaded', timeout: 90_000 });
      await page.locator('#businessName').waitFor();
    };
    const fillValid = async (merchantType: 'Master Merchant' | 'HQ Merchant') => {
      const d = createCompanyForHost(hostsFor()[0]);
      await form.fillBusinessDetails(d.business);
      await form.fillAuthoriserDetails(d.authoriser);
      await page.locator(merchantType === 'HQ Merchant' ? '#pfgpCheckbox' : '#referralCheckbox').check();
      return d;
    };
    const submitAndRead = async (label: string, extra: Record<string, unknown> = {}) => {
      dialogs.length = 0; posts.length = 0;
      await page.locator('[id="1"]:visible').first().click();
      await page.waitForTimeout(4000);
      const confirm = page.locator('#submitThis');
      const reviewOpened = await confirm.evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);
      const errors = await page.evaluate(() => Array.from(document.querySelectorAll('[id$="Error"]'))
        .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
        .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`).filter((t) => !t.endsWith(': ')));
      const messages = await page.locator('#rightMainContent *').evaluateAll((els) => els
        .filter((e) => e.children.length === 0 && (e as HTMLElement).offsetWidth > 0)
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim())
        .filter((t) => /^(Please|Invalid|Duplicat|.*not available|.*already)/i.test(t)));
      let review = '';
      if (reviewOpened) {
        review = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        review = review.slice(review.lastIndexOf('Business Details'));
      }
      const row = { label, ...extra, reviewOpened, errors, messages, dialogs: [...dialogs], posts: [...posts], review: review.slice(0, 900) };
      await page.screenshot({ path: `test-results/addParentCompany-${label.replace(/[^a-z0-9]+/gi, '-')}.png`, fullPage: true });
      if (reviewOpened) await page.locator('[id="2"]:visible').first().click({ timeout: 5_000 }).catch(() => undefined);   // Back, never Confirm
      return row;
    };

    const runs: Record<string, unknown>[] = [];
    const run = async (label: string, change?: (d: ReturnType<typeof createCompanyForHost>) => Promise<Record<string, unknown>>, type: 'Master Merchant' | 'HQ Merchant' = 'Master Merchant') => {
      if (only && !label.toLowerCase().includes(only)) return;
      try {
        await fresh();
        const d = await fillValid(type);
        const extra = change ? await change(d) : {};
        runs.push(await submitAndRead(label, extra));
      } catch (e) { runs.push({ label, error: String(e).split('\n')[0].slice(0, 300) }); }
    };
    const setField = async (id: string, value: string) => {
      const box = page.locator(`#${id}`);
      await box.fill(''); await box.pressSequentially(value, { delay: 20 }); await box.press('Tab');
      return { [id]: value, typedValue: await box.inputValue() };
    };

    const only = (process.env.SCAN_ONLY ?? '').toLowerCase();   // SCAN_ONLY='contact 7': only runs whose label has it
    if (process.env.SKIP_ADD !== 'true') {   // SKIP_ADD=true: only the Edit Parent part
    await run('080 valid Master Merchant');
    await run('080 valid HQ Merchant', undefined, 'HQ Merchant');
    await run('081 City 15', () => setField('city', 'Kuala Lumpur Ab'));             // 15
    await run('081 City 16', () => setField('city', 'Kuala Lumpur Abc'));            // 16
    await run('081 Postcode 4', () => setField('postcode', '5048'));
    await run('081 Postcode 5', () => setField('postcode', '50480'));
    await run('081 Contact 7', () => setField('contact_body', '1234567'));
    await run('081 Contact 7 (not the hint text)', () => setField('contact_body', '7654321'));   // 1234567 = the box's hint value
    await run('081 Contact 8', () => setField('contact_body', '12345678'));
    await run('081 Contact 9', () => setField('contact_body', '123456789'));
    await run('081 Duplicate parent name', () => setField('businessName', existingParent));
    }
    out.runs = runs;

    // Edit Parent (S23): City 16, contact 9 on an existing parent; Submit only, Back, never Confirm
    try {
      await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
      const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: 'Active' }).first();
      out.editParent = (await row.locator('td').first().innerText()).trim();
      await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
      await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
      await page.waitForURL(/viewParentCompanyDetails/, { timeout: 90_000 });
      await page.waitForLoadState('load');
      out.detailsUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
      out.detailsButtons = await page.locator('#rightMainContent a:visible, #rightMainContent button:visible').evaluateAll((bs) => bs.map((b) => `${(b.textContent ?? '').replace(/\s+/g, ' ').trim()} -> ${b.getAttribute('href') ?? b.getAttribute('onclick') ?? ''}`.slice(0, 120)));
      const edit = page.locator('#rightMainContent a:visible, #rightMainContent button:visible').filter({ hasText: /^\s*Edit( Company| Parent Company)?( Details)?\s*$/i }).first();
      if (await edit.count()) {
        await edit.click(); await page.waitForURL(/editParentCompany/, { timeout: 90_000 }); await page.locator('#city').waitFor(); await page.waitForTimeout(1500);
        out.editUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
        out.editFields = await page.locator('#rightMainContent input:visible, #rightMainContent select:visible').evaluateAll((es) => es.map((e) => `${(e as HTMLInputElement).name}#${e.id} ml=${e.getAttribute('maxlength')}`));
        const editRuns: Record<string, unknown>[] = [];
        const original = { city: await page.locator('#city').inputValue(), contact: await page.locator('#contact_body').inputValue(),
          prefix: await page.locator('#contact_prefix').inputValue() };
        out.editOriginal = original;
        for (const [label, id, value] of [['S23 City 16', 'city', 'Kuala Lumpur Abc'], ['S23 City 15', 'city', 'Kuala Lumpur Ab'], ['S23 Contact 7', 'contact_body', '7654321'], ['S23 Contact 9', 'contact_body', '123456789'], ['S23 Contact 8', 'contact_body', '12345678']] as const) {
          // /company/editParentCompany is a POSTed page: a reload crashed the browser (2 Dec), so put the value back instead
          out.editRuns = editRuns;
          // the stored contact can itself break the rule (testingparentcompany: 9 digits): a valid 8-digit contact
          // and prefix 012 under every run, so only the field under test can be refused
          if (id !== 'contact_body') await setField('contact_body', '12345678');
          await setField('contact_prefix', '012');
          const r = await setField(id, value);
          editRuns.push(await submitAndRead(label, r));
          await setField('contact_prefix', original.prefix);
          await setField(id, id === 'city' ? original.city : original.contact);
        }
      }
    } catch (e) { out.editError = String(e).split('\n')[0].slice(0, 300); }
  }

  // SCAN_STEP='search': Parent Company Summary search box with an existing parent's name (read only)
  if (STEP === 'search') {
    await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
    const rows = page.locator('#dataRow tr.dataListMid');
    const name = (await rows.first().locator('td').first().innerText()).trim();
    out.name = name;
    const box = page.locator('#search');
    await box.fill(''); await box.pressSequentially(name, { delay: 20 });
    await page.getByRole('link', { name: 'Search', exact: true }).first().click();
    await page.waitForLoadState('load'); await page.waitForTimeout(2000);
    out.afterUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
    out.heading = (await page.locator('#rightMainContent').innerText()).slice(0, 300);
    out.rows = await rows.evaluateAll((rs) => rs.slice(0, 5).map((r) => (r.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 150)));
    out.quicklink = await rows.first().locator('select.selectInTable option').allInnerTexts().catch(() => []);
  }

  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(`written ${OUT}`);
});
