import { expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { PORTAL_PROFILE, Timeouts } from '../../portals.config';
import type { HostProfile, PaymentTypeKey } from '../hosts';

// System Portal - Company Details (/company/viewDetails?itemid={id}), opened from All Companies:
// Quicklink "View Details" + Go. SHARED by every portal (Field Registry SCR-CMP-S12, both v1.1 sheets).
// MID Settings repeats one block per MID (FR-CMP-S12-033 .. 038):
//   "Merchant ID (MID) : <mid>  [DBA : ...]  Status : ...  Service Provider : ...  Payment Type : ...  Card Scheme : ..."
// The extra MID field comes from portals.config.ts form.midRowExtraFields
// (APH 'hostSwingPriority' -> "Host Swing Priority", Fassbayar 'dba' -> "DBA").
// Read-only: the page's buttons (Edit, Suspend, Reset Password ...) are never clicked.

// Payment type as the page writes it (form checkbox prefix -> label)
export const PAYMENT_TYPE_LABELS: Partial<Record<PaymentTypeKey, string>> = {
  retail: 'Retail', qr: 'QR', member: 'Member Info', ipp: 'IPP', fasspayWallet: 'Fasspay Wallet',
  myDebit: 'MyDebit', tpa: 'TPA', cashOut: 'Cash Out', preAuth: 'Pre Auth', amex: 'AMEX'
};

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

  // Text of one MID block: from its "Merchant ID (MID) : <mid>" to the next MID block (or the end)
  async midBlock(mid: string): Promise<string> {
    const text = (await this.main.innerText()).replace(/\s+/g, ' ');
    const blocks = text.split(/(?=Merchant ID \(MID\)\s*:)/);
    return blocks.find((b) => new RegExp(`^Merchant ID \\(MID\\)\\s*:\\s*${mid}\\b`).test(b)) ?? '';
  }

  // MID Settings shows this MID with the service provider, payment types and card schemes as entered,
  // plus the portal's extra MID field (APH Host Swing Priority, Fassbayar DBA). Soft: every difference is listed.
  async verifyMid(host: HostProfile, m: MidShown): Promise<void> {
    const block = await this.midBlock(m.mid);
    expect.soft(block, `Company Details: MID block "Merchant ID (MID) : ${m.mid}"`).not.toBe('');
    if (!block) return;
    expect.soft(block, `MID ${m.mid}: Service Provider`).toMatch(new RegExp(`Service Provider\\s*:\\s*${esc(host.name)}\\b`));
    const paymentType = block.match(/Payment Type\s*:\s*(.*?)(?=\s+(?:Card Scheme|Host Swing Priority|DBA|Status)\s*:|$)/)?.[1] ?? '';
    for (const type of m.paymentTypes) {
      expect.soft(paymentType, `MID ${m.mid}: Payment Type shows "${PAYMENT_TYPE_LABELS[type] ?? type}"`).toContain(PAYMENT_TYPE_LABELS[type] ?? type);
    }
    for (const scheme of m.cardSchemes) {
      expect.soft(block, `MID ${m.mid}: Card Scheme "${scheme}"`).toMatch(new RegExp(`Card Scheme\\s*:.*\\b${esc(scheme)}\\b`));
    }
    const extra = PORTAL_PROFILE.form.midRowExtraFields;
    if (extra.includes('hostSwingPriority')) {
      expect.soft(block, `MID ${m.mid}: Host Swing Priority`).toMatch(new RegExp(`Host Swing Priority\\s*:\\s*${m.hostSwingPriority}\\b`));
    }
    if (extra.includes('dba')) {
      expect.soft(block, `MID ${m.mid}: DBA`).toMatch(new RegExp(`DBA\\s*:\\s*${esc(m.dba)}`));
    }
    await this.scrollToElement(this.main.getByText(m.mid).first());
    await this.captureScreen(`Company Details - MID ${m.mid}`);
  }
}
