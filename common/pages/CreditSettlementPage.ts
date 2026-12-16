import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Timeouts } from '../../portals.config';

// System Portal - Manage Credit Settlements (/creditSettlement/list).
// SHARED by both portals (read-only scan of 18 Nov 2026). Differences handled here:
//   Date filter: APH input name "to" (#todate3), Fassbayar "from" (#singledate3) -> located by class .filterDate
//   Column 4:    APH "Mobile User ID", Fassbayar "Mobile User ID (Business Name)"
//   Batch No.:   APH shows it zero-padded in the list (000127), Fassbayar not (193) -> compared as numbers
// Screens: list + filters, Batch No. search, View Details (batch), View all credit
// settlements (per company), Schedule Force Settlement (4-step wizard; only step 1 opened).

export interface SettlementRow {
  dateTime: string;
  status: string;
  batchNo: string;
  mobileUserId: string;     // first line of column 4 (Fassbayar adds "(Business Name)" below)
  tid: string;
  mid: string;
}

export const SETTLEMENT_STATUSES = ['Successful', 'Unsuccessful', 'Pending', 'Processing'];

export class CreditSettlementPage extends BasePage {

  readonly menuTab = this.page.locator('#topNavi a[href="/creditSettlement"]');
  readonly title = this.page.locator('.barPaddTitle');
  readonly quicklinks = this.page.locator('#leftPanel a');
  readonly batchSearchBox = this.page.locator('#search');
  readonly filterForm = this.page.locator('form[name="filterForm"]');
  readonly tidFilter = this.filterForm.locator('input[name="tid"]');
  readonly mobileUserFilter = this.filterForm.locator('input[name="muid"]');
  readonly statusFilter = this.filterForm.locator('select[name="status"]');
  readonly dateFilter = this.filterForm.locator('input.filterDate');
  readonly filterLabels = this.filterForm.locator('.formLabel');
  readonly filterSearchButton = this.filterForm.locator('a.button', { hasText: 'Search' });
  readonly totalRecords = this.page.locator('#totalRecord .leftTR, .leftTR').first();
  readonly pageInfo = this.page.locator('#pageInfo');
  readonly rows = this.page.locator('#dataRow tr.dataListMid');
  readonly headers = this.page.locator('#dataRow tr.dataTitleMid th');
  readonly noRecord = this.page.getByText(/No record found/);
  // APH: Batch No. search falls back to the archive, open only 22:00-06:00
  readonly archiveClosed = this.page.getByText(/Archive data can only be viewed between/);

  constructor(page: Page) {
    super(page);
  }

  // ---------- open ----------

  // Top menu "Manage Credit Settlements" -> Credit Settlement Summary (/creditSettlement/list)
  async open(): Promise<void> {
    await this.menuTab.click();
    await this.page.waitForURL(/\/creditSettlement(\/list)?(\?.*)?$/, { timeout: Timeouts.pageLoad });
    await this.page.waitForLoadState('load');
    await expect(this.title.first()).toHaveText('All Credit Settlements');
  }

  // ---------- read the list ----------

  async totalCount(): Promise<number> {
    if (!(await this.totalRecords.isVisible().catch(() => false))) return 0;
    const m = (await this.totalRecords.innerText()).match(/Total Records:\s*(\d+)/);
    return m ? Number(m[1]) : 0;
  }

  async readRows(): Promise<SettlementRow[]> {
    return this.rows.evaluateAll((trs) => trs.map((tr) => {
      const cells = Array.from(tr.querySelectorAll(':scope > td')).map((td) => (td as HTMLElement).innerText.trim());
      const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
      const tidMid = lines(cells[4] ?? '');
      return {
        dateTime: lines(cells[0] ?? '').join(' '),
        status: cells[1] ?? '',
        batchNo: cells[2] ?? '',
        mobileUserId: lines(cells[3] ?? '')[0] ?? '',
        tid: tidMid[0] ?? '',
        mid: (tidMid[1] ?? '').replace(/[()]/g, '')
      };
    }));
  }

  // ---------- filters ----------

  async filter(f: { tid?: string; mobileUserId?: string; status?: string }): Promise<void> {
    if (f.tid !== undefined) await this.typeInto(this.tidFilter, f.tid);
    if (f.mobileUserId !== undefined) await this.typeInto(this.mobileUserFilter, f.mobileUserId);
    if (f.status !== undefined) await this.statusFilter.selectOption(f.status);
    await this.filterSearchButton.click();
    await this.page.waitForLoadState('load');
  }

  // The Date filter is read-only (picker only): set it like the picker does, then Search.
  // Later filter() searches keep this date.
  async searchDate(date: string): Promise<void> {
    await this.dateFilter.evaluate((e, v) => { (e as HTMLInputElement).value = v; }, date);
    await this.filterSearchButton.click();
    await this.page.waitForLoadState('load');
  }

  // Every settlement, newest first. The list has no "all dates" option, but it IGNORES a date it cannot
  // read and then lists everything (found 23 Nov 2026: APH's day search returned 0 even for days with
  // settlements, so this was the only way to get test data). Used only as test-data fallback.
  async searchAllDates(): Promise<void> {
    await this.searchDate('any date');
  }

  // ---------- batch no. search ----------

  async searchBatch(batchNo: string): Promise<void> {
    await this.typeInto(this.batchSearchBox, batchNo);
    await this.batchSearchBox.press('Enter');
    await this.page.waitForURL(/\/creditSettlement\/search/);
    await this.page.waitForLoadState('load');
  }

  // ---------- row quicklinks ----------

  async openDetails(row = 0): Promise<void> {
    await this.rows.nth(row).getByText('View Details', { exact: true }).click();
    await this.page.waitForURL(/\/creditSettlement\/batch/);
    await this.page.waitForLoadState('load');
  }

  async openViewAll(row = 0): Promise<void> {
    await this.rows.nth(row).getByText('View all credit settlements').click();
    await this.page.waitForURL(/\/creditSettlement\/company/);
    await this.page.waitForLoadState('load');
  }

  async openScheduleForceSettlement(): Promise<void> {
    await this.quicklinks.filter({ hasText: 'Schedule Force Settlement' }).click();
    await this.page.waitForURL(/\/creditSettlement\/searchCompany/);
    await this.page.waitForLoadState('load');
  }

  // ---------- Settle Credit (sheet STL-004, 8 Dec 2026, scan explore/scan/settlementActions.scan.ts) ----------
  // Batch Details of a Pending batch has "Settle Credit" (href "settleCredit?itemid=<n>&withinRange=true"); the other
  // statuses (Successful / Unsuccessful / Processing) have none. The Settle Credit page (Review & Confirm) has Submit
  // (#submitForm -> doSettle): it SETTLES the batch at once, so only submitSettle() presses it, and only with
  // ADM_ALLOW_UAT_CHANGES=true.
  readonly settleCredit = this.page.locator('#rightMainContent').getByText('Settle Credit', { exact: true });
  // The REAL link (16 Dec 2026, Hazirah's cross-check of TC-CS-010): the page also holds a pop-up titled "Settle
  // Credit" that is not a link; getByText could pick that one (href ""). Read the href from the <a> itself, labelled
  // exactly "Settle Credit": an Unsuccessful batch has "Settle Again" (same settleCredit?itemid= page, a retry; scan
  // explore/scan/settleCreditLinks.scan.ts, 16 Dec 2026), which is not "Settle Credit".
  readonly settleCreditLink = this.page.locator('#rightMainContent a[href*="settleCredit"]:visible').filter({ hasText: /^\s*Settle Credit\s*$/ });
  readonly settleAgainLink = this.page.locator('#rightMainContent a[href*="settleCredit"]:visible').filter({ hasText: /^\s*Settle Again\s*$/ });

  // Every date, filtered on one status -> View Details of its first batch. null = no batch with that status.
  async openFirstBatchWithStatus(status: string): Promise<SettlementRow | null> {
    await this.open();
    await this.searchAllDates();
    await this.filter({ status });
    const [row] = await this.readRows();
    if (!row) return null;
    await this.openDetails(0);
    return row;
  }

  // Every date, filtered on one status -> the first of its batches (up to `max`) whose Batch Details OFFER Settle
  // Credit; null = none does. Not every Pending batch offers it (Kai Wen 14 Dec 2026; Fassbayar 000059, 16 Dec).
  async openFirstBatchOfferingSettle(status: string, max = 5): Promise<SettlementRow | null> {
    for (let i = 0; i < max; i++) {
      await this.open();
      await this.searchAllDates();
      await this.filter({ status });
      const rows = await this.readRows();
      if (i >= rows.length) return null;
      await this.openDetails(i);
      if (await this.settleCreditHref()) return rows[i];
    }
    return null;
  }

  async settleCreditHref(): Promise<string> {
    return (await this.settleCreditLink.count()) ? (await this.settleCreditLink.first().getAttribute('href')) ?? '' : '';
  }

  // The Settle Credit page (Review & Confirm), opened from the batch's link. Read only: Submit is not pressed here.
  async openSettleCreditReview(): Promise<void> {
    const href = await this.settleCreditHref();
    if (!/^(\/creditSettlement\/)?settleCredit\?itemid=\d+/.test(href)) throw new Error(`"Settle Credit" is not a link to the Settle Credit page (href "${href}")`);
    await this.page.goto(href.startsWith('/') ? href : `/creditSettlement/${href}`);
    await this.page.waitForLoadState('load');
    await expect(this.page.getByText('Review & Confirm', { exact: true }).first()).toBeVisible();
  }

  // THE ONLY WAY TO SETTLE: Submit on the Settle Credit page. Refuses to run unless ADM_ALLOW_UAT_CHANGES=true.
  async submitSettle(): Promise<string> {
    if (process.env.ADM_ALLOW_UAT_CHANGES !== 'true') throw new Error('submitSettle() settles a batch: needs ADM_ALLOW_UAT_CHANGES=true');
    const submit = this.page.locator('#submitForm');
    await expect(submit, 'Submit on the Settle Credit page').toBeVisible();
    await submit.click();
    await this.page.waitForLoadState('load');
    await this.page.waitForLoadState('networkidle').catch(() => {});
    // the result page (/creditSettlement/doSettle, "Complete") is stand-alone too: no #rightMainContent, read the body
    return (await this.page.locator('body').innerText()).replace(/\s+/g, ' ').trim().slice(0, 400);
  }

  // ---------- Schedule Force Settlement, step 2 (sheet STL-006) ----------
  // Step 1 search (MID / Name / Authoriser) -> "Schedule Settlement" -> step 2 Details: "Current Schedule  Daily at 01:00",
  // "Reschedule to  Daily at [#hour]", Submit. Submit -> step 3 Review & Confirm (Back to Previous Page / Confirm; Confirm
  // SAVES and is never pressed here), or a message under the hour ("Please select a different time if you wish to
  // reschedule") and the page stays on step 2.
  readonly scheduleHour = this.page.locator('#hour');
  readonly scheduleMessage = this.page.locator('#rightMainContent').getByText(/Please select a different time/);

  async openScheduleFor(search: string): Promise<void> {
    await this.open();
    await this.openScheduleForceSettlement();
    await this.typeInto(this.page.locator('#search'), search);
    await this.page.locator('#search').press('Enter');
    await this.page.waitForLoadState('load');
    await this.page.locator('#rightMainContent').getByText('Schedule Settlement', { exact: true }).first().click();
    await this.page.waitForURL(/\/creditSettlement\/scheduleSettlement\?itemid=\d+/);
    await this.page.waitForLoadState('load');
  }

  // "Daily at 01:00" -> "01:00" ('' = none)
  async currentSchedule(): Promise<string> {
    const text = (await this.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
    return (text.match(/Current Schedule\s*Daily at (\d{2}:\d{2})/) ?? [])[1] ?? '';
  }

  // Step indicator: 'Details' (step 2) or 'Review & Confirm' (step 3) is the active one
  async activeStep(): Promise<string> {
    // <ul id="steps"><li id="info1" class="info on"><div>Details</div></li> ... (ids start at 0 on this page)
    const on = this.page.locator('#steps li.info.on');
    return (await on.count()) ? (await on.first().innerText()).replace(/\s+/g, ' ').trim() : '';
  }

  // Choose the hour, press Submit (step 2). Never Confirm.
  async submitScheduleHour(hour: string): Promise<void> {
    await this.scheduleHour.selectOption(hour);
    await this.page.locator('#rightMainContent').getByText('Submit', { exact: true }).first().click();
    await this.page.waitForLoadState('load');
  }

  // Step 3 (Review & Confirm) -> "Back to Previous Page". Confirm (saves) is never pressed.
  async backFromScheduleReview(): Promise<void> {
    await this.page.locator('#rightMainContent').getByText('Back to Previous Page', { exact: true }).first().click();
    await this.page.waitForLoadState('load');
  }

  // ---------- sheet STL-008 ... 015 (8 Dec 2026, scan explore/scan/settlementScreens.scan.ts) ----------
  readonly content = this.page.locator('#rightMainContent');
  // "No record found. Please try again" / "No record found. Please key in the correct Batch No." / the archive hours
  readonly listMessage = this.content.getByText(/No record found|Archive data can only be viewed between/).first();

  async listMessageText(): Promise<string> {
    return (await this.listMessage.isVisible().catch(() => false)) ? (await this.listMessage.innerText()).replace(/\s+/g, ' ').trim() : '';
  }

  async isErrorPage(): Promise<boolean> {
    return /\/issue\//.test(this.page.url())
      || /An error has occurred|Page not found|Internal Error/i.test(await this.page.locator('body').innerText().catch(() => ''));
  }

  // The list's Batch No. search box, typed as is ('' = blank) + Enter; no check of the result page
  async searchBatchRaw(value: string): Promise<void> {
    await this.page.goto('/creditSettlement/list');
    await this.page.waitForLoadState('load');
    await this.batchSearchBox.fill(value);
    await this.batchSearchBox.press('Enter');
    await this.page.waitForLoadState('load');
  }

  // The list's filters typed as is (TID / Mobile User ID) + Search
  async filterRaw(f: { tid?: string; muid?: string }): Promise<void> {
    await this.page.goto('/creditSettlement/list');
    await this.page.waitForLoadState('load');
    if (f.tid !== undefined) await this.tidFilter.fill(f.tid);
    if (f.muid !== undefined) await this.mobileUserFilter.fill(f.muid);
    await this.filterSearchButton.click();
    await this.page.waitForLoadState('load');
  }

  // Batch Details of the first batch (all dates) with this status that has transactions (TD-16f: a settled batch).
  // Returns the list row and the Batch Details URL, or null (none in the first `max` batches).
  async openBatchWithSales(status = 'Successful', max = 15): Promise<{ row: SettlementRow; url: string } | null> {
    await this.open();
    await this.searchAllDates();
    await this.filter({ status });
    const rows = await this.readRows();
    for (let i = 0; i < Math.min(rows.length, max); i++) {
      if (i) { await this.open(); await this.searchAllDates(); await this.filter({ status }); }
      await this.openDetails(i);
      if (await this.rows.count()) return { row: rows[i], url: this.page.url() };
    }
    return null;
  }

  // A Successful batch with sales whose Batch Details offers "Download Settlement Report" (only after Settle Credit,
  // Kai Wen 14 Dec 2026); left open on its Batch Details. Read only.
  async openSettledBatchWithReport(max = 15): Promise<{ row: SettlementRow; url: string } | null> {
    await this.open();
    await this.searchAllDates();
    await this.filter({ status: 'Successful' });
    const rows = await this.readRows();
    for (let i = 0; i < Math.min(rows.length, max); i++) {
      if (i) { await this.open(); await this.searchAllDates(); await this.filter({ status: 'Successful' }); }
      await this.openDetails(i);
      if ((await this.rows.count()) && (await this.content.getByText('Download Settlement Report', { exact: true }).count())) return { row: rows[i], url: this.page.url() };
    }
    return null;
  }

  // Transactions of the open Batch Details page, read by header (Date/ Time, Transaction ID, TID, Approval Code, Status, Amount)
  async batchTransactions(): Promise<Record<string, string>[]> {
    const headers = (await this.headers.allInnerTexts()).map((h) => h.replace(/\s+/g, ' ').trim());
    return this.rows.evaluateAll((trs, hs) => trs.map((tr) => {
      const cells = Array.from(tr.querySelectorAll(':scope > td')).map((td) => (td as HTMLElement).innerText.replace(/\s+/g, ' ').trim());
      return Object.fromEntries((hs as string[]).map((h, i) => [h, cells[i] ?? '']));
    }), headers);
  }

  // "Total Amount MYR261.41" of the open Batch Details page, as a number (NaN if not shown)
  async batchTotalAmount(): Promise<number> {
    const m = (await this.content.innerText()).replace(/\s+/g, ' ').match(/Total Amount\s*MYR\s*([\d,]+\.\d{2})/);
    return m ? Number(m[1].replace(/,/g, '')) : NaN;
  }

  // "Download Settlement Report" of the open Batch Details page (href doPrintSettlementReport?itemid=N&date=..., opens
  // in a new tab): fetched with the page's session (GET, nothing changed). file = Content-Disposition file name.
  readonly downloadSettlementReport = this.content.getByText('Download Settlement Report', { exact: true });
  async settlementReport(): Promise<{ file: string; type: string; body: Buffer }> {
    const href = (await this.downloadSettlementReport.first().getAttribute('href')) ?? '';
    const url = href.startsWith('/') || /^https?:/.test(href) ? href : `/creditSettlement/${href}`;
    const res = await this.page.request.get(url);
    const cd = res.headers()['content-disposition'] ?? '';
    return { file: (cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i) ?? [])[1] ?? '', type: res.headers()['content-type'] ?? '', body: await res.body() };
  }

  // Schedule Force Settlement step 1: the company search box typed as is ('' = blank) + Enter
  async searchScheduleCompany(value: string): Promise<void> {
    await this.page.goto('/creditSettlement/searchCompany');
    await this.page.waitForLoadState('load');
    await this.page.locator('#search').fill(value);
    await this.page.locator('#search').press('Enter');
    await this.page.waitForLoadState('load');
  }
}
