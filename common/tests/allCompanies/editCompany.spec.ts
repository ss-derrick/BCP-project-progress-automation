import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { editViewCompanyFor, workingCompanyFor, referenceCompanyFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE, hostsFor } from '../../../portals.config';
import { EDIT_FIELDS, EDIT_SELECTS, EDIT_SAVED_LABELS, EDIT_LIMITS } from '../../pages/EditCompanyPage';
import { createCompanyForHost, withExtraMid } from '../../creation/hostCompanyData';
import { requireUatChanges, humanAction } from '../../utils/uatChanges';
import { markedScreenshot } from '../../utils/screenMarks';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Page } from '@playwright/test';
import type { LoginPage } from '../../pages/LoginPage';
import type { ConsolePage } from '../../pages/ConsolePage';
import type { HomePage } from '../../pages/HomePage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';

// All Companies > Company Details > Edit Company Details - SHARED: runs on APH and Fassbayar.
// TC-COMP-011 (CMP-060) only reads the form. TC-COMP-065 .. 071 (CMP-061, 062, 063, 103; APH 065 / 099, FB 064): see each test.
// Fields only one portal has: portals.config.ts companyScreens.editFields; each portal's edit cases: editCases.

const MODULE = 'All Companies';
const EDIT = PORTAL_PROFILE.editCases;

// A case runs only on the portal whose sheet links it; elsewhere "Applicable for ... only" (left out of that report / workbook)
const LINKED = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'report-notes', ENV_NAME.toLowerCase(), 'sheet_links.json'), 'utf8')).links ?? {}));
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

// Same wording as Add a Company (addCompanyValidation.spec.ts): the sheet's duplicate message first, then the portal's
const DUPLICATE_NAME_MESSAGES = ['Business name is already in use', 'Duplicated. Not Available'];
const REFERENCE_MESSAGE = 'Value must be 100 characters or fewer, and may only contain letters, digits, space, and .,:;?!-_/()&@#%+*';

// ---------- helpers: the edit form is a slider like Add a Company (#step1 > Submit > #step2 review > Confirm #submitThis) ----------
const submitBtn = (page: Page) => page.locator('a[id="1"].next');
const confirmBtn = (page: Page) => page.locator('#submitThis');
const inView = (page: Page) => confirmBtn(page).evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
const visibleErrors = (page: Page) => page.evaluate(() => Array.from(document.querySelectorAll('#step1 [id$="Error"]'))
  .filter((e) => (e as HTMLElement).offsetWidth > 0 && (e.textContent ?? '').trim())
  .map((e) => `${e.id}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`));
const errorOf = async (page: Page, id: string) => {
  const el = page.locator(`#step1 #${id}`).first();
  return (await el.isVisible().catch(() => false)) ? ((await el.innerText()).replace(/\s+/g, ' ').trim()) : '';
};
// Submit; true when the review slid in (a refused value shows its error at once, the server check can take ~30 s)
async function submitEdit(page: Page): Promise<boolean> {
  await submitBtn(page).click();
  const start = Date.now();
  while (Date.now() - start < 60_000) {
    if (await inView(page)) return true;
    if (Date.now() - start > 3_000 && (await visibleErrors(page)).length) return false;
    await page.waitForTimeout(500);
  }
  return inView(page);
}
async function backToForm(page: Page): Promise<void> {
  await page.locator('#step2').getByText('Back', { exact: true }).first().click();
  await expect.poll(() => inView(page), { message: 'Back: review slides away', timeout: 10_000 }).toBe(false);
}
// Confirm SAVES; the page answers with its completion step
async function confirmEdit(page: Page): Promise<string> {
  await confirmBtn(page).click();
  const done = page.locator('#step3').or(page.getByText(/success/i)).first();
  await expect(done, 'Edit Company: completion shown after Confirm').toBeVisible({ timeout: 120_000 });
  return (await done.innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 160);
}
async function type(page: Page, name: string, value: string): Promise<void> {
  const box = page.locator(`#step1 [name="${name}"]`).first();
  await box.click();
  await box.fill('');
  if (value) await box.pressSequentially(value);
  await box.press('Tab');
  await page.waitForTimeout(200);
}
// Screenshot with red "FAILED HERE" lines when failures are given (report viewer: Next failure)
async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}

type Fx = { loginPage: LoginPage; consolePage: ConsolePage; homePage: HomePage; cd: CompanyDetailsPage };
// Log in and open the Edit Company Details form of a company (by MID)
async function openEditOf({ loginPage, consolePage, homePage, cd }: Fx, mid: string, login = true): Promise<void> {
  if (login) await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  await cd.openFor(mid);
  await cd.openEdit();
}
function td07() {
  const c = workingCompanyFor(ENV_NAME);
  test.skip(!c, `No working company (TD-07) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
  return c!;
}

test.describe('All Companies > Edit Company Details', { tag: '@edit-company' }, () => {

  // Baseline TC-APH-BP-CMP-060 (SCR-CMP-S05, TD-07) / TC-FB-BP-CMP-060 (SCR-CMP-S15, TD-06), Tier S.
  // Saved values are read from Company Details first, then compared with the pre-filled form. Soft checks.
  test(
    'Edit Company Details form is pre-filled with the saved values',
    testCase({ id: 'TC-COMP-011', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, editCompanyPage: edit }) => {
      const company = editViewCompanyFor(ENV_NAME);
      test.skip(!company, `No edit company for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!company) return;
      const rules = PORTAL_PROFILE.companyScreens;
      const fields: Record<string, number> = { ...EDIT_FIELDS, ...rules.editFields };

      await loginAs({ loginPage, consolePage });
      await test.step(`Open ${company.testData} ${company.businessName} (MID ${company.mid}) > View Details`, async () => {
        await homePage.openAllCompanies();
        await cd.openFor(company.mid);
      });

      // Saved values = what Company Details shows
      const saved: Record<string, string> = {};
      await test.step('Read the saved values on Company Details', async () => {
        const names = [...Object.keys(fields), ...EDIT_SELECTS, 'businessBankName', 'merchantCategoryCode'];
        for (const name of names) {
          if (EDIT_SAVED_LABELS[name]) saved[name] = await cd.valueOf(EDIT_SAVED_LABELS[name]);
        }
        saved.address = await cd.address();
        saved.contact = await cd.valueOf('Contact No.');
        for (const name of EDIT_LIMITS) {
          const label = { maxAmountPerTransac: 'per Transaction', maxAmountPerDay: 'per Day', maxAmountPerMonth: 'per Month' }[name];
          saved[name] = (await cd.valueOf(`Maximum Charged Amount ${label}`)).replace(/^[A-Z]+\s*/, '');
        }
        console.log(`${ENV_NAME} | saved on Company Details: ${JSON.stringify(saved)}`);
      });

      await test.step('Edit Company Details (form only)', async () => {
        await cd.openEdit();
        await edit.captureScreen('Edit Company Details - pre-filled');
      });

      await test.step(`Fields (${Object.keys(fields).length}) exist with their max length`, async () => {
        for (const [name, max] of Object.entries(fields)) {
          await expect.soft(edit.field(name), `field ${name}`).toBeVisible();
          await expect.soft(edit.field(name), `field ${name}: maxlength ${max}`).toHaveAttribute('maxlength', String(max));
        }
        for (const name of EDIT_SELECTS) await expect.soft(edit.field(name), `dropdown ${name}`).toBeVisible();
      });

      await test.step('Pre-filled values = the saved values', async () => {
        for (const [name, value] of Object.entries(saved)) {
          if (['address', 'contact'].includes(name) || !(await edit.field(name).count())) continue;
          expect.soft(await edit.value(name), `${name} pre-filled with "${value}"`).toBe(value);
        }
        const address = [await edit.value('address1'), await edit.value('address2')].filter(Boolean).join(' ');
        expect.soft(address, 'Business Registration Address (line 1 + line 2)').toBe(saved.address);
        const contact = `+6 ${await edit.value('contact_prefix')}-${await edit.value('contact_body')}`;
        expect.soft(contact, 'Contact No. (+6 prefix-number)').toBe(saved.contact);
      });

      await test.step(`Existing MID ${company.mid}: number read-only; status and card scheme editable`, async () => {
        expect.soft(await edit.midText(0), 'MID shown on the first MID row').toBe(company.mid);
        await edit.expectExistingMidRow(0);
        await edit.captureScreen('Edit Company Details - MID Settings');
      });
      // Submit / Confirm never clicked: nothing is saved
    }
  );

  // ---------- 3.7 Edit Company (baseline CMP-061, 062, 063, 103; APH 065 / 099; FB 064) ----------

  // Baseline TC-APH-BP-CMP-061 / TC-FB-BP-CMP-061 (Positive, TD-07). CHANGES TD-07 and restores it (ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Update business, authoriser and limit fields',
    testCase({ id: 'TC-COMP-065', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, administratorPage: admin }) => {
      const company = td07();
      requireUatChanges(`changes ${Object.keys(EDIT.update).join(', ')} of TD-07, then restores them`);
      test.setTimeout(12 * 60_000);
      const page = cd.page;
      const original: Record<string, string> = {};
      let saved = false;
      await test.step(`Open TD-07 ${company.businessName} > Edit Company Details; note the current values`, async () => {
        await openEditOf({ loginPage, consolePage, homePage, cd }, company.mid);
        for (const name of Object.keys(EDIT.update)) original[name] = await page.locator(`#step1 [name="${name}"]`).first().inputValue();
        test.info().annotations.push({ type: 'info', description: `TD-07 before the edit: ${JSON.stringify(original)}` });
      });
      try {
        await test.step(`1. Change ${Object.entries(EDIT.update).map(([n, v]) => `${n} = ${v}`).join(', ')} > Submit`, async () => {
          for (const [name, value] of Object.entries(EDIT.update)) await type(page, name, value);
          const review = await submitEdit(page);
          const text = review ? (await page.locator('#step2').innerText()).replace(/\s+/g, ' ') : '';
          const missing = Object.values(EDIT.update).filter((v) => !text.includes(v));
          const labels = Object.values(EDIT.updateLabels).filter((l) => !text.includes(l));
          await shot(page, review ? `Review & Confirm: new values ${missing.length ? `MISSING ${missing.join(', ')}` : 'shown'}` : `Submit refused: ${(await visibleErrors(page)).join(' / ')}`,
            [...(review ? [] : ['Submit should open the review']), ...missing.map((v) => `Review does not show "${v}"`),
              ...labels.map((l) => `Review label "${l}" not found (portal shows "${text.match(/Maximum Ch\w+ Amount per Day/)?.[0] ?? '?'}")`)]);
          expect(review, 'Review & Confirm opens').toBe(true);
          expect.soft(missing, 'review shows every new value').toEqual([]);
          // the label the portal shows in place of the sheet's wording (e.g. "Maximum Changed Amount per Day")
          for (const l of labels) {
            const shownLabel = text.match(new RegExp(l.replace(/Charged/, 'Ch\\w+').replace(/[()]/g, '\\$&')))?.[0] ?? '(label not found)';
            expect.soft(shownLabel, `review label (sheet wording)`).toBe(l);
          }
        });
        await test.step('2. Confirm: saved; Company Details show the new values', async () => {
          const done = await confirmEdit(page);
          saved = true;
          await shot(page, `Confirm: "${done}"`);
          await cd.openFor(company.mid);
          const text = await cd.text();
          const notShown = Object.values(EDIT.update).filter((v) => !text.includes(v));
          await shot(page, `Company Details after the edit: ${notShown.length ? `NOT shown ${notShown.join(', ')}` : 'every new value shown'}`, notShown.map((v) => `Company Details do not show "${v}"`));
          expect.soft(notShown, 'Company Details show every new value').toEqual([]);
        });
        await test.step('3. Administrator > Audit Trail, "Updated a company": an entry for the edit', async () => {
          await page.goto('/admin/auditTrail');
          await page.waitForLoadState('load');
          await admin.filter({ action: 'Updated a company' });
          const rows = await admin.rows.evaluateAll((trs) => trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
          const row = rows.find((r) => r.join(' ').includes(company.businessName)) ?? rows[0] ?? [];
          const ok = row.length > 0 && row.join(' ').includes(company.businessName) && /success/i.test(row[3] ?? '');
          await shot(page, row.length ? `Audit Trail: ${row.slice(0, 5).join(' | ').slice(0, 180)}` : 'Audit Trail: no "Updated a company" entry', ok ? [] : [`An "Updated a company" entry naming ${company.businessName} with status Success is expected`]);
          expect.soft(ok, `audit entry "Updated a company" for ${company.businessName}, Success (row: ${row.join(' | ').slice(0, 200)})`).toBe(true);
        });
      } finally {
        if (saved) {
          await test.step('Restore TD-07: the original values > Submit > Confirm', async () => {
            await openEditOf({ loginPage, consolePage, homePage, cd }, company.mid, false);
            for (const [name, value] of Object.entries(original)) await type(page, name, value);
            expect(await submitEdit(page), 'restore: review opens').toBe(true);
            await confirmEdit(page);
            await cd.openFor(company.mid);
            const text = await cd.text();
            const notBack = Object.entries(original).filter(([n, v]) => v && n !== 'contact_body' && !text.includes(v)).map(([n]) => n);
            expect.soft(notBack, 'TD-07 restored').toEqual([]);
            await cd.captureScreen('TD-07 restored');
          });
        }
      }
    }
  );

  // Baseline TC-APH-BP-CMP-062 / TC-FB-BP-CMP-062 (Positive). On a NEW company (a MID cannot be removed again, so TD-07 is
  // not touched): create it with one UOB MID, Edit > Add another MID (new 15-digit UOB MID) > Confirm, then Edit > that
  // MID Disable > Confirm. CREATES 1 company (ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Add a new MID and disable an existing MID on edit',
    testCase({ id: 'TC-COMP-066', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, addCompanyFormPage: form, editCompanyPage: edit }) => {
      requireUatChanges('creates 1 company, adds a MID on edit and disables it (test company only)');
      test.setTimeout(14 * 60_000);
      const page = cd.page;
      const host = hostsFor().find((h) => h.code === EDIT.newMidHost) ?? hostsFor()[0];
      const base = createCompanyForHost(host);
      const data = withExtraMid(base, { cardSchemes: base.cardSchemes, paymentTypes: base.paymentTypes });
      // APH: each MID needs its own Host Swing Priority ("Duplicate Host Swing Priority in form", 2 Dec 2026)
      data.extraMids![0].hostSwingPriority = base.hostSwingPriority + 1;
      const added = data.extraMids![0].mid;
      await loginAs({ loginPage, consolePage });
      await test.step(`Create ${base.business.businessName} with one ${host.name} MID ${base.mid}`, async () => {
        await homePage.openAllCompanies();
        await form.open();
        await form.fillCompany(base);
        await form.submit();
        await form.confirm();
        await form.verifyListed(base);
      });
      await test.step(`1. Edit > Add another MID ${added} (${host.name}) > Submit > Confirm: Company Details list it`, async () => {
        await openEditOf({ loginPage, consolePage, homePage, cd }, base.mid, false);
        await form.fillExtraMids(data);
        const review = await submitEdit(page);
        const shown = review && (await page.locator('#step2').innerText()).includes(added);
        await shot(page, review ? `Review & Confirm: new MID ${added} ${shown ? 'listed' : 'NOT listed'}` : `Submit refused: ${(await visibleErrors(page)).join(' / ')}`,
          shown ? [] : [`The review should list the new MID ${added}`]);
        expect(review, 'review opens').toBe(true);
        expect.soft(shown, `review lists ${added}`).toBe(true);
        await confirmEdit(page);
        await cd.openFor(base.mid);
        const block = await cd.midBlock(added);
        await shot(page, `Company Details: MID ${added} ${block ? `listed (${block.match(/Status\s*:\s*\S+/)?.[0] ?? ''})` : 'NOT listed'}`, block ? [] : [`Company Details should list the new MID ${added}`]);
        expect.soft(block, `Company Details list ${added}`).not.toBe('');
      });
      await test.step(`2. Edit > MID ${added}: Disable > Submit > Confirm: Company Details show it disabled`, async () => {
        await cd.openEdit();
        const n = await edit.midRowIndex(added);
        expect(n, `MID ${added} on the edit form`).toBeGreaterThanOrEqual(0);
        await page.locator(`#midStatusDisable${n}`).check();
        expect(await submitEdit(page), 'review opens').toBe(true);
        await confirmEdit(page);
        await cd.openFor(base.mid);
        const block = await cd.midBlock(added);
        const status = block.match(/Status\s*:\s*(\S+)/)?.[1] ?? '';
        const firstStatus = (await cd.midBlock(base.mid)).match(/Status\s*:\s*(\S+)/)?.[1] ?? '';
        await shot(page, `Company Details: MID ${added} status "${status}"; MID ${base.mid} status "${firstStatus}"`,
          /^disable/i.test(status) ? [] : [`MID ${added} should show Disable; it shows "${status}"`]);
        expect.soft(status, `MID ${added} status`).toMatch(/^Disable/i);
        expect.soft(firstStatus, `MID ${base.mid} still enabled`).not.toMatch(/^Disable/i);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-063 / TC-FB-BP-CMP-063 (Negative, TD-07). Read-only: Submit only, never Confirm.
  test(
    'Edit applies the same field validation as Add, incl. duplicate business name',
    testCase({ id: 'TC-COMP-067', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      const company = td07();
      const td06 = referenceCompanyFor(ENV_NAME)!;
      test.setTimeout(10 * 60_000);
      const page = cd.page;
      await loginAs({ loginPage, consolePage });
      const runs: { title: string; name: string; value: string; expect: string[] | 'accepted' | 'blocked' }[] = [
        { title: `Business Name = TD-06's name "${td06.businessName}"`, name: 'businessName', value: td06.businessName, expect: DUPLICATE_NAME_MESSAGES },
        { title: 'Business Name kept unchanged', name: '', value: '', expect: 'accepted' },
        { title: 'Postcode 4 digits "1234"', name: 'postcode', value: '1234', expect: ['Please enter valid Postcode'] },
        { title: 'City 16 characters', name: 'city', value: 'C'.repeat(16), expect: 'blocked' },
        { title: 'Invalid email "not-an-email"', name: 'email', value: 'not-an-email', expect: ['Please enter valid Email'] },
        ...(EDIT.referenceCheck ? [{ title: "Reference 1 with '<' (\"a<b\")", name: 'specialField1Value', value: 'a<b', expect: [REFERENCE_MESSAGE] }] : [])
      ];
      for (const run of runs) {
        await test.step(`${run.title} > Submit: ${run.expect === 'accepted' ? 'not flagged' : run.expect === 'blocked' ? '16th character blocked (maxlength 15)' : `"${run.expect[run.expect.length - 1]}"`}`, async () => {
          await openEditOf({ loginPage, consolePage, homePage, cd }, company.mid, false);
          if (run.name) await type(page, run.name, run.value);
          const kept = run.name ? await page.locator(`#step1 [name="${run.name}"]`).first().inputValue() : '';
          if (run.expect === 'blocked') {
            const ok = kept.length === 15;
            await shot(page, `${run.title}: ${kept.length} characters kept`, ok ? [] : [`City should stop at 15 characters; it kept ${kept.length}`]);
            expect.soft(kept.length, 'City stops at 15 characters (as on Add a Company)').toBe(15);
            return;   // nothing submitted
          }
          const review = await submitEdit(page);
          const errors = await visibleErrors(page);
          const fieldError = run.name ? await errorOf(page, `${run.name.replace(/Value$/, '').replace(/^specialField(\d)$/, 'specialField$1')}Error`) : '';
          const shownMsg = fieldError || errors.join(' / ');
          let ok: boolean; let why = '';
          if (run.expect === 'accepted') {
            ok = review && !errors.some((e) => e.startsWith('businessNameError'));
            why = `Keeping the company's own name should not be flagged; ${review ? 'the review opened' : `the portal showed ${shownMsg}`}`;
          } else {
            const msgs = run.expect;
            ok = !review && msgs.some((m) => shownMsg.includes(m));
            why = `Expected ${msgs.map((m) => `"${m}"`).join(' or ')} and no review; the portal ${review ? `opened the review${shownMsg ? ` (while showing "${shownMsg}")` : ''}` : `showed ${shownMsg ? `"${shownMsg}"` : 'no message'}`}`;
          }
          await shot(page, `${run.title} > Submit: ${review ? 'Review & Confirm opened' : shownMsg || 'stays on the form'}`, ok ? [] : [why]);
          expect.soft(ok, why).toBe(true);
          if (review) await backToForm(page);
          // never confirmed: nothing saved (the next run reopens the form from Company Details)
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-103 / TC-FB-BP-CMP-103 (Negative, TD-07). Read-only: Submit only, never Confirm.
  test(
    'Edit Company Details: mandatory fields',
    testCase({ id: 'TC-COMP-068', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      const company = td07();
      test.setTimeout(10 * 60_000);
      const page = cd.page;
      const fields = EDIT.mandatory;
      const original: Record<string, string> = {};
      await openEditOf({ loginPage, consolePage, homePage, cd }, company.mid);
      await test.step(`1-2. Clear every mandatory field (${fields.length}) > Submit: each shows its error, no review`, async () => {
        for (const f of fields) {
          const box = page.locator(`#step1 [name="${f.name}"]`).first();
          if (!(await box.count())) continue;
          original[f.name] = await box.inputValue();
          await box.fill('');
        }
        const review = await submitEdit(page);
        const missing: string[] = [];
        for (const f of fields) if (f.name in original && !(await errorOf(page, f.error))) missing.push(`${f.label} (#${f.error})`);
        await shot(page, `All mandatory fields blank > Submit: ${review ? 'Review & Confirm OPENED' : `${fields.length - missing.length} of ${fields.length} errors shown`}`,
          [...(review ? ['The review must not open with blank mandatory fields'] : []), ...(missing.length ? [`No error for: ${missing.join(', ')}`] : [])]);
        expect.soft(review, 'review must not open').toBe(false);
        expect.soft(missing, 'every blank mandatory field shows its error').toEqual([]);
        test.info().annotations.push({ type: 'info', description: `Errors shown: ${(await visibleErrors(page)).join(' / ')}` });
        if (review) await backToForm(page);
      });
      await test.step('3. Fill the fields back one at a time: each error clears', async () => {
        const stuck: string[] = [];
        for (const f of fields) {
          if (!(f.name in original)) continue;
          const had = await errorOf(page, f.error);
          await type(page, f.name, original[f.name]);
          if (had && await errorOf(page, f.error)) stuck.push(f.label);
        }
        const review = await submitEdit(page);
        await shot(page, `Fields filled back > Submit: ${review ? 'Review & Confirm opened' : (await visibleErrors(page)).join(' / ')}`,
          [...(stuck.length ? [`Error stays after filling: ${stuck.join(', ')}`] : []), ...(review ? [] : ['With every field filled the review should open'])]);
        expect.soft(stuck, 'errors clear once filled').toEqual([]);
        expect.soft(review, 'review opens once every field is filled').toBe(true);
        // never confirmed: nothing saved
      });
    }
  );

  // Baseline TC-APH-BP-CMP-065 / 099 (APH sheet: HAR, TD-19 device)
  for (const [id, title, why] of [
    ['TC-COMP-069', 'Updated per-transaction limit is enforced on the next payment', 'pay 50.01 / 50.00 on the TD-19 terminal after setting the per-transaction limit to 50 (sheet: HAR)'],
    ['TC-COMP-070', 'Payments on a disabled MID fail; other MIDs of the company still work', 'sales on TIDs under a disabled and an active MID on the TD-19 device (sheet: HAR)']] as const) {
    test(title, testCase({ id, module: MODULE, priority: 'Medium' }), async () => {
      inThisSheet(id);
      humanAction(why);
    });
  }

  // Baseline TC-FB-BP-CMP-064 (Fassbayar only, sheet: Automation N - the sale needs a terminal). Step 1 is automated on
  // TD-07 (Reference 1-5 edited, Company Details checked, then restored); steps 2-3 (sale + transaction details) are a
  // human action. CHANGES TD-07 and restores it (ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Special fields can be changed on edit and are shown on details and transaction details',
    testCase({ id: 'TC-COMP-071', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-071');
      const company = td07();
      requireUatChanges('changes Reference 1-5 of TD-07, then restores them');
      test.setTimeout(10 * 60_000);
      const page = cd.page;
      const refs = [1, 2, 3, 4, 5].map((n) => [`specialField${n}Value`, `AUTO-REF${n}-${Date.now().toString().slice(-6)}`] as const);
      const original: Record<string, string> = {};
      let saved = false;
      await openEditOf({ loginPage, consolePage, homePage, cd }, company.mid);
      try {
        await test.step('1. Edit Reference 1-5 > Submit > Confirm: Company Details show the new references', async () => {
          for (const [name, value] of refs) { original[name] = await page.locator(`#step1 [name="${name}"]`).inputValue(); await type(page, name, value); }
          expect(await submitEdit(page), 'review opens').toBe(true);
          await confirmEdit(page);
          saved = true;
          await cd.openFor(company.mid);
          const text = await cd.text();
          const missing = refs.filter(([, v]) => !text.includes(v)).map(([n]) => n);
          await shot(page, `Company Details: References ${missing.length ? `MISSING ${missing.join(', ')}` : 'all shown'}`, missing.map((n) => `${n} not shown on Company Details`));
          expect.soft(missing, 'Company Details show Reference 1-5').toEqual([]);
        });
      } finally {
        if (saved) {
          await test.step('Restore TD-07 Reference 1-5', async () => {
            await cd.openEdit();
            for (const [name] of refs) await type(page, name, original[name] ?? '');
            expect(await submitEdit(page), 'restore: review opens').toBe(true);
            await confirmEdit(page);
          });
        }
      }
      if (test.info().errors.length) return;
      humanAction('steps 2-3: a sale on TD-07 from the terminal, then its transaction details show Reference 1-5 (sheet: Automation N). Step 1 passed: Company Details show the edited references');
    }
  );
});
