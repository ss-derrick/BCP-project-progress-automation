import { expect, type Locator } from '@playwright/test';
import { AdministratorPage } from './AdministratorPage';
import { Timeouts } from '../../portals.config';

// System Portal - Company Details > Edit Mobile App Settings (/company/editMobileAppSetting, APH SCR-CMP-S13,
// Fassbayar SCR-CMP-S16). SHARED by every portal. Scan explore/scan/reinstateMobileApp.scan.ts (30 Nov 2026):
//   steps Mobile App Settings > Review & Confirm > Complete | "Enter Descriptions": radios paymentDescMandate
//   (#paymentDescConfigRadioOptional checked / #paymentDescConfigRadioMandatory) | checkbox "I want to enable content
//   validation" (#descriptionValidatorRadioOption) -> Content Validator(.js) file box (#fakeupload + #realupload, Browse)
//   ticked without a .js file -> #javascError "Please upload a JavaScript file", stays on step 1
//   a non-.js file is dropped as soon as it is chosen (box emptied) -> "Please upload a valid JavaScript file"; a .js is kept,
//   but without the required method Submit stays on step 1 -> "Required method not found in Javascript file"
//   Cancel | Submit -> Review & Confirm (Back / Confirm #submitThis). Confirm SAVES: tests go to Review at most, then Back.
// No text inputs: no max length to test (the sheet's Max Length steps do not apply).

export const MOBILE_APP_STEPS = ['Mobile App Settings', 'Review & Confirm', 'Complete'];
export const MOBILE_APP_LABELS = ['Enter Descriptions', 'This Is Optional', 'This Is Mandatory', 'I want to enable content validation'];
export const MOBILE_APP_JS_ERROR = 'Please upload a JavaScript file';
export const MOBILE_APP_JS_TYPE_ERROR = 'Please upload a valid JavaScript file';
// A .js file without the method the portal requires (checked after Submit; the valid file is TD-15 JS_01, CMP-054)
export const MOBILE_APP_JS_METHOD_ERROR = 'Required method not found in Javascript file';

export class MobileAppSettingsPage extends AdministratorPage {
  protected override get menuPath(): string { return '/company'; }

  readonly optional = this.page.locator('#paymentDescConfigRadioOptional');
  readonly mandatory = this.page.locator('#paymentDescConfigRadioMandatory');
  readonly contentValidation = this.page.locator('#descriptionValidatorRadioOption');
  readonly fileName = this.page.locator('#fakeupload');
  readonly file = this.page.locator('#realupload');
  // Review & Confirm buttons of this form (Confirm = #submitThis); used by reviewShown() / backFromReview()
  override readonly confirmButton: Locator = this.page.locator('#submitThis').first();
  override readonly backButton: Locator = this.main.locator('a, button, input[type=button]').filter({ hasText: /^\s*Back\s*$/ }).first();

  // From Company Details: the "Edit Mobile App Settings" button
  async openFromDetails(): Promise<void> {
    await this.main.locator('a, button').filter({ hasText: /^\s*Edit Mobile App Settings\s*$/ }).first().click();
    await expect(this.page, 'Edit Mobile App Settings').toHaveURL(/\/company\/editMobileAppSetting/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
    await expect(this.optional).toBeAttached();
    await this.captureStep('Edit Mobile App Settings form');
  }

  async stepNames(): Promise<string[]> {
    return (await this.steps.allInnerTexts()).map((t) => t.replace(/^\s*\d+\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  // Labels, steps and defaults of the Field Registry (soft)
  async verifyDefaults(): Promise<void> {
    const text = (await this.main.innerText()).replace(/\s+/g, ' ');
    for (const l of MOBILE_APP_LABELS) expect.soft(text, `label "${l}"`).toContain(l);
    expect.soft(await this.stepNames(), 'steps').toEqual(MOBILE_APP_STEPS);
    await expect.soft(this.optional, '"This Is Optional" checked by default').toBeChecked();
    await expect.soft(this.mandatory, '"This Is Mandatory" not checked by default').not.toBeChecked();
    await expect.soft(this.contentValidation, 'content validation not ticked by default').not.toBeChecked();
    await expect.soft(this.main.locator('a, button').filter({ hasText: /^\s*Cancel\s*$/ }).first(), 'Cancel').toBeVisible();
  }

  // The message under the Content Validator box: #javascError (page check) or the box shown after Submit
  // ("Required method not found ..." comes back in another element under the box)
  async jsError(): Promise<string> {
    for (let i = 0; i < 6; i++) {
      const e = this.page.locator('#javascError:visible, #errorMsg:visible, .errorMsg:visible').first();
      if (await e.count()) return (await e.innerText()).replace(/\s+/g, ' ').trim();
      const known = this.main.getByText(/Required method not found|Please upload a (valid )?JavaScript file/i).first();
      if (await known.isVisible().catch(() => false)) return (await known.innerText()).replace(/\s+/g, ' ').trim();
      await this.page.waitForTimeout(500);
    }
    return '';
  }

  async tickContentValidation(): Promise<void> {
    if (!(await this.contentValidation.isChecked())) await this.contentValidation.check();
  }

  // A file in the Content Validator box (Browse); returns the file name the box keeps ('' = dropped by the page)
  async chooseFile(name: string, content: string, mimeType: string): Promise<string> {
    await this.file.setInputFiles({ name, mimeType, buffer: Buffer.from(content) });
    await this.page.waitForTimeout(300);
    await this.captureStep(`Content Validator: chose ${name}`);
    return (await this.fileName.inputValue().catch(() => '')).split(/[\\/]/).pop() ?? '';   // "C:\fakepath\x.js" -> "x.js"
  }

  // The Review text (what will be saved) while Review & Confirm is shown
  async reviewText(): Promise<string> {
    return (await this.main.innerText()).replace(/\s+/g, ' ');
  }
}
