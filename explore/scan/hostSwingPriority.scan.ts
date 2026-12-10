// READ-ONLY dry run for baseline CMP-122 / CMP-123 (QA Lead 9 Dec 2026): duplicate Host Swing Priority must be
// refused on Add a Company, Add a Parent Company and Edit Company Details.
//   A  Add a Company: 2 Retail rows 1 / 1 -> Submit; 3 rows 1 / 2 / 2 -> Submit; 1 / 2 / 3 -> Submit (review only);
//      Retail row + a row without the priority box (Aeon Credit Member Info) -> Submit
//   B  Add a Parent Company: does the form have MID rows / Host Swing Priority at all?
//   C  Edit Company Details of TD-07: existing rows' priorities; second = first -> Submit; a new row with a used
//      priority -> Submit. Leaves the page without saving.
// Confirm is NEVER clicked: nothing is created or saved (Submit only validates / opens Review & Confirm).
// Every section is saved to explore/scan/results/hostSwingPriority-<env>.json as soon as it ends.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts explore/scan/hostSwingPriority.scan.ts
// Kai Wen 9 Dec 2026
import { test, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { LoginPage } from '../../common/pages/LoginPage';
import { HomePage } from '../../common/pages/HomePage';
import { CompanyDetailsPage } from '../../common/pages/CompanyDetailsPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { Credentials, ENV_NAME, hostsFor } from '../../portals.config';
import { createCompanyForHost, withExtraMid, type NewHostCompany } from '../../common/creation/hostCompanyData';
import { editViewCompanies } from '../../common/testdata/knownCompanies';

const out: Record<string, unknown> = { env: ENV_NAME, startedAt: new Date().toISOString() };
const file = path.join(__dirname, 'results', `hostSwingPriority-${ENV_NAME.toLowerCase()}.json`);
const save = () => fs.writeFileSync(file, JSON.stringify(out, null, 2));

async function step<T>(name: string, fn: () => Promise<T>, ms = 120_000): Promise<T | string> {
  try {
    return await Promise.race([fn(), new Promise<string>((_, rej) => setTimeout(() => rej(new Error(`timeout ${ms} ms`)), ms))]);
  } catch (e) {
    const msg = `ERROR in ${name}: ${(e as Error).message.split('\n')[0]}`;
    console.log(msg);
    return msg;
  }
}

// Every visible duplicate / priority message on step 1, with the MID row it sits in and the box just before it
async function priorityMessages(page: Page) {
  return page.locator('#step1 *').evaluateAll((els) => els
    .filter((e) => e.children.length === 0 && (e as HTMLElement).offsetWidth > 0)
    .map((e) => ({ e, t: (e.textContent ?? '').replace(/\s+/g, ' ').trim() }))
    .filter(({ t }) => /duplicate|swing priority/i.test(t) && !/^Host Swing Priority\s*:?\s*\*?$/i.test(t))
    .map(({ e, t }) => ({
      text: t, tag: e.tagName, id: e.id, cls: (e as HTMLElement).className,
      row: (e.closest('[id^="paymentOption"]') as HTMLElement | null)?.id ?? '',
      forBox: (e.getAttribute('for') ?? (e.previousElementSibling?.getAttribute('name') ?? ''))
    })));
}

async function priorityBoxes(page: Page) {
  return page.locator('#step1 [name^="hostSwingPriority"]').evaluateAll((els) => els.map((e) => ({
    name: e.getAttribute('name'), id: e.id, visible: (e as HTMLElement).offsetWidth > 0,
    value: (e as HTMLInputElement).value, maxlength: e.getAttribute('maxlength'),
    row: (e.closest('[id^="paymentOption"]') as HTMLElement | null)?.id ?? ''
  })));
}

async function reviewOpen(page: Page): Promise<boolean> {
  const confirm = page.locator('#submitThis');
  if (!(await confirm.count())) return false;
  return confirm.first().evaluate((el) => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width > 0; });
}

async function setPriority(page: Page, n: number, value: string) {
  const box = page.locator(`#step1 [name="hostSwingPriority${n}"]`);
  await box.fill(value);
  await box.press('Tab');
  await page.waitForTimeout(800);
}

// Submit (validate only) and record what the form says. Confirm is never clicked.
async function submitAndRecord(page: Page, shot: string) {
  const before = await priorityMessages(page);
  await page.locator('a[id="1"].next').first().scrollIntoViewIfNeeded();
  await page.locator('a[id="1"].next').first().click();
  await page.waitForTimeout(3_000);
  const r = {
    messagesBeforeSubmit: before, messagesAfterSubmit: await priorityMessages(page), boxes: await priorityBoxes(page),
    reviewOpened: await reviewOpen(page), url: page.url().replace(/^https:\/\/[^/]+/, '')
  };
  await page.screenshot({ path: `test-results/scan/hsp-${shot}-${ENV_NAME.toLowerCase()}.png`, fullPage: true });
  return r;
}

test(`Host Swing Priority duplicates on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const h = (code: string) => hostsFor().find((x) => x.code === code)!;
  const form = new AphAddCompanyFormPage(page);

  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const home = new HomePage(page);

  // HSP_ONLY=edit: only section C (A and B kept from the last run's JSON)
  const editOnly = process.env.HSP_ONLY === 'edit';
  if (editOnly && fs.existsSync(file)) Object.assign(out, JSON.parse(fs.readFileSync(file, 'utf8')));
  if (!editOnly) {
  // ---------- A: Add a Company (a fresh form per case: Submit may slide to the review) ----------
  const A: Record<string, unknown> = {};
  out.addCompany = A;
  const retailRows = [
    { host: 'HLB', cardSchemes: ['HLB VISA'] },
    { host: 'UOB', cardSchemes: ['UOB VISA'] }
  ];
  // GP Retail row 0 + extra Retail rows, priorities set per row after filling, then Submit (never Confirm)
  const runCase = (label: string, shot: string, priorities: string[], extra?: { host: string; cardSchemes: string[]; paymentTypes: string[] }) =>
    step(label, async () => {
      await page.goto('/company/register', { waitUntil: 'domcontentloaded' });
      await page.locator('#businessName').waitFor();
      let d: NewHostCompany = { ...createCompanyForHost(h('GP')), cardSchemes: ['VISA'], paymentTypes: ['retail'] };
      for (const r of retailRows.slice(0, extra ? 0 : priorities.length - 1)) {
        d = withExtraMid(d, { host: h(r.host), cardSchemes: r.cardSchemes, paymentTypes: ['retail'] });
      }
      if (extra) d = withExtraMid(d, { host: h(extra.host), cardSchemes: extra.cardSchemes, paymentTypes: extra.paymentTypes as NewHostCompany['paymentTypes'] });
      await form.fillCompany(d);
      await form.fillExtraMids(d);
      for (const [n, v] of priorities.entries()) await setPriority(page, n, v);
      return submitAndRecord(page, shot);
    }, 300_000);
  await home.openAllCompanies();
  A.step1_1_1 = await runCase('A step 1 (1, 1)', 'add-1-1', ['1', '1']); save();
  A.step2_1_2_2 = await runCase('A step 2 (1, 2, 2)', 'add-1-2-2', ['1', '2', '2']); save();
  A.step2b_2_1_2 = await runCase('A step 2b (2, 1, 2): first and last row', 'add-2-1-2', ['2', '1', '2']); save();
  A.step3_1_2_3 = await runCase('A step 3 (1, 2, 3): review only, never Confirm', 'add-1-2-3', ['1', '2', '3']); save();
  A.step4_tpa = await runCase('A step 4: GP Retail + TPA row (no priority box?)', 'add-tpa', ['1'],
    { host: 'TPA', cardSchemes: h('TPA').cardSchemes, paymentTypes: ['tpa'] }); save();
  A.step4_member = await runCase('A step 4b: GP Retail + Aeon Credit Member Info row', 'add-member', ['1'],
    { host: 'ACS', cardSchemes: [], paymentTypes: ['member'] }); save();

  // ---------- B: Add a Parent Company ----------
  out.addParent = await step('B parent form', async () => {
    await page.goto('/company/registerMasterMerchant', { waitUntil: 'domcontentloaded' });
    await page.locator('#businessName').waitFor();
    const names = await page.locator('#step1 input, #step1 select, input, select').evaluateAll((els) =>
      [...new Set(els.map((e) => e.getAttribute('name') ?? '').filter(Boolean))]);
    return {
      shot: await page.screenshot({ path: `test-results/scan/hsp-parent-${ENV_NAME.toLowerCase()}.png`, fullPage: true }).then(() => 'saved'),
      url: page.url().replace(/^https:\/\/[^/]+/, ''),
      midOrPriorityFields: names.filter((n) => /mid|priority|serviceProvider|cardScheme/i.test(n)),
      allFieldNames: names,
      addAnotherMid: await page.getByText('Add another MID', { exact: true }).count(),
      swingText: await page.getByText(/Host Swing Priority/i).count(),
      midFieldsVisible: await page.locator('[name="mid"], [name="serviceProvider"], [name="hostSwingPriority"]').evaluateAll((els) =>
        els.map((e) => ({ name: e.getAttribute('name'), type: e.getAttribute('type'), visible: (e as HTMLElement).offsetWidth > 0, value: (e as HTMLInputElement).value }))),
      sections: await page.locator('h2, h3, .sectionTitle').allInnerTexts()
    };
  });
  save();
  }

  // ---------- C: Edit Company Details of TD-07 ----------
  const C: Record<string, unknown> = {};
  out.editCompany = C;
  const td07 = editViewCompanies[ENV_NAME.toUpperCase()];
  C.company = td07;
  C.open = await step('C open TD-07 edit', async () => {
    const details = new CompanyDetailsPage(page);
    await details.openFor(td07.mid);
    await details.openEdit();
    const text = (await page.locator('#step1').innerText()).replace(/\s+/g, ' ');
    const mids = [...text.matchAll(/Merchant ID \(MID\)\s*:\s*(\d+)/g)].map((m) => m[1]);
    const rows = await page.locator('#step1 [id^="paymentOption"]').evaluateAll((els) => els.map((e) => ({
      id: e.id, text: (e as HTMLElement).innerText.replace(/\s+/g, ' ').slice(0, 300)
    })));
    return { mids, boxes: await priorityBoxes(page), rows, addAnotherMid: await page.locator('#step1').getByText('Add another MID', { exact: true }).count() };
  }, 180_000);
  save();
  const visible = (await priorityBoxes(page).catch(() => [])).filter((b) => b.visible);
  C.visibleBoxes = visible;
  if (visible.length >= 2) {
    C.step1_sameAsFirst = await step('C step 1: second = first', async () => {
      const [a, b] = visible;
      const box = page.locator(`#step1 [name="${b.name}"]`);
      await box.fill(a.value); await box.press('Tab'); await page.waitForTimeout(800);
      return submitAndRecord(page, 'edit-dup');
    });
  } else {
    C.step1_sameAsFirst = `skipped: ${visible.length} visible Host Swing Priority box(es) on TD-07`;
  }
  save();
  C.step2_newRow = await step('C step 2: new row with a used priority', async () => {
    // fresh edit form (nothing was saved)
    const details = new CompanyDetailsPage(page);
    await details.openFor(td07.mid);
    await details.openEdit();
    const trail: string[] = [];
    (C as { trail?: string[] }).trail = trail;
    const link = page.locator('#step1').getByText('Add another MID', { exact: true });
    if (!(await link.count())) return 'no "Add another MID" on Edit Company Details';
    trail.push('link found');
    // fields on the form before / after "Add another MID": the new row's fields are the new names
    const names = () => page.locator('#step1 input, #step1 select').evaluateAll((els) => els.map((e) => ({
      name: e.getAttribute('name') ?? '', id: e.id, visible: (e as HTMLElement).offsetWidth > 0,
      parent: (e.closest('[id]') as HTMLElement | null)?.id ?? '' })));
    const before = await names();
    await link.scrollIntoViewIfNeeded(); await link.click();
    await page.waitForTimeout(1_500);
    const after = await names();
    const added = after.filter((a) => !before.some((b) => b.name === a.name && b.id === a.id));
    (C as { added?: unknown }).added = added;
    const n = Number(added.map((a) => a.name.match(/^mid(\d+)$/)?.[1]).find(Boolean) ?? NaN);
    trail.push(`new row ${n}`);
    await page.screenshot({ path: `test-results/scan/hsp-edit-new-row-${ENV_NAME.toLowerCase()}.png`, fullPage: true });
    save();
    if (Number.isNaN(n)) return { added };
    const newRowFields = added.map((a) => a.name);
    await page.locator(`#step1 [name="mid${n}"]`).fill(createCompanyForHost(h('GP')).mid);
    await page.locator(`#step1 [name="mid${n}"]`).press('Tab');
    trail.push('mid typed');
    await page.locator(`#step1 [name="serviceProvider${n}"]`).selectOption('GP');
    await page.waitForTimeout(2_000);
    trail.push('host GP chosen');
    await page.locator(`#step1 [name="retailCheckbox${n}"]`).check();
    trail.push('retail ticked');
    // card scheme too, so only the priority can stop Submit (chosen picker, as on Add a Company)
    const sel = page.locator(`#step1 select[name="cardScheme${n}"]`);
    (C as { cardSchemeOptions?: string[] }).cardSchemeOptions = await sel.locator('option').allInnerTexts();
    (C as { cardSchemeSelects?: number[] }).cardSchemeSelects = await sel.evaluateAll((els) => els.map((e) => (e as HTMLSelectElement).options.length));
    await sel.selectOption({ label: 'VISA' }, { force: true });
    // (the page's own change handler errors when triggered again by script: selectOption's events are enough)
    await page.waitForTimeout(800);
    (C as { cardSchemeSelected?: string[] }).cardSchemeSelected = await sel.locator('option:checked').allInnerTexts();
    (C as { cardSchemeString?: string }).cardSchemeString = await page.locator(`#step1 [name="cardSchemeString${n}"]`).first().inputValue().catch(() => '');
    trail.push('card scheme chosen');
    (C as { allMessagesBeforeSubmit?: string[] }).allMessagesBeforeSubmit = await form.visibleMessages();
    const used = (await priorityBoxes(page)).find((b) => b.visible && b.value)?.value ?? '1';
    await setPriority(page, n, used);
    const r = await submitAndRecord(page, 'edit-new-row');
    (C as { allMessagesAfterSubmit?: string[] }).allMessagesAfterSubmit = await form.visibleMessages();
    // control: the same new row with an unused priority must reach the review (Confirm never clicked)
    if (!r.reviewOpened) {
      await setPriority(page, n, '2');
      const ok = await submitAndRecord(page, 'edit-new-row-unused');
      (C as { control?: unknown }).control = { priority: '2', reviewOpened: ok.reviewOpened, messages: await form.visibleMessages() };
    }
    return { newRow: n, ...r, newRowFields, usedPriority: used };
  }, 240_000);
  save();
  // leave the edit form without saving
  await page.goto('/company/search', { waitUntil: 'domcontentloaded' }).catch(() => {});
  out.finishedAt = new Date().toISOString();
  save();
});
