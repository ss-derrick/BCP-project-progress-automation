import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { expectedPaymentTypeState } from '../../utils/hostValidation';
import { createCompanyForHost, type NewHostCompany } from '../../creation/hostCompanyData';
import { existingMidFor } from '../../testdata/existingMids';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Locator } from '@playwright/test';
import { referenceCompanyFor } from '../../testdata/knownCompanies';
import { markedScreenshot } from '../../utils/screenMarks';
import { checkFormAgainstRegistry, fieldRegistry, formRows, withDecisions } from '../../utils/fieldRegistry';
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

// CMP-033: Field Registry maxlength (QA Lead 22 Nov: follow FassBayar limits) and each field's error element
const LENGTH_FIELDS = [
  { id: 'businessName', label: 'Business Name', max: 50, error: 'businessNameError' },
  { id: 'businessShortName', label: 'Business Short Name', max: 25, error: 'businessShortNameError' },
  { id: 'businessRegistrationNo', label: 'Business Registration Number', max: 30, error: 'businessRegistrationNoError' },
  { id: 'address1', label: 'Business Registration Address line 1', max: 250, error: 'addressError' },
  { id: 'address2', label: 'Business Registration Address line 2', max: 250, error: 'addressError' },
  { id: 'postcode', label: 'Postcode', max: 5, error: 'postcodeError' },
  { id: 'city', label: 'City', max: 15, error: 'cityError' },
  { id: 'businessContact', label: 'Business Contact No.', max: 20, error: 'businessContactError' },
  { id: 'fullName', label: 'Authoriser Name', max: 50, error: 'fullNameError' },
  { id: 'email', label: 'Email Address', max: 50, error: 'emailError' },
  { id: 'partnerPrefix', label: 'User ID Prefix', max: 50, error: 'partnerPrefixError' }
];

// CMP-034: the sheet's Test Data, each with a valid value that must clear the error.
// submit = used again in the Submit step; other = the contact box that shares the error and must stay valid.
interface FormatCase { label: string; id: string; bad: string; good: string; error: string; message: string; submit?: boolean; other?: [string, string] }
const FORMAT_CASES: FormatCase[] = [
  { label: 'Postcode', id: 'postcode', bad: '4000', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode' },
  { label: 'Postcode', id: 'postcode', bad: '4A000', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode', submit: true },
  { label: 'City', id: 'city', bad: 'K', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City' },
  { label: 'City', id: 'city', bad: 'KL#', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City', submit: true },
  { label: 'BRN', id: 'businessRegistrationNo', bad: 'AB 12', good: 'AB-12/34', error: 'businessRegistrationNoError', message: 'Please enter valid Business Registration Number', submit: true },
  { label: 'Contact No. prefix', id: 'contact_prefix', bad: '01', good: '012', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_body', '12345678'] },
  { label: 'Contact No. (6 digits)', id: 'contact_body', bad: '123456', good: '12345678', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_prefix', '012'] },
  { label: 'Contact No. (9 digits)', id: 'contact_body', bad: '123456789', good: '12345678', error: 'contactError', message: 'Please enter valid Contact', other: ['contact_prefix', '012'] },
  { label: 'Email', id: 'email', bad: 'abc@', good: 'qa.validation@test.com', error: 'emailError', message: 'Please enter valid Email', submit: true }
];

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
  const el = form.page.locator(`#${errorId}`);
  return (await el.isVisible()) ? (await el.innerText()).replace(/\s+/g, ' ').trim() : '';
}

// Review & Confirm slid in (step 2 sits beside step 1 in a slider)
async function inViewport(loc: Locator): Promise<boolean> {
  return loc.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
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
        partnerPrefix: pad(`QA${stamp}`, 50)
      };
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
        await form.submitButton.click();
        await form.page.waitForTimeout(2_000);
        const review = await inViewport(form.confirmButton);
        const messages = await form.visibleMessages();
        await shot(form, review ? 'Submit with every field at its maximum: Review & Confirm opened' : `Submit with every field at its maximum: refused - ${messages.join(' / ')}`,
          review ? [] : [`Every field at its Field Registry maximum should be accepted; the portal refused: ${messages.join(' / ')}`]);
        expect.soft(messages, 'messages after Submit with every field at its maximum').toEqual([]);
        expect.soft(review, 'Review & Confirm opens').toBe(true);
        if (review) await backToForm(form);
      });
      if (failed.length) test.info().annotations.push({ type: 'finding', description: `Maximum lengths refused on ${ENV_NAME}: ${failed.join('; ')} (OQ-APH-02/03: QA Lead 22 Nov, follow FassBayar limits)` });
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

      await test.step('2. Contact number with 7 digits is rejected (QA Lead: exactly 8 digits)', async () => {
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
            await form.submitButton.click();
            await form.page.waitForTimeout(1_500);
            const error = await fieldError(form, `${f.id}Error`);
            const review = await inViewport(form.confirmButton);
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
          await form.submitButton.click();
          await form.page.waitForTimeout(2_000);
          const review = await inViewport(form.confirmButton);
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

      // sheet remark: blank value behaviour not confirmed - recorded, not judged
      await test.step('Blank Maximum Charged Amount per Transaction > Submit: behaviour recorded', async () => {
        await typeField(form, 'maxAmountPerTransac', '');
        await form.submitButton.click();
        await form.page.waitForTimeout(1_500);
        const error = await fieldError(form, 'maxAmountPerTransacError');
        const review = await inViewport(form.confirmButton);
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

      await test.step('4. Upload a .js without the required method > Submit: "Required method not found in Javascript file"', async () => {
        await page.locator('#realupload').setInputFiles(CV_FILES.noMethod);
        await form.submitExpectingRejection();
        const shown = (await javascriptError.isVisible()) ? (await javascriptError.innerText()).trim() : '';
        await shot(form, `Upload no-required-method.js > Submit: ${shown ? `"${shown}"` : 'no message'}`,
          /method not found/i.test(shown) ? [] : [`Expected the method-not-found message; the portal shows ${shown ? `"${shown}"` : 'no message'}`],
          [[page.locator('#fakeupload'), 'JS WITHOUT THE METHOD']]);
        expect.soft(shown, 'method-not-found message').toMatch(/method not found/i);
        test.info().annotations.push({ type: 'info', description: `Step 4 message (sheet: capture on first run): "${shown}"` });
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
    testCase({ id: 'TC-COMP-070', module: 'Add a Company', priority: 'Medium', gaps: [{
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
    testCase({ id: 'TC-COMP-071', module: 'Add a Company', priority: 'Medium' }),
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
