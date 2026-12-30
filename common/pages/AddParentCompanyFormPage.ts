import { expect, type Locator } from '@playwright/test';
import { AddCompanyFormPage } from './AddCompanyFormPage';
import { Timeouts } from '../../portals.config';
import type { NewParentCompany, MerchantType } from '../creation/parentCompanyData';

// System Portal - All Companies > Quicklinks > "Add a Parent Company" (/company/registerMasterMerchant).
// SHARED by every portal (APH SCR-CMP-S20; dry run 2 Dec 2026, explore/scan/addParentCompany.scan.ts, both portals):
//   Business Details + Authoriser Details as on Add a Company (same ids: reuses its fill helpers),
//   Merchant Type radios name="merchantType" value "Master Merchant" (default) / "HQ Merchant", no MID section.
//   Fassbayar also has SST, TIN and an SSO tick box (optional: left empty).
//   Submit (a#1) validates on the page, then asks the server POST /company/checkParentMerchantItemsAvailability
//   (a taken business name -> "Duplicated. Not Available"); Review & Confirm slides in; Back (a#2); Confirm (#submitThis)
//   CREATES the parent company.
// Field messages: #<field>Error, e.g. #cityError "Please enter valid City", #contactError "Please enter valid Contact".

export const PARENT_FORM_URL = /\/company\/registerMasterMerchant/;
export const PARENT_DUPLICATE_NAME = 'Duplicated. Not Available';

export class AddParentCompanyFormPage extends AddCompanyFormPage {

  readonly parentQuicklink = this.page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Add a Parent Company\s*$/ }).first();
  readonly parentSubmit = this.page.locator('#rightMainContent [id="1"]:visible').first();
  readonly parentBack = this.page.locator('#rightMainContent [id="2"]:visible').first();

  // From any All Companies page (Quicklinks panel). A click lost while the list loads is clicked again.
  override async open(): Promise<void> {
    await this.page.waitForLoadState('load');
    await expect(async () => {
      if (!PARENT_FORM_URL.test(this.page.url())) await this.parentQuicklink.click();
      await expect(this.page).toHaveURL(PARENT_FORM_URL, { timeout: 10_000 });
    }, 'Quicklinks > Add a Parent Company opens /company/registerMasterMerchant').toPass({ timeout: 45_000 });
    await expect(this.page.locator('#businessName')).toBeVisible();
    await this.captureScreen('Add a Parent Company - empty form');
  }

  // A fresh, empty form (between validation runs: nothing kept from the run before)
  async openFresh(): Promise<void> {
    await this.page.goto('/company/registerMasterMerchant', { waitUntil: 'domcontentloaded', timeout: Timeouts.pageLoad });
    await expect(this.page.locator('#businessName')).toBeVisible();
  }

  merchantTypeRadio(type: MerchantType): Locator {
    return this.page.locator(`input[name="merchantType"][value="${type}"]`);
  }

  async fillParent(d: NewParentCompany): Promise<void> {
    await this.fillBusinessDetails(d.business);
    await this.fillAuthoriserDetails(d.authoriser);
    await this.merchantTypeRadio(d.merchantType).check();
    await this.captureScreen(`Add a Parent Company - filled (${d.merchantType})`);
  }

  // Replace one field's value like a user (clear, type, Tab); returns what the box really holds (maxlength cuts it)
  async setField(id: string, value: string): Promise<string> {
    const box = this.page.locator(`#${id}`);
    await box.fill('');
    await box.pressSequentially(value, { delay: 20 });
    await box.press('Tab');
    return box.inputValue();
  }

  // Field messages shown now ("Please enter valid City", "Duplicated. Not Available"), page order
  async fieldErrors(): Promise<string[]> {
    return this.page.locator('#rightMainContent [id$="Error"]').evaluateAll((els) => els
      .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean));
  }

  // Visible field messages by error element id ({ cityError: 'Please enter valid City', ... }), CMP-108 / 109
  async errorsById(): Promise<Record<string, string>> {
    return this.page.locator('#rightMainContent [id$="Error"]').evaluateAll((els) => Object.fromEntries(els
      .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
      .map((e) => [e.id, (e.textContent ?? '').replace(/\s+/g, ' ').trim()]).filter(([, t]) => t)));
  }

  // The message of one error element ('' = none shown)
  async errorText(errorId: string): Promise<string> {
    return (await this.errorsById())[errorId] ?? '';
  }

  // Review & Confirm in view (the slider moved Confirm on screen)
  async reviewOpened(): Promise<boolean> {
    return this.confirmButton.evaluate((b) => {
      const r = b.getBoundingClientRect();
      return (b as HTMLElement).offsetWidth > 0 && r.left >= 0 && r.right <= window.innerWidth;
    }).catch(() => false);
  }

  // Submit; the answer is either field messages (page or server check) or Review & Confirm. Creates nothing.
  async submitParent(): Promise<{ review: boolean; errors: string[] }> {
    await this.scrollToElement(this.parentSubmit);
    await this.parentSubmit.click();
    let result = { review: false, errors: [] as string[] };
    const answered = async () => {
      result = { review: await this.reviewOpened(), errors: await this.fieldErrors() };
      return result.review || result.errors.length > 0;
    };
    // TC-COMP-511 timed out here in 3 full runs in a row (28-30 Dec 2026) and passed every rerun: the portal is slower
    // during a full run, or the click did not reach the page. No answer in 20 s -> Submit once more (it creates
    // nothing), then wait up to 60 s.
    await expect.poll(answered, { timeout: 20_000 }).toBe(true).catch(async () => {
      if (!(await answered())) await this.parentSubmit.click({ timeout: 10_000 }).catch(() => undefined);
    });
    await expect.poll(answered, { message: 'Submit answered: field messages or Review & Confirm', timeout: 60_000 }).toBe(true);
    await this.page.waitForTimeout(500);
    result = { review: await this.reviewOpened(), errors: await this.fieldErrors() };
    return result;
  }

  // Review & Confirm text (Business Details .. Merchant Type), whitespace folded
  async reviewText(): Promise<string> {
    const text = (await this.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
    return text.slice(text.lastIndexOf('Business Details'));
  }

  async backToForm(): Promise<void> {
    await this.parentBack.click();
    await expect.poll(() => this.reviewOpened(), { message: 'Back: Review & Confirm slides away', timeout: 10_000 }).toBe(false);
  }

  // Confirm = CREATES the parent company. Its Complete page is captured (the dry run never confirmed, so its text is
  // not asserted here: the test checks the result on Parent Company Summary / View Details instead).
  async confirmParent(name: string): Promise<void> {
    await this.confirmButton.click();
    await this.page.waitForLoadState('load', { timeout: Timeouts.pageLoad });
    await this.page.waitForTimeout(2_000);
    await this.captureScreen(`Complete - ${name}`);
  }
}
