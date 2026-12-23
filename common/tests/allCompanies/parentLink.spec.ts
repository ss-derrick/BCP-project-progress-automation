import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE, hostsFor } from '../../../portals.config';
import { referenceParentsFor } from '../../testdata/knownCompanies';
import { createCompanyForHost, type NewHostCompany } from '../../creation/hostCompanyData';
import { requireUatChanges } from '../../utils/uatChanges';
import { markedScreenshot } from '../../utils/screenMarks';
import type { Page } from '@playwright/test';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import type { HomePage } from '../../pages/HomePage';

// All Companies > Parent Child Company Link / Link Companies / Unlink Companies / Unlink This Company - SHARED.
// Baseline CMP-085, 086, 087, 110, 113, 114 (APH SCR-CMP-S21 / S24 / S25 / S17, Fassbayar SCR-CMP-S07 / S08 / S20).
// TD-09: the reference parents are VIEW ONLY; CMP-085 / 087 create their own parent and companies
// (ADM_ALLOW_UAT_CHANGES=true). CMP-086 / 110 / 113 / 114 are read-only (nothing confirmed).
// Explored with explore/scan/parentLink.scan.ts + parentLinkDom.scan.ts (3 Dec 2026).

const MODULE = 'All Companies';
const REF = referenceParentsFor(ENV_NAME);

const main = (page: Page) => page.locator('#rightMainContent');
const text = async (page: Page) => ((await main(page).innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}
// "{Business Name} ({MID})": how the sub company lists show a company
const entry = (c: NewHostCompany) => `${c.business.businessName} (${c.mid})`;

// ---------- the sub company picker (multiselect2side): Available list, filter box, › Add Selected, Selected list ----------
const available = (page: Page) => main(page).locator('#selectedSnms2side__sx');
const selected = (page: Page) => main(page).locator('#selectedSnms2side__dx');
const options = (sel: ReturnType<typeof available>) => sel.locator('option').evaluateAll((os) => os.map((o) => (o.textContent ?? '').trim()));
// Type in the picker's filter box: the Available list shows the matches
async function filter(page: Page, q: string): Promise<string[]> {
  const box = main(page).locator('.ms2side__header input[type=text]').first();
  await box.click();
  await box.fill('');
  if (q) await box.pressSequentially(q, { delay: 20 });
  await page.waitForTimeout(800);
  return options(available(page));
}
// Move these companies to Selected (filter, select, › Add Selected)
async function pick(page: Page, labels: string[]): Promise<void> {
  for (const label of labels) {
    const name = label.replace(/\s*\([^)]*\)$/, '').trim();
    const shown = await filter(page, name);
    // Link Companies lists "{Business Name} ({MID})"; Unlink Companies may show it another way: matched by the name
    const opt = shown.find((o) => o === label) ?? shown.find((o) => o.startsWith(name));
    expect(opt, `"${label}" offered in the list (shown: ${shown.slice(0, 5).join(' | ')})`).toBeTruthy();
    await available(page).selectOption({ label: opt! });
    await main(page).locator('p.AddOne').click();
    await expect.poll(() => options(selected(page)), { message: `"${opt}" moved to Selected` }).toContain(opt!);
  }
  await filter(page, '');
}
const submitStep = (page: Page) => main(page).locator('a[id="1"]').first();
const confirmStep = (page: Page) => main(page).locator('#submitThis').first();
const inView = (page: Page) => confirmStep(page).evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
async function submitPicker(page: Page): Promise<{ review: boolean; error: string }> {
  await submitStep(page).click();
  await page.waitForTimeout(2500);
  const err = main(page).locator('#selectMerchantError');
  const error = (await err.isVisible().catch(() => false)) ? (await err.innerText()).trim() : '';
  return { review: await inView(page), error };
}
async function confirmPicker(page: Page): Promise<string> {
  await confirmStep(page).click();
  await page.waitForLoadState('load', { timeout: 120_000 });
  await page.waitForTimeout(2000);
  return text(page);
}

// ---------- parent company: its id (the hidden "itemid" of its row), then its pages by id ----------
// Parent Company Summary search (/company/searchParent) lists the row with its Quicklink form (hidden itemid). The Parent
// Child Company Link search is tried too: on APH (3 Dec 2026) it says "Total Records: 1" but draws NO row.
async function parentId(page: Page, parentName: string): Promise<string> {
  // the link search first: /company/searchParent answers "An error has occurred" on Fassbayar (3 Dec 2026)
  for (const url of [`/company/registerParentCompanySearch?search=${encodeURIComponent(parentName)}&action=search`, `/company/searchParent?search=${encodeURIComponent(parentName)}`]) {
    await page.goto(url);
    await page.waitForLoadState('load');
    const row = main(page).locator('#dataRow tr').filter({ hasText: parentName }).first();
    const id = await row.locator('input[name="itemid"]').first().inputValue({ timeout: 5_000 }).catch(() => '');
    if (id) return id;
  }
  throw new Error(`Parent "${parentName}" not found (Parent Company Summary / Parent Child Company Link search)`);
}
const PATH = { 'Link Companies': 'linkCompanies', 'Unlink Companies': 'unlinkCompanies', 'View Details': 'viewParentCompanyDetails' } as const;
async function openParentAction(page: Page, parentName: string, action: keyof typeof PATH): Promise<void> {
  const id = await parentId(page, parentName);
  await page.goto(`/company/${PATH[action]}?itemid=${id}`);
  await page.waitForLoadState('load');
}
// The parent's View Details page text
async function parentDetails(page: Page, parentName: string): Promise<string> {
  await openParentAction(page, parentName, 'View Details');
  return text(page);
}
// A company's Company Details (by MID)
async function companyDetails(page: Page, mid: string): Promise<string> {
  await page.goto(`/company/search?search=${mid}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  await row.locator('select').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/viewDetails/, { timeout: 60_000 });
  return text(page);
}

// ---------- creating the records (CMP-085 / 087): a parent (Master merchant) and companies ----------
interface Parent { name: string }
async function createParent(page: Page): Promise<Parent> {
  const host = hostsFor()[0];
  const d = createCompanyForHost(host);
  const name = `Auto Parent ${d.mid.slice(0, 12)}`;
  await page.goto('/company/registerMasterMerchant');
  await page.waitForLoadState('load');
  const f = (n: string) => main(page).locator(`[name="${n}"]`).first();
  const type = async (n: string, v: string) => { if (await f(n).count()) { await f(n).fill(v); await f(n).press('Tab'); } };
  await type('businessName', name);
  await type('businessShortName', `AutoPar${d.mid.slice(4, 12)}`.slice(0, 25));
  await type('businessRegistrationNo', d.business.registrationNo);
  for (const n of ['businessSST', 'businessTIN']) await type(n, `${n === 'businessSST' ? 'SST' : 'TIN'}${d.mid.slice(4, 12)}`);
  await type('address1', d.business.address1);
  await type('address2', d.business.address2 ?? '');
  await type('postcode', d.business.postcode);
  await type('city', d.business.city);
  await type('businessContact', d.business.businessContact);
  await type('fullName', d.authoriser.fullName);
  await type('contact_prefix', d.authoriser.contactPrefix);
  await type('contact_body', d.authoriser.contactBody);
  await type('email', d.authoriser.email);
  await type('partnerPrefix', `apar${d.mid.slice(4, 12)}`);
  await main(page).locator('#referralCheckbox').check();   // Merchant Type: Master Merchant (first option)
  await shot(page, `Add a Parent Company: ${name} (Master Merchant)`);
  await main(page).locator('a[id="1"]').first().click();
  await expect.poll(() => inView(page), { message: 'Add a Parent Company: review', timeout: 60_000 }).toBe(true);
  await confirmPicker(page);
  await shot(page, `Parent ${name} created`);
  return { name };
}
async function createCompany(form: AddCompanyFormPage, homePage: HomePage): Promise<NewHostCompany> {
  const host = hostsFor().find((h) => h.code === 'GP') ?? hostsFor()[0];   // Global Payment: steady card scheme pick
  const data = createCompanyForHost(host);
  await homePage.openAllCompanies();
  await form.open();
  await form.fillCompany(data);
  await form.submit();
  await form.confirm();
  return data;
}
// Link these companies to the parent (Parent Child Company Link > Link Companies > pick > Submit > Confirm)
async function link(page: Page, parent: Parent, companies: NewHostCompany[]): Promise<{ review: string; done: string }> {
  await openParentAction(page, parent.name, 'Link Companies');
  await pick(page, companies.map(entry));
  const s = await submitPicker(page);
  expect(s.review, `Link Companies: review opens${s.error ? ` (page: "${s.error}")` : ''}`).toBe(true);
  const review = (await main(page).locator('#selectMerchantPass').innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
  await shot(page, `Link Companies review: ${review}`);
  const done = await confirmPicker(page);
  return { review, done };
}

test.describe('All Companies > Parent / child company link', { tag: '@parent-link' }, () => {

  test.beforeEach(async ({ loginPage, consolePage }) => {
    test.skip(!REF, `No TD-09 reference parents for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
    await loginAs({ loginPage, consolePage });
  });

  // Baseline TC-APH-BP-CMP-085 / TC-FB-BP-CMP-085 (Positive). CREATES a parent and 2 companies, links them.
  test(
    'Link sub companies to a parent',
    testCase({ id: 'TC-COMP-080', module: MODULE, priority: 'High' }),
    async ({ page, addCompanyFormPage: form, homePage }) => {
      requireUatChanges('creates a parent company and 2 companies, then links them');
      test.setTimeout(15 * 60_000);
      const parent = await test.step('Create a parent (Master merchant)', () => createParent(page));
      const kids = [await test.step('Create company 1', () => createCompany(form, homePage)), await test.step('Create company 2', () => createCompany(form, homePage))];
      await test.step(`1. Parent Child Company Link > search "${parent.name}": the parent is listed with its Action`, async () => {
        await page.goto(`/company/registerParentCompanySearch?search=${encodeURIComponent(parent.name)}&action=search`);
        await page.waitForLoadState('load');
        const t = await text(page);
        const row = main(page).locator('#dataRow tr').filter({ hasText: parent.name });
        const shown = await row.count();
        await shot(page, `Search "${parent.name}": ${shown ? 'listed' : `NOT listed (${t.match(/Total Records:\s*\d+/)?.[0] ?? 'no total'})`}`,
          shown ? [] : [`The parent should be listed with Link Companies; the page shows "${t.match(/Total Records:\s*\d+/)?.[0] ?? 'no record'}" but no row (linked by its id instead)`]);
        expect.soft(shown, `Parent Child Company Link search lists ${parent.name} (page: "${t.slice(-160)}")`).toBeGreaterThan(0);
      });
      await test.step(`2. Link Companies > select ${kids.map(entry).join(', ')} > Submit > Confirm`, async () => {
        const { review, done } = await link(page, parent, kids);
        const missing = kids.map(entry).filter((e) => !review.includes(e));
        await shot(page, `Linked: ${done.slice(0, 120)}`, missing.length ? [`Review should list ${missing.join(', ')}`] : []);
        expect.soft(missing, 'review lists both as "{Business Name} ({MID})"').toEqual([]);
      });
      await test.step('Parent details list both companies; each company shows its parent', async () => {
        const p = await parentDetails(page, parent.name);
        const notListed = kids.filter((k) => !p.includes(k.business.businessName)).map((k) => k.business.businessName);
        await shot(page, `Parent ${parent.name}: ${notListed.length ? `MISSING ${notListed.join(', ')}` : 'both companies listed'}`, notListed.map((n) => `${n} not on the parent's details`));
        expect.soft(notListed, 'parent details list the linked companies').toEqual([]);
        for (const k of kids) {
          const c = await companyDetails(page, k.mid);
          const shows = c.includes(parent.name);
          await shot(page, `${k.business.businessName}: parent ${shows ? `"${parent.name}" shown` : 'NOT shown on Company Details'}`, shows ? [] : [`${k.business.businessName} should show its parent ${parent.name} (sheet); its Company Details show no parent`]);
          expect.soft(shows, `${k.business.businessName} shows its parent ${parent.name} (sheet) - Company Details show no parent`).toBe(true);
        }
      });
    }
  );

  // Baseline TC-APH-BP-CMP-086 / TC-FB-BP-CMP-086 (Negative). Read-only: the sub company list of the reference parent (TD-09)
  // is searched for a company already linked to a parent, and for a parent company; nothing is selected or saved.
  test(
    'A company already linked to a parent, or a parent company, cannot be linked',
    testCase({ id: 'TC-COMP-081', module: MODULE, priority: 'High' }),
    async ({ page }) => {
      test.setTimeout(8 * 60_000);
      // a company that IS linked: the first entry of some parent's Unlink Companies list
      let linked = '';
      await test.step('Find a company already linked to a parent (a parent\'s Unlink Companies list)', async () => {
        // every parent on the first pages of Parent Company Summary (their ids), until one has a linked company
        for (let p = 1; p <= 5 && !linked; p++) {
          await page.goto(`/company/parentCompanyListing?page=${p}`);
          await page.waitForLoadState('load');
          const ids = await main(page).locator('#dataRow tr input[name="itemid"]').evaluateAll((es) => es.map((e) => (e as HTMLInputElement).value));
          if (!ids.length) break;
          for (const id of ids) {
            await page.goto(`/company/unlinkCompanies?itemid=${id}`);
            await page.waitForLoadState('load');
            const opts = await options(available(page)).catch(() => [] as string[]);
            if (opts.length) { linked = opts[0]; test.info().annotations.push({ type: 'info', description: `Linked company used: ${linked} (parent id ${id})` }); break; }
          }
        }
        expect(linked, 'a linked company found on UAT').not.toBe('');
      });
      await page.goto(`/company/linkCompanies?itemid=${REF!.masterItemId}`);
      await page.waitForLoadState('load');
      for (const [run, label] of [['Run 1: a company already linked to another parent', linked.replace(/\s*\(\d+\)$/, '')], ['Run 2: a parent company', REF!.hq]] as const) {
        await test.step(`${run} ("${label}"): not returned by the sub company search`, async () => {
          const shown = await filter(page, label);
          const found = shown.filter((o) => o.replace(/\s*\(\d+\)$/, '').trim().toLowerCase() === label.toLowerCase());
          await shot(page, `${run}: "${label}" -> ${found.length ? `OFFERED (${found.join(', ')})` : 'not offered'}`, found.length ? [`"${label}" should not be offered for linking`] : []);
          expect.soft(found, `${run}: "${label}" not offered`).toEqual([]);
        });
      }
      // never submitted: nothing linked
    }
  );

  // Baseline TC-APH-BP-CMP-087 / TC-FB-BP-CMP-087 (Positive). CREATES a parent and 2 companies, links them, then unlinks one
  // from the parent (Unlink Companies) and one from the child (Unlink This Company); both stay Active and can be linked again.
  test(
    'Unlink from the parent (Unlink Companies) and from the child (Unlink This Company)',
    testCase({ id: 'TC-COMP-082', module: MODULE, priority: 'High' }),
    async ({ page, addCompanyFormPage: form, homePage }) => {
      requireUatChanges('creates a parent company and 2 companies, links them, then unlinks both');
      test.setTimeout(18 * 60_000);
      const parent = await test.step('Setup: create a parent', () => createParent(page));
      const kids = [await test.step('Setup: create company 1', () => createCompany(form, homePage)), await test.step('Setup: create company 2', () => createCompany(form, homePage))];
      await test.step('Setup: link both', () => link(page, parent, kids));

      await test.step(`1. ${parent.name} > Unlink Companies > select ${entry(kids[0])} > Submit > Confirm`, async () => {
        await openParentAction(page, parent.name, 'Unlink Companies');
        await pick(page, [entry(kids[0])]);
        const s = await submitPicker(page);
        expect(s.review, `Unlink Companies: review opens${s.error ? ` (page: "${s.error}")` : ''}`).toBe(true);
        const done = await confirmPicker(page);
        await shot(page, `Unlinked ${kids[0].business.businessName}: ${done.slice(0, 120)}`);
      });

      // "Unlink This Company" = the child's own "Unlink Company" button in the parent's "All Child Companies" table
      // (both portals, 3 Dec 2026; the child's Company Details page has no unlink button)
      await test.step(`2. ${parent.name} details > All Child Companies > ${kids[1].business.businessName} > Unlink Company > pop-up > Confirm`, async () => {
        await parentDetails(page, parent.name);
        const row = main(page).locator('tr, .dataListMid, div').filter({ hasText: kids[1].business.businessName }).filter({ has: page.getByText(/^\s*Unlink Company\s*$/) }).last();
        const button = row.getByText(/^\s*Unlink Company\s*$/).first();
        const present = await button.count();
        await shot(page, `All Child Companies: "Unlink Company" for ${kids[1].business.businessName} ${present ? 'shown' : 'NOT shown'}`, present ? [] : [`"Unlink Company" should be offered for ${kids[1].business.businessName}`]);
        expect(present, `"Unlink Company" for ${kids[1].business.businessName}`).toBeGreaterThan(0);
        await button.click();
        const pop = page.frameLocator('iframe').last();
        await expect.poll(async () => ((await pop.locator('body').innerText().catch(() => '')) || '').trim().length, { message: 'pop-up', timeout: 20_000 }).toBeGreaterThan(0);
        const msg = (await pop.locator('body').innerText()).replace(/\s+/g, ' ').trim();
        test.info().annotations.push({ type: 'info', description: `Unlink This Company pop-up: "${msg}"` });
        const ok = msg.includes('Are you sure you want to unlink this company?') && msg.includes('This company will be unlinked from');
        await shot(page, `Pop-up: "${msg.slice(0, 140)}"`, ok ? [] : ['Pop-up text should start "Are you sure you want to unlink this company? This company will be unlinked from" (Field Registry)']);
        expect.soft(ok, `pop-up text (Field Registry FR-CMP-S17-003): "${msg}"`).toBe(true);
        await pop.getByRole('link', { name: 'Confirm', exact: true }).or(pop.getByRole('button', { name: 'Confirm', exact: true })).first().click();
        await page.waitForLoadState('load');
        await page.waitForTimeout(2000);
      });

      await test.step('Both unlinked, still Active, and can be linked again', async () => {
        const p = await parentDetails(page, parent.name);
        const still = kids.filter((k) => p.includes(k.business.businessName)).map((k) => k.business.businessName);
        await openParentAction(page, parent.name, 'Link Companies');
        const offered: boolean[] = [];
        for (const k of kids) offered.push((await filter(page, k.business.businessName)).includes(entry(k)));
        const status: string[] = [];
        for (const k of kids) {
          await page.goto(`/company/search?search=${k.mid}`);
          status.push((await page.locator('#dataRow tr.dataListMid').filter({ hasText: k.mid }).first().innerText()).match(/\b(ACTIVE|Active|SUSPENDED|Suspended)\b/)?.[1] ?? '?');
        }
        const problems = [...(still.length ? [`Still on the parent: ${still.join(', ')}`] : []), ...kids.filter((_, i) => !offered[i]).map((k) => `${entry(k)} not offered for linking again`),
          ...kids.filter((_, i) => !/active/i.test(status[i])).map((k, i) => `${k.business.businessName} status ${status[i]}`)];
        await shot(page, `After unlinking: parent lists ${still.length} of them; statuses ${status.join(' / ')}; linkable again ${offered.map(String).join(' / ')}`, problems);
        expect.soft(still, 'no longer listed on the parent').toEqual([]);
        expect.soft(status.map((s) => s.toLowerCase()), 'both stay Active').toEqual(['active', 'active']);
        expect.soft(offered, 'both can be linked again').toEqual([true, true]);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-110 / TC-FB-BP-CMP-110 (Negative). Read-only: Parent Child Company Link search box.
  const SPECIALS = `'"<>%`;
  test(
    'Parent Child Company Link search: field validation',
    testCase({ id: 'TC-COMP-083', module: MODULE, priority: 'Medium' }),
    async ({ page }) => {
      const search = async (q: string) => {
        await page.goto('/company/registerParentCompanySearch');
        await page.waitForLoadState('load');
        const box = main(page).locator('#search').first();
        await box.click();
        await box.fill(q);
        await main(page).getByRole('link', { name: 'Search', exact: true }).first().click();
        await page.waitForLoadState('load');
        return text(page);
      };
      await test.step('Search box: hint "Name of Business / Authoriser" (Field Registry), no maxlength', async () => {
        await page.goto('/company/registerParentCompanySearch');
        await page.waitForLoadState('load');
        const box = main(page).locator('#search').first();
        const hint = (await box.inputValue()) || (await box.getAttribute('placeholder')) || '';
        test.info().annotations.push({ type: 'info', description: `Search box maxlength: ${(await box.getAttribute('maxlength')) ?? 'none (no Max Length in the Field Registry)'}` });
        await shot(page, `Search box hint "${hint}"`, hint === 'Name of Business / Authoriser' ? [] : [`Hint "${hint}", expected "Name of Business / Authoriser"`]);
        expect.soft(hint, 'search box hint').toBe('Name of Business / Authoriser');
      });
      for (const [label, q, expectText] of [
        ['Blank search', '', 'No record found'],
        [`Special characters ${SPECIALS}`, SPECIALS, 'No record found'],
        ['101 characters', 'P'.repeat(101), 'No record found']] as const) {
        await test.step(`${label} > Search: "${expectText}", no error page`, async () => {
          const t = await search(q);
          const err = /An error has occurred|Page not found/.test(t);
          const ok = !err && t.includes(expectText);
          await shot(page, `${label}: ${err ? 'ERROR PAGE' : (t.match(/Search Results (.*)$/)?.[1] ?? t).slice(0, 120)}`, ok ? [] : [`${label}: expected "${expectText}" and no error page`]);
          expect.soft(ok, `${label}: "${expectText}" (page: "${t.slice(-200)}")`).toBe(true);
        });
      }
      await test.step(`Valid search: the reference parent "${REF!.master}" is found with its Action (Link Companies / Unlink Companies)`, async () => {
        const t = await search(REF!.master);
        const row = main(page).locator('tr').filter({ hasText: REF!.master }).last();
        const actions = await row.locator('select').first().evaluate((s) => Array.from((s as HTMLSelectElement).options).map((o) => o.text.trim())).catch(() => [] as string[]);
        const ok = t.includes('Total Records: 1') && actions.includes('Link Companies') && actions.includes('Unlink Companies');
        const total = t.match(/Total Records:\s*\d+/)?.[0] ?? 'no total';
        const why = actions.length ? '' : ` (page shows "${total}" but no row with an Action)`;
        await shot(page, `Search "${REF!.master}": ${actions.length ? `actions ${actions.join(' / ')}` : `NO ROW, "${total}"`}`, ok ? [] : [`The parent should be listed with Link Companies / Unlink Companies${why}`]);
        expect.soft(actions, `parent listed with its actions${why}`).toEqual(expect.arrayContaining(['Link Companies', 'Unlink Companies']));
      });
    }
  );

  // Baseline TC-APH-BP-CMP-113 / TC-FB-BP-CMP-113 (Negative). Read-only: Link Companies of the reference parent (TD-09);
  // Submit with nothing selected, the list format, select one > Submit > review > Back. Never confirmed.
  test(
    'Link Companies: field validation',
    testCase({ id: 'TC-COMP-084', module: MODULE, priority: 'Medium' }),
    async ({ page }) => {
      await page.goto(`/company/linkCompanies?itemid=${REF!.masterItemId}`);
      await page.waitForLoadState('load');
      await test.step('Sub company list: every entry "{Business Name} ({MID})" or "{Business Name} (N/A)", nothing selected', async () => {
        const all = await options(available(page));
        // Kai Wen 15 Dec 2026 (CMP-113 review): a company with no MID is listed as "{Business Name} (N/A)": accepted
        // 23 Dec 2026: UAT-Fassbayar has companies with 6-digit MIDs ("Adaptis Card and QR (202284)"); the sheet asks
        // for "{Business Name} ({MID})" with no MID length, so any all-digit MID is accepted
        const bad = all.filter((o) => !/^.+ \((\d+|N\/A)\)$/.test(o)).slice(0, 5);
        await shot(page, `Sub company list: ${all.length} companies, ${bad.length ? `${bad.length}+ not "{Business Name} ({MID})"` : 'all "{Business Name} ({MID})"'}`, bad.length ? [`Not in the "{Business Name} ({MID})" form: ${bad.join(' | ')}`] : []);
        expect.soft(bad, 'entries "{Business Name} ({MID})"').toEqual([]);
        expect.soft(await options(selected(page)), 'nothing selected by default').toEqual([]);
      });
      await test.step('Submit with nothing selected: "Please select a merchant", no review', async () => {
        const s = await submitPicker(page);
        await shot(page, `Blank Submit: ${s.review ? 'REVIEW OPENED' : `"${s.error}"`}`, !s.review && s.error ? [] : ['Blank Submit should show "Please select a merchant" and stay']);
        expect.soft(s.review, 'review must not open').toBe(false);
        expect.soft(s.error, 'blank Submit message').toBe('Please select a merchant');
      });
      await test.step(`Filter with special characters ${SPECIALS}: no match, no error`, async () => {
        const shown = await filter(page, SPECIALS);
        await shot(page, `Filter ${SPECIALS}: ${shown.length} matches`);
        expect.soft(shown.length, 'no company matches the special characters').toBe(0);
        await filter(page, '');
      });
      await test.step('Select one company > Submit: review lists it > Back (not confirmed)', async () => {
        const first = (await options(available(page)))[0];
        await pick(page, [first]);
        const s = await submitPicker(page);
        const review = (await main(page).locator('#selectMerchantPass').innerText().catch(() => '')).trim();
        await shot(page, `Review: "${review}" (Back, not confirmed)`, s.review && review.includes(first.replace(/\s*\((\d+|N\/A)\)$/, '')) ? [] : [`The review should list ${first}`]);
        expect.soft(s.review, 'review opens with one company').toBe(true);
        expect.soft(review, 'review lists the selected company').toContain(first.replace(/\s*\((\d+|N\/A)\)$/, '').trim());
        await main(page).locator('a[id="2"]').first().click().catch(() => {});
      });
    }
  );

  // Baseline TC-APH-BP-CMP-114 / TC-FB-BP-CMP-114 (Negative). Read-only: Unlink Companies of the reference parent (TD-09):
  // Submit with nothing selected. The reference parent has no linked company, so no valid selection is possible here.
  test(
    'Unlink Companies: field validation',
    testCase({ id: 'TC-COMP-085', module: MODULE, priority: 'Medium' }),
    async ({ page }) => {
      await page.goto(`/company/unlinkCompanies?itemid=${REF!.masterItemId}`);
      await page.waitForLoadState('load');
      const linked = await options(available(page));
      test.info().annotations.push({ type: 'info', description: `${REF!.master} has ${linked.length} linked companies (TD-09 is view only: none are unlinked here)` });
      const s = await submitPicker(page);
      await shot(page, `Unlink Companies, nothing selected > Submit: ${s.review ? 'REVIEW OPENED' : `"${s.error}"`}`, !s.review && s.error ? [] : ['Blank Submit should show "Please select a merchant" and stay']);
      expect.soft(s.review, 'review must not open').toBe(false);
      expect.soft(s.error, 'blank Submit message').toBe('Please select a merchant');
      expect.soft(linked.every((o) => /^.+ \(\d{10,16}\)$/.test(o)), 'linked list entries "{Business Name} ({MID})"').toBe(true);
    }
  );
});
