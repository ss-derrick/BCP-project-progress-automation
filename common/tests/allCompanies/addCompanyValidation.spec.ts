import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE, Credentials } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import type { NewHostCompany } from '../../creation/hostCompanyData';
import { expectedPaymentTypeState } from '../../utils/hostValidation';
import { createCompanyForHost } from '../../creation/hostCompanyData';
import { existingMidFor } from '../../testdata/existingMids';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Locator } from '@playwright/test';
import { referenceCompanyFor } from '../../testdata/knownCompanies';
import { markedScreenshot } from '../../utils/screenMarks';
import { checkFormAgainstRegistry, fieldRegistry, formRows, withDecisions } from '../../utils/fieldRegistry';
import { requireUatChanges } from '../../utils/uatChanges';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import type { LoginPage } from '../../pages/LoginPage';
import type { ConsolePage } from '../../pages/ConsolePage';
import type { HomePage } from '../../pages/HomePage';

// SHARED validation of "Add a Company" > MID Settings, on every portal.
// Read-only: the form is never submitted, nothing is created.

const HOST_CODE = 'GP';   // Global Payment

// ---------- field validation (TC-COMP-020 .. 024, baseline CMP-032 .. 035, 040) ----------

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// CMP-032: the sheet's wording first; the portal answers a taken name with its duplicate message
const DUPLICATE_NAME_MESSAGES = ['Business name is already in use', 'Duplicated. Not Available'];

// CMP-033 / 034: each portal's own sheet (Field Registry limits, Test Data), portals.config.ts companyValidation
const RULES = PORTAL_PROFILE.companyValidation;
const LENGTH_FIELDS = RULES.lengthFields;
const FORMAT_CASES = RULES.formatCases;

// Fassbayar "Fasstap Settings": Rental Per MUID and Remark are shown only after ticking "Enable PIN for Fasstap devices";
// with it ticked, Submit also checks Rental (validateInput16), so a valid rental is typed too
async function openFasstapSettings(form: AddCompanyFormPage, rental = '10'): Promise<void> {
  const pin = form.page.locator('#enableKernelOnBoardPin');
  if (!(await pin.isChecked())) await pin.check();
  await expect(form.page.locator('#rentalPerMonth')).toBeVisible();
  await typeField(form, 'rentalPerMonth', rental);
}

// FB-only cases (fields Fassbayar has, APH has not): skipped elsewhere as "Applicable for Fassbayar only", so another
// portal's report and workbook do not list them
const fassbayarOnly = (on: boolean, what: string) => test.skip(!on, `Applicable for Fassbayar only (${what})`);

// CMP-035
const AMOUNT_FIELDS = [
  { id: 'maxAmountPerTransac', label: 'Maximum Charged Amount per Transaction' },
  { id: 'maxAmountPerDay', label: 'Maximum Charged Amount per Day' },
  { id: 'maxAmountPerMonth', label: 'Maximum Charged Amount per Month' }
];

// CMP-040 (TD-15): made-here files + the TD-15 valid validator
const CV_DIR = path.join(__dirname, '../../testdata/contentValidator');
const CV_FILES = {
  txt: path.join(CV_DIR, 'not-javascript.txt'),
  noMethod: path.join(CV_DIR, 'no-required-method.js'),
  valid: process.env.CONTENT_VALIDATOR_JS || path.join(CV_DIR, 'valid.js')
};
// shown in notes / the workbook instead of the local path
const CV_VALID_SHOWN = process.env.CONTENT_VALIDATOR_JS ? 'CONTENT_VALIDATOR_JS (.env)' : 'common/testdata/contentValidator/valid.js';

type Fixtures = { loginPage: LoginPage; consolePage: ConsolePage; homePage: HomePage; form: AddCompanyFormPage };

// Log in, open Add a Company and fill a valid new company (unique name / MID): only the field under test can stop it
async function startValidCompany({ loginPage, consolePage, homePage, form }: Fixtures): Promise<void> {
  const host = hostsFor().find((h) => h.code === HOST_CODE) ?? hostsFor()[0];
  await loginAs({ loginPage, consolePage });
  await test.step('Open All Companies > Add a Company and fill a valid new company', async () => {
    await homePage.openAllCompanies();
    await form.open();
    await form.fillCompany(createCompanyForHost(host));
  });
}

// Type like a user, then leave the box (the page checks a field when it is left)
async function typeField(form: AddCompanyFormPage, id: string, value: string): Promise<void> {
  const box = form.page.locator(`#${id}`);
  await box.click();
  await box.fill('');
  if (value) await box.pressSequentially(value);
  await box.press('Tab');
  await form.page.waitForTimeout(200);
}

// The field's own error element ("" when hidden)
async function fieldError(form: AddCompanyFormPage, errorId: string): Promise<string> {
  if (!errorId) return '';   // a field with no error element (e.g. Fassbayar SST / TIN)
  const el = form.page.locator(`#${errorId}`);
  return (await el.isVisible()) ? (await el.innerText()).replace(/\s+/g, ' ').trim() : '';
}

// Review & Confirm slid in (step 2 sits beside step 1 in a slider)
async function inViewport(loc: Locator): Promise<boolean> {
  return loc.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
}

// Click Submit and wait until the form has answered. A value the page refuses shows its error at once (no
// server call). Otherwise the page asks the server (POST /company/checkItemsAvailability; slow on UAT at times,
// seen 30 Nov) and only then slides to Review & Confirm. Returns true when the review opened.
async function submitAndSettle(form: AddCompanyFormPage): Promise<boolean> {
  const page = form.page;
  // APH quirk (page object: "a Submit click that never reached the server is clicked again"; seen again 30 Nov):
  // a click that changes nothing at all (no message, no server call, no review) is repeated, up to 3 clicks
  let asked = false;
  const onRequest = (r: { url(): string }) => { if (r.url().includes('/company/checkItemsAvailability')) asked = true; };
  page.on('request', onRequest);
  try {
    for (let click = 1; click <= 3; click++) {
      await form.submitButton.click();
      // settled = the review slid in, or a message is on step 1 (refused on the page or by the server)
      const start = Date.now();
      while (Date.now() - start < (asked ? 60_000 : 15_000)) {
        if (await inViewport(form.confirmButton)) return true;
        if (Date.now() - start > 1_500 && (await form.visibleMessages()).length) return false;
        await page.waitForTimeout(500);
      }
      if (asked) break;   // the server was asked and never slid to the review: a real refusal, no more clicks
      test.info().annotations.push({ type: 'info', description: `Submit click ${click} did nothing (no message, no server call): clicked again` });
    }
    return inViewport(form.confirmButton);
  } finally {
    page.off('request', onRequest);
  }
}

async function backToForm(form: AddCompanyFormPage): Promise<void> {
  await form.backButton.click();
  // the review slides away (the page may stay scrolled down, so "in view" is not checked for step 1)
  await expect.poll(() => inViewport(form.confirmButton), { message: 'Back: Review & Confirm slides away', timeout: 10_000 }).toBe(false);
  await expect(form.page.locator('#businessName')).toBeVisible();
}

// Screenshot with red boxes + labels on the given parts; failures = red "FAILED HERE" lines and a "FAILED - " name,
// so the report viewer marks the screen red and "Go to first failure" / "Next failure" jump to it.
async function shot(form: AddCompanyFormPage, caption: string, failures: string[] = [], marks: [Locator, string][] = []): Promise<void> {
  for (const [loc, label] of marks) {
    if (!(await loc.count())) continue;
    await loc.first().evaluate((el, text) => {
      const h = el as HTMLElement;
      h.dataset.qaEvid = h.getAttribute('style') ?? '';
      h.style.outline = '4px solid #d32f2f';
      h.style.outlineOffset = '3px';
      const tag = document.createElement('span');
      tag.className = 'qa-evid-tag';
      tag.textContent = text;
      const r = h.getBoundingClientRect();
      tag.style.cssText = `position:absolute;top:${r.top + window.scrollY - 24}px;left:${r.left + window.scrollX}px;background:#d32f2f;color:#fff;font:bold 12px Arial;padding:3px 8px;border-radius:3px;z-index:99999;white-space:nowrap;`;
      document.body.appendChild(tag);
    }, label);
  }
  const body = await markedScreenshot(form.page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
  await form.page.evaluate(() => {
    document.querySelectorAll('.qa-evid-tag').forEach((t) => t.remove());
    document.querySelectorAll('[data-qa-evid]').forEach((e) => { const h = e as HTMLElement; h.setAttribute('style', h.dataset.qaEvid ?? ''); delete h.dataset.qaEvid; });
  });
}

test.describe('Add a Company - MID Settings validation (shared)', () => {

  test(
    'Global Payment: only Retail or IPP can be selected, one at a time',
    testCase({
      id: 'TC-COMP-002', module: 'Add a Company', priority: 'High',
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [{
        description: 'Payment-type rules are checked for Global Payment only; the rules of the other Service Providers (e.g. AmBank auto-ticks My Debit) are not.',
        impact: 'A wrong payment-type rule on another host would not be caught.'
      }, {
        description: 'Field validation of the company form (lengths, formats, required fields, error messages) is not tested.',
        impact: 'A validation defect on Business / Authoriser fields would not be caught.'
      }]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {

      const host = hostsFor().find((h) => h.code === HOST_CODE);
      test.skip(!host, `${HOST_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await form.open();
      });

      // Compare what the page shows with what the rule says, for every box on the row
      const check = async (ticked: string[], label: string) => {
        const shown = await form.readPaymentTypes();
        // the host's own types must be on screen, or there is nothing to compare
        expect(Object.keys(shown), `${label}: payment-type boxes on screen`).toEqual(
          expect.arrayContaining(host!.paymentTypes));
        const actual = Object.fromEntries(Object.entries(shown).map(([t, s]) => [t, s.enabled ? 'enabled' : 'disabled']));
        console.log(`${ENV_NAME} | ${label}: enabled = ${Object.entries(actual).filter(([, v]) => v === 'enabled').map(([t]) => t).join(', ') || '(none)'} | ${Object.keys(actual).length} boxes`);
        expect(actual, `${label}: selectable payment types`).toEqual(
          expectedPaymentTypeState(host!, Object.keys(shown), ticked));
        await form.captureScreen(label);
      };

      await test.step(`Choose ${host!.name}: only ${host!.paymentTypes.join(' and ')} selectable`, async () => {
        await form.chooseHost(host!);
        await check([], `${host!.name} chosen`);
      });

      for (const pick of host!.paymentTypes) {
        await test.step(`Tick ${pick}: the other ${host!.name} type is no longer selectable`, async () => {
          await form.setPaymentType(pick, true);
          await check([pick], `${pick} ticked`);
        });
        await test.step(`Untick ${pick}: both selectable again`, async () => {
          await form.setPaymentType(pick, false);
          await check([], `${pick} unticked`);
        });
      }
      // Submit / Confirm never clicked
    }
  );

  test(
    'A MID that already exists is rejected at Submit',
    testCase({
      id: 'TC-COMP-003', module: 'Add a Company', priority: 'High',
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [{
        description: 'Duplicate check is tested for the MID only, with one known MID per environment (common/testdata/existingMids.ts); duplicate Business Name, BRN or User ID Prefix are not tested.',
        impact: 'A defect in the other duplicate checks would not be caught.'
      }]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {

      // Existing MID = data of ONE environment (common/testdata/existingMids.ts)
      const existing = existingMidFor(ENV_NAME);
      test.skip(!existing, `No existing MID recorded for ${ENV_NAME} in common/testdata/existingMids.ts`);
      const host = hostsFor().find((h) => h.code === existing!.hostCode);
      test.skip(!host, `${existing!.hostCode} is not a host of ${ENV_NAME}`);

      // A valid new company in every field, except its MID is already taken
      const data = { ...createCompanyForHost(host!), mid: existing!.mid };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await form.open();
      });

      await test.step(`Fill the company with the existing MID ${data.mid} (${host!.name})`, async () => {
        await form.fillCompany(data);
      });

      await test.step('Submit: refused with "Duplicated. Not Available", review does not open', async () => {
        await form.submitExpectingRejection();
        await expect(form.duplicateMessage).toBeVisible();
        expect(await form.visibleErrors(), 'no other field errors').toEqual([]);
        await form.captureScreen('Duplicate MID refused');
      });
      // Confirm is never reachable here: nothing is created
    }
  );

  // Baseline TC-APH-BP-CMP-007 / TC-FB-BP-CMP-007 (Tier S (Smoke), UI), Kai Wen 1 Dec 2026. Data-driven: each portal's
  // own Field Registry (SCR-CMP-S02) read from this PC's workbook (common/utils/fieldRegistry.ts); the form rows only
  // (Review & Confirm rows are CMP-008). Read only: the form is opened and read, nothing typed or submitted.
  // Dry run 1 Dec (explore/scan/addCompanyRegistry.scan.ts): APH 92 rows, Fassbayar 106 rows checked.
  test(
    'Add a Company form shows every section, field label, hint and default as in the Field Registry',
    testCase({ id: 'TC-COMP-042', module: 'Add a Company', priority: 'High', suite: ['smoke'], gaps: [{
      description: 'Only the form itself (step 1) is compared; the Review & Confirm labels (registry rows marked Confirm page) are CMP-008. Labels of parts shown after a tick (SSO identifier, API client ID / secret, CVM limit) count when they are in the page. Option lists the sheet only samples ("…") are compared up to the "…".',
      impact: 'Review-step labels and the full MCC list are not checked here.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      const reg = fieldRegistry('SCR-CMP-S02');
      test.skip(!reg, `No Field Registry for SCR-CMP-S02: the ${ENV_NAME} workbook is not on this PC (npm run workbook:check)`);
      // rows Kai Wen decided the portal is right for (portals.config companyScreens.registryDecisions): noted, not failed
      const decided = withDecisions(formRows(reg!.rows), PORTAL_PROFILE.companyScreens.registryDecisions);
      const rows = decided.rows;
      for (const note of decided.notes) test.info().annotations.push({ type: 'finding', description: `Portal correct (decision): ${note}` });
      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await form.open();
      });
      await test.step(`${rows.length} Field Registry rows of the form: labels, sections, steps, elements, maxlength, defaults, options, hints`, async () => {
        const bad = await checkFormAgainstRegistry(form.page.locator('#rightMainContent'), reg!, rows);
        for (const b of bad) {
          expect.soft(b.actual, `${b.fieldId} ${b.label}: ${b.what}`).toBe(b.expected);
        }
        await form.captureScreen(`Add a Company form: ${rows.length - new Set(bad.map((b) => b.fieldId)).size} of ${rows.length} registry rows match`);
        // an option list that differs: pick the portal's differing option on screen (NOT submitted) and attach a picture
        // of the field, so the report shows the wrong text itself (e.g. MCC "1520 - General Contractors ? Residential")
        for (const b of bad.filter((x) => x.elementId && x.showOption)) {
          const sel = form.page.locator(`[id="${b.elementId}"]`);
          const shown = await sel.evaluate((s, want) => {
            const el = s as HTMLSelectElement;
            const o = Array.from(el.options).find((x) => x.text.replace(/\s+/g, ' ').trim() === want);
            if (!o) return '';
            el.value = o.value; el.dispatchEvent(new Event('change', { bubbles: true }));
            const $ = (window as unknown as { jQuery?: (x: unknown) => { trigger: (e: string) => void } }).jQuery;
            if ($) $(el).trigger('chosen:updated');
            return o.text;
          }, b.showOption!).catch(() => '');
          if (!shown) continue;
          const field = sel.locator('xpath=ancestor::*[self::div or self::tr][1]');
          await field.scrollIntoViewIfNeeded().catch(() => {});
          await field.evaluate((e) => { (e as HTMLElement).style.outline = '4px solid #d32f2f'; (e as HTMLElement).style.outlineOffset = '4px'; }).catch(() => {});
          const body = await markedScreenshot(form.page, {
            caption: `${b.fieldId} ${b.label}: the portal's option "${shown}"`,
            failures: [`${b.fieldId} ${b.label}: ${b.what} - the portal shows "${shown}" (picked here, not saved); sheet expects: ${b.expected}`]
          });
          await field.evaluate((e) => { (e as HTMLElement).style.outline = ''; }).catch(() => {});
          if (body) await test.info().attach(`screen: FAILED - ${b.fieldId} ${b.label}: portal option "${shown}"`.slice(0, 200), { body, contentType: 'image/jpeg' });
        }
      });
    }
  );

  // Baseline TC-APH-BP-CMP-031 / TC-FB-BP-CMP-031 (Tier S, Negative). Expected messages per portal:
  // portals.config.ts companyScreens.requiredErrors (what each portal flags, recorded on the first run 25 Nov 2026,
  // as the Fassbayar remark asks: "confirm the full set on first run").
  test(
    'Submitting an empty form flags every mandatory field',
    testCase({ id: 'TC-COMP-013', module: 'Add a Company', priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      const expected = PORTAL_PROFILE.companyScreens.requiredErrors;

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await form.open();
      });

      await test.step('Submit without entering anything: stays on step 1, review does not open', async () => {
        await form.submitExpectingErrors();
      });

      await test.step(`A message under each mandatory field (${expected.length})`, async () => {
        const shown = await form.visibleMessages();
        console.log(`${ENV_NAME} | empty submit messages: ${shown.join(' | ')}`);
        expect.soft([...shown].sort(), 'messages shown after an empty Submit').toEqual([...expected].sort());
        await form.captureScreen('Empty form submitted - mandatory field messages');
      });
      // Confirm is never reachable here: nothing is created
    }
  );

  // ---------- 3.4 Add a Company - field validation (continued): Baseline CMP-032 .. 035, 040 (APH rows 45-49) ----------
  // Submit only validates (and asks the server POST /company/checkItemsAvailability); Confirm is never clicked:
  // nothing is created. Each test starts from a valid new company (createCompanyForHost) so only the field under
  // test can stop the form.

  // Baseline TC-APH-BP-CMP-032 (Tier R, Negative). Test Data: TD-06 business name (read only, only its name is used).
  test(
    'Business Name must be unique',
    testCase({ id: 'TC-COMP-020', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      await startValidCompany({ loginPage, consolePage, homePage, form });

      await test.step(`1. Business Name = TD-06's "${ref!.businessName}", the rest valid`, async () => {
        await typeField(form, 'businessName', ref!.businessName);
        await form.captureScreen(`Business Name = "${ref!.businessName}" (TD-06), every other field valid`);
      });

      await test.step('2. Submit: refused, the Business Name is flagged, review does not open', async () => {
        await form.submitExpectingRejection();
        const error = form.page.locator('#businessNameError');
        const shown = (await error.isVisible()) ? (await error.innerText()).trim() : '';
        const ok = DUPLICATE_NAME_MESSAGES.includes(shown);
        if (ok && shown !== DUPLICATE_NAME_MESSAGES[0]) {
          test.info().annotations.push({ type: 'finding', description: `The portal says "${shown}" under Business Name; the sheet words it "${DUPLICATE_NAME_MESSAGES[0]}"` });
        }
        await shot(form, `Submit with a business name that already exists: "${shown || 'no message'}" under Business Name, still on step 1`,
          ok ? [] : [`Expected "${DUPLICATE_NAME_MESSAGES[0]}" under Business Name; the portal showed ${shown ? `"${shown}"` : 'no message'}`]);
        expect.soft(shown, 'message under Business Name').toMatch(new RegExp(`^(${DUPLICATE_NAME_MESSAGES.map(esc).join('|')})$`));
      });
    }
  );

  // Baseline TC-APH-BP-CMP-033 (Tier F, Boundary). Test Data: generated strings at max / max+1. Limits = Field Registry
  // (QA Lead 22 Nov: follow FassBayar limits): Business Name 50, Address lines 250, City 15, Name 50, User ID Prefix 50.
  test(
    'Text field length limits: max accepted, max+1 blocked',
    testCase({ id: 'TC-COMP-021', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.setTimeout(8 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });
      const stamp = Date.now().toString().slice(-8);
      const pad = (start: string, n: number, fill = 'A') => (start + fill.repeat(n)).slice(0, n);
      const values: Record<string, string> = {
        businessName: pad(`QA Max ${stamp} `, 50), businessShortName: pad('QA Short ', 25), businessRegistrationNo: pad(`BRN${stamp}`, 30, '0'),
        address1: pad('Jalan Ujian ', 250), address2: pad('Taman Ujian ', 250), postcode: '50000', city: pad('Kuala Lumpur ', 15),
        businessContact: pad('03', 20, '1'), fullName: pad('Ahmad Ujian ', 50), email: `${pad(`qa${stamp}`, 41, 'a')}@test.com`,
        partnerPrefix: pad(`QA${stamp}`, 50),
        // Fassbayar-only fields (FB CMP-033 Field IDs 056, 057, 071, 072, 077-081, 099)
        businessSST: pad(`SST${stamp}`, 50, '0'), businessTIN: pad(`TIN${stamp}`, 50, '0'), businessBankAccountNo: '1'.repeat(30),
        businessBankAccountHolderName: pad('Ahmad Ujian ', 50), remarks: pad('Remark ', 500, 'r'),
        ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`specialField${n}Value`, pad(`Ref${n} ${stamp} `, 100, 'R')]))
      };
      if (LENGTH_FIELDS.some((f) => f.needsFasstapPin)) {
        await test.step('Tick "Enable PIN for Fasstap devices" (shows Rental Per MUID and Remark); Rental 10', async () => openFasstapSettings(form));
      }
      const failed: string[] = [];

      for (const f of LENGTH_FIELDS) {
        await test.step(`${f.label}: ${f.max} characters accepted, the ${f.max + 1}th cannot be added`, async () => {
          await typeField(form, f.id, values[f.id]);
          const value = await form.page.locator(`#${f.id}`).inputValue();
          const error = await fieldError(form, f.error);
          const okMax = value.length === f.max && !error;
          await shot(form, `${f.label}: ${value.length} characters typed (max ${f.max})${error ? ` - "${error}"` : ' - no error'}`,
            okMax ? [] : [`${f.label} with ${f.max} characters (the Field Registry maximum) should be accepted; the portal shows "${error || `only ${value.length} kept`}"`],
            [[form.page.locator(`#${f.id}`), `${value.length} CHARACTERS`]]);
          if (!okMax) failed.push(`${f.label} ${f.max}: ${error || `${value.length} kept`}`);
          expect.soft(value.length, `${f.label}: all ${f.max} characters kept`).toBe(f.max);
          expect.soft(error, `${f.label}: no error at ${f.max} characters`).toBe('');

          // max+1: typing one more must be blocked (maxlength) or rejected with the field's error
          await form.page.locator(`#${f.id}`).press('End');
          await form.page.locator(`#${f.id}`).pressSequentially('X');
          await form.page.locator(`#${f.id}`).press('Tab');
          const after = await form.page.locator(`#${f.id}`).inputValue();
          const errorAfter = await fieldError(form, f.error);
          expect.soft(after.length <= f.max || !!errorAfter, `${f.label}: a ${f.max + 1}th character is blocked or rejected`).toBe(true);
          test.info().annotations.push({ type: 'info', description: `${f.label}: max ${f.max} -> ${value.length} kept${error ? ` ("${error}")` : ''}; max+1 -> ${after.length} kept${errorAfter ? ` ("${errorAfter}")` : ''}` });
          await typeField(form, f.id, values[f.id]);
        });
      }

      await test.step('Submit with every field at its maximum: the review opens', async () => {
        const review = await submitAndSettle(form);
        const messages = await form.visibleMessages();
        await shot(form, review ? 'Submit with every field at its maximum: Review & Confirm opened' : `Submit with every field at its maximum: refused - ${messages.join(' / ')}`,
          review ? [] : [`Every field at its Field Registry maximum should be accepted; the portal refused: ${messages.join(' / ')}`]);
        expect.soft(messages, 'messages after Submit with every field at its maximum').toEqual([]);
        expect.soft(review, 'Review & Confirm opens').toBe(true);
        if (review) await backToForm(form);
      });
      if (failed.length) test.info().annotations.push({ type: 'finding', description: `Maximum lengths refused on ${ENV_NAME}: ${failed.join('; ')} (sheet remarks: APH OQ-APH-02/03, FB OQ-FB-02)` });
    }
  );

  // Baseline TC-APH-BP-CMP-034 (Tier R, Negative). Test Data: Postcode 4 digits / '4A000'; City 'K' / 'KL#'; BRN 'AB 12';
  // contact prefix '01'; body 6 and 9 digits; email 'abc@'. QA Lead: contact number exactly 8 digits (7 rejected).
  test(
    'Format rules: Postcode, City, BRN, contact number and email',
    testCase({ id: 'TC-COMP-022', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.setTimeout(6 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });

      for (const c of FORMAT_CASES) {
        await test.step(`1. ${c.label} '${c.bad}' -> "${c.message}"; '${c.good}' clears it`, async () => {
          if (c.other) await typeField(form, c.other[0], c.other[1]);   // the contact box it shares its error with stays valid
          await typeField(form, c.id, c.bad);
          if (c.recordOnly) {
            // the sheet asks to confirm this rule: what the portal does is recorded, not judged
            const shownNow = await fieldError(form, c.error);
            test.info().annotations.push({ type: 'finding', description: `${c.label} '${c.bad}': ${shownNow ? `rejected ("${shownNow}")` : 'accepted'} - sheet remark asks to confirm the rule` });
            await shot(form, `RECORDED (sheet asks to confirm): ${c.label} '${c.bad}' -> ${shownNow ? `"${shownNow}"` : 'accepted'}`, [], [[form.page.locator(`#${c.id}`), `TYPED '${c.bad}'`]]);
            await typeField(form, c.id, c.good);
            return;
          }
          const kept = await form.page.locator(`#${c.id}`).inputValue();
          const error = await fieldError(form, c.error);
          // a value longer than maxlength is cut while typing: then what is kept must itself be valid or flagged
          const blocked = kept !== c.bad;
          const ok = blocked ? true : error === c.message;
          await shot(form, `${c.label} '${c.bad}'${blocked ? ` - only '${kept}' could be typed (maxlength)` : ''}: ${error ? `"${error}"` : 'no error'}`,
            ok ? [] : [`${c.label} '${c.bad}' should show "${c.message}"; the portal shows ${error ? `"${error}"` : 'no error'}`],
            [[form.page.locator(`#${c.id}`), `TYPED '${c.bad}'`]]);
          if (blocked) test.info().annotations.push({ type: 'info', description: `${c.label} '${c.bad}': blocked by maxlength, '${kept}' kept` });
          else expect.soft(error, `${c.label} '${c.bad}'`).toBe(c.message);

          await typeField(form, c.id, c.good);
          const cleared = await fieldError(form, c.error);
          expect.soft(cleared, `${c.label} '${c.good}' clears the error`).toBe('');
        });
      }

      if (RULES.contactBodyExactly8) await test.step('2. Contact number with 7 digits is rejected (QA Lead: exactly 8 digits)', async () => {
        await typeField(form, 'contact_prefix', '012');
        await typeField(form, 'contact_body', '1234567');
        const error = await fieldError(form, 'contactError');
        await shot(form, `Contact No. 012 1234567 (7 digits): ${error ? `"${error}"` : 'no error'}`,
          error ? [] : ['A 7-digit contact number should be rejected (QA Lead: 8 digits); the portal accepts it (regex_contact_body allows 7-8 digits)'],
          [[form.page.locator('#contact_body'), '7 DIGITS']]);
        if (!error) test.info().annotations.push({ type: 'finding', description: 'A 7-digit contact number is accepted: regex_contact_body allows 7-8 digits; QA Lead: exactly 8 (fails until fixed)' });
        expect.soft(error, 'Contact No. with 7 digits').toBe('Please enter valid Contact');
        await typeField(form, 'contact_body', '12345678');
      });

      await test.step('3. Submit with the invalid values: refused on the page, review does not open', async () => {
        for (const c of FORMAT_CASES.filter((x) => x.submit)) await typeField(form, c.id, c.bad);
        await form.submitExpectingErrors();
        const shown = await form.visibleMessages();
        const want = [...new Set(FORMAT_CASES.filter((x) => x.submit).map((x) => x.message))];
        const missing = want.filter((m) => !shown.includes(m));
        await shot(form, `Submit with the invalid values: ${shown.join(' / ')}`,
          missing.length ? [`Missing after Submit: ${missing.join(' / ')}`] : []);
        expect.soft(missing, 'field errors shown after Submit').toEqual([]);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-035 (Tier R, Boundary). Test Data: 9, 10, 999999999, 'abc', '10.5', blank; steps also 12.50 and -1.
  // The minimum (10) is checked at Submit (correctAmountEntered), the format when the box is left.
  test(
    'Maximum Charged Amount per Transaction / Day / Month: 10 to 999999999, digits only',
    testCase({ id: 'TC-COMP-023', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.setTimeout(8 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });

      for (const f of AMOUNT_FIELDS) {
        for (const bad of ['9', '12.50', '10.5', '-1', 'abc']) {
          await test.step(`${f.label} = ${bad}: rejected with "Please enter valid Amount"`, async () => {
            await typeField(form, f.id, bad);
            const review = await submitAndSettle(form);
            const error = await fieldError(form, `${f.id}Error`);
            const ok = error === 'Please enter valid Amount' && !review;
            await shot(form, `${f.label} = ${bad} > Submit: ${error ? `"${error}"` : 'no error'}${review ? ', review opened' : ', stays on step 1'}`,
              ok ? [] : [`${f.label} ${bad} should be rejected with "Please enter valid Amount"; the portal ${review ? 'opened the review' : `showed ${error ? `"${error}"` : 'no error'}`}`],
              [[form.page.locator(`#${f.id}`), `${bad}`]]);
            expect.soft(error, `${f.label} = ${bad}`).toBe('Please enter valid Amount');
            expect.soft(review, `${f.label} = ${bad}: review must not open`).toBe(false);
            if (review) await backToForm(form);
            await typeField(form, f.id, '10');
          });
        }
        await test.step(`${f.label}: a 10th digit cannot be typed (maxlength 9)`, async () => {
          await typeField(form, f.id, '9999999999');
          const kept = await form.page.locator(`#${f.id}`).inputValue();
          expect.soft(kept, `${f.label}: typed 9999999999`).toBe('999999999');
          await shot(form, `${f.label}: typed 9999999999, kept ${kept} (${kept.length} digits)`, kept.length <= 9 ? [] : [`${f.label} kept ${kept.length} digits; maxlength is 9`],
            [[form.page.locator(`#${f.id}`), `${kept.length} DIGITS KEPT`]]);
          await typeField(form, f.id, '10');
        });
      }

      for (const good of ['10', '999999999']) {
        await test.step(`All three limits = ${good} > Submit: accepted, the review shows ${good}`, async () => {
          for (const f of AMOUNT_FIELDS) await typeField(form, f.id, good);
          const review = await submitAndSettle(form);
          const messages = await form.visibleMessages();
          const shown = review ? await Promise.all(AMOUNT_FIELDS.map((f) => form.page.locator(`#${f.id}Pass`).innerText().then((t) => t.trim()))) : [];
          await shot(form, review ? `Limits = ${good}: Review & Confirm shows ${shown.join(' / ')}` : `Limits = ${good}: refused - ${messages.join(' / ')}`,
            review ? [] : [`${good} should be accepted on all three limits; the portal refused: ${messages.join(' / ')}`]);
          expect.soft(review, `limits = ${good}: review opens`).toBe(true);
          if (review) {
            expect.soft(shown, `review shows ${good}`).toEqual(AMOUNT_FIELDS.map(() => good));
            await backToForm(form);
          }
        });
      }

      // FB sheet remark: is Day >= Transaction and Month >= Day enforced? - recorded, not judged
      if (RULES.recordLimitOrder) await test.step('Transaction 1000 > Day 100 > Month 10 > Submit: behaviour recorded', async () => {
        await typeField(form, 'maxAmountPerTransac', '1000');
        await typeField(form, 'maxAmountPerDay', '100');
        await typeField(form, 'maxAmountPerMonth', '10');
        const review = await submitAndSettle(form);
        const messages = await form.visibleMessages();
        test.info().annotations.push({ type: 'finding', description: `Limits Transaction 1000 > Day 100 > Month 10: ${review ? 'accepted (order NOT enforced)' : `refused (${messages.join(' / ') || 'no message'})`} - sheet remark asks to confirm` });
        await shot(form, `RECORDED (sheet asks to confirm): Transaction 1000 > Day 100 > Month 10 -> ${review ? 'accepted, review opened' : `refused: ${messages.join(' / ')}`}`);
        if (review) await backToForm(form);
        for (const f of AMOUNT_FIELDS) await typeField(form, f.id, '10');
      });

      // sheet remark: blank value behaviour not confirmed - recorded, not judged
      await test.step('Blank Maximum Charged Amount per Transaction > Submit: behaviour recorded', async () => {
        await typeField(form, 'maxAmountPerTransac', '');
        const review = await submitAndSettle(form);
        const error = await fieldError(form, 'maxAmountPerTransacError');
        test.info().annotations.push({ type: 'info', description: `Blank Maximum Charged Amount per Transaction: ${error ? `"${error}"` : 'no error'}, ${review ? 'review opened' : 'stays on step 1'} (sheet: record on first run)` });
        await form.captureScreen(`Blank Maximum Charged Amount per Transaction > Submit: ${error ? `"${error}"` : 'no error'}, ${review ? 'review opened' : 'stays on step 1'}`);
        if (review) await backToForm(form);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-040 (Tier F, Negative). Test Data TD-15 JS_01 .. JS_05 (APH_System_Portal_Test_Assets_v0.2.zip).
  // The zip is not in the project: the .txt and the .js without the required method are made here
  // (common/testdata/contentValidator/); the VALID .js (step 5) must be the TD-15 file: put it in
  // common/testdata/contentValidator/valid.js (or CONTENT_VALIDATOR_JS in .env). Without it step 5 is a human action.
  test(
    'Content Validator (.js) upload accepts only a valid JavaScript file',
    testCase({ id: 'TC-COMP-024', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.setTimeout(6 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });
      const page = form.page;
      const javascError = page.locator('#javascError');          // page messages: no file / not a .js
      const javascriptError = page.locator('#javascriptError');  // server messages after Submit

      await test.step('1. Tick "I want to enable content validation": the upload box appears', async () => {
        await page.locator('#descriptionValidatorRadioOption').check();
        await expect(page.locator('#realupload')).toBeAttached();
        await expect(page.locator('#fakeupload')).toBeVisible();
        await form.captureScreen('"I want to enable content validation" ticked: the Browse box is shown');
      });

      await test.step('2. Submit with no file: "Please upload a JavaScript file"', async () => {
        await form.submitExpectingErrors();
        const shown = (await javascError.isVisible()) ? (await javascError.innerText()).trim() : '';
        await shot(form, `Submit with no file: ${shown ? `"${shown}"` : 'no message'}`,
          shown === 'Please upload a JavaScript file' ? [] : [`Expected "Please upload a JavaScript file"; the portal shows ${shown ? `"${shown}"` : 'no message'}`],
          [[page.locator('#fakeupload'), 'NO FILE']]);
        expect.soft(shown).toBe('Please upload a JavaScript file');
      });

      await test.step('3. Upload a .txt file: "Please upload a valid JavaScript file", the file is cleared', async () => {
        await page.locator('#realupload').setInputFiles(CV_FILES.txt);
        await page.waitForTimeout(500);
        const shown = (await javascError.isVisible()) ? (await javascError.innerText()).trim() : '';
        const kept = await page.locator('#fakeupload').inputValue();
        await shot(form, `Upload not-javascript.txt: ${shown ? `"${shown}"` : 'no message'}, file box ${kept ? `keeps "${kept}"` : 'cleared'}`,
          shown === 'Please upload a valid JavaScript file' ? [] : [`Expected "Please upload a valid JavaScript file"; the portal shows ${shown ? `"${shown}"` : 'no message'}`],
          [[page.locator('#fakeupload'), 'TXT FILE CHOSEN']]);
        expect.soft(shown).toBe('Please upload a valid JavaScript file');
        expect.soft(kept, 'the .txt is not kept').toBe('');
      });

      // Follows the portal (Kai Wen 18 Dec 2026, TC-APH-BP-CMP-040): the .js without the required method is REJECTED
      // (Submit keeps the form, Review & Confirm does not open, nothing saved) - the portal shows no message, which is
      // expected. A message, if one is shown, is recorded; going on to Review & Confirm is still a failure.
      await test.step('4. Upload a .js without the required method > Submit: rejected, the form stays (no Review & Confirm)', async () => {
        await page.locator('#realupload').setInputFiles(CV_FILES.noMethod);
        await form.submitExpectingRejection();   // fails if Review & Confirm opens
        const shown = (await javascriptError.isVisible()) ? (await javascriptError.innerText()).trim() : '';
        await shot(form, `Upload no-required-method.js > Submit: rejected, the form stays; ${shown ? `message "${shown}"` : 'no message (expected)'}`,
          [], [[page.locator('#fakeupload'), 'JS WITHOUT THE METHOD']]);
        test.info().annotations.push({ type: 'info', description: `Step 4: the .js without the required method is rejected (Review & Confirm did not open); ${shown ? `the portal shows "${shown}"` : 'the portal shows no message (expected, follows the portal)'}` });
      });

      await test.step('5. Upload the valid .js (TD-15) > Submit: accepted, the review shows the file', async () => {
        if (!fs.existsSync(CV_FILES.valid)) {
          test.info().annotations.push({ type: 'human-action', description: `Step 5 needs the valid content validator from TD-15 (APH_System_Portal_Test_Assets_v0.2.zip); not found at ${CV_VALID_SHOWN}` });
          if (test.info().errors.length) return;   // steps 1-4 failed: keep the Fail, step 5 noted above
          test.skip(true, `Human action required: steps 1-4 checked; step 5 needs the TD-15 valid .js (APH_System_Portal_Test_Assets_v0.2.zip) at ${CV_VALID_SHOWN} - the zip is not in the project or the Baseline folder and the required method name is not documented`);
        }
        await page.locator('#realupload').setInputFiles(CV_FILES.valid);
        await form.submit();
        const file = (await page.locator('#uploadedJSFile').innerText()).trim();
        await form.captureScreen(`Valid .js accepted: Review & Confirm shows "${file}"`);
        expect.soft(file, 'review shows the uploaded file').toContain(CV_FILES.valid.split(/[\\/]/).pop()!);
        await backToForm(form);
      });
    }
  );

  // ---------- 3.4 Add a Company - field validation, Fassbayar-only fields (FB sheet CMP-036 .. 039, rows 57-60) ----------

  // Baseline TC-FB-BP-CMP-036 (Tier R, Positive). Test Data: MCC 5411. CREATES 2 companies (only with ADM_ALLOW_UAT_CHANGES=true).
  test(
    'MCC: optional; selected code saved and shown on details',
    testCase({ id: 'TC-COMP-060', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      fassbayarOnly(PORTAL_PROFILE.features.sstTin, 'Merchant Category Code');
      requireUatChanges('creates 2 companies: one with MCC 5411, one without');
      test.setTimeout(8 * 60_000);
      const host = hostsFor().find((h) => h.code === HOST_CODE) ?? hostsFor()[0];
      await loginAs({ loginPage, consolePage });

      // the company's Company Details page (search by name > Quicklink View Details > Go): its MCC line
      const mccOnDetails = async (name: string) => {
        await form.page.goto(`/company/search?search=${encodeURIComponent(name)}`);
        const row = form.page.locator('#dataRow tr.dataListMid').filter({ hasText: name }).first();
        await row.locator('select').selectOption({ label: 'View Details' });
        await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
        await form.page.waitForURL(/\/company\/viewDetails/, { timeout: 60_000 });
        const text = (await form.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        return (text.match(/Merchant Category Code \(MCC\)\s*:?\s*(.{0,60})/) ?? ['', ''])[1].trim();
      };

      for (const [label, mcc] of [['with MCC 5411', '5411'], ['without MCC', '']] as const) {
        await test.step(`Create a company ${label} > Submit > Confirm; Company Details shows ${mcc || 'no MCC'}`, async () => {
          const base = createCompanyForHost(host);
          const data = { ...base, extras: { ...base.extras!, mcc } };
          await homePage.openAllCompanies();
          await form.open();
          await form.fillCompany(data);
          await form.submit();
          const review = (await form.page.locator('#merchantCategoryCodePass').innerText().catch(() => '')).trim();
          await form.captureScreen(`Review & Confirm (${label}): MCC "${review}"`);
          expect.soft(review, `review MCC (${label})`).toMatch(mcc ? /^5411\b/ : /^(--.*--|-|)$/);
          await form.confirm();
          await form.verifyListed(data);
          const shown = await mccOnDetails(data.business.businessName);
          await form.captureScreen(`Company Details of ${data.business.businessName}: MCC "${shown}"`);
          if (mcc) expect.soft(shown, 'Company Details MCC').toMatch(/^5411\b/);
          else expect.soft(shown, 'Company Details MCC (none chosen)').not.toMatch(/\d{4}/);
        });
      }
    }
  );

  // Baseline TC-FB-BP-CMP-037 (Tier R, Boundary). Runs: 100 allowed characters; 101; '<'; the listed punctuation.
  // Sheet message lists the allowed characters ".,:;?!-_/()&@#%+*"; the portal's message ends with "'$" (both allowed by regex_specialField).
  const REFERENCE_MESSAGE = 'Value must be 100 characters or fewer, and may only contain letters, digits, space, and .,:;?!-_/()&@#%+*';
  test(
    'Special fields Reference 1-5: allowed characters and 100-character limit',
    testCase({ id: 'TC-COMP-043', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      fassbayarOnly(PORTAL_PROFILE.features.sstTin, 'Special fields Reference 1-5');
      test.setTimeout(6 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });
      const punctuation = ".,:;?!-_/()&@#%+*'$";

      for (const n of [1, 2, 3, 4, 5]) {
        await test.step(`Reference ${n}: 100 allowed characters accepted, the 101st blocked or rejected`, async () => {
          const id = `specialField${n}Value`;
          await typeField(form, id, `Ref ${n} `.padEnd(100, 'R'));
          const kept = await form.page.locator(`#${id}`).inputValue();
          const err100 = await fieldError(form, `specialField${n}Error`);
          await form.page.locator(`#${id}`).press('End');
          await form.page.locator(`#${id}`).pressSequentially('X');
          await form.page.locator(`#${id}`).press('Tab');
          const after = await form.page.locator(`#${id}`).inputValue();
          const err101 = await fieldError(form, `specialField${n}Error`);
          await shot(form, `Reference ${n}: 100 characters ${err100 ? `"${err100}"` : 'accepted'}; 101st -> ${after.length <= 100 ? 'blocked (maxlength 100)' : `"${err101}"`}`,
            kept.length === 100 && !err100 && (after.length <= 100 || err101) ? [] : [`Reference ${n}: 100 characters should be accepted and a 101st refused`],
            [[form.page.locator(`#${id}`), `${after.length} CHARACTERS`]]);
          expect.soft(kept.length, `Reference ${n}: 100 characters kept`).toBe(100);
          expect.soft(err100, `Reference ${n}: no error at 100`).toBe('');
          expect.soft(after.length <= 100 || !!err101, `Reference ${n}: 101st character blocked or rejected`).toBe(true);
        });
      }

      await test.step(`Reference 1 'a<b': rejected with "${REFERENCE_MESSAGE}..."`, async () => {
        await typeField(form, 'specialField1Value', 'a<b');
        const error = await fieldError(form, 'specialField1Error');
        const ok = error.startsWith(REFERENCE_MESSAGE);
        if (ok && error !== REFERENCE_MESSAGE) test.info().annotations.push({ type: 'finding', description: `Reference message ends "${error.slice(REFERENCE_MESSAGE.length)}" beyond the sheet's wording (the portal also allows ' and $)` });
        await shot(form, `Reference 1 'a<b': ${error ? `"${error}"` : 'no error'}`, ok ? [] : [`Expected "${REFERENCE_MESSAGE}"; the portal shows ${error ? `"${error}"` : 'no error'}`],
          [[form.page.locator('#specialField1Value'), "TYPED 'a<b'"]]);
        expect.soft(ok, `'<' rejected with the reference message (shown: "${error}")`).toBe(true);
      });

      await test.step(`Reference 1 '${punctuation}': the listed punctuation is accepted; Submit shows it on the review`, async () => {
        await typeField(form, 'specialField1Value', punctuation);
        const error = await fieldError(form, 'specialField1Error');
        expect.soft(error, 'listed punctuation accepted').toBe('');
        const review = await submitAndSettle(form);
        const shown = review ? (await form.page.locator('#specialField1ValuePass').innerText().catch(() => '')).trim() : '';
        await shot(form, review ? `Review & Confirm: Reference 1 = "${shown}"` : `Submit refused: ${(await form.visibleMessages()).join(' / ')}`,
          review && shown === punctuation ? [] : [`The punctuation "${punctuation}" should be accepted and shown on the review`]);
        expect.soft(review, 'review opens').toBe(true);
        if (review) { expect.soft(shown, 'review shows Reference 1').toBe(punctuation); await backToForm(form); }
      });
    }
  );

  // Baseline TC-FB-BP-CMP-038 (Tier F, Boundary). Runs: 0; 9999.99; 10000; 12.345; abc. Rental is checked at Submit, and only
  // while "Enable PIN for Fasstap devices" is ticked (validateInput16: "Please enter valid Amount").
  test(
    'Rental Per MUID (RM) format',
    testCase({ id: 'TC-COMP-044', module: 'Add a Company', priority: 'Low' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      fassbayarOnly(PORTAL_PROFILE.features.fasstapSettings, 'Fasstap Settings > Rental Per MUID');
      test.setTimeout(6 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });
      await test.step('Tick "Enable PIN for Fasstap devices": Rental Per MUID (RM) is shown', async () => openFasstapSettings(form));

      for (const [value, accepted] of [['0', true], ['9999.99', true], ['10000', false], ['12.345', false], ['abc', false]] as const) {
        await test.step(`Rental ${value} > Submit: ${accepted ? 'accepted' : 'rejected with "Please enter valid Amount"'}`, async () => {
          await typeField(form, 'rentalPerMonth', value);
          const review = await submitAndSettle(form);
          const error = await fieldError(form, 'rentalPerMonthError');
          const ok = accepted ? review && !error : !review && error === 'Please enter valid Amount';
          await shot(form, `Rental ${value} > Submit: ${review ? 'Review & Confirm opened' : `stays on step 1${error ? ` - "${error}"` : ''}`}`,
            ok ? [] : [`Rental ${value} should be ${accepted ? 'accepted' : 'rejected with "Please enter valid Amount"'}; the portal ${review ? 'accepted it' : `showed ${error ? `"${error}"` : 'no error'}`}`],
            [[form.page.locator('#rentalPerMonth'), `RENTAL ${value}`]]);
          if (accepted) {
            expect.soft(review, `rental ${value} accepted (review opens)`).toBe(true);
            if (review) {
              expect.soft((await form.page.locator('#rentalPerMonthPass').innerText().catch(() => '')).trim(), 'review shows the rental').toBe(value);
              await backToForm(form);
            }
          } else {
            expect.soft(review, `rental ${value}: review must not open`).toBe(false);
            expect.soft(error, `rental ${value}`).toBe('Please enter valid Amount');
            if (review) await backToForm(form);
          }
        });
      }
    }
  );

  // Baseline TC-FB-BP-CMP-039 (Tier F, Boundary). 1. 10 characters: counter "Max characters: 490 remaining"; 2. paste 501: stops at 500;
  // 3. '#' rejected with the remark error (regex_remark ^[A-Za-z0-9 _\-.&@'\/]*$).
  test(
    'Remark: 500-character limit, live counter and allowed characters',
    testCase({ id: 'TC-COMP-045', module: 'Add a Company', priority: 'Low' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      fassbayarOnly(PORTAL_PROFILE.features.fasstapSettings, 'Fasstap Settings > Remark');
      test.setTimeout(6 * 60_000);
      await startValidCompany({ loginPage, consolePage, homePage, form });
      await test.step('Tick "Enable PIN for Fasstap devices": Remark is shown (Rental 10)', async () => openFasstapSettings(form));
      const remark = form.page.locator('#remarks');
      // The page reads "Max characters: 500 [490] remaining": the remaining count is in the countdown INPUT box, which the
      // page text leaves out (4 Dec 2026: the text alone always read "500 remaining"). Read the box, as the sheet words it.
      const counter = async () => `Max characters: ${(await form.page.locator('#kernelOnBoardOptions [name="countdown"]').inputValue()).trim()} remaining`;

      await test.step('1. Type 10 characters: counter "Max characters: 490 remaining"', async () => {
        await remark.click();
        await remark.fill('');
        await remark.pressSequentially('abcdefghij');
        const shown = await counter();
        await shot(form, `Remark with 10 characters: counter "${shown}"`, shown === 'Max characters: 490 remaining' ? [] : [`The counter should read "Max characters: 490 remaining"; it reads "${shown}"`],
          [[form.page.locator('#kernelOnBoardOptions').getByText(/Max characters/).first(), `COUNTER: ${shown.replace('Max characters: ', '')}`]]);
        expect.soft(shown, 'live counter after 10 characters').toBe('Max characters: 490 remaining');
      });

      await test.step('2. Paste 501 characters: input stops at 500', async () => {
        await remark.fill('M'.repeat(501));
        const kept = (await remark.inputValue()).length;
        await shot(form, `Remark: 501 characters pasted, ${kept} kept`, kept <= 500 ? [] : [`Remark kept ${kept} characters; the limit is 500`], [[remark, `${kept} CHARACTERS`]]);
        expect.soft(kept, 'Remark stops at 500').toBeLessThanOrEqual(500);
      });

      await test.step("3. Remark 'note #1': rejected with the remark error", async () => {
        await remark.fill('');
        await remark.pressSequentially('note #1');
        await remark.press('Tab');
        let error = await fieldError(form, 'remarksError');
        const review = error ? false : await submitAndSettle(form);
        if (!error) error = await fieldError(form, 'remarksError');
        const ok = !!error && !review;
        await shot(form, `Remark 'note #1': ${error ? `"${error}"` : review ? 'accepted, Review & Confirm opened' : 'no error'}`,
          ok ? [] : [`'#' is not an allowed Remark character (regex_remark); the portal ${review ? 'accepted it and opened the review' : 'showed no error'}`],
          [[remark, "TYPED 'note #1'"]]);
        expect.soft(error, "'#' rejected with the remark error").not.toBe('');
        expect.soft(review, "'#': review must not open").toBe(false);
        if (review) await backToForm(form);
      });
    }
  );
});

// ---------- 3.5 Add a Company - settings (TC-COMP-061 .. 064, baseline CMP-041 .. 044) ----------
// Each portal's settings: portals.config.ts companySettings (explore/scan/addCompanySettings.scan.ts, 1 Dec 2026)
const SETTINGS = PORTAL_PROFILE.companySettings;

// A new company of the settings host (APH ACS Retail + QR = HM-ACS-01, so FacePay can be ticked; FB UOB = HM-UOB-01)
function settingsCompany(): NewHostCompany {
  const host = hostsFor().find((h) => h.code === SETTINGS.host) ?? hostsFor()[0];
  return { ...createCompanyForHost(host), paymentTypes: SETTINGS.paymentTypes as NewHostCompany['paymentTypes'] };
}

// Fassbayar "Enable PIN for Fasstap devices" is shown in the Edit Fasstap Setting pop-up of Company Details (read, then Cancel)
async function fasstapPinOnDetails(cd: CompanyDetailsPage): Promise<boolean> {
  const page = cd.page;
  await page.locator('#rightMainContent a').filter({ hasText: /^\s*Edit Fasstap Setting\s*$/ }).first().click();
  const fr = page.frameLocator('iframe').last();
  await fr.locator('#enableKernelOnBoardPin').waitFor({ state: 'attached', timeout: 20_000 });
  const on = await fr.locator('#enableKernelOnBoardPin').isChecked();
  await cd.captureScreen(`Edit Fasstap Setting: Enable PIN for Fasstap devices ${on ? 'ticked' : 'NOT ticked'}`);
  await fr.getByRole('link', { name: 'Cancel', exact: true }).or(fr.getByRole('button', { name: 'Cancel', exact: true })).first().click();
  await page.locator('iframe').last().waitFor({ state: 'detached', timeout: 20_000 }).catch(() => {});
  await page.waitForLoadState('load');
  return on;
}

// Selected option text of a select on Company Details
const detailsSelect = (cd: CompanyDetailsPage, id: string) =>
  cd.page.locator(`#rightMainContent select#${id}`).evaluate((s) => ((s as HTMLSelectElement).selectedOptions[0]?.textContent ?? '').trim()).catch(() => '(not found)');

// Submit > Review & Confirm (screenshot) > Confirm > listed > its Company Details
async function createAndOpenDetails(form: AddCompanyFormPage, cd: CompanyDetailsPage, data: NewHostCompany, reviewCaption: (reviewText: string) => string): Promise<string> {
  const review = await submitAndSettle(form);
  const text = review ? (await form.page.locator('#step2').innerText()).replace(/\s+/g, ' ') : '';
  await shot(form, review ? reviewCaption(text) : `Submit refused: ${(await form.visibleMessages()).join(' / ')}`, review ? [] : ['Submit should open Review & Confirm']);
  expect(review, 'Review & Confirm opens').toBe(true);
  await form.confirm();
  await form.verifyListed(data);
  await cd.openFor(data.mid);
  return text;
}

test.describe('Add a Company - settings (shared)', () => {

  // Baseline TC-APH-BP-CMP-041 / TC-FB-BP-CMP-041 (Positive). CREATES 1 company (only with ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Settings ticked at creation are saved and shown on Company Details',
    testCase({ id: 'TC-COMP-061', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage: cd }) => {
      requireUatChanges('creates 1 company with every setting ticked');
      test.setTimeout(8 * 60_000);
      const data = settingsCompany();
      await loginAs({ loginPage, consolePage });
      await test.step(`Open Add a Company, fill a valid company (${data.host.name}, ${SETTINGS.paymentTypes.join(' + ')})`, async () => {
        await homePage.openAllCompanies();
        await form.open();
        await form.fillCompany(data);
      });
      await test.step(`Tick every setting: ${SETTINGS.tick.map((t) => t.label).join(', ')}`, async () => {
        for (const d of SETTINGS.defaultOn) expect.soft(await form.page.locator(`#${d.form}`).isChecked(), `${d.label} ticked by default`).toBe(true);
        const notTicked: string[] = [];
        for (const t of SETTINGS.tick) {
          const box = form.page.locator(`#${t.form}`);
          await box.scrollIntoViewIfNeeded().catch(() => {});
          if (!(await box.isChecked())) await box.check({ timeout: 10_000 }).catch(() => {});
          if (!(await box.isChecked())) notTicked.push(`${t.label}${(await box.isDisabled().catch(() => false)) ? ' (greyed out)' : ''}`);
        }
        if (SETTINGS.tick.some((t) => t.form === 'enableKernelOnBoardPin')) await typeField(form, 'rentalPerMonth', '10');
        await shot(form, `Settings ticked: ${SETTINGS.tick.length - notTicked.length} of ${SETTINGS.tick.length}`, notTicked.length ? [`Could not tick: ${notTicked.join(', ')}`] : [],
          [[form.page.locator(`#${SETTINGS.tick[SETTINGS.tick.length - 1].form}`), 'ALL SETTINGS TICKED']]);
        expect.soft(notTicked, 'every setting can be ticked').toEqual([]);
      });
      let reviewSso = '';
      await test.step('Submit > Review & Confirm > Confirm; open the new company\'s Company Details', async () => {
        const text = await createAndOpenDetails(form, cd, data, (t) => `Review & Confirm: Company SSO Identifier "${t.match(/Company SSO Identifier\s+(\S+)/)?.[1] ?? ''}"`);
        reviewSso = text.match(/Company SSO Identifier\s+(\S+)/)?.[1] ?? '';
      });
      await test.step('Company Details: every ticked setting on, contactless on, SSO identifier, Client ID and Client Secret', async () => {
        const off: string[] = [];
        for (const t of [...SETTINGS.defaultOn, ...SETTINGS.tick]) {
          const on = t.details === 'fasstapPin' ? await fasstapPinOnDetails(cd)
            : await cd.page.locator(`#rightMainContent input[type=checkbox]#${t.details}`).isChecked().catch(() => false);
          if (!on) off.push(t.label);
        }
        const sso = await cd.valueOf('Company SSO Identifier');
        const clientId = await cd.valueOf('Client ID');
        const secret = await cd.valueOf('Client Secret');
        const problems = [...(off.length ? [`Not on in Company Details: ${off.join(', ')}`] : []), ...(sso ? [] : ['No Company SSO Identifier']),
          ...(clientId ? [] : ['No Client ID']), ...(secret ? [] : ['No Client Secret'])];
        const main = cd.page.locator('#rightMainContent');
        await shot(form, `Company Details of ${data.business.businessName}: ${SETTINGS.tick.length + SETTINGS.defaultOn.length - off.length} of ${SETTINGS.tick.length + SETTINGS.defaultOn.length} settings on; SSO "${sso}"; Client ID ${clientId ? 'shown' : 'missing'}`, problems,
          [[main.getByText('Company SSO Identifier').first(), 'SSO IDENTIFIER'], [main.getByText('Client ID').first(), 'CLIENT ID / SECRET']]);
        expect.soft(off.join(', ') || 'none', 'ticked at creation (and on Review & Confirm) but OFF in Company Details').toBe('none');
        expect.soft(sso, 'Company SSO Identifier shown').not.toBe('');
        if (reviewSso && sso) expect.soft(sso, 'SSO Identifier = the one on the review').toBe(reviewSso);
        expect.soft(clientId, 'Client ID shown').not.toBe('');
        expect.soft(secret, 'Client Secret shown').not.toBe('');
      });
    }
  );

  // Baseline TC-APH-BP-CMP-042 / TC-FB-BP-CMP-042 (Positive). CREATES 1 company (only with ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Unattended schedule time, application identifier and QR scan type chosen at creation are saved',
    testCase({ id: 'TC-COMP-062', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage: cd }) => {
      requireUatChanges('creates 1 company with non-default schedule time / application identifier / QR scan type');
      test.setTimeout(8 * 60_000);
      const S = SETTINGS;
      if (S.facepayNeedsQr) test.info().annotations.push({ type: 'info', description: `APH sheet: Test Data says 22:00, Steps / Expected say 02:00: ${S.unattended.pick} used` });
      const data = settingsCompany();
      await loginAs({ loginPage, consolePage });
      await test.step('Open Add a Company and fill a valid company', async () => {
        await homePage.openAllCompanies();
        await form.open();
        await form.fillCompany(data);
      });
      const sel = (id: string) => form.page.locator(`#${id}`);
      const selected = (id: string) => sel(id).evaluate((s) => ((s as HTMLSelectElement).selectedOptions[0]?.textContent ?? '').trim());
      await test.step(`Default Application Identifier ${S.applicationIdentifier.default}; choose ${S.unattended.pick}, ${S.applicationIdentifier.pick}, ${S.qrType.pick}`, async () => {
        const defaults = { time: await selected('setUnattendedScheduleTime'), app: await selected('setApplicationIdentifier'), qr: await selected('setTypesOfPresentedQR') };
        test.info().annotations.push({ type: 'info', description: `Form defaults: Unattended ${defaults.time}, Application Identifier ${defaults.app}, QR Scan Type ${defaults.qr}` });
        expect.soft(defaults.app, 'default Application Identifier').toBe(S.applicationIdentifier.default);
        await sel('setUnattendedScheduleTime').selectOption({ label: S.unattended.pick });
        await sel('setApplicationIdentifier').selectOption({ label: S.applicationIdentifier.pick });
        await sel('setTypesOfPresentedQR').selectOption({ label: S.qrType.pick });
        await shot(form, `Defaults ${defaults.time} / ${defaults.app} / ${defaults.qr}; chosen ${S.unattended.pick} / ${S.applicationIdentifier.pick} / ${S.qrType.pick}`,
          defaults.app === S.applicationIdentifier.default ? [] : [`Default Application Identifier should be ${S.applicationIdentifier.default}; the form shows ${defaults.app}`],
          [[sel('setApplicationIdentifier'), `${S.applicationIdentifier.pick} (DEFAULT ${defaults.app})`]]);
      });
      await test.step('Submit > Confirm; Company Details shows the chosen values', async () => {
        await createAndOpenDetails(form, cd, data, () => 'Review & Confirm');
        const shown = { time: await detailsSelect(cd, 'setUnattendedScheduleTime'), app: await detailsSelect(cd, 'changeApplicationIdentifier'), qr: await detailsSelect(cd, 'changeQRScanType') };
        const want = { time: S.unattended.pick, app: S.applicationIdentifier.pick, qr: S.qrType.pick };
        const wrong = (Object.keys(want) as (keyof typeof want)[]).filter((k) => shown[k] !== want[k]).map((k) => `${k}: expected ${want[k]}, shown ${shown[k]}`);
        const main = cd.page.locator('#rightMainContent');
        await shot(form, `Company Details: Unattended ${shown.time}, Application Identifier ${shown.app}, QR Scan Type ${shown.qr}`, wrong,
          [[main.locator('select#changeApplicationIdentifier'), `APPLICATION IDENTIFIER ${shown.app}`]]);
        expect.soft(shown, 'Company Details selects').toEqual(want);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-043 (Negative, APH only: Fassbayar has no FacePay). Read-only: Submit only, Back; nothing created.
  const FACEPAY_MESSAGE = 'FacePay requires at least one MID to have the QR payment type enabled.';
  test(
    'FacePay needs at least one QR-enabled MID',
    testCase({ id: 'TC-COMP-063', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.skip(!SETTINGS.facepayNeedsQr, 'Applicable for APH only (FacePay)');
      test.setTimeout(6 * 60_000);
      const data = settingsCompany();
      await loginAs({ loginPage, consolePage });
      await test.step(`Open Add a Company and fill a valid company (${data.host.name}, Retail + QR)`, async () => {
        await homePage.openAllCompanies();
        await form.open();
        await form.fillCompany(data);
      });
      const facepay = form.page.locator('#facepayCheckbox');
      await test.step(`1. Enable FacePay with only a Retail MID > Submit: "${FACEPAY_MESSAGE}"`, async () => {
        // FacePay can only be ticked while a MID has QR: tick it, then take QR off so the MID is Retail only
        if (!(await facepay.isChecked())) await facepay.check();
        await form.setPaymentType('qr', false);
        const state = { checked: await facepay.isChecked(), disabled: await facepay.isDisabled() };
        test.info().annotations.push({ type: 'info', description: `QR taken off: Enable FacePay ${state.checked ? 'stays ticked' : 'is unticked'}${state.disabled ? ' and greyed out' : ''}` });
        // The portal guards this on the form (seen 1 Dec 2026): taking QR off unticks FacePay and greys it out, so FacePay
        // cannot be submitted with a Retail-only MID and the server message is never reached. Either guard counts.
        const blockedOnForm = !state.checked && state.disabled;
        if (blockedOnForm) {
          await shot(form, 'MID Retail only: Enable FacePay unticked and greyed out (cannot be ticked without a QR MID)', [], [[facepay, 'FACEPAY GREYED OUT']]);
          test.info().annotations.push({ type: 'finding', description: `FacePay cannot be ticked without a QR MID: the form unticks and greys it out, so "${FACEPAY_MESSAGE}" is not reachable from the screen` });
        }
        const review = await submitAndSettle(form);
        const messages = await form.visibleMessages();
        const reviewFacepay = review ? ((await form.page.locator('#step2').innerText()).match(/(Enable|Disable) FacePay/)?.[0] ?? '') : '';
        const ok = (!review && messages.some((m) => m.includes(FACEPAY_MESSAGE))) || (blockedOnForm && (!review || reviewFacepay === 'Disable FacePay'));
        await shot(form, `FacePay ${state.checked ? 'ticked' : 'not ticked'}, MID Retail only > Submit: ${review ? `Review & Confirm opened (${reviewFacepay || 'FacePay not listed'})` : messages.join(' / ') || 'no message'}`,
          ok ? [] : [`Expected "${FACEPAY_MESSAGE}" or FacePay blocked; ${review ? `the review opened with ${reviewFacepay || 'FacePay not listed'}` : `the portal shows ${messages.length ? `"${messages.join(' / ')}"` : 'no message'}`}`],
          [[facepay, `FACEPAY ${state.checked ? 'TICKED' : 'NOT TICKED'}`]]);
        expect.soft(ok, `FacePay with a Retail-only MID refused ("${FACEPAY_MESSAGE}") or blocked on the form`).toBe(true);
        if (review) await backToForm(form);
      });
      await test.step('2. Tick QR on the MID (FacePay ticked) > Submit: accepted', async () => {
        await form.setPaymentType('qr', true);
        if (!(await facepay.isChecked())) await facepay.check();
        const review = await submitAndSettle(form);
        await shot(form, review ? 'QR + FacePay > Submit: Review & Confirm opened' : `QR + FacePay > Submit refused: ${(await form.visibleMessages()).join(' / ')}`,
          review ? [] : ['With QR on the MID, FacePay should be accepted']);
        expect.soft(review, 'accepted with a QR MID').toBe(true);
        if (review) await backToForm(form);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-044 / TC-FB-BP-CMP-044 (Audit). CREATES 1 company (only with ADM_ALLOW_UAT_CHANGES=true).
  test(
    'Company creation is written to the audit trail',
    testCase({ id: 'TC-COMP-064', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, administratorPage: admin }) => {
      requireUatChanges('creates 1 company, then reads Administrator > Audit Trail');
      test.setTimeout(8 * 60_000);
      const data = settingsCompany();
      await loginAs({ loginPage, consolePage });
      await test.step(`Create a company (${data.business.businessName})`, async () => {
        await homePage.openAllCompanies();
        await form.open();
        await form.fillCompany(data);
        await form.submit();
        await form.confirm();
        await form.verifyListed(data);
      });
      await test.step('Administrator > Audit Trail, Action "Register new Company": the entry names the company', async () => {
        await form.page.goto('/admin/auditTrail');
        await form.page.waitForLoadState('load');
        await admin.filter({ action: 'Register new Company' });
        const rows = await admin.rows.evaluateAll((trs) => trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
        const row = rows.find((r) => r.join(' ').includes(data.business.businessName)) ?? [];
        const [when = '', who = '', action = '', status = '', description = ''] = row;
        test.info().annotations.push({ type: 'info', description: `Audit Trail entry: ${row.length ? row.join(' | ') : 'none'}` });
        const today = portalDate();
        const problems = row.length ? [
          ...(when.includes(today) ? [] : [`Date/Time "${when}" is not today (${today})`]),
          ...(who.toLowerCase().includes(Credentials.username.toLowerCase()) ? [] : [`User ID(Role) "${who}" is not the logged-in user`]),
          ...(/success/i.test(status) ? [] : [`Status "${status}" is not Success`])
        ] : [`No "Register new Company" entry naming ${data.business.businessName}`];
        await shot(form, row.length ? `Audit Trail: ${when} | ${who} | ${action} | ${status} | ${description.slice(0, 80)}` : 'Audit Trail: no entry for the new company', problems,
          [[admin.rows.filter({ hasText: data.business.businessName }).first(), 'COMPANY CREATED']]);
        expect.soft(row.length, `Audit Trail entry naming ${data.business.businessName}`).toBeGreaterThan(0);
        expect.soft(problems, 'entry: today, the logged-in user, Success').toEqual([]);
      });
    }
  );
});

// ---------- MID row rules (baseline CMP-023 / CMP-025, Kai Wen 1 Dec 2026) ----------
// Dry run 1 Dec 2026 (explore/scan/addCompanyMidRules.scan.ts). Messages are the same on both portals (Kai Wen checked
// Fassbayar). Every run starts from a freshly loaded Add a Company page and stops at Submit: nothing is created.
const MID_ERROR = 'Please enter valid MID';
// Sheet CMP-025 Run 1 says "Please choose one payment type"; both portals show "Invalid payment type".
// Kai Wen 1 Dec 2026 (checked with the manager): the portal is correct -> expected here, the sheet wording is remarked.
const NO_PAYMENT_TYPE = 'Invalid payment type';
const NO_CARD_SCHEME = 'Please choose one card scheme';
const HSP_ERROR = 'Please enter valid priority';

// A fresh Add a Company page with a valid company of `code`, the MID row changed as given (the field under test)
async function freshCompany(form: AddCompanyFormPage, code: string, row: Partial<Pick<NewHostCompany, 'mid' | 'paymentTypes' | 'cardSchemes'>>): Promise<NewHostCompany> {
  const host = hostsFor().find((h) => h.code === code)!;
  const base = createCompanyForHost(host);
  const data: NewHostCompany = { ...base, ...row };
  // don't wait for every resource (the portal was slow on 1 Dec 2026); form.open() waits until the form is ready
  await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await form.open();
  await form.fillCompany(data);
  return data;
}

// Submit must be refused on the page with `message` shown (Review does not open)
async function expectRefused(form: AddCompanyFormPage, message: string, label: string): Promise<void> {
  await form.submitExpectingErrors();
  expect.soft(await form.visibleMessages(), `${label}: message after Submit`).toContain(message);
  await form.captureScreen(`${label}: "${message}", Review not opened`);
}

test.describe('Add a Company - MID row rules (shared)', () => {

  // Baseline TC-APH-BP-CMP-023 / TC-FB-BP-CMP-023 (Tier R (Regression), Boundary). MID = 15 digits; Maybank AMEX MID = exactly
  // 10 digits. The sheet's 5 runs + its other test data (16 digits: the box stops at 15; 15 characters with a letter).
  test(
    'MID length: 15 digits; Maybank AMEX MID exactly 10 digits',
    testCase({ id: 'TC-COMP-505', module: 'Add a Company', priority: 'Medium', gaps: [{
      description: 'The sheet also says "the server also rejects them": the form refuses these MIDs before anything is sent, so the server is not reached from the screen.',
      impact: 'A server that accepted a wrong-length MID sent another way would not be caught here.'
    }] }),
    async ({ loginPage, consolePage, addCompanyFormPage: form }) => {
      test.skip(!hostsFor().some((h) => h.code === 'MBB') || !hostsFor().some((h) => h.code === 'UOB'), 'Maybank / UOB not hosts of this portal');
      test.setTimeout(600_000);   // 7 fresh Add a Company forms, ~35 s each (1 Dec 2026 run hit the 4-minute default)
      await loginAs({ loginPage, consolePage });
      const stamp = `${Date.now()}`.slice(-15).padStart(15, '7');
      const runs: [string, string, Partial<NewHostCompany>][] = [
        ['Run 1: Maybank + AMEX, MID 9 digits', 'MBB', { mid: stamp.slice(0, 9), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] }],
        ['Run 2: Maybank + AMEX, MID 11 digits', 'MBB', { mid: stamp.slice(0, 11), paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] }],
        ['Run 3: Maybank + AMEX, MID 15 digits', 'MBB', { mid: stamp, paymentTypes: ['amex'], cardSchemes: ['MBB AMEX'] }],
        ['Run 4: Maybank + Retail, MID 10 digits', 'MBB', { mid: stamp.slice(0, 10), paymentTypes: ['retail'], cardSchemes: ['MBB VISA', 'MBB Mastercard'] }],
        ['Run 5: UOB + Retail, MID 14 digits', 'UOB', { mid: stamp.slice(0, 14), paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] }],
        ['UOB + Retail, 15 characters with a letter', 'UOB', { mid: `${stamp.slice(0, 14)}A`, paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] }]
      ];
      for (const [label, code, row] of runs) {
        await test.step(`${label}: "${MID_ERROR}", nothing saved`, async () => {
          await freshCompany(form, code, row);
          await expectRefused(form, MID_ERROR, label);
        });
      }
      await test.step('UOB + Retail, 16 digits typed: the MID box keeps 15 (maxlength)', async () => {
        await freshCompany(form, 'UOB', { mid: `${stamp}9`, paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] });
        expect.soft((await form.midRow(0).locator('[name="mid0"]').inputValue()).length, '16 digits typed: digits kept').toBe(15);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-025 / TC-FB-BP-CMP-025 (Tier R (Regression), Negative). The sheet names no host: UOB (Retail only).
  test(
    'MID row requires a payment type, a card scheme and the host-specific mandatory fields',
    testCase({ id: 'TC-COMP-506', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, addCompanyFormPage: form }) => {
      test.skip(!hostsFor().some((h) => h.code === 'UOB'), 'UOB not a host of this portal');
      test.info().annotations.push({ type: 'finding', description: `Run 1: the sheet expects "Please choose one payment type"; the portal shows "${NO_PAYMENT_TYPE}". Kai Wen 1 Dec 2026 (checked with the manager): portal correct, both portals` });
      await loginAs({ loginPage, consolePage });
      await test.step(`Run 1: no payment type ticked: "${NO_PAYMENT_TYPE}" (sheet: "Please choose one payment type")`, async () => {
        await freshCompany(form, 'UOB', { paymentTypes: [], cardSchemes: ['UOB VISA', 'UOB Mastercard'] });
        await expectRefused(form, NO_PAYMENT_TYPE, 'Run 1');
      });
      await test.step(`Run 2: Retail ticked, no card scheme: "${NO_CARD_SCHEME}"`, async () => {
        await freshCompany(form, 'UOB', { paymentTypes: ['retail'], cardSchemes: [] });
        await expectRefused(form, NO_CARD_SCHEME, 'Run 2');
      });
      // Run 3 only where the MID row has Host Swing Priority (portals.config form.hostSwingPriorityRequired: APH)
      if (PORTAL_PROFILE.form.hostSwingPriorityRequired) {
        await test.step(`Run 3: Host Swing Priority blank: "${HSP_ERROR}"`, async () => {
          await freshCompany(form, 'UOB', { paymentTypes: ['retail'], cardSchemes: ['UOB VISA', 'UOB Mastercard'] });
          const hsp = form.midRow(0).locator('[name="hostSwingPriority0"]');
          await hsp.fill('');
          await hsp.press('Tab');
          await expectRefused(form, HSP_ERROR, 'Run 3');
        });
      } else {
        test.info().annotations.push({ type: 'info', description: 'Run 3 (Host Swing Priority) is APH only: this portal has no Host Swing Priority field' });
      }
    }
  );
});

// ---------- Fassbayar sheet cases added 9 Dec 2026 (CMP-021 AEON360 / Superks, CMP-024 NDPS MID length) ----------
// Page script midCompanySettings.js (9 Dec 2026): AEON360 rows can tick Superks only (every other payment type locked);
// any other provider shows Superks but not tickable. NDPS MIDs use regex_mid_ndps (6-15 digits), message "Please enter valid MID".
const LINKED_FB = sheetTestsFor(ENV_NAME);
const inThisSheetFb = (id: string) => test.skip(!LINKED_FB.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const reviewOpen = (form: AddCompanyFormPage) => form.confirmButton.evaluate((el) => {
  const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1;
}).catch(() => false);
// Submit, wait for the review or the form's messages (the availability check can take ~30 s)
async function submitRead(form: AddCompanyFormPage): Promise<{ review: boolean; messages: string[] }> {
  await form.submitButton.scrollIntoViewIfNeeded();
  await form.submitButton.click();
  let review = false; let messages: string[] = [];
  for (let k = 0; k < 60 && !review; k++) {
    await form.page.waitForTimeout(1000);
    review = await reviewOpen(form);
    messages = await form.visibleMessages();
    if (k > 4 && messages.length) break;
  }
  return { review, messages };
}
async function shotFb(form: AddCompanyFormPage, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(form.page, { caption: `${caption} | page: Add a Company (${new URL(form.page.url()).pathname})`, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`.slice(0, 200), { body, contentType: 'image/jpeg' });
}

test.describe('Add a Company - AEON360 / Superks and NDPS MID (Fassbayar sheet)', () => {

  // Baseline TC-FB-BP-CMP-021 (Tier R, area 3.14 AEON360 / Superks, HM-A360-01 / HM-UOB-01): both runs refused, nothing saved;
  // the server enforces the rule even if the form is bypassed. Run 2 forces the locked Superks box on a UOB MID (the bypass);
  // when the form lets it through, Confirm is clicked to see the SERVER's answer (!! a company is created if the server accepts).
  test(
    'AEON360 MID without Superks, and Superks on another provider, are refused',
    testCase({ id: 'TC-COMP-101', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, addCompanyFormPage: form }) => {
      inThisSheetFb('TC-COMP-101');
      test.skip(!hostsFor().some((h) => h.code === 'AEON360') || !hostsFor().some((h) => h.code === 'UOB'), `AEON360 / UOB not hosts of ${ENV_NAME}`);
      test.setTimeout(10 * 60_000);
      await loginAs({ loginPage, consolePage });

      await test.step('Run 1: AEON360 MID with nothing ticked > Submit: refused, nothing saved', async () => {
        await freshCompany(form, 'AEON360', { paymentTypes: [], cardSchemes: [] });
        const superks = form.midRow(0).locator('[name="superksCheckbox0"]');
        const offered = { superksEnabled: await superks.isEnabled().catch(() => false), superksTicked: await superks.isChecked().catch(() => false) };
        const { review, messages } = await submitRead(form);
        await shotFb(form, `Run 1: AEON360, nothing ticked (Superks ${offered.superksEnabled ? 'tickable' : 'NOT tickable'}) > Submit: ${review ? 'REVIEW OPENED' : `refused - ${messages.join(' / ') || 'no message'}`}`,
          review ? ['AEON360 MID with no payment type: Review & Confirm opened (expected refused)'] : []);
        expect.soft(offered.superksEnabled, 'AEON360: Superks can be ticked').toBe(true);
        expect.soft(review, 'Run 1: refused (Review & Confirm must not open)').toBe(false);
        test.info().annotations.push({ type: 'info', description: `Run 1 messages: ${messages.join(' / ') || 'none'}` });
        if (review) await form.backButton.click().catch(() => {});
      });

      await test.step('Run 2: UOB MID with Superks ticked (box forced: the form bypassed) > Submit: refused; if the form lets it through, Confirm: the server refuses', async () => {
        const data = await freshCompany(form, 'UOB', { paymentTypes: [], cardSchemes: [] });
        const superks = form.midRow(0).locator('[name="superksCheckbox0"]');
        const lockedForUob = await superks.isDisabled().catch(() => true);
        await superks.evaluate((el) => { const c = el as HTMLInputElement; c.disabled = false; c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
        await shotFb(form, `Run 2: UOB MID, Superks ${lockedForUob ? 'locked on the form - forced ticked (bypass)' : 'TICKABLE for UOB'}`, lockedForUob ? [] : ['Superks can be ticked for a UOB MID']);
        expect.soft(lockedForUob, 'UOB: Superks is not tickable on the form').toBe(true);
        const { review, messages } = await submitRead(form);
        if (!review) {
          await shotFb(form, `Run 2 > Submit: refused on the form - ${messages.join(' / ') || 'no message'}`);
          test.info().annotations.push({ type: 'info', description: `Run 2 refused on the form: ${messages.join(' / ') || 'no message'}` });
          return;
        }
        await shotFb(form, 'Run 2 > Submit: Review & Confirm opened (the form let the forced Superks through) > Confirm: the server must refuse');
        await form.confirmButton.click();
        await form.page.waitForLoadState('load'); await form.page.waitForTimeout(3000);
        const after = (await form.page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ');
        await form.page.goto(`/company/search?search=${encodeURIComponent(data.business.businessName)}`, { waitUntil: 'load' });
        const saved = (await form.page.locator('#dataRow tr.dataListMid').filter({ hasText: data.business.businessName }).count()) > 0;
        await shotFb(form, `Run 2 > Confirm: ${saved ? `SAVED - ${data.business.businessName} is listed` : 'not saved'} (page after Confirm: "${after.slice(0, 120)}")`,
          saved ? [`the server saved a UOB MID with Superks: ${data.business.businessName} (MID ${data.mid}) is on All Companies`] : []);
        expect.soft(saved, 'Run 2: the server refuses a UOB MID with Superks (nothing saved)').toBe(false);
      });
    }
  );

  // Baseline TC-FB-BP-CMP-024 (Tier R, Boundary, HM-NDPS-01): NDPS MID - 6 and 15 digits accepted; 5, 16 digits and
  // alphanumeric rejected with the MID error. Submit only: Confirm is never clicked, nothing is saved.
  test(
    'NDPS MID accepts 6–15 digits',
    testCase({ id: 'TC-COMP-103', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, addCompanyFormPage: form }) => {
      inThisSheetFb('TC-COMP-103');
      test.skip(!hostsFor().some((h) => h.code === 'NDPS'), `NDPS is not a host of ${ENV_NAME}`);
      test.setTimeout(10 * 60_000);
      await loginAs({ loginPage, consolePage });
      const stamp = `${Date.now()}`.slice(-15).padStart(15, '6');
      const runs: [string, string, boolean][] = [
        ['5 digits', stamp.slice(0, 5), false], ['6 digits', stamp.slice(0, 6), true], ['15 digits', stamp, true],
        ['16 digits', `${stamp}7`, false], ['with a letter', `${stamp.slice(0, 7)}A`, false]
      ];
      for (const [label, mid, ok] of runs) {
        await test.step(`NDPS MID ${label} (${mid}): ${ok ? 'accepted - no MID error' : `rejected - "${MID_ERROR}"`}`, async () => {
          await freshCompany(form, 'NDPS', { mid, paymentTypes: ['ndpsQr'], cardSchemes: [] });
          const kept = await form.midRow(0).locator('[name="mid0"]').inputValue();
          const { review, messages } = await submitRead(form);
          const midError = messages.includes(MID_ERROR);
          const right = ok ? !midError : midError || kept.length !== mid.length;
          const got = `${midError ? `"${MID_ERROR}"` : 'no MID error'}${kept.length !== mid.length ? `; the box kept ${kept.length} of ${mid.length} characters ("${kept}")` : ''}${review ? '; Review & Confirm opened (not confirmed)' : ''}`;
          await shotFb(form, `NDPS MID ${label} "${mid}" > Submit: ${got}`, right ? [] : [`NDPS MID ${label}: expected ${ok ? 'no MID error (accepted)' : `"${MID_ERROR}" (rejected)`}, portal: ${got}`]);
          expect.soft(right, `NDPS MID ${label}: ${ok ? 'accepted' : 'rejected'} (portal: ${got})`).toBe(true);
          if (review) await form.backButton.click().catch(() => {});   // never Confirm
        });
      }
    }
  );
});
