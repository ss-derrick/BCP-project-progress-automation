import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { Timeouts } from '../../portals.config';

// System Portal - Manage Transactions > Reporting (/transaction/billingReport, Field Registry SCR-TXN-S04).
// SHARED: both portals have the screen in the Manage Transactions left panel (Fassbayar sheet TXN-018 tests it).
// Dry run 10 Dec 2026 (explore/scan/txnFbCases.scan.ts, Fassbayar): title "Reporting | Soft Space", heading
// "Reporting", and with no report the text "There is no billing report" (no table, no links). Read-only page.

export class BillingReportPage extends BasePage {
  readonly menuTab = this.page.locator('#topNavi a[href="/transaction"]');
  readonly link = this.page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Reporting\s*$/ }).first();
  readonly content = this.page.locator('#rightMainContent');
  readonly emptyMessage = this.content.getByText('There is no billing report', { exact: true });
  // a listed report: any link or table row in the content (none seen yet on UAT)
  readonly reportEntries: Locator = this.content.locator('table tr:has(td), a[href]');

  // Top menu "Manage Transactions" -> left panel "Reporting"
  async open(): Promise<void> {
    await this.menuTab.click();
    await this.page.waitForLoadState('domcontentloaded');
    await this.link.click();
    await expect(this.page).toHaveURL(/\/transaction\/billingReport/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
  }

  async isErrorPage(): Promise<boolean> {
    return /\/issue\//.test(this.page.url()) || /An error has occurred|Page not found|Internal Error/i.test(await this.content.innerText().catch(() => ''));
  }
}
