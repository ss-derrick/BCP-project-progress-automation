import { expect, test, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { PORTAL_PROFILE, Timeouts } from '../../portals.config';
import type { HostProfile, PaymentTypeKey } from '../hosts';

// System Portal - Company Details (/company/viewDetails?itemid={id}), opened from All Companies:
// Quicklink "View Details" + Go. SHARED by every portal (Field Registry SCR-CMP-S12, both v1.1 sheets).
// MID Settings repeats one block per MID. What the page really shows (scan 25 Nov 2026, both portals):
//   "Merchant ID (MID) : <mid>  [DBA : ... Fassbayar]  Status : ...  Service Provider : ...  Payment Type : ..."
// No Card Scheme / Host Swing Priority here (the sheets' FR-CMP-S04-033/034, S12-038 list them): those are
// read on Edit Company Details (EditCompanyPage.verifyMidRow).
// Read-only: the page's buttons are never clicked, except "Edit Company Details" (openEdit), which only
// opens the form; nothing is submitted from it.

// Payment type as the page writes it (form checkbox prefix -> label)
export const PAYMENT_TYPE_LABELS: Partial<Record<PaymentTypeKey, string>> = {
  retail: 'Retail', qr: 'QR', member: 'Member Info', ipp: 'IPP', fasspayWallet: 'Fasspay Wallet',
  myDebit: 'MyDebit', tpa: 'TPA', cashOut: 'Cash Out', preAuth: 'PreAuth', amex: 'AMEX',   // "PreAuth": as Company Details and Review write it (1 Dec 2026)
  duitNowQRStatic: 'DuitNow Static QR', superks: 'Superks', ndpsQr: 'NDPS Wallet'           // Fassbayar only (9 Dec 2026)
};

// ---------- Company Details screen content (CMP-045) ----------
// What BOTH portals show (APH Field Registry SCR-CMP-S04, Fassbayar SCR-CMP-S12, v1.1). Labels only this portal
// has, its MID-block labels, toggles, dropdowns and extra buttons: portals.config.ts companyScreens.
export const DETAILS_LABELS = [
  'Business Details', 'Business Name', 'Business Short Name', 'Business Registration Number (BRN)',
  'Business Registration Address', 'Postcode', 'City', 'Region / State', 'Business Contact No.',
  'Authoriser Details', 'User ID', 'Salutation', 'Name', 'Contact No.', 'Email Address',
  'Transactions Limit', 'Maximum Charged Amount per Transaction', 'Maximum Charged Amount per Day',
  'Maximum Charged Amount per Month', 'MID Settings',
  'Contactless Payment Support', 'Enable contactless payment acceptance',
  'Malaysian Chip Card Specification (MCCS)', 'Opt In (MyDebit Priority Selection)',
  'Mobile App Settings', 'Enter Descriptions', 'Content Validation',
  'Single Sign On (SSO)', 'Enable login via Single Sign On (SSO)', 'Company SSO Identifier',
  'Unattended Schedule Time', 'Application Identifier', 'Types of presented QR', 'Merchant Settings',
  'API Authentication Setting', 'Enable API Authentication Setting', 'Client ID', 'Client Secret'
];
// Labels of every MID block (the portal's own ones are added from companyScreens.detailsMidLabels)
export const DETAILS_MID_LABELS = ['Merchant ID (MID) :', 'Status :', 'Service Provider :', 'Payment Type :'];
export const DETAILS_BUTTONS = [
  'Switch Company', 'Edit Company Details', 'Status History >>', 'Edit Mobile App Settings',
  'View Mobile Users', 'View Readers', 'View Transactions', 'View Credit Settlements', 'Reset Password',
  'Schedule Force Settlements', 'Suspend Company Access', 'Suspend Authoriser'
];
// Unattended Schedule Time options (OPT_HOURS): 00:00 .. 23:00
export const DETAILS_HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);
// Existing issues: the button is there, its text differs from the sheet only in case / a leading "_".
// Reported as a finding, not failed (same as "Changed" on Review & Confirm, Kai Wen 24 Nov 2026).
// APH OQ-APH-05 (QA Lead 22 Nov): sheet "Retrigger FassBayar Sync"; portal "_Retrigger Fassbayar Sync",
// seen 25 Nov as "Retrigger Fassbayar Sync".
export const DETAILS_EXISTING_ISSUES: Record<string, string> = { 'Retrigger FassBayar Sync': 'OQ-APH-05' };
// Remark added to the failure when a button is MISSING (still a failure: the button is expected).
// Kai Wen 30 Nov 2026: Retrigger must be shown; it was missing on 30 Nov while Fassbayar UAT returned 503.
export const DETAILS_MISSING_BUTTON_REMARKS: Record<string, string> = {
  'Retrigger FassBayar Sync': 'Remark: expected on Company Details (Kai Wen 30 Nov); missing while Fassbayar UAT was down / company not synced'
};

// Text of a screen as one line: spaces, no-break spaces and line breaks become one space (\s covers all)
export const squash = (t: string) => t.replace(/\s+/g, ' ').trim();

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One MID as it was entered on Add a Company
export interface MidShown {
  mid: string;
  cardSchemes: string[];
  paymentTypes: PaymentTypeKey[];
  hostSwingPriority: number;
  dba: string;
}

export class CompanyDetailsPage extends BasePage {
  readonly main = this.page.locator('#rightMainContent');

  // From All Companies: search the MID, Quicklink "View Details", Go
  async openFor(mid: string): Promise<void> {
    await this.page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
    const row = this.page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
    await expect(row, `company with MID ${mid} on All Companies`).toBeVisible({ timeout: Timeouts.pageLoad });
    await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await this.page.waitForURL(/\/company\/viewDetails\?itemid=\d+/, { timeout: Timeouts.pageLoad });
    await expect(this.main.getByText('MID Settings').first()).toBeVisible();
    await this.captureScreen(`Company Details - ${mid}`);
  }

  // From All Companies by BUSINESS NAME (a MID number can belong to two companies, one per service provider: CMP-027)
  async openForCompany(businessName: string): Promise<void> {
    await this.page.goto(`/company/search?search=${encodeURIComponent(businessName)}`);
    const row = this.page.locator('#dataRow tr.dataListMid').filter({ hasText: businessName }).first();
    await expect(row, `company "${businessName}" on All Companies`).toBeVisible({ timeout: Timeouts.pageLoad });
    await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
    await this.page.waitForURL(/\/company\/viewDetails\?itemid=\d+/, { timeout: Timeouts.pageLoad });
    await expect(this.main.getByText('MID Settings').first()).toBeVisible();
    await this.captureScreen(`Company Details - ${businessName}`);
  }

  // "Status : Active" of one MID block ('' = not found)
  async midStatus(mid: string): Promise<string> {
    return ((await this.midBlock(mid)).match(/Status\s*:\s*(\S+)/) ?? [])[1] ?? '';
  }

  // Text of one MID block: from its "Merchant ID (MID) : <mid>" to the next MID block (or the end)
  async midBlock(mid: string): Promise<string> {
    const text = (await this.main.innerText()).replace(/\s+/g, ' ');
    const blocks = text.split(/(?=Merchant ID \(MID\)\s*:)/);
    return blocks.find((b) => new RegExp(`^Merchant ID \\(MID\\)\\s*:\\s*${mid}\\b`).test(b)) ?? '';
  }

  // MID Settings shows this MID with the service provider and payment types as entered (plus Fassbayar's DBA,
  // which the block shows). Card schemes / Host Swing Priority are not on this page: checked on Edit Company
  // Details instead (EditCompanyPage.verifyMidRow; Kai Wen 25 Nov 2026, CMP-009 option A). Soft checks.
  async verifyMid(host: HostProfile, m: MidShown): Promise<void> {
    const block = await this.midBlock(m.mid);
    expect.soft(block, `Company Details: MID block "Merchant ID (MID) : ${m.mid}"`).not.toBe('');
    if (!block) return;
    expect.soft(block, `MID ${m.mid}: Service Provider`).toMatch(new RegExp(`Service Provider\\s*:\\s*${esc(host.name)}\\b`));
    const paymentType = block.match(/Payment Type\s*:\s*(.*?)(?=\s+(?:Card Scheme|Host Swing Priority|DBA|Status)\s*:|$)/)?.[1] ?? '';
    for (const type of m.paymentTypes) {
      // spaces ignored: the portal writes "CashOut" / "PreAuth" (Review, Company Details; 1 Dec 2026)
      const label = PAYMENT_TYPE_LABELS[type] ?? type;
      expect.soft(paymentType.replace(/\s+/g, ''), `MID ${m.mid}: Payment Type shows "${label}"`).toContain(label.replace(/\s+/g, ''));
    }
    if (PORTAL_PROFILE.form.midRowExtraFields.includes('dba')) {
      expect.soft(block, `MID ${m.mid}: DBA`).toMatch(new RegExp(`DBA\\s*:\\s*${esc(m.dba)}`));
    }
    await this.scrollToElement(this.main.getByText(m.mid).first());
    await this.captureScreen(`Company Details - MID ${m.mid}`);
  }
  // ---------- screen content (CMP-045) / values read before Edit (CMP-060) ----------

  async text(): Promise<string> {
    return squash(await this.main.innerText());
  }

  // Value shown under a label on Company Details ("Business Name" -> "SS FP Test"): the text of the label's next
  // sibling element. '' = label not found.
  async valueOf(label: string): Promise<string> {
    return this.main.evaluate((root, wanted) => {
      // innerText: a label broken with <br> ("Maximum Charged Amount<br>per Day") reads with a space
      const norm = (t: string | null) => (t ?? '').replace(/\s+/g, ' ').trim();
      const all = Array.from(root.querySelectorAll('*')) as HTMLElement[];
      const el = all.find((e) => norm(e.innerText) === wanted && e.nextElementSibling
        && Array.from(e.children).every((c) => norm((c as HTMLElement).innerText) !== wanted));
      return el ? norm((el.nextElementSibling as HTMLElement).innerText) : '';
    }, label);
  }

  // Business Registration Address: both lines, as one line (the page shows line 2 under line 1)
  async address(): Promise<string> {
    return ((await this.text()).match(/Business Registration Address (.*?) Postcode /) ?? ['', ''])[1].trim();
  }

  // A button / link in the page body by its exact text
  button(text: string): Locator {
    return this.main.locator('a, button, input[type=button]').filter({ hasText: new RegExp(`^\\s*${esc(text)}\\s*$`) }).first();
  }

  // The button whose text equals `expected` ignoring case and a leading "_" (existing-issue check). null = none.
  async buttonLike(expected: string): Promise<{ locator: Locator; text: string } | null> {
    const loose = this.main.locator('a, button, input[type=button]').filter({ hasText: new RegExp(`^\\s*_?${esc(expected)}\\s*$`, 'i') }).first();
    if (!(await loose.count())) return null;
    return { locator: loose, text: squash(await loose.innerText()) };
  }

  // Checks a button: exact text, else an existing issue (finding), else a soft failure
  async expectButton(expected: string): Promise<void> {
    if (await this.button(expected).count()) {
      await expect.soft(this.button(expected), `button "${expected}"`).toBeVisible();
      return;
    }
    const like = await this.buttonLike(expected);
    const issue = DETAILS_EXISTING_ISSUES[expected];
    if (like && issue) {
      test.info().annotations.push({ type: 'finding', description:
        `Existing issue ${issue}: button shows "${like.text}" (expected "${expected}"); not failed until the portal is fixed` });
      return;
    }
    const remark = !like && DETAILS_MISSING_BUTTON_REMARKS[expected];
    expect.soft(like?.text ?? '(no such button)', `button "${expected}"${remark ? ` (${remark})` : ''}`).toBe(expected);
  }

  readonly editButton = this.main.locator('a').filter({ hasText: /^\s*Edit Company Details\s*$/ }).first();

  // Edit Company Details: opens /company/edit (the form only; nothing is submitted here)
  async openEdit(): Promise<void> {
    await this.editButton.click();
    await this.page.waitForURL(/\/company\/edit/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
    await expect(this.page.locator('#businessName')).toBeVisible();
  }
}
