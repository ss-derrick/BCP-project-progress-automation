import { Locator, expect } from '@playwright/test';
import { AdministratorPage } from './AdministratorPage';
import { Timeouts } from '../../portals.config';

// System Portal - All Companies > Company Summary (/company/list) and its
// search results (/company/search?search=...). SHARED by every portal: same
// search box and result table on APH and Fassbayar (APH explored 17 Nov 2026,
// Fassbayar team's explore-dumps/11-search-results).
//
// Result table #dataRow, one tr.dataListMid per company:
//   0 MID(s) + "(Business Name)" | 1 Authoriser | 2 Status | 3 Date | 4 Quicklink [Go]

export interface CompanyRow {
  mids: string[];         // every MID shown, e.g. ['000452839489382-ACS', '800389283402930-FP']
  businessName: string;   // text in brackets under the MIDs
  authoriser: string;
  status: string;         // 'ACTIVE' / 'Suspended' (the portal mixes the case)
  date: string;
}

// Expected screen content, from the baseline sheets' Field Registry (SCR-CMP-S01, v1.1, 24 Nov 2026).
// Same on both portals, except the export buttons and the Status options (portals.config.ts companySummary:
// Fassbayar adds "Export SSO List" and status "Disabled").
export const COMPANY_SEARCH_HINT = 'MID / Name of Business / Authoriser';
export const COMPANY_COLUMNS = ['MID(Business Name)', 'Authoriser', 'Status', 'Created Date', 'Quicklink'];
// Quicklink of an ACTIVE company, in this order (a suspended one shows Reinstate instead of Suspend)
export const COMPANY_QUICKLINKS = ['View Details', 'View Mobile Users', 'View Readers', 'View Transactions',
  'View Credit Settlements', 'Suspend Company Access'];
// A SUSPENDED company: Reinstate instead of Suspend (FR-CMP-S01-017, e.g. 112233445566778-HLB on Fassbayar)
export const COMPANY_QUICKLINKS_SUSPENDED = [...COMPANY_QUICKLINKS.slice(0, -1), 'Reinstate Company Access'];
// Section and filter labels (FR-CMP-S01-003 .. 006)
export const COMPANY_SECTION = 'All Companies';
export const COMPANY_FILTER_LABELS: Record<string, string> = { status: 'Status', from: 'Date' };

// Since 24 Nov 2026 it reuses the list helpers of AdministratorPage (columns, dropdown options and their
// screenshot, Quicklink options, filter form, buttons), as ReadersPage does. Its own search below is kept.
export class CompanySummaryPage extends AdministratorPage {
  protected override get menuPath(): string { return '/company'; }

  readonly searchInput = this.page.locator('#search');
  // First "Search" = the "Search for a Company" box (the second one is the Status / Date filter)
  readonly searchButton = this.page.getByRole('link', { name: 'Search', exact: true }).first();
  readonly searchResultsTitle = this.page.getByText('Search Results', { exact: true });
  override readonly totalRecords = this.page.getByText(/Total Records:\s*[\d,]+/);
  override readonly rows = this.page.locator('#dataRow tr.dataListMid');

  // After homePage.openAllCompanies()
  async verifyOpened(): Promise<void> {
    await expect(this.page).toHaveURL(/\/company(\/list)?(\?.*)?$/, { timeout: Timeouts.pageLoad });
    await expect(this.searchInput).toBeVisible();
    await this.captureScreen('All Companies - Company Summary');
  }

  // The search box's hint: the portal puts it in the value (cleared on focus); some builds use placeholder
  async searchHint(): Promise<string> {
    const value = (await this.searchInput.inputValue()).trim();
    return value || ((await this.searchInput.getAttribute('placeholder')) ?? '').trim();
  }

  // Text label of a filter field. On the screen (Fassbayar run 24 Nov 12:15) the label is its own element
  // just BEFORE the field's wrapper:  <div>Status</div> <div>[styled box "Select One"] <select name=status></div>
  //                                   <div>Date</div>   <div><input name=from> to <input name=to></div>
  // so: the previous sibling of the field's wrapper (or of a wrapper one / two levels up). '' = none found.
  async labelOf(name: string): Promise<string> {
    return this.input(name).evaluate((field) => {
      let el: Element | null = field.parentElement;
      for (let i = 0; el && i < 3; i++, el = el.parentElement) {
        const prev = el.previousElementSibling as HTMLElement | null;
        if (prev && !prev.querySelector('select, input')) {
          const text = (prev.textContent ?? '').replace(/\s+/g, ' ').trim();
          if (text) return text;
        }
      }
      return '';
    });
  }

  // The first row on ANY page of the current list that matches (a search can return several pages:
  // "Page 1 of 5" + page links "2", "3" ... -> /company/search?search=...&page=N). null = not on any page.
  async findRow(match: (row: CompanyRow) => boolean): Promise<Locator | null> {
    const pages = Number(((await this.main.innerText()).match(/Page\s+\d+\s+of\s+(\d+)/) ?? ['', '1'])[1]);
    for (let p = 1; p <= pages; p++) {
      if (p > 1) {
        await this.main.locator(`a[href*="page=${p}"]`).filter({ hasText: new RegExp(`^\\s*${p}\\s*$`) }).first().click();
        await this.page.waitForLoadState('load', { timeout: Timeouts.pageLoad });
      }
      const count = await this.rows.count();
      for (let i = 0; i < count; i++) {
        if (match(await this.readRow(this.rows.nth(i)))) {
          if (p > 1) await this.captureStep(`Found on page ${p} of ${pages}`);
          return this.rows.nth(i);
        }
      }
    }
    return null;
  }

  // MID(Business Name) cell as lines: "{MID}-{HOST}" line(s) first, the business name (in brackets) last
  async midCellLines(row: Locator): Promise<string[]> {
    return (await row.locator('td').first().innerText()).split('\n').map((l) => l.trim()).filter(Boolean);
  }

  // Status / Date filter: its own "Search" link (the second one on the page; the first is the search box's)
  readonly filterSearchButton = this.page.getByRole('link', { name: 'Search', exact: true }).nth(1);

  // First row of the list with this status (Status filter + its Search)
  async firstRowWithStatus(status: string): Promise<Locator> {
    await this.input('status').selectOption({ label: status });
    await this.filterSearchButton.click();
    await this.page.waitForLoadState('load', { timeout: Timeouts.pageLoad });
    await expect(this.rows.first(), `a ${status} company on the list`).toBeVisible();
    await this.captureStep(`Status filter ${status}: ${await this.getTotalRecords()} records`);
    return this.rows.first();
  }

  // "Search for a Company" by MID (plain, no suffix) / Name of Business / Authoriser
  override async search(keyword: string): Promise<void> {
    // The box holds its hint as a real value; typeInto clears it first
    await this.scrollToElement(this.searchInput);
    await this.typeInto(this.searchInput, keyword);
    await this.searchButton.click();
    await this.page.waitForURL(/\/company\/search\?search=/, { timeout: Timeouts.pageLoad });
    await expect(this.searchResultsTitle).toBeVisible();
  }

  // "Total Records: 1" -> 1
  async getTotalRecords(): Promise<number> {
    const text = await this.totalRecords.first().innerText();
    const match = text.match(/Total Records:\s*([\d,]+)/);
    return match ? Number(match[1].replace(/,/g, '')) : 0;
  }

  // The row whose text contains this MID / business name / authoriser
  row(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  async readRow(row: Locator): Promise<CompanyRow> {
    const cells = row.locator('td');
    const midCell = (await cells.nth(0).innerText()).trim();
    const nameMatch = midCell.match(/\(([^)]*)\)\s*$/);
    let midText = midCell.replace(/\([^)]*\)\s*$/, '');
    let businessName = nameMatch ? nameMatch[1].trim() : '';
    // A business name with brackets inside, e.g. "(EISR GS (Q) FIVKEH)" (24 Dec 2026): the name is the whole last line
    const lines = midCell.split('\n').map((l) => l.trim()).filter(Boolean);
    const last = lines[lines.length - 1] ?? '';
    if (!nameMatch && lines.length > 1 && /^\(.*\)$/.test(last)) {
      businessName = last.slice(1, -1).trim();
      midText = lines.slice(0, -1).join('\n');
    }
    return {
      mids: midText.split(/[,\n]/).map((m) => m.trim()).filter(Boolean),
      businessName,
      authoriser: (await cells.nth(1).innerText()).trim(),
      status: (await cells.nth(2).innerText()).trim(),
      date: (await cells.nth(3).innerText()).trim()
    };
  }
}
