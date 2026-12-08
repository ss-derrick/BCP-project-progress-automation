import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, type NewHostCompany } from '../../creation/hostCompanyData';
import type { HostProfile } from '../../hosts';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import { markedScreenshot } from '../../utils/screenMarks';

// SHARED file; the cases are linked to the Fassbayar sheet only (baseline TC-FB-BP-CMP-029 / 030, area 3.3 Add a
// Company - MID & host). !! Confirm CREATES real companies (TD-08: generated per run), as the other Add Company tests.
// Scan 8 Dec 2026 (explore/scan/ndpsPreAuth.scan.ts), MID row n:
//   Pre Auth (#preAuthCheckbox{n}) shows "Pre-auth Type": #preAuthTypeEnable{n} = Card Present Completion (CP),
//   #preAuthTypeDisable{n} = Card Not Present Completion (CNP, checked by default).
//   NDPS Wallet #ndpsQrCheckbox{n}: disabled for every provider except NDPS; ticking it shows the 11 schemes
//   #ndps<Name>Checkbox{n} (Boost, Grabpay, Tng, ShopeePay, Mcash, DuitNow, WeChatPay, Spayglobal, Setel, Mae, AlipayPlus).

const MODULE = 'Add a Company';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const hostOrSkip = (code: string): HostProfile => {
  const h = hostsFor().find((x) => x.code === code);
  test.skip(!h, `${code} is not a host of ${ENV_NAME} (portals.config.ts)`);
  return h!;
};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

async function shot(form: AddCompanyFormPage, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(form.page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}

// A chosen list left open after filling the MID row (the CVM setting list #cvmSettingMain0, 8 Dec 2026) covers the
// boxes below it (Pre-auth Type radios, NDPS schemes): close every open list first
async function closeOpenLists(form: AddCompanyFormPage): Promise<void> {
  for (let k = 0; k < 3 && await form.page.locator('#step1 .chosen-container.chosen-with-drop').count(); k++) {
    await form.page.keyboard.press('Escape');
    await form.page.locator('#step1 .chosen-container.chosen-with-drop input').first().press('Escape').catch(() => {});
    await form.page.mouse.click(5, 5);
    await form.page.waitForTimeout(300);
  }
}

// Submit -> no form message -> Review & Confirm; returns the review text
async function submitToReview(form: AddCompanyFormPage): Promise<string> {
  await form.submit();
  expect(await form.visibleMessages(), 'form messages after Submit').toEqual([]);
  return squash(await form.step2.innerText());
}
// The text of the MID's block on the Review step ("Merchant ID (MID) : <mid> ..." up to the next MID or section)
const reviewBlock = (review: string, mid: string) => (review.match(new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${esc(mid)}.*?(?=Merchant ID \\(MID\\)\\s*:|Contactless|$)`)) ?? [''])[0];

// Confirm (creates), All Companies lists it Active, Company Details MID block -> its text
async function confirmAndReadDetails(form: AddCompanyFormPage, cd: CompanyDetailsPage, data: NewHostCompany): Promise<string> {
  await form.confirm();
  await form.verifyListedActiveWithAllMids(data);
  await cd.openForCompany(data.business.businessName);
  return squash(await cd.midBlock(data.mid));
}

const PRE_AUTH_TYPES = [
  { label: 'Card Present Completion', radio: 'preAuthTypeEnable' },
  { label: 'Card Not Present Completion', radio: 'preAuthTypeDisable' }
] as const;
// "Pre-auth Type : <label>" (Field Registry FR-CMP-S02-051); exact, so CP never matches the CNP text
const preAuthShown = (text: string, label: string) => new RegExp(`Pre-?auth Type\\s*:\\s*${esc(label)}(?![A-Za-z])`, 'i').test(text);

// NDPS Wallet schemes ticked in step 2 (the sheet: "three schemes"): checkbox name part -> label shown
const NDPS_SCHEMES = [['Boost', 'Boost'], ['Tng', 'TNG'], ['DuitNow', 'DuitNow QR']] as const;

test.describe('Add a Company - Pre-auth Type and NDPS Wallet', () => {

  // Baseline TC-FB-BP-CMP-029 (HM-HLB-04): Pre-auth Type CP, then CNP, each saved and shown. !! CREATES 2 companies.
  test(
    'Pre-auth Type choice is saved (Card Present / Card Not Present Completion)',
    testCase({ id: 'TC-COMP-091', module: MODULE, priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-091');
      const HLB = hostOrSkip('HLB');
      test.setTimeout(15 * 60_000);
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      for (const [i, type] of PRE_AUTH_TYPES.entries()) {
        await test.step(`${i + 1}. HLB Pre Auth MID with "${type.label}" > Submit > Confirm: Review and Company Details show it`, async () => {
          const data: NewHostCompany = { ...createCompanyForHost(HLB), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['preAuth'] };   // HM-HLB-04
          await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
          await form.open();
          await form.fillCompany(data);
          const radio = form.midRow(0).locator(`#${type.radio}0`);
          await expect(radio, 'Pre-auth Type shown after ticking Pre Auth').toBeVisible();
          if (i === 0) expect.soft(await form.midRow(0).locator('#preAuthTypeDisable0').isChecked(), 'default: Card Not Present Completion').toBe(true);
          await closeOpenLists(form);
          await radio.check();
          await expect(radio, `Pre-auth Type "${type.label}" chosen`).toBeChecked();
          await shot(form, `MID ${data.mid} (Hong Leong Bank, Pre Auth): Pre-auth Type "${type.label}" chosen`);
          const review = reviewBlock(await submitToReview(form), data.mid);
          const onReview = preAuthShown(review, type.label);
          await shot(form, `Review & Confirm: ${onReview ? `Pre-auth Type : ${type.label}` : 'Pre-auth Type NOT shown as chosen'}`,
            onReview ? [] : [`Review shows "${(review.match(/Pre-?auth Type\s*:\s*[A-Za-z ]{0,40}/i) ?? ['no Pre-auth Type'])[0]}", expected "Pre-auth Type : ${type.label}"`]);
          expect.soft(onReview, `Review: "Pre-auth Type : ${type.label}"`).toBe(true);
          // Saved: Company Details has no Pre-auth Type (its MID block: MID, DBA, Status, Service Provider, Payment Type;
          // the Field Registry has "Pre-auth Type :" only on Add a Company, FR-CMP-S02-051). The saved choice is read
          // back from Edit Company Details (opened, never submitted), as card schemes are (scan 8 Dec 2026).
          const details = await confirmAndReadDetails(form, cd, data);
          if (!/Pre-?auth Type/i.test(details)) {
            test.info().annotations.push({ type: 'finding', description: 'Company Details does not show a MID\'s Pre-auth Type (only MID, DBA, Status, Service Provider, Payment Type); the saved value is checked on Edit Company Details' });
          } else {
            expect.soft(preAuthShown(details, type.label), `Company Details: "Pre-auth Type : ${type.label}"`).toBe(true);
          }
          await cd.openEdit();
          const saved = await form.page.locator(`#step1 #${type.radio}0`).isChecked().catch(() => false);
          await form.page.locator(`#step1 #${type.radio}0`).scrollIntoViewIfNeeded().catch(() => {});
          await shot(form, `Edit Company Details, MID ${data.mid}: Pre-auth Type ${saved ? `"${type.label}" saved` : 'NOT saved as chosen'}`,
            saved ? [] : [`Edit Company Details does not have "${type.label}" selected`]);
          expect.soft(saved, `saved: Edit Company Details has "${type.label}" selected`).toBe(true);
          test.info().annotations.push({ type: 'info', description: `Created ${data.business.businessName} (MID ${data.mid}, Pre-auth Type ${type.label})` });
        });
      }
    }
  );

  // Baseline TC-FB-BP-CMP-030 (HM-NDPS-01): NDPS Wallet disabled for UOB; on an NDPS MID it is enabled and the company
  // saves with three NDPS schemes. !! CREATES a company.
  test(
    'NDPS Wallet and its 11 QR schemes are only available on an NDPS MID',
    testCase({ id: 'TC-COMP-092', module: MODULE, priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage: cd }) => {
      inThisSheet('TC-COMP-092');
      const NDPS = hostOrSkip('NDPS');
      const UOB = hostOrSkip('UOB');
      test.setTimeout(10 * 60_000);
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();

      await test.step('1. Service Provider = UOB: NDPS Wallet is disabled', async () => {
        await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
        await form.open();
        await form.chooseHost(UOB, 0);
        const box = form.midRow(0).locator('[name="ndpsQrCheckbox0"]');
        const disabled = await box.isDisabled();
        await form.midRow(0).scrollIntoViewIfNeeded();
        await shot(form, `UOB: NDPS Wallet ${disabled ? 'disabled' : 'ENABLED'}`, disabled ? [] : ['NDPS Wallet is enabled for UOB']);
        expect.soft(disabled, 'UOB: NDPS Wallet disabled').toBe(true);
      });

      await test.step(`2. Service Provider = NDPS: NDPS Wallet enabled; tick it and ${NDPS_SCHEMES.map(([, l]) => l).join(', ')} > Submit > Confirm`, async () => {
        const data: NewHostCompany = { ...createCompanyForHost(NDPS), cardSchemes: [], paymentTypes: ['ndpsQr'] };   // HM-NDPS-01
        await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
        await form.open();
        await form.fillCompany(data);   // ticks NDPS Wallet (fails if it is disabled for NDPS)
        const row = form.midRow(0);
        const shownSchemes = await row.locator('input[name^="ndps"][name$="Checkbox0"]:not([name="ndpsQrCheckbox0"])').evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0).length);
        expect.soft(shownSchemes, 'NDPS Wallet ticked: its 11 QR schemes are shown').toBe(11);
        await closeOpenLists(form);
        for (const [key] of NDPS_SCHEMES) await row.locator(`[name="ndps${key}Checkbox0"]`).check();
        await row.scrollIntoViewIfNeeded();
        await shot(form, `NDPS MID ${data.mid}: NDPS Wallet ticked, ${shownSchemes} schemes shown; ${NDPS_SCHEMES.map(([, l]) => l).join(', ')} ticked`);
        const review = reviewBlock(await submitToReview(form), data.mid);
        const missingReview = ['NDPS', ...NDPS_SCHEMES.map(([, l]) => l)].filter((t) => !new RegExp(esc(t).replace(/\\ /g, '\\s*'), 'i').test(review));
        await shot(form, `Review & Confirm: ${missingReview.length ? `MISSING ${missingReview.join(', ')}` : 'NDPS Wallet and the 3 schemes shown'}`, missingReview.map((t) => `"${t}" not on the review`));
        expect.soft(missingReview, 'Review shows NDPS Wallet and the chosen schemes').toEqual([]);
        const details = await confirmAndReadDetails(form, cd, data);
        const missing = NDPS_SCHEMES.map(([, l]) => l).filter((t) => !new RegExp(esc(t).replace(/\\ /g, '\\s*'), 'i').test(details));
        await shot(form, `Company Details, MID ${data.mid}: ${missing.length ? `MISSING ${missing.join(', ')}` : 'the 3 NDPS schemes shown'}`, missing.map((t) => `"${t}" not shown on Company Details`));
        expect.soft(missing, 'company saved with the selected schemes (Company Details)').toEqual([]);
        test.info().annotations.push({ type: 'info', description: `Created ${data.business.businessName} (NDPS MID ${data.mid})` });
      });
    }
  );
});
