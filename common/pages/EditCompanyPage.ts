import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { squash } from './CompanyDetailsPage';

// System Portal - Edit Company Details (/company/edit), opened from Company Details > "Edit Company Details".
// SHARED by every portal (APH Field Registry SCR-CMP-S05, Fassbayar SCR-CMP-S15, v1.1; scan 25 Nov 2026).
// Fields only one portal has (Fassbayar SST / TIN / bank / references / DBA, APH Host Swing Priority):
// portals.config.ts companyScreens.editFields.
// 3-step slider like Add a Company: #step1 form -> Submit -> review -> Confirm = SAVES. CMP-060 only reads step 1.

// Fields both portals have: name -> maxlength (Field Registry "Max Length (HTML)")
export const EDIT_FIELDS: Record<string, number> = {
  businessName: 50, businessShortName: 25, businessRegistrationNo: 30, address1: 250, address2: 250,
  postcode: 5, city: 15, businessContact: 20, fullName: 50, contact_prefix: 3, contact_body: 8, email: 50,
  maxAmountPerTransac: 9, maxAmountPerDay: 9, maxAmountPerMonth: 9
};
export const EDIT_SELECTS = ['state', 'salutation'];

// Pre-filled value -> the Company Details label showing the saved value (any portal; a field the
// portal does not have is not checked). Address, contact and limits are compared in the test.
export const EDIT_SAVED_LABELS: Record<string, string> = {
  businessName: 'Business Name', businessShortName: 'Business Short Name',
  businessRegistrationNo: 'Business Registration Number (BRN)', postcode: 'Postcode', city: 'City',
  state: 'Region / State', businessContact: 'Business Contact No.', salutation: 'Salutation', fullName: 'Name',
  email: 'Email Address',
  businessSST: 'Sales and Services Tax (SST)', businessTIN: 'Tax Identification Number (TIN)',
  businessBankName: 'Business Bank Name', businessBankAccountNo: 'Business Bank Account No.',
  businessBankAccountHolderName: 'Business Bank Account Holder Name', merchantCategoryCode: 'Merchant Category Code (MCC)',
  specialField1Value: 'Reference 1', specialField2Value: 'Reference 2', specialField3Value: 'Reference 3',
  specialField4Value: 'Reference 4', specialField5Value: 'Reference 5'
};
export const EDIT_LIMITS = ['maxAmountPerTransac', 'maxAmountPerDay', 'maxAmountPerMonth'];

export class EditCompanyPage extends BasePage {
  readonly form = this.page.locator('#step1');
  readonly submitButton = this.page.locator('a[id="1"].next');

  field(name: string): Locator {
    return this.form.locator(`[name="${name}"]`).first();
  }

  // Shown value: a box's text, a dropdown's chosen option ('' = no such field)
  async value(name: string): Promise<string> {
    const f = this.field(name);
    if (!(await f.count())) return '';
    return squash(await f.evaluate((e) => e.tagName === 'SELECT'
      ? ((e as HTMLSelectElement).selectedOptions[0]?.textContent ?? '') : (e as HTMLInputElement).value));
  }

  // MID number of existing MID row n, as text ("Merchant ID (MID) : 202610011060002")
  async midText(n = 0): Promise<string> {
    const text = squash(await this.form.innerText());
    return [...text.matchAll(/Merchant ID \(MID\)\s*:\s*(\d+)/g)][n]?.[1] ?? '';
  }

  // Row number of an existing MID on the form (order of "Merchant ID (MID) : ..." on step 1). -1 = not shown.
  async midRowIndex(mid: string): Promise<number> {
    const text = squash(await this.form.innerText());
    return [...text.matchAll(/Merchant ID \(MID\)\s*:\s*(\d+)/g)].map((m) => m[1]).indexOf(mid);
  }

  // What Company Details does not show, read on this form (CMP-009 "card schemes as entered, plus DBA / Host
  // Swing Priority where the form has them"; Kai Wen 25 Nov 2026, option A). Only read, never saved. Soft checks.
  //   card schemes   = the chosen options of select cardScheme<n> (none for a MID entered without one)
  //   APH            = Host Swing Priority box hostSwingPriority<n>, only where the form has one (Retail ticked)
  //   Fassbayar      = DBA box dba<n>
  //   QR schemes     = with m.qrSchemes: exactly those QR boxes ticked ("<key>QRCheckbox<n>", baseline CMP-019)
  async verifyMidRow(m: { mid: string; cardSchemes: string[]; paymentTypes: string[]; hostSwingPriority: number; dba: string;
    qrSchemes?: string[] }, extraFields: string[]): Promise<void> {
    const n = await this.midRowIndex(m.mid);
    expect.soft(n, `Edit Company Details: MID ${m.mid} listed in MID Settings`).toBeGreaterThanOrEqual(0);
    if (n < 0) return;
    const chosen = await this.form.locator(`select[name="cardScheme${n}"]`).evaluate((s) =>
      Array.from((s as HTMLSelectElement).selectedOptions).map((o) => (o.textContent ?? '').trim())).catch(() => [] as string[]);
    expect.soft([...chosen].sort(), `MID ${m.mid}: card schemes as entered`).toEqual([...m.cardSchemes].sort());
    if (extraFields.includes('hostSwingPriority')) {
      const box = this.form.locator(`[name="hostSwingPriority${n}"]`);
      if (m.paymentTypes.includes('retail')) {
        await expect.soft(box, `MID ${m.mid}: Host Swing Priority ${m.hostSwingPriority}`).toHaveValue(String(m.hostSwingPriority));
      } else {
        await expect.soft(box, `MID ${m.mid}: no Host Swing Priority (no Retail on this MID)`).toBeHidden();
      }
    }
    if (extraFields.includes('dba')) {
      await expect.soft(this.form.locator(`[name="dba${n}"]`), `MID ${m.mid}: DBA "${m.dba}"`).toHaveValue(m.dba);
    }
    if (m.qrSchemes) {
      const ticked = await this.form.locator(`input[type=checkbox][id$="QRCheckbox${n}"]:checked`).evaluateAll((bs) =>
        bs.map((b) => b.id.replace(/QRCheckbox\d+$/, '')));
      expect.soft([...ticked].sort(), `MID ${m.mid}: QR schemes as entered`).toEqual([...m.qrSchemes].sort());
    }
    await this.form.locator(`select[name="cardScheme${n}"]`).locator('xpath=..').scrollIntoViewIfNeeded().catch(() => {});
    await this.captureScreen(`Edit Company Details - MID ${m.mid} (card schemes, ${extraFields.join(' / ')})`);
  }

  // Existing MID row n: its MID cannot be typed (no MID box), status and card scheme can be changed
  async expectExistingMidRow(n = 0): Promise<void> {
    await expect.soft(this.form.locator(`input[name="mid${n}"]:visible`), `MID row ${n}: MID number read-only (no input box)`).toHaveCount(0);
    for (const id of [`midStatusEnable${n}`, `midStatusDisable${n}`]) {
      await expect.soft(this.form.locator(`#${id}`), `MID row ${n}: status ${id} editable`).toBeEnabled();
    }
    await expect.soft(this.form.locator(`select[name="cardScheme${n}"]`), `MID row ${n}: Card Scheme editable`).toBeEnabled();
  }
}
