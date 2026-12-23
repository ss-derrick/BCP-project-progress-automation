import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { referenceCompanyFor, workingCompanyFor } from '../../testdata/knownCompanies';
import { requireUatChanges, humanAction } from '../../utils/uatChanges';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Page } from '@playwright/test';
import type { DetailsToggleRule } from '../../../portals.config';
import type { LoginPage } from '../../pages/LoginPage';
import type { ConsolePage } from '../../pages/ConsolePage';
import type { HomePage } from '../../pages/HomePage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import {
  DETAILS_LABELS, DETAILS_MID_LABELS, DETAILS_BUTTONS, DETAILS_HOURS
} from '../../pages/CompanyDetailsPage';

// All Companies > Company Details - SHARED: runs on APH and Fassbayar.
// Read-only: opens the reference company TD-06 and reads it. No button is clicked, no toggle changed.
// What only one portal shows: portals.config.ts companyScreens (labels, MID labels, toggles, dropdowns, buttons).

const MODULE = 'All Companies';

// ---------- Company Details actions (CMP-046 .. 058, FB CMP-117) ----------
const CASES = PORTAL_PROFILE.companyDetailsCases;
// A case runs only on the portal whose sheet links it; elsewhere "Applicable for ... only" (left out of that report / workbook)
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const harCase = (n: string, why: string) => { if (CASES.humanActionCases.includes(n)) humanAction(why); };
const flat = (t: string) => t.replace(/\s+/g, '');   // pop-up text compared without spaces / line breaks
// pop-up of a toggle in its current state (ticked -> "disable"; an inverted "Disable ..." box the other way round)
const expectedPopup = (t: DetailsToggleRule, ticked: boolean) => (ticked !== !!t.inverted ? t.disable : t.enable);

// The portal's pop-ups (toggles, Status History, Switch Company, Edit Fasstap Setting) are fancybox iframes
const popup = (page: Page) => page.frameLocator('iframe').last();
async function popupText(page: Page): Promise<string> {
  const body = popup(page).locator('body');
  await expect.poll(async () => (await body.innerText().catch(() => '')).trim().length, { message: 'pop-up content', timeout: 20_000 }).toBeGreaterThan(0);
  return (await body.innerText()).replace(/\s+/g, ' ').trim();
}
// Click a link / button of the pop-up; Cancel / Confirm reload the page behind it: wait for that
async function popupButton(page: Page, name: string, waitForReload = true): Promise<void> {
  const fr = popup(page);
  await fr.getByRole('link', { name, exact: true }).or(fr.getByRole('button', { name, exact: true })).first().click();
  if (!waitForReload) return;
  await page.locator('iframe').last().waitFor({ state: 'detached', timeout: 20_000 }).catch(() => {});
  await page.waitForLoadState('load');
  await page.waitForTimeout(1_000);
}

type DetailsFixtures = { loginPage: LoginPage; consolePage: ConsolePage; homePage: HomePage; cd: CompanyDetailsPage };
// Log in and open the working company TD-07's Company Details
async function openWorking({ loginPage, consolePage, homePage, cd }: DetailsFixtures) {
  const td07 = workingCompanyFor(ENV_NAME);
  test.skip(!td07, `No working company (TD-07) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
  await loginAs({ loginPage, consolePage });
  await test.step(`Open TD-07 ${td07!.businessName} (MID ${td07!.mid}) > View Details`, async () => {
    await homePage.openAllCompanies();
    await cd.openFor(td07!.mid);
  });
  return td07!;
}

// Switch Company = a pop-up "Search for a Company" (iframe /company/searchCompany)
async function openSwitchCompany(page: Page): Promise<void> {
  await page.locator('#rightMainContent a').filter({ hasText: /^\s*Switch Company\s*$/ }).first().click();
  await popup(page).locator('input[type=text]').first().waitFor({ timeout: 20_000 });
}
async function searchInSwitch(page: Page, q: string): Promise<void> {
  const box = popup(page).locator('input[type=text]').first();
  await box.fill(q);
  await popupButton(page, 'Search', false);
  await page.waitForTimeout(2_000);
}
// The pop-up's search opens its results in the MAIN page (All Companies > Search Results, seen 1 Dec 2026):
// open <mid> there with Quicklink View Details + Go
async function openSwitchResult(page: Page, mid: string): Promise<void> {
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  await row.waitFor({ timeout: 30_000 });
  await row.locator('select').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/viewDetails/, { timeout: 60_000 });
}

test.describe('All Companies > Company Details', { tag: '@company-details' }, () => {

  // Baseline TC-APH-BP-CMP-045 (SCR-CMP-S04) / TC-FB-BP-CMP-045 (SCR-CMP-S12), Tier S, Test Data TD-06 (read only).
  // Soft checks: every difference from the Field Registry is listed, then the test fails.
  test(
    'Company Details shows every section, label, button and toggle',
    testCase({ id: 'TC-COMP-010', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!ref) return;
      const rules = PORTAL_PROFILE.companyScreens;

      await loginAs({ loginPage, consolePage });
      await test.step(`Open TD-06 ${ref.businessName} (MID ${ref.mid}) > View Details`, async () => {
        await homePage.openAllCompanies();
        await cd.openFor(ref.mid);
      });

      let text = '';
      await test.step('Header: MID, activation date, business name', async () => {
        text = await cd.text();
        expect.soft(text, 'header "MID: {mid}"').toContain(`MID: ${ref.mid}`);
        expect.soft(text, 'Activation / Suspended Date: DD Mon YYYY').toMatch(/(Activation|Suspended) Date: \d{2} [A-Za-z]{3} \d{4}/);
        expect.soft((await cd.valueOf('Business Name')).toLowerCase(), 'Business Name').toBe(ref.businessName.toLowerCase());
      });

      // Labels shown only while another setting is on (portals.config.ts: "Enable Bypass Confirm Void is shown only
      // while Bypass Void is on"): required only when that setting is shown as on. Derrick 22 Dec 2026: TD-06 has
      // Bypass Void off, so the label is rightly hidden - it was reported as a failure.
      // label -> the checkbox of the setting that must be on for it to show (companyDetailsCases.toggles ids)
      const CONDITIONAL: Record<string, string> = { 'Enable Bypass Confirm Void': '#canDisableBypassLoginVoid' };
      const labels = [...DETAILS_LABELS, ...rules.detailsLabels];
      await test.step(`Sections and labels (${labels.length})`, async () => {
        const settingOn = async (sel: string) => cd.page.locator(sel).first().isChecked().catch(() => false);
        const required: string[] = [];
        for (const l of labels) {
          if (!CONDITIONAL[l] || await settingOn(CONDITIONAL[l])) required.push(l);
          else if (!text.includes(l)) test.info().annotations.push({ type: 'info', description: `"${l}" not shown: it appears only while ${CONDITIONAL[l]} (Enable Bypass Void) is on, which is off on ${ref.businessName}` });
        }
        expect.soft(required.filter((l) => !text.includes(l)), 'labels missing from Company Details').toEqual([]);
        for (const label of ['Maximum Charged Amount per Transaction', 'Maximum Charged Amount per Day', 'Maximum Charged Amount per Month']) {
          expect.soft(await cd.valueOf(label), `${label}: "${rules.limitCurrency} <amount>"`).toMatch(new RegExp(`^${rules.limitCurrency}\\s*[\\d,.]+$`));
        }
        await cd.captureScreen('Company Details - sections and labels');
      });

      await test.step(`MID Settings: each MID block shows ${[...DETAILS_MID_LABELS, ...rules.detailsMidLabels].join(' ')}`, async () => {
        const block = await cd.midBlock(ref.mid);
        expect.soft(block, `MID block of ${ref.mid}`).not.toBe('');
        // "Card Scheme :" (Hazirah's fix deployed 18 Dec 2026): shown with the saved scheme, "-" when none is saved but
        // the MID needs one, HIDDEN when the MID does not need one (e.g. a TPA MID). So it is not a required label;
        // when it is shown it must have a value (never blank).
        const midLabels = [...DETAILS_MID_LABELS, ...rules.detailsMidLabels].filter((l) => l !== 'Card Scheme :');
        expect.soft(midLabels.filter((l) => !block.includes(l)), `labels missing from MID block "${block}"`).toEqual([]);
        if (block.includes('Card Scheme :')) {
          const scheme = (block.match(/Card Scheme :\s*(.*?)\s*(?=(?:Merchant ID \(MID\)|DBA|Status|Service Provider|Payment Type) :|$)/)?.[1] ?? '').trim();
          expect.soft(scheme, `MID block "${block}": "Card Scheme :" is shown, so it needs a value or "-" (not blank)`).not.toBe('');
        } else {
          test.info().annotations.push({ type: 'finding', description: `MID ${ref.mid}: no "Card Scheme" row (hidden: the MID needs no card scheme, Hazirah's fix 18 Dec 2026)` });
        }
        await cd.main.getByText('MID Settings').first().scrollIntoViewIfNeeded();
        await cd.captureScreen('Company Details - MID Settings');
      });

      await test.step(`Settings: ${rules.detailsToggles.length} toggles, Unattended Schedule Time, ${Object.keys(rules.detailsSelects).join(', ')}`, async () => {
        const missing: string[] = [];
        for (const id of rules.detailsToggles) if (!(await cd.main.locator(`input[type=checkbox]#${id}`).count())) missing.push(id);
        expect.soft(missing, 'toggles (checkbox ids) missing').toEqual([]);
        const options = async (id: string) => (await cd.main.locator(`select#${id} option`).allInnerTexts()).map((o) => o.trim());
        expect.soft(await options('setUnattendedScheduleTime'), 'Unattended Schedule Time options 00:00 .. 23:00').toEqual(DETAILS_HOURS);
        for (const [id, expected] of Object.entries(rules.detailsSelects)) {
          expect.soft(await options(id), `${id} options`).toEqual(expected);
        }
        await cd.captureScreen('Company Details - settings');
      });

      const buttons = [...DETAILS_BUTTONS, ...rules.detailsButtons];
      await test.step(`Buttons (${buttons.length}), never clicked`, async () => {
        for (const name of buttons) await cd.expectButton(name);
        await cd.captureScreen('Company Details - buttons');
      });
    }
  );

  // ---------- Company Details actions: baseline CMP-046 .. 058 (APH rows 55-66; Fassbayar rows 66-76) + Fassbayar CMP-117 ----------
  // One shared test per case; each portal's toggles / pop-up texts come from its own sheet (portals.config.ts
  // companyDetailsCases). A case runs only on the portal whose sheet links it (report-notes/<env>/sheet_links.json).
  // Read-only parts first (open, read, Cancel); parts that SAVE a change run only with ADM_ALLOW_UAT_CHANGES=true
  // and only on the working company TD-07, restoring what they change.

  // Baseline TC-APH-BP-CMP-046 / TC-FB-BP-CMP-046 (Tier S). Test Data TD-07.
  test(
    'Each setting toggle asks for confirmation; Cancel keeps it, Confirm changes it',
    testCase({ id: 'TC-COMP-046', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-046');
      test.setTimeout(10 * 60_000);
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;

      for (const t of CASES.toggles) {
        await test.step(`${t.label}: click > pop-up text as in the Field Registry > Cancel > unchanged`, async () => {
          const box = page.locator(`#rightMainContent input[type=checkbox]#${t.id}`);
          if (!(await box.isVisible().catch(() => false))) {
            test.info().annotations.push({ type: 'info', description: `${t.label} (#${t.id}) is not shown on ${td07.businessName} (e.g. Bypass Confirm Void appears only while Bypass Void is on): not clicked` });
            return;
          }
          const before = await box.isChecked();
          const expected = expectedPopup(t, before);
          await box.click();
          const text = await popupText(page);
          const ok = flat(text).startsWith(flat(expected));
          await cd.captureScreen(`${t.label} (${before ? 'ticked' : 'unticked'}): pop-up "${text.slice(0, 90)}..."`);
          expect.soft(ok, `${t.label}: pop-up text\n  expected: ${expected}\n  shown:    ${text}`).toBe(true);
          await popupButton(page, 'Cancel');
          const after = await page.locator(`#rightMainContent input[type=checkbox]#${t.id}`).isChecked();
          expect.soft(after, `${t.label}: unchanged after Cancel`).toBe(before);
        });
      }
      if (test.info().errors.length) return;   // a wrong pop-up stays a Fail; saving is not tried
      requireUatChanges('Confirm changes each setting of TD-07 and Confirm again restores it');

      for (const t of CASES.toggles) {
        await test.step(`${t.label}: Confirm changes it (kept after reload), Confirm again restores it`, async () => {
          const box = () => page.locator(`#rightMainContent input[type=checkbox]#${t.id}`);
          if (!(await box().isVisible().catch(() => false))) return;
          const before = await box().isChecked();
          await box().click();
          await popupButton(page, 'Confirm');
          await page.reload();
          expect.soft(await box().isChecked(), `${t.label}: changed after Confirm + reload`).toBe(!before);
          await cd.captureScreen(`${t.label}: ${!before ? 'ticked' : 'unticked'} after Confirm`);
          await box().click();
          await popupButton(page, 'Confirm');
          await page.reload();
          expect.soft(await box().isChecked(), `${t.label}: restored`).toBe(before);
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-047 (HAR: TD-19 device) / TC-FB-BP-CMP-047 (company with mobile users). Changes TD-07's SSO.
  test(
    'Company SSO login toggle: mobile users switch to SSO login',
    testCase({ id: 'TC-COMP-047', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-047');
      harCase('047', 'TD-19 device: SSO login on the terminal (APH sheet marks CMP-047 human action)');
      requireUatChanges('enables SSO login on TD-07 (all its mobile users) and disables it again');
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      const sso = () => page.locator('#rightMainContent input[type=checkbox]#canSSOLoginCheckbox');
      const before = await sso().isChecked();
      const usersSso = async () => {
        await page.locator('#rightMainContent a').filter({ hasText: /^\s*View Mobile Users\s*$/ }).first().click();
        await page.waitForLoadState('load');
        const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        await cd.captureScreen(`Mobile users of ${td07.businessName}`);
        return text;
      };
      if (!before) { await sso().click(); await popupButton(page, 'Confirm'); await page.reload(); }
      expect.soft(await sso().isChecked(), 'SSO login enabled on TD-07').toBe(true);
      const withSso = await usersSso();
      test.info().annotations.push({ type: 'info', description: `Mobile users with company SSO on: ${withSso.slice(0, 300)}` });
      await cd.openFor(td07.mid);
      if (!before) { await sso().click(); await popupButton(page, 'Confirm'); await page.reload(); }
      expect.soft(await sso().isChecked(), 'SSO login restored').toBe(before);
    }
  );

  // Baseline TC-APH-BP-CMP-048 / 049 / 050 (APH only, HAR: TD-19 device / API call as the company)
  for (const [id, n, title] of [['TC-COMP-048', '048', 'Enable 1U Membership (OneCard/1PAY): terminal gets onecardEnabled'],
    ['TC-COMP-049', '049', 'Enable FacePay: FacePay option on the terminal'],
    ['TC-COMP-050', '050', 'Enable API Authentication Setting: public API calls need OAuth']] as const) {
    test(
      title,
      testCase({ id, module: MODULE, priority: 'Medium' }),
      async () => {
        inThisSheet(id);
        harCase(n, `TD-19 device / API call as the company (sheet marks CMP-${n} human action)`);
      }
    );
  }

  // Baseline TC-APH-BP-CMP-051 / TC-FB-BP-CMP-051 (Audit). Changes two settings of TD-07 (and restores them).
  test(
    'Toggle changes are audited',
    testCase({ id: 'TC-COMP-051', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-051');
      requireUatChanges('changes two settings of TD-07 (restored), then reads Audit Trail');
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      const two = CASES.toggles.filter((t) => !/SSO|Oauth|api/i.test(t.id)).slice(0, 2);
      for (const t of two) {
        const box = () => page.locator(`#rightMainContent input[type=checkbox]#${t.id}`);
        const before = await box().isChecked();
        for (let i = 0; i < 2; i++) { await box().click(); await popupButton(page, 'Confirm'); await page.reload(); }
        expect.soft(await box().isChecked(), `${t.label} restored`).toBe(before);
      }
      await page.goto('/admin/auditTrail');
      await page.waitForLoadState('load');
      const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
      await cd.captureScreen('Audit Trail after the two changes');
      expect.soft(text.includes(td07.businessName) || text.includes(td07.mid), `Audit Trail lists changes of ${td07.businessName}`).toBe(true);
    }
  );

  // Baseline TC-APH-BP-CMP-052 (APH only). Unattended Schedule Time / Application Identifier / QR Scan Type: pop-up, Cancel, Confirm.
  test(
    'Unattended Schedule Time, Application Identifier and QR Scan Type ask for confirmation',
    testCase({ id: 'TC-COMP-052', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-052');
      await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      const selects = ['setUnattendedScheduleTime', 'changeApplicationIdentifier', 'changeQRScanType'];
      const pick = async (id: string) => {
        const sel = page.locator(`#rightMainContent select#${id}`);
        const now = await sel.inputValue();
        const other = (await sel.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).find((v) => v && v !== now)!;
        return { sel, now, other };
      };
      for (const id of selects) {
        await test.step(`${id}: choose another value > pop-up > Cancel > old value kept`, async () => {
          const { sel, now, other } = await pick(id);
          await sel.selectOption(other);
          const text = await popupText(page);
          await cd.captureScreen(`${id} -> ${other}: pop-up "${text.slice(0, 90)}"`);
          test.info().annotations.push({ type: 'info', description: `${id} pop-up: "${text}"` });
          expect.soft(/Cancel/.test(text) && /Confirm/.test(text), `${id}: pop-up with Cancel / Confirm`).toBe(true);
          await popupButton(page, 'Cancel');
          expect.soft(await page.locator(`#rightMainContent select#${id}`).inputValue(), `${id}: unchanged after Cancel`).toBe(now);
        });
      }
      if (test.info().errors.length) return;
      requireUatChanges('Confirm saves a new value of each setting on TD-07 (restored after)');
      for (const id of selects) {
        await test.step(`${id}: Confirm saves the new value; restored after`, async () => {
          const { sel, now, other } = await pick(id);
          await sel.selectOption(other);
          await popupButton(page, 'Confirm');
          await page.reload();
          expect.soft(await page.locator(`#rightMainContent select#${id}`).inputValue(), `${id}: saved`).toBe(other);
          await page.locator(`#rightMainContent select#${id}`).selectOption(now);
          await popupButton(page, 'Confirm');
          await page.reload();
          expect.soft(await page.locator(`#rightMainContent select#${id}`).inputValue(), `${id}: restored`).toBe(now);
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-053 (APH only). API Authentication enabled -> Client ID and Client Secret shown.
  test(
    'API Authentication enabled shows Client ID and Client Secret',
    testCase({ id: 'TC-COMP-053', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-053');
      requireUatChanges('enables API Authentication on TD-07 (disabled again after)');
      await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      const box = () => page.locator('#rightMainContent input[type=checkbox]#apiAuthenticationSettingCheckbox');
      const before = await box().isChecked();
      if (!before) { await box().click(); await popupButton(page, 'Confirm'); await page.reload(); }
      const id = await cd.valueOf('Client ID');
      const secret = await cd.valueOf('Client Secret');
      await cd.captureScreen(`API Authentication on: Client ID "${id}", Client Secret ${secret ? 'shown' : 'empty'}`);
      expect.soft(id, 'Client ID shown').not.toBe('');
      expect.soft(secret, 'Client Secret shown').not.toBe('');
      if (!before) { await box().click(); await popupButton(page, 'Confirm'); await page.reload(); }
    }
  );

  // Baseline TC-APH-BP-CMP-054 / TC-FB-BP-CMP-054. Edit Mobile App Settings: form + Cancel (read only); the save needs the
  // valid content validator .js (APH TD-15 / FB TD-14) - not in the project: human action.
  test(
    'Edit Mobile App Settings: payment description and content validator',
    testCase({ id: 'TC-COMP-054', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-054');
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      await test.step('Company Details > Edit Mobile App Settings: steps, both radios, content validation, Cancel / Submit', async () => {
        await page.locator('#rightMainContent a').filter({ hasText: /^\s*Edit Mobile App Settings\s*$/ }).first().click();
        await page.waitForURL(/editMobileAppSetting/, { timeout: 60_000 });
        const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        const want = ['Edit Mobile App Settings', 'Mobile App Settings', 'Review & Confirm', 'Complete', 'Enter Descriptions', 'This Is Optional', 'This Is Mandatory', 'I want to enable content validation', 'Cancel', 'Submit'];
        expect.soft(want.filter((w) => !text.includes(w)), 'labels missing from Edit Mobile App Settings').toEqual([]);
        for (const id of ['paymentDescConfigRadioOptional', 'paymentDescConfigRadioMandatory', 'descriptionValidatorRadioOption']) {
          await expect.soft(page.locator(`#${id}`), `#${id}`).toHaveCount(1);
        }
        await cd.captureScreen(`Edit Mobile App Settings of ${td07.businessName}`);
      });
      await test.step('Cancel: back to Company Details, nothing changed', async () => {
        await page.locator('#rightMainContent a').filter({ hasText: /^\s*Cancel\s*$/ }).first().click();
        await page.waitForURL(/viewDetails/, { timeout: 60_000 });
        await cd.captureScreen('After Cancel: Company Details');
      });
      if (test.info().errors.length) return;
      test.skip(true, 'Human action required: steps 1 and 3 (form, Cancel) checked; step 2 (Mandatory + content validation + upload the valid .js > Submit > Confirm) needs the valid content validator .js (APH TD-15 / FB TD-14), not in the project');
    }
  );

  // Baseline TC-FB-BP-CMP-055 (Fassbayar only). Edit Fasstap Setting pop-up: fields + Cancel (read only); saving needs
  // ADM_ALLOW_UAT_CHANGES (PIN, Rental 25.50, Remark 'QA test'; then invalid values rejected; original values restored).
  test(
    'Edit Fasstap Setting pop-up saves PIN, rental and remark',
    testCase({ id: 'TC-COMP-055', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-055');
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      const open = async () => {
        await page.locator('#rightMainContent a').filter({ hasText: /^\s*Edit Fasstap Setting\s*$/ }).first().click();
        await popup(page).locator('#rentalPerMonth').waitFor({ timeout: 20_000 });
      };
      let original = { pin: false, rental: '', remark: '' };
      await test.step('Open Edit Fasstap Setting: PIN, Rental Per MUID (maxlength 7), Remark (500 + counter), Cancel / Confirm', async () => {
        await open();
        const fr = popup(page);
        original = { pin: await fr.locator('#enableKernelOnBoardPin').isChecked(), rental: await fr.locator('#rentalPerMonth').inputValue(), remark: await fr.locator('#remarks').inputValue() };
        expect.soft(await fr.locator('#rentalPerMonth').getAttribute('maxlength'), 'Rental maxlength').toBe('7');
        expect.soft(await fr.locator('#remarks').getAttribute('maxlength'), 'Remark maxlength').toBe('500');
        expect.soft((await fr.locator('body').innerText()).replace(/\s+/g, ' '), 'pop-up labels').toMatch(/Fasstap Settings.*Enable PIN for Fasstap devices.*Rental Per MUID \(RM\).*Remark.*Max characters/);
        await cd.captureScreen(`Edit Fasstap Setting of ${td07.businessName}: PIN ${original.pin}, rental "${original.rental}", remark "${original.remark}"`);
      });
      await test.step('Cancel: pop-up closes without changes', async () => {
        await popupButton(page, 'Cancel');
        await open();
        const fr = popup(page);
        expect.soft(await fr.locator('#rentalPerMonth').inputValue(), 'Rental unchanged').toBe(original.rental);
        expect.soft(await fr.locator('#remarks').inputValue(), 'Remark unchanged').toBe(original.remark);
        await popupButton(page, 'Cancel');
      });
      if (test.info().errors.length) return;
      requireUatChanges('saves PIN / Rental 25.50 / Remark on TD-07, then restores the original Fasstap settings');
      const save = async (pin: boolean, rental: string, remark: string) => {
        await open();
        const fr = popup(page);
        await fr.locator('#enableKernelOnBoardPin').setChecked(pin);
        await fr.locator('#rentalPerMonth').fill(rental);
        await fr.locator('#remarks').fill(remark);
        await popupButton(page, 'Confirm', false);
        await page.waitForTimeout(2000);
      };
      await test.step('Tick PIN, Rental 25.50, Remark "QA test" > Confirm: details show them', async () => {
        await save(true, '25.50', 'QA test');
        await page.reload();
        const text = await cd.text();
        await cd.captureScreen('After Confirm: PIN, RM 25.50, remark');
        expect.soft(text, 'details show RM 25.50').toContain('25.50');
        expect.soft(text, 'details show the remark').toContain('QA test');
      });
      await test.step("Rental 10000, Remark with '#' > Confirm: rejected with the field errors", async () => {
        await save(true, '10000', 'QA #1');
        const errs = await popup(page).locator('[id$="Error"]').evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => (e.textContent ?? '').trim()));
        await cd.captureScreen(`Rental 10000 + '#': ${errs.join(' / ') || 'no error'}`);
        expect.soft(errs.length, 'field errors shown').toBeGreaterThan(0);
        await popupButton(page, 'Cancel').catch(() => {});
      });
      await test.step('Restore the original Fasstap settings', async () => {
        await page.reload();
        await save(original.pin, original.rental, original.remark);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-056 / TC-FB-BP-CMP-056. Test Data TD-06 (read only).
  test(
    'Quick action buttons open the company-scoped pages',
    testCase({ id: 'TC-COMP-056', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-056');
      const ref = referenceCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await cd.openFor(ref.mid);
      const page = cd.page;
      const mids = [...(await cd.text()).matchAll(/Merchant ID \(MID\)\s*:\s*(\d{10,15})/g)].map((m) => m[1]);
      const sameName = (t: string) => t.toLowerCase().includes(ref.businessName.toLowerCase());
      const cells = () => page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
      for (const button of ['View Mobile Users', 'View Readers', 'View Transactions', 'View Credit Settlements']) {
        await test.step(`${button}: opens ${ref.businessName}'s page (header), every row of that company`, async () => {
          await cd.openFor(ref.mid);
          await page.locator('#rightMainContent a').filter({ hasText: new RegExp(`^\\s*${button}\\s*$`) }).first().click();
          await page.waitForLoadState('load');
          const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
          const header = (text.match(/You are currently viewing (MID: ?\d+|Company: [^|]+?)(?= View| Switch| All|$)/) ?? ['', ''])[1];
          expect.soft(header.includes(ref.mid) || sameName(header), `${button}: header "${header}" = ${ref.businessName}`).toBe(true);
          const rows = await cells();
          if (button === 'View Readers') expect.soft(rows.filter((c) => !mids.some((m) => (c[3] ?? '').includes(m)) && !sameName(c[3] ?? '')).map((c) => `${c[0]}: ${c[3]}`), 'readers of another company').toEqual([]);
          if (button === 'View Credit Settlements') expect.soft(rows.filter((c) => !mids.some((m) => (c[4] ?? '').includes(m))).map((c) => `${c[2]}: ${c[4]}`), 'settlements of another company').toEqual([]);
          if (button === 'View Transactions' && rows.length) expect.soft(rows.filter((c) => !c.some((t) => mids.some((m) => t.includes(m)) || sameName(t))).length, 'transactions of another company').toBe(0);
          await cd.captureScreen(`${button}: header "${header}", ${rows.length} row(s) on page 1`);
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-057 / TC-FB-BP-CMP-057: from TD-06's Company Details, Switch Company (pop-up) > search TD-07's MID > open.
  test(
    'Switch Company finds and opens another company',
    testCase({ id: 'TC-COMP-057', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-057');
      const ref = referenceCompanyFor(ENV_NAME)!;
      const td07 = workingCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await cd.openFor(ref.mid);
      const page = cd.page;
      await openSwitchCompany(page);
      await test.step(`Search ${td07.mid} (TD-07) in the Switch Company pop-up and open the result`, async () => {
        await searchInSwitch(page, td07.mid);
        await cd.captureScreen(`Switch Company: results for ${td07.mid}`);
        await openSwitchResult(page, td07.mid);
      });
      await test.step(`Company Details of ${td07.businessName} (MID ${td07.mid}) open`, async () => {
        await page.waitForURL(/viewDetails/, { timeout: 60_000 }).catch(() => {});
        const text = await page.locator('#rightMainContent').innerText().then((t) => t.replace(/\s+/g, ' ')).catch(() => '');
        await cd.captureScreen(`After Switch Company: ${text.slice(0, 80)}`);
        expect.soft(text, `Company Details of TD-07 (MID ${td07.mid})`).toContain(`MID: ${td07.mid}`);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-058 / TC-FB-BP-CMP-058. Status History pop-up of TD-07.
  test(
    'Status History lists each status change with date, user, reason and description',
    testCase({ id: 'TC-COMP-058', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-058');
      const td07 = await openWorking({ loginPage, consolePage, homePage, cd });
      const page = cd.page;
      await page.locator('#rightMainContent a').filter({ hasText: /Status History/ }).first().click();
      const all = await popupText(page);
      // each row starts with "DD Mon YYYY / HH:MM:SS"; then "userId (ROLE)", Status, Reason + Description
      const body = all.replace(/^.*?Description\s*/, '');
      const rows = [...body.matchAll(/(\d{2} \w{3} \d{4} \/ \d{2}:\d{2}:\d{2}) (\S+ ?\([^)]*\)) (\S+) (.*?)(?= \d{2} \w{3} \d{4} \/ |$)/g)]
        .map((m) => [m[1], m[2], m[3], m[4].trim()]);
      const head = (all.match(/Date \/ Time.*?Description/) ?? [''])[0];
      await cd.captureScreen(`Status History of ${td07.businessName}: ${rows.length} row(s)`);
      const want = ['Date / Time', 'User ID(Role)', 'Status', 'Reason', 'Description'];
      expect.soft(flat(head), `columns (sheet: ${want.join(' | ')}; shown: ${head})`).toBe(flat(want.join('')));
      const when = (r: string[]) => { const m = (r[0] ?? '').match(/(\d{2} \w{3} \d{4}) \/ (\d{2}:\d{2}:\d{2})/); return m ? Date.parse(`${m[1]} ${m[2]}`) : NaN; };
      const times = rows.map(when);
      expect.soft(times.every((t, i) => i === 0 || t <= times[i - 1]), 'newest first').toBe(true);
      expect.soft(rows.filter((r) => !/^\S+\s*\(BANK USER\)$/.test(r[1] ?? '')).map((r) => r[1]), 'User ID(Role) = {userId}(BANK USER)').toEqual([]);
      expect.soft(rows.some((r) => /Registration/i.test(r[3] ?? '')), 'a Registration row').toBe(true);
      const suspended = rows.some((r) => /suspend/i.test(`${r[2]} ${r[3]}`));
      const reinstated = rows.some((r) => /reinstate/i.test(`${r[2]} ${r[3]}`));
      test.info().annotations.push({ type: 'info', description: `Status History of TD-07: ${rows.map((r) => r.join(' | ')).join(' ;; ')}` });
      if (test.info().errors.length) return;
      test.skip(!suspended || !reinstated, `Blocked: precondition not met - TD-07 ${td07.businessName} has no Suspended / Reinstate rows yet (sheet Test Data: "after a suspend/reinstate"); columns, order, user format and Registration row checked`);
    }
  );

  // Baseline TC-FB-BP-CMP-117 and TC-APH-BP-CMP-117 (APH added 7 Dec 2026, OQ-APH-34: SCR-CMP-S28 / FR-CMP-S28-001, copied from
  // Fassbayar FR-CMP-S11-001). Switch Company (Search Results) search box: blank, max length 50, valid search.
  test(
    'Switch Company search: blank, max length and a valid search',
    testCase({ id: 'TC-COMP-059', module: MODULE, priority: 'Low' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-059');
      const ref = referenceCompanyFor(ENV_NAME)!;
      const td07 = workingCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      await cd.openFor(ref.mid);
      const page = cd.page;
      await openSwitchCompany(page);
      const box = popup(page).locator('input[type=text]').first();
      await test.step('Search box: placeholder and maxlength 50 (Field Registry FR-CMP-S11-001)', async () => {
        expect.soft(await box.getAttribute('maxlength'), 'maxlength').toBe('50');
        const hint = (await box.getAttribute('placeholder')) || (await box.inputValue());
        test.info().annotations.push({ type: 'info', description: `Switch Company search box hint: "${hint}"` });
        expect.soft(hint, 'hint (placeholder or value)').toBe('MID / Name of Business / Authoriser');
      });
      await test.step('50 characters kept, a 51st blocked', async () => {
        await box.fill('');
        await box.pressSequentially('A'.repeat(51));
        const kept = (await box.inputValue()).length;
        await cd.captureScreen(`Switch Company search: 51 typed, ${kept} kept`);
        expect.soft(kept, 'search box keeps at most 50').toBeLessThanOrEqual(50);
      });
      await test.step('Blank > Search: behaviour recorded (no error page)', async () => {
        await box.fill('');
        await popupButton(page, 'Search', false);
        await page.waitForTimeout(3000);
        const text = (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ');
        test.info().annotations.push({ type: 'finding', description: `Switch Company blank search: "${text.slice(0, 200)}"` });
        await cd.captureScreen(`Switch Company blank search: "${text.slice(0, 80)}"`);
        expect.soft(/An error has occurred/i.test(text), 'no error page').toBe(false);
      });
      await test.step(`Valid search ${td07.mid}: TD-07 found`, async () => {
        await cd.openFor(ref.mid);
        await openSwitchCompany(page);
        await searchInSwitch(page, td07.mid);
        const text = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        await cd.captureScreen(`Switch Company search ${td07.mid}: results`);
        expect.soft(text.includes(td07.mid) || text.toLowerCase().includes(td07.businessName.toLowerCase()), `TD-07 in the results`).toBe(true);
      });
    }
  );
});
