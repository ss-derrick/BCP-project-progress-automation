import { expect, type Locator } from '@playwright/test';
import { AdministratorPage } from './AdministratorPage';
import { Timeouts } from '../../portals.config';

// System Portal - Manage Mobile Users > Terminal Summary ("All Terminals", /terminal -> /terminal/list).
// SHARED by both portals (Field Registry SCR-TRM-S01 in both sheets; dry run explore/scan/terminals.scan.ts, 9 Dec 2026):
//   search box #search (hint "Terminal ID", searches the TID only: a MID there finds nothing),
//   filter form: mid, muid, status (Select One / Active / Available / Deleted), from / to (read-only date pickers,
//   default today - 3 months .. today), Search; GET /terminal/list?mid=&muid=&status=&from=&to=
//   Row (tr.dataListMid): 0 TID | 1 Status | 2 Mobile User ID | 3 MID(Business Name) | 4 Created Date |
//   5 Quicklink (Delete link "deleteItem?item=<id>", or "-" on an Active terminal) | 6 Fassbayar Sync History (APH)
//   Export to CSV: link "export".
// DELETE is a plain link that removes the terminal: this page object only READS it, it has no method that clicks it.
// Columns per portal: portals.config.ts terminals.

export interface TerminalRow { tid: string; status: string; muid: string; mid: string; business: string; created: string; quicklink: string }

export class TerminalsPage extends AdministratorPage {
  protected override get menuPath(): string { return '/mobileUser'; }

  readonly deleteLinks = this.rows.locator('a[href*="deleteItem"]');
  readonly syncHistoryLinks = this.rows.locator('a[href*="syncHistory"]');
  readonly exportLink = this.main.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }).first();

  // Manage Mobile Users > Quicklinks > Terminal Summary
  async open(): Promise<void> {
    await this.openQuicklink('Terminal Summary');
    await expect(this.page).toHaveURL(/\/terminal(\/list)?(\?|$)/, { timeout: Timeouts.pageLoad });
    await expect(this.searchBox).toBeVisible();
  }

  // Search box hint: the portal writes it as the box's value (cleared on focus), else a placeholder
  async searchHint(): Promise<string> {
    return (await this.searchBox.getAttribute('placeholder')) || (await this.searchBox.inputValue());
  }

  // Rows of the current page. MID cell "000458020028131-ACS(AEON BIG SJ TESTING)": mid = the digits, business = (...)
  async readRows(): Promise<TerminalRow[]> {
    const cells = await this.rows.evaluateAll((trs) => trs.map((tr) =>
      Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
    return cells.filter((c) => c.length >= 5).map((c) => ({
      tid: c[0], status: c[1], muid: c[2], mid: (c[3].match(/\d{6,}/) ?? [''])[0], business: (c[3].match(/\((.*)\)\s*$/) ?? ['', ''])[1],
      created: c[4], quicklink: c[5] ?? ''
    }));
  }

  // Filter form search (read-only GET). Date boxes are pickers: set like the picker would.
  async filterBy(values: { mid?: string; muid?: string; status?: string; from?: string; to?: string }): Promise<void> {
    if (values.from) await this.setDate('from', values.from);
    if (values.to) await this.setDate('to', values.to);
    const rest: Record<string, string> = {};
    for (const k of ['mid', 'muid', 'status'] as const) if (values[k]) rest[k] = values[k]!;
    await this.filter(rest);
    await this.captureStep(`Terminal Summary: filter ${Object.entries(values).map(([k, v]) => `${k} = ${v}`).join(', ')}`);
  }

  // Search box (TID)
  async searchTid(tid: string): Promise<void> {
    await this.search(tid);
    await this.captureStep(`Terminal Summary: search "${tid}"`);
  }

  // Quicklink cell of a row: the Delete link's href (or '' when the row has none). Never clicked.
  async deleteHref(row: Locator): Promise<string> {
    return (await row.locator('a[href*="deleteItem"]').first().getAttribute('href').catch(() => null)) ?? '';
  }
}
