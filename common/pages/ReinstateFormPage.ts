import { expect, type Locator } from '@playwright/test';
import { AdministratorPage, portalDate } from './AdministratorPage';
import { Timeouts } from '../../portals.config';
import { stopBeforeSaving } from '../utils/uatChanges';

// System Portal - All Companies > Reinstate Company Access (/company/activate, APH SCR-CMP-S09, Fassbayar S22)
// and Reinstate Authoriser (/company/activateAuthorizer, APH SCR-CMP-S11, Fassbayar S24). SHARED by every portal.
// Both forms are the same (scan explore/scan/reinstateMobileApp.scan.ts, 30 Nov 2026):
//   steps Details > Complete | Effective Date <today> | Reason (select: Reinstate only) | Remarks (textarea #remarks,
//   maxlength 250, onkeyup limitText -> countdown) | countdown (read-only, 250) | Submit (#submit)
//   blank remarks -> #remarksError "Please enter a short description" (page check validateInput1)
// Submit with VALID remarks REINSTATES the company / authoriser: tests only submit invalid (blank) remarks, which the
// page rejects before anything is sent. Remarks of only spaces pass the page check, so they are checked with the
// page's own validateInput1() (validateWithoutSubmit) and never submitted.
// Reuses the form helpers of AdministratorPage (input, options, selected, remaining, fillCounted, error, captureStep).
//
// Since 30 Nov 2026 also the two SUSPEND forms (same layout; scan explore/scan/companyStatusAuthoriser.scan.ts):
//   Suspend Company Access (/company/suspend, APH SCR-CMP-S08, Fassbayar S21), Suspend Authoriser
//   (/company/suspendAuthorizer, APH S10, Fassbayar S23), opened from Company Details (a form POST).
//   Reason: both sheets expect High Risk / Others (default High Risk) and Others only (OQ-APH-23: "Resigned" removed;
//   APH UAT still shows Resigned / Others on 30 Nov). The Suspend forms have NO validateInput1() page check, so a
//   blank Submit reaches the server: only in tests allowed to change UAT data, on the suspend test company.

export const REINSTATE_STEPS = ['Details', 'Complete'];
export const REINSTATE_REASONS = ['Reinstate'];
export const REINSTATE_REMARKS_MAX = 250;
export const REINSTATE_REMARKS_ERROR = 'Please enter a short description';

export type ReinstateForm = 'Reinstate Company Access' | 'Reinstate Authoriser';
export type SuspendForm = 'Suspend Company Access' | 'Suspend Authoriser';
export type StatusForm = ReinstateForm | SuspendForm;
// Field Registry (both sheets): OPT_REASON_COMPANY_SUSPEND / OPT_REASON_USER_SUSPEND
export const SUSPEND_REASONS: Record<SuspendForm, string[]> = {
  'Suspend Company Access': ['High Risk', 'Others'],
  // Kai Wen 15 Dec 2026 (CMP-094 review): follow the portal, not the sheet's "Others" only. Both portals offer
  // Resigned / Others with Resigned selected (APH 14 Dec, Fassbayar 11 Dec runs).
  'Suspend Authoriser': ['Resigned', 'Others']
};
const isSuspend = (form: StatusForm): form is SuspendForm => form.startsWith('Suspend');
const FORM_URL: Record<StatusForm, RegExp> = {
  'Reinstate Company Access': /\/company\/activate(\?|$)/,
  'Reinstate Authoriser': /\/company\/activateAuthorizer/,
  'Suspend Company Access': /\/company\/suspend(\?|$)/,
  'Suspend Authoriser': /\/company\/suspendAuthorizer/
};

export class ReinstateFormPage extends AdministratorPage {
  protected override get menuPath(): string { return '/company'; }

  readonly remarks = this.main.locator('#remarks');
  // The form's own Submit (inside #rightMainContent, visible): the page header also has a hidden "Submit" button,
  // which page-wide '#submit' could pick (30 Nov 2026, Suspend forms: click timed out on it)
  readonly submitButton = this.main.locator('#submit:visible, a:visible, button:visible, input[type=submit]:visible')
    .filter({ hasText: /^\s*Submit\s*$/ }).or(this.main.locator('#submit:visible')).first();

  // The form is open: its address, section title and the steps
  async expectOpened(form: StatusForm): Promise<void> {
    await expect(this.page, `${form} form`).toHaveURL(FORM_URL[form], { timeout: Timeouts.pageLoad });
    await expect(this.main.getByText(form, { exact: true }).first(), `section "${form}"`).toBeVisible();
    await this.captureStep(`${form} form`);
  }

  async stepNames(): Promise<string[]> {
    return (await this.steps.allInnerTexts()).map((t) => t.replace(/^\s*\d+\s*/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  // "You are currently viewing MID: ... Suspended": the company's status shown above the form
  async headerText(): Promise<string> {
    return (await this.main.innerText()).replace(/\s+/g, ' ').slice(0, 200);
  }

  // Field checks against the Field Registry (soft): Effective Date today, Reason options / default, maxlength, counter
  async verifyFields(form: StatusForm = 'Reinstate Company Access'): Promise<void> {
    const reasons = isSuspend(form) ? SUSPEND_REASONS[form] : REINSTATE_REASONS;
    const text = (await this.main.innerText()).replace(/\s+/g, ' ');
    expect.soft(text, `Effective Date ${portalDate()}`).toContain(`Effective Date ${portalDate()}`);
    expect.soft(await this.stepNames(), 'steps').toEqual(REINSTATE_STEPS);
    expect.soft(await this.options('reason'), 'Reason options').toEqual(reasons);
    expect.soft(await this.selected('reason'), 'Reason default').toBe(reasons[0]);
    expect.soft(await this.remarks.getAttribute('maxlength'), 'Remarks maxlength').toBe(String(REINSTATE_REMARKS_MAX));
    expect.soft(await this.remaining(), 'characters remaining (empty remarks)').toBe(String(REINSTATE_REMARKS_MAX));
    await expect.soft(this.input('countdown'), 'counter is read-only').not.toBeEditable();
  }

  // Types into Remarks the way a user does (the counter updates on key up); returns [value length, counter]
  async typeRemarks(text: string): Promise<[number, string]> {
    await this.fillCounted('remarks', text);
    return [(await this.remarks.inputValue()).length, await this.remaining()];
  }

  // REAL Submit with blank remarks: the page must stop it with the remarks error and stay on the form
  async submitBlank(form: StatusForm): Promise<{ error: string; stayed: boolean }> {
    await this.fillCounted('remarks', '');
    await this.submitButton.click({ timeout: Timeouts.pageLoad });   // the form post can take > 15 s (30 Nov)
    await this.page.waitForLoadState('load').catch(() => {});
    await this.page.waitForTimeout(800);
    const err = this.error('remarksError');
    const error = (await err.isVisible().catch(() => false)) ? (await err.innerText()).replace(/\s+/g, ' ').trim() : '';
    const stayed = FORM_URL[form].test(this.page.url()) && !(await this.stepIsCurrent('Complete'));
    await this.captureStep(`${form}: Submit with blank remarks -> ${error || 'no error shown'}`);
    return { error, stayed };
  }

  private async stepIsCurrent(name: string): Promise<boolean> {
    return this.main.locator('#steps li.current, #steps li.active, #steps li.selected').filter({ hasText: name }).count().then((n) => n > 0).catch(() => false);
  }

  // Remarks of only spaces: the page's own check (never submitted, it would reinstate when it passes)
  async spacesPassPageCheck(): Promise<boolean> {
    await this.fillCounted('remarks', '   ');
    const ok = await this.validateWithoutSubmit();
    await this.captureStep(`Remarks of only spaces: page check ${ok ? 'passes' : 'rejects'} (not submitted)`);
    await this.fillCounted('remarks', '');
    return ok;
  }

  // Company Details of a company by name (parent: Parent Company Summary search), Quicklink View Details
  async openCompanyDetails(businessName: string, parent: boolean): Promise<void> {
    await this.page.goto(`/company/${parent ? 'searchParent' : 'search'}?search=${encodeURIComponent(businessName)}`);
    const row = this.rows.filter({ hasText: businessName }).first();
    await expect(row, `${parent ? 'parent company' : 'company'} "${businessName}" listed`).toBeVisible({ timeout: Timeouts.pageLoad });
    await this.quicklinkGo(row, 'View Details');
    await expect(this.page).toHaveURL(parent ? /viewParentCompanyDetails/ : /\/company\/viewDetails/, { timeout: Timeouts.pageLoad });
  }

  // From Company Details: the form's button (a form POST), then the form is open
  async openForm(form: StatusForm): Promise<void> {
    await this.formButton(form).click();
    await this.remarks.waitFor({ state: 'visible', timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
    await this.expectOpened(form);
  }

  // SAVES: choose the reason, type the remarks, Submit (only in tests allowed to change UAT data).
  // Preview (ADM_PREVIEW_CHANGES=true): screenshot, then the test stops before Submit.
  async submitWith(form: StatusForm, reason: string, remarks: string): Promise<string> {
    await this.input('reason').selectOption({ label: reason });
    await this.fillCounted('remarks', remarks);
    await stopBeforeSaving(this, `${form} Submit (${reason})`);
    await this.submitButton.click({ timeout: Timeouts.pageLoad });   // the form post can take > 15 s (30 Nov)
    await this.page.waitForLoadState('load');
    await this.page.waitForTimeout(800);
    const text = (await this.main.innerText()).replace(/\s+/g, ' ').trim();
    await this.captureStep(`${form}: Submit (${reason}) -> ${text.slice(0, 80)}`);
    return text;
  }

  // Company / parent details page: the button that opens the form
  formButton(form: StatusForm): Locator {
    return this.main.locator('a, button').filter({ hasText: new RegExp(`^\\s*${form.replace('Authoriser', 'Authori[sz]er')}\\s*$`) }).first();
  }
}
