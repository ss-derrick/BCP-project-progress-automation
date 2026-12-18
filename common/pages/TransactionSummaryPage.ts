import { Locator, expect } from '@playwright/test';
import * as fs from 'node:fs';
import { BasePage } from './BasePage';
import { Timeouts } from '../../portals.config';

// System Portal - Manage Transactions > Transaction Summary (/transaction/list)
// and its search results (/transaction/search?search=<trxID>). SHARED by every
// portal (read-only scan of both, 18 Nov 2026: explore/scan/results/transaction-summary-*).
//
// The list's columns differ per portal (Fassbayar adds Business Name, Mobile User,
// Scheme Ref Id; APH has Refunded), so rows are read BY HEADER NAME, never by position.
// Search results, both portals: Date/Time | Transaction ID | Status | Amount |
//   Approval Code | Verification Method | TID(MID) | Quicklink [View Details]

export type TransactionRow = Record<string, string>;   // header -> cell text

export class TransactionSummaryPage extends BasePage {
  readonly menuTab = this.page.locator('#topNavi a[href="/transaction"]');
  readonly searchInput = this.page.locator('form[name="searchForm"] #search');
  readonly searchButton = this.page.locator('form[name="searchForm"]').getByRole('link', { name: 'Search', exact: true });
  readonly searchResultsTitle = this.page.getByText('Search Results', { exact: true });
  readonly totalRecords = this.page.getByText(/Total Records:\s*[\d,]+/);
  readonly table = this.page.locator('#dataRow');
  readonly rows = this.table.locator('tr.dataListMid');

  // Top menu "Manage Transactions" -> lands on Transaction Summary
  async open(): Promise<void> {
    await this.menuTab.click();
    await expect(this.page).toHaveURL(/\/transaction\/list/, { timeout: Timeouts.pageLoad });
    await expect(this.searchInput).toBeVisible();
    await this.captureScreen('Manage Transactions - Transaction Summary');
  }

  // Search by Transaction ID
  async search(keyword: string): Promise<void> {
    await this.scrollToElement(this.searchInput);
    await this.typeInto(this.searchInput, keyword);
    await this.searchButton.click();
    await this.page.waitForURL(/\/transaction\/search\?search=/, { timeout: Timeouts.pageLoad });
    await expect(this.searchResultsTitle).toBeVisible();
  }

  async getTotalRecords(): Promise<number> {
    const text = await this.totalRecords.first().innerText();
    const match = text.match(/Total Records:\s*([\d,]+)/);
    return match ? Number(match[1].replace(/,/g, '')) : 0;
  }

  // The row whose text contains this Transaction ID
  row(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  // { 'Transaction ID': '...', 'Status': 'Approved', 'Amount': '3.40', ... }
  async readRow(row: Locator): Promise<TransactionRow> {
    const headers = (await this.table.locator('tr.dataTitleMid th').allInnerTexts())
      .map((h) => h.replace(/\s+/g, ' ').trim());
    const cells = (await row.locator('td').allInnerTexts()).map((c) => c.replace(/\s+/g, ' ').trim());
    const out: TransactionRow = {};
    headers.forEach((h, i) => { if (h) out[h] = cells[i] ?? ''; });
    return out;
  }

  // Newest transaction on the list (it opens on today's date: not archived yet). '' if none today.
  // Column "Transaction ID" (APH) / "Transaction ID (Business Name)" (Fassbayar): the ID is the first word.
  async newestTransactionId(): Promise<string> {
    if (!(await this.rows.count())) return '';
    const row = await this.readRow(this.rows.first());
    const column = Object.keys(row).find((h) => h.startsWith('Transaction ID')) ?? '';
    return (row[column] ?? '').split(/\s+/)[0];
  }

  // Older transactions are in the archive: APH shows their details only 22:00 - 06:00
  readonly archiveClosed = this.page.getByText(/Archive data can only be viewed between/);

  // Row's "View Details" button (a plain link - no Quicklink dropdown here).
  // Returns 'archive' when the portal shows the archive-hours message instead of the details.
  async openDetails(row: Locator): Promise<'details' | 'archive'> {
    const viewDetails = row.getByRole('link', { name: 'View Details', exact: true });
    await this.scrollToElement(viewDetails);
    await viewDetails.click();
    // The portal can answer with its error page instead of the details (APH, 22 Nov 2026):
    // report that page's message, not a bare timeout
    const errorPage = this.page.getByText('An error has occurred.', { exact: true });
    await Promise.race([
      this.page.waitForURL(/\/transaction\/viewDetails\?/, { timeout: Timeouts.pageLoad }),
      errorPage.waitFor({ timeout: Timeouts.pageLoad }).then(() => {
        throw new Error('Portal error page "An error has occurred. Please try again..." instead of the transaction details (View Details)');
      })
    ]);
    await this.page.waitForLoadState('load');
    return (await this.archiveClosed.isVisible().catch(() => false)) ? 'archive' : 'details';
  }

  // ---------- Date filter: one day only (sheet TXN-001 / 002 / 003, 7 Dec 2026) ----------
  // One read-only Date box in filterForm, both portals (APH #todate0 name "to", Fassbayar #singledate0 name "from"),
  // a jQuery UI datepicker with month / year lists (scan explore/scan/transactionDateWindow.scan.ts).
  readonly filterForm = this.page.locator('form[name="filterForm"]');
  readonly dateBox = this.filterForm.locator('input.filterDate');
  readonly filterSearchButton = this.filterForm.getByRole('link', { name: 'Search', exact: true });
  readonly datepicker = this.page.locator('#ui-datepicker-div');
  readonly content = this.page.locator('#rightMainContent');
  // No rows: "No record found. Please try again", or the archive hours (APH "Archive data can only be viewed
  // between 22:00 and 06:00 ...", Fassbayar "Archive access is only allowed between 00:00 and 06:00 ...")
  readonly listMessage = this.content.getByText(/No record found|Archive (data|access)[^.]*\./).first();

  // Pick a day in the datepicker (year, month, day) and press the Date filter's Search
  async searchDate(day: Date): Promise<void> {
    await this.scrollToElement(this.dateBox);
    await this.dateBox.click();
    await expect(this.datepicker).toBeVisible();
    await this.datepicker.locator('select.ui-datepicker-year').selectOption(String(day.getFullYear()));
    await this.datepicker.locator('select.ui-datepicker-month').selectOption(String(day.getMonth()));
    const cell = this.datepicker.locator('td:not(.ui-datepicker-other-month) a').filter({ hasText: new RegExp(`^${day.getDate()}$`) });
    await expect(cell, `day ${day.getDate()} can be picked in the Date box`).toHaveCount(1);
    await cell.click();
    await this.filterSearchButton.click();
    await this.page.waitForURL(/\/transaction\/list\?/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
  }

  // Date part of every listed row's Date/Time ("07 Dec 2026 /11:10:16 AM" -> "07 Dec 2026")
  async rowDates(): Promise<string[]> {
    return (await this.rows.locator('td:first-child').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim().slice(0, 11));
  }

  // Message shown instead of rows ('' when there is none)
  async listMessageText(): Promise<string> {
    return (await this.listMessage.isVisible().catch(() => false)) ? (await this.listMessage.innerText()).replace(/\s+/g, ' ').trim() : '';
  }

  // Filters of the Date form other than the one Date box (TXN-001: no MID / TID / status / amount filters)
  async otherFilters(): Promise<string[]> {
    return this.filterForm.locator('input:visible, select:visible, textarea:visible').evaluateAll((els) => els
      .filter((e) => !(e as HTMLInputElement).classList.contains('filterDate') && (e as HTMLInputElement).type !== 'submit')
      .map((e) => `${e.tagName.toLowerCase()}#${e.id || (e as HTMLInputElement).name}`));
  }

  // ---------- Company / mobile user views (sheet TXN-004 / 005, 8 Dec 2026) ----------
  // Company Details or Mobile User Details -> "View Transactions" opens /transaction/company?itemid= or
  // /transaction/mobileUser?itemid= with "You are currently viewing  Company: <name>" / "MID: <mid>" and the same
  // Date box + list (scan explore/scan/transactionViews.scan.ts)
  readonly viewingHeader = this.content.getByText('You are currently viewing', { exact: true });

  async openViewTransactions(): Promise<void> {
    const link = this.content.getByRole('link', { name: 'View Transactions', exact: true })
      .or(this.content.getByRole('button', { name: 'View Transactions', exact: true })).first();
    await this.scrollToElement(link);
    await link.click();
    await this.page.waitForURL(/\/transaction\/(company|mobileUser)\?itemid=\d+/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
    await expect(this.viewingHeader).toBeVisible();
  }

  // Text after "You are currently viewing", e.g. "Company: Onn Parent Company" / "MID: 048800001853662". Every
  // "Label: value" line of the box, joined with " | " (18 Dec 2026: the mobile user view now has two lines,
  // "MID: 800019000000001" and "Mobile User ID: fptest96" - Hazirah's TC-TRX-005 fix)
  async viewingText(): Promise<string> {
    return this.content.evaluate((c) => {
      const leaves = Array.from(c.querySelectorAll('*')).filter((e) => !e.children.length)
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      const i = leaves.indexOf('You are currently viewing');
      if (i < 0) return '';
      const lines = [leaves[i + 1] ?? ''];
      for (let k = i + 2; k < leaves.length && /^[A-Za-z][\w ().\/-]*:\s*\S/.test(leaves[k]); k++) lines.push(leaves[k]);
      return lines.filter(Boolean).join(' | ');
    });
  }

  async headers(): Promise<string[]> {
    return (await this.table.locator('tr.dataTitleMid th').allInnerTexts()).map((h) => h.replace(/\s+/g, ' ').trim());
  }

  // Every value of one column (by header name) on this page
  async columnValues(header: RegExp): Promise<string[]> {
    const i = (await this.headers()).findIndex((h) => header.test(h));
    if (i < 0) return [];
    return (await this.rows.locator(`td:nth-child(${i + 1})`).allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  }

  // Card data in the page SOURCE (TXN-005): 13-19 digit numbers passing the Luhn check that are not a
  // Transaction ID / MID / TID shown on the page, cardholder / expiry wording, MM/YY values. [] = none found
  async cardDataInSource(): Promise<string[]> {
    const html = await this.page.content();
    const shown = (await this.content.innerText()).match(/\d{6,}/g) ?? [];
    const luhn = (n: string) => n.split('').reverse().reduce((t, d, i) => {
      let x = Number(d); if (i % 2) { x *= 2; if (x > 9) x -= 9; } return t + x; }, 0) % 10 === 0;
    const out: string[] = [];
    for (const d of new Set(html.match(/(?<!\d)\d{13,19}(?!\d)/g) ?? [])) {
      if (luhn(d) && !shown.some((s) => s.includes(d))) out.push(`possible full PAN ${d.slice(0, 6)}...${d.slice(-4)} (${d.length} digits)`);
    }
    for (const w of new Set(html.match(/card\s*holder|holder\s*name|expiry|exp\.?\s*date|valid\s*thru/gi) ?? [])) out.push(`word "${w}"`);
    for (const e of new Set(html.match(/\b(0[1-9]|1[0-2])\/\d{2}\b(?!\/)/g) ?? [])) out.push(`expiry-like ${e}`);
    return out;
  }

  // ---------- Transaction for the details tests (sheet TXN-008 ... 012, 8 Dec 2026) ----------
  // The newest transaction of today, else of yesterday (APH lists yesterday's sales in the day: Kai Wen 8 Dec,
  // follow the portal) -> View Details. 'none' = no transaction either day; 'archive' = archive hours message.
  async openNewestDetails(): Promise<{ trxId: string; day: 'today' | 'yesterday'; row: TransactionRow; result: 'details' | 'archive' | 'none' }> {
    let day: 'today' | 'yesterday' = 'today';
    if (!(await this.rows.count())) {
      await this.searchDate(new Date(Date.now() - 86_400_000));
      day = 'yesterday';
    }
    if (!(await this.rows.count())) return { trxId: '', day, row: {}, result: 'none' };
    const trxId = await this.newestTransactionId();
    const row = await this.readRow(this.rows.first());
    return { trxId, day, row, result: await this.openDetails(this.rows.first()) };
  }

  // Export to CSV of the listed day (shown only when there are rows): the file text
  readonly exportCsvButton = this.content.getByText('Export to CSV', { exact: true });
  async exportCsv(): Promise<{ file: string; text: string }> {
    await this.scrollToElement(this.exportCsvButton);
    const [download] = await Promise.all([this.page.waitForEvent('download', { timeout: 60_000 }), this.exportCsvButton.click()]);
    return { file: download.suggestedFilename(), text: fs.readFileSync(await download.path(), 'utf8') };
  }

  // Search a Transaction ID and open its details (TXN-013 / 015: the sale named in .env)
  async openDetailsOf(trxId: string): Promise<'details' | 'archive' | 'none'> {
    // from a Details page (no search box) go back to Transaction Summary first (TXN-014, 18 Dec 2026: the 2nd status
    // timed out waiting for the search box)
    if (!(await this.searchInput.isVisible().catch(() => false))) {
      await this.page.goto('/transaction/list', { waitUntil: 'domcontentloaded' });
    }
    await this.search(trxId);
    const row = this.row(trxId).first();
    if (!(await row.count())) return 'none';
    return this.openDetails(row);
  }

  // Rows listed for today and yesterday (TXN-014 / 015: sales by status / wallet type), read by header
  async rowsOfTodayAndYesterday(): Promise<TransactionRow[]> {
    const out: TransactionRow[] = [];
    for (const day of [new Date(), new Date(Date.now() - 86_400_000)]) {
      await this.searchDate(day);
      for (const r of await this.rows.all()) out.push(await this.readRow(r));
    }
    return out;
  }

  // ---------- Search box as typed (sheet TXN-021 / 022, 8 Dec 2026) ----------
  // Type ANY value (also blank, spaces, % _ * ?) and press the search box's Search; no check of the result page
  async searchRaw(value: string): Promise<void> {
    await this.page.goto('/transaction/list', { waitUntil: 'domcontentloaded' });
    await this.searchInput.fill(value);
    await this.searchButton.click();
    await this.page.waitForLoadState('load');
  }

  // The portal's error page instead of a result
  async isErrorPage(): Promise<boolean> {
    return /\/issue\//.test(this.page.url())
      || /An error has occurred|Page not found|Internal Error/i.test(await this.content.innerText().catch(() => ''));
  }
}
