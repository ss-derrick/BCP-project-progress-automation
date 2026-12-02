import { expect, type Locator } from '@playwright/test';
import { CompanySummaryPage } from './CompanySummaryPage';
import { Timeouts } from '../../portals.config';

// System Portal - All Companies > Parent Company Summary (/company/parentCompanyListing).
// SHARED by every portal (APH Field Registry SCR-CMP-S19, Fassbayar SCR-CMP-S05, v1.1; scan 25 Nov 2026).
// Same search box, Status / Date filter and result table as Company Summary, so it reuses that page.
// Status options differ per portal: portals.config.ts companyScreens.parentStatuses (Fassbayar adds "Disabled").
//
// Row (tr.dataListMid): 0 Business Name | 1 Authoriser | 2 Status | 3 Merchant Type | 4 Created Date | 5 Quicklink [Go]

export const PARENT_SEARCH_HINT = 'Name of Business / Authoriser';
export const PARENT_SECTION = 'All Parent Companies';
export const PARENT_COLUMNS = ['Business Name', 'Authoriser', 'Status', 'Merchant Type', 'Created Date', 'Quicklink'];
export const PARENT_QUICKLINKS = ['View Details', 'Link Companies', 'Unlink Companies', 'Suspend Company Access'];
// "Only Master/HQ merchants listed" (CMP-079 expected result; Merchant Type options of Add a Parent Company)
export const PARENT_MERCHANT_TYPES = ['Master Merchant', 'HQ Merchant'];

export interface ParentRow { businessName: string; authoriser: string; status: string; merchantType: string; date: string }

export class ParentCompanySummaryPage extends CompanySummaryPage {

  // From any All Companies page: Quicklinks > Parent Company Summary. The left panel holds the link twice
  // (a hidden sub-menu copy first, scan 25 Nov 2026): click the visible one.
  async open(): Promise<void> {
    await this.page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Parent Company Summary\s*$/ }).first().click();
    await this.page.waitForLoadState('load');
    await expect(this.page).toHaveURL(/\/company\/parentCompanyListing/, { timeout: Timeouts.pageLoad });
    await expect(this.searchInput).toBeVisible();
    await this.captureScreen('All Companies - Parent Company Summary');
  }

  async readParentRow(row: Locator): Promise<ParentRow> {
    const c = (await row.locator('td').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    return { businessName: c[0] ?? '', authoriser: c[1] ?? '', status: c[2] ?? '', merchantType: c[3] ?? '', date: c[4] ?? '' };
  }

  // Parent Company Details (/company/viewParentCompanyDetails), opened by Quicklink View Details:
  // "Business Configurations > Merchant Type" value (scan 25 Nov 2026: label line, value on the next line)
  async detailsMerchantType(): Promise<string> {
    await expect(this.page).toHaveURL(/\/company\/viewParentCompanyDetails/, { timeout: Timeouts.pageLoad });
    const text = await this.main.innerText();
    return text.match(/Merchant Type\s*\n\s*([^\n]+)/)?.[1].trim() ?? '';
  }

  // Search box (Name of Business / Authoriser) -> /company/searchParent?search=<name> (scan 2 Dec 2026); the row of that
  // business name. Status shows in capitals there ("ACTIVE").
  async searchParent(businessName: string): Promise<Locator> {
    await this.scrollToElement(this.searchInput);
    await this.typeInto(this.searchInput, businessName);
    await this.searchButton.click();
    await this.page.waitForURL(/\/company\/searchParent\?search=/, { timeout: Timeouts.pageLoad });
    // names made by the tests carry a timestamp, so the text is unique
    const row = this.rows.filter({ hasText: businessName }).first();
    await expect(row, `parent company "${businessName}" on Parent Company Summary`).toBeVisible({ timeout: Timeouts.pageLoad });
    await this.captureScreen(`Parent Company Summary - search ${businessName}`);
    return row;
  }

  // Every row on the page shown (first page of the list)
  async readParentRows(): Promise<ParentRow[]> {
    const out: ParentRow[] = [];
    for (let i = 0; i < await this.rows.count(); i++) out.push(await this.readParentRow(this.rows.nth(i)));
    return out;
  }
}
