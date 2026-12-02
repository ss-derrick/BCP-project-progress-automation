// DRY RUN (2 Dec 2026) for baseline CMP-082 (Parent Company Details + Edit, SCR-CMP-S22 / S23) and CMP-083 (Suspend /
// Reinstate a parent, SCR-CMP-S19 / S26 / S27; linked companies keep their status).
// NOTHING is saved: Edit goes to Review & Confirm then Back; Suspend, Reinstate and Link Companies are only OPENED
// (their fields read); no Submit / Confirm on them.
//   TD-09 reference parents (view only): APH MM 261117160905, APH HQ 261117160916
//   OWN parent (edit / suspend / link cases): SCAN_PARENT = part of its name, e.g. 261202143437 (TC-COMP-075, 2 Dec)
//   $env:ENV_NAME='UAT-APH'; $env:SCAN_PARENT='261202143437'; npx playwright test --config explore/scan/scan.config.ts parentDetailsActions
// Output: explore/scan/results/parentDetailsActions-<env>.json (git-ignored), screenshots test-results/parentDetailsActions-*
import { test, type Page, type Locator } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const OUT = `explore/scan/results/parentDetailsActions-${env}.json`;
const REFERENCE = (process.env.SCAN_REFERENCE ?? 'APH MM 261117160905|APH HQ 261117160916').split('|').filter(Boolean);   // SCAN_REFERENCE='' skips them
const OWN = process.env.SCAN_PARENT ?? '261202143437';   // SCAN_PARENT='' skips the own-parent parts

const clean = (t: string) => t.replace(/\s+/g, ' ').trim();

async function search(page: Page, text: string): Promise<Locator> {
  await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  const box = page.locator('#search');
  await box.fill(''); await box.pressSequentially(text, { delay: 15 });
  await page.getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForURL(/searchParent/, { timeout: 90_000 });
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: text }).first();
  await row.waitFor({ timeout: 30_000 });
  return row;
}

async function quicklink(page: Page, row: Locator, action: string): Promise<void> {
  await row.locator('select.selectInTable').selectOption({ label: action });
  const before = page.url();
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL((u) => u.href !== before, { timeout: 60_000 }).catch(() => undefined);
  await page.waitForLoadState('load');
  await page.waitForTimeout(1500);
}

async function screen(page: Page, name: string) {
  await page.screenshot({ path: `test-results/parentDetailsActions-${env}-${name}.png`, fullPage: true });
  return {
    url: page.url().replace(/^https?:\/\/[^/]+/, ''),
    text: (await page.locator('#rightMainContent').innerText().catch(() => '')).slice(0, 5000),
    fields: await page.locator('#rightMainContent input:visible, #rightMainContent select:visible, #rightMainContent textarea:visible').evaluateAll((es) => es.map((e) => {
      const i = e as HTMLInputElement;
      const opts = e.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()) : undefined;
      return { tag: e.tagName.toLowerCase(), type: i.type, name: i.name, id: i.id, maxlength: i.getAttribute('maxlength'),
        value: i.type === 'checkbox' || i.type === 'radio' ? `${i.value}${i.checked ? ' (checked)' : ''}` : i.value, readOnly: i.readOnly, disabled: i.disabled, options: opts };
    })),
    buttons: await page.locator('#rightMainContent a:visible, #rightMainContent button:visible, #rightMainContent input[type=button]:visible, #rightMainContent input[type=submit]:visible')
      .evaluateAll((bs) => bs.map((b) => `${(b.textContent || (b as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim()} #${b.id} -> ${(b.getAttribute('href') ?? b.getAttribute('onclick') ?? '').slice(0, 80)}`))
  };
}

test(`dry run parent details / edit / suspend on ${ENV_NAME} (nothing saved)`, async ({ page }) => {
  test.setTimeout(900_000);
  page.on('dialog', async (d) => { out.dialogs.push(d.message()); await d.dismiss().catch(() => undefined); });
  const out: Record<string, any> = { env: ENV_NAME, at: new Date().toISOString(), dialogs: [] as string[] };
  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 2)); };
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();

  // 1. TD-09 reference parents: Parent Company Details (read only)
  out.reference = [];
  for (const name of REFERENCE) {
    try {
      const row = await search(page, name);
      const listed = clean(await row.innerText());
      const quick = (await row.locator('select.selectInTable option').allInnerTexts()).map((t) => t.trim());
      await quicklink(page, row, 'View Details');
      out.reference.push({ name, listed, quick, ...(await screen(page, `details-${name.replace(/\W+/g, '-')}`)) });
    } catch (e) { out.reference.push({ name, error: String(e).split('\n')[0].slice(0, 200) }); }
    save();
  }

  if (OWN) {
  if (process.env.SCAN_LINK_ONLY === 'true') { /* only part 5 */ } else {
  // 2. own parent: Details, then Edit -> change Business Short Name -> Submit -> Review -> Back (never Confirm)
  try {
    const row = await search(page, OWN);
    out.own = { listed: clean(await row.innerText()), quick: (await row.locator('select.selectInTable option').allInnerTexts()).map((t) => t.trim()) };
    await quicklink(page, row, 'View Details');
    out.own.details = await screen(page, 'own-details');
    await page.locator('#rightMainContent a:visible').filter({ hasText: /^\s*Edit Company Details\s*$/ }).first().click();
    await page.waitForURL(/editParentCompany/, { timeout: 90_000 });
    await page.locator('#businessShortName').waitFor();
    out.own.edit = await screen(page, 'own-edit');
    const newShort = `Edited${Date.now().toString().slice(-8)}`;
    const box = page.locator('#businessShortName');
    out.own.shortBefore = await box.inputValue();
    await box.fill(''); await box.pressSequentially(newShort, { delay: 15 }); await box.press('Tab');
    const posts: string[] = [];
    page.on('request', (r) => { if (r.method() === 'POST') posts.push(r.url().replace(/^https?:\/\/[^/]+/, '')); });
    await page.locator('#rightMainContent [id="1"]:visible').first().click();
    await page.waitForTimeout(4000);
    out.own.editSubmit = { newShort, posts: [...posts],
      errors: await page.evaluate(() => Array.from(document.querySelectorAll('[id$="Error"]')).filter((e) => (e as HTMLElement).offsetWidth)
        .map((e) => `${e.id}: ${(e.textContent ?? '').trim()}`).filter((t) => !t.endsWith(': '))),
      review: clean(await page.locator('#rightMainContent').innerText()).split('Business Details').pop()?.slice(0, 900) };
    await page.screenshot({ path: `test-results/parentDetailsActions-${env}-own-edit-review.png`, fullPage: true });
    // the Review's buttons (Back / Confirm): Back only
    out.own.editReviewButtons = (await screen(page, 'own-edit-review2')).buttons;
    await page.locator('#rightMainContent [id="2"]:visible').first().click({ timeout: 5_000 }).catch(() => undefined);
  } catch (e) { out.ownError = String(e).split('\n')[0].slice(0, 300); }
  save();

  // 3. own parent: Quicklink Suspend Company Access -> the form (read only; Submit NOT clicked)
  for (const action of ['Suspend Company Access', 'Link Companies', 'Unlink Companies']) {
    try {
      const row = await search(page, OWN);
      await quicklink(page, row, action);
      out[`own:${action}`] = await screen(page, `own-${action.replace(/\W+/g, '-')}`);
    } catch (e) { out[`own:${action}`] = { error: String(e).split('\n')[0].slice(0, 300) }; }
    save();
  }

  }
  }

  // 5. SCAN_LINK='A|B' (with SCAN_PARENT): Unlink list (companies linked now), then Link Companies: are A / B offered,
  //    how the two-sided picker moves them, Submit -> Review -> Back. Confirm NEVER clicked.
  const LINK = (process.env.SCAN_LINK ?? '').split('|').filter(Boolean);
  if (OWN && LINK.length) {
    try {
      let row = await search(page, OWN);
      out.linkParent = clean(await row.innerText());
      await quicklink(page, row, 'Unlink Companies');
      out.linkedNow = await page.locator('select[multiple]').evaluateAll((ss) => ss.map((s) => `${(s as HTMLSelectElement).name}: ${Array.from((s as HTMLSelectElement).options).map((o) => o.text.trim()).join(' | ')}`));
      row = await search(page, OWN);
      await quicklink(page, row, 'Link Companies');
      const left = page.locator('select[name="selectedSnms2side__sx"]');
      out.linkOffered = await left.evaluate((s, names) => names.map((n) => `${n}: ${Array.from((s as HTMLSelectElement).options).filter((o) => o.text.includes(n)).map((o) => `${o.text.trim()} [value ${o.value}]`).join(' ; ') || 'NOT offered'}`), LINK);
      out.linkOptionCount = await left.evaluate((s) => (s as HTMLSelectElement).options.length);
      // the picker's controls (outerHTML without the option lists)
      out.pickerHtml = await left.evaluate((s) => {
        const box = s.closest('div, td, table')?.parentElement ?? s.parentElement!;
        const c = box.cloneNode(true) as HTMLElement; c.querySelectorAll('option').forEach((o) => o.remove());
        return c.outerHTML.replace(/\s+/g, ' ').slice(0, 3000);
      });
      const values = await left.evaluate((s, names) => names.map((n) => Array.from((s as HTMLSelectElement).options).find((o) => o.text.includes(n))?.value).filter(Boolean) as string[], LINK);
      if (values.length) {
        await left.selectOption(values);
        const add = page.locator('.ms2side__options p.AddOne, .AddOne, [title*="Add"], img[alt*="Add"]').first();
        out.addControl = await add.count() ? await add.evaluate((e) => e.outerHTML.slice(0, 200)) : 'none found';
        if (await add.count()) await add.click();
        await page.waitForTimeout(800);
        out.rightAfterAdd = await page.locator('select[name="selectedSnms2side__dx"] option').allInnerTexts();
        await page.locator('#rightMainContent [id="1"]:visible').first().click();
        await page.waitForTimeout(4000);
        out.linkReview = clean(await page.locator('#rightMainContent').innerText()).slice(-900);
        out.linkReviewOpened = await page.locator('#submitThis').evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);
        await page.screenshot({ path: `test-results/parentDetailsActions-${env}-link-review.png`, fullPage: true });
        if (out.linkReviewOpened) await page.locator('#rightMainContent [id="2"]:visible').first().click({ timeout: 5_000 }).catch(() => undefined);   // Back, never Confirm
      }
      // the two companies today: search All Companies by name, row text (status, parent?)
      out.linkCompaniesNow = [];
      for (const n of LINK) {
        await page.goto(`/company/search?search=${encodeURIComponent(n)}`, { waitUntil: 'domcontentloaded', timeout: 90_000 });
        out.linkCompaniesNow.push(`${n}: ${(await page.locator('#dataRow tr.dataListMid').allInnerTexts()).map(clean).join(' || ').slice(0, 300) || 'no row'}`);
      }
    } catch (e) { out.linkError = String(e).split('\n')[0].slice(0, 300); }
    save();
  }
  if (process.env.SCAN_SKIP_SUSPENDED === 'true') { console.log(`written ${OUT}`); return; }

  // 4. a parent already Suspended (if any): its Quicklinks, Details (Suspended Date?) and the Reinstate form (read only)
  try {
    await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
    await page.locator('#status').selectOption({ label: 'Suspended' }).catch(() => undefined);
    await page.locator('#rightMainContent a:visible').filter({ hasText: /^\s*Search\s*$/ }).last().click();
    await page.waitForLoadState('load'); await page.waitForTimeout(2000);
    const rows = page.locator('#dataRow tr.dataListMid');
    out.suspendedCount = await rows.count();
    if (out.suspendedCount) {
      const row = rows.first();
      out.suspended = { listed: clean(await row.innerText()), quick: (await row.locator('select.selectInTable option').allInnerTexts()).map((t) => t.trim()) };
      const name = clean(await row.locator('td').first().innerText());
      await quicklink(page, row, 'View Details');
      out.suspended.details = await screen(page, 'suspended-details');
      const again = await search(page, name);
      const reinstate = out.suspended.quick.find((q: string) => /Reinstate/i.test(q));
      if (reinstate) { await quicklink(page, again, reinstate); out.suspended.reinstateForm = await screen(page, 'reinstate-form'); }
    }
  } catch (e) { out.suspendedError = String(e).split('\n')[0].slice(0, 300); }
  save();
  console.log(`written ${OUT}`);
});
