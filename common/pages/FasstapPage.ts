import { expect, type Locator } from '@playwright/test';
import { AdministratorPage } from './AdministratorPage';

// Manage Readers > Quicklinks > Fasstap Summary (FassBayar sheet FTP-001 .. 007, SCR-FTP-S01 / S02; scan 10 Dec 2026,
// explore/scan/fasstap.scan.ts). Read-only screens:
//   Fasstap Summary /fasstap/list - two search forms:
//     "Search for a" box #search (hint VALUE "MID / Business Name", not a placeholder) -> GET /fasstap/search?search=
//     Device UUID [name=uuid], Mobile User ID [name=muid], Status [name=status] -> GET /fasstap/list?uuid=&muid=&status=
//   columns MID(Business Name), Device UUID, Mobile User ID, Activation Date/Suspended Date, Status, Quicklink (View Details);
//   15 rows a page; Export to CSV = <a href="export">
//   Fasstap Details /fasstap/details?itemid=<id>: "You are currently viewing MID: <mid>", View Company Details,
//   Activation Date / Suspended Date, Status History >>, Mobile User ID, Status, device table Device UUID / Last Login Date
// Browser titles "All Readers" / "Reader Details" (Open Questions OQ-FB-08).

export const FASSTAP_LIST = '/fasstap/list';
export const FASSTAP_COLUMNS = ['MID(Business Name)', 'Device UUID', 'Mobile User ID', 'Activation Date/Suspended Date', 'Status', 'Quicklink'];
export const FASSTAP_STATUSES = ['Select One', 'Active', 'Suspended', 'Terminated'];
export const MID_HINT = 'MID / Business Name';

export interface FasstapRow { mid: string; business: string; uuid: string; muid: string; dates: string; status: string; detailsHref: string }

export class FasstapPage extends AdministratorPage {
  protected override get menuPath(): string { return '/reader'; }

  readonly midBox = this.main.locator('#search').first();
  readonly uuidBox = this.main.locator('[name="uuid"]').first();
  readonly muidBox = this.main.locator('[name="muid"]').first();
  readonly statusSelect = this.main.locator('select[name="status"]').first();
  readonly midSearch = this.main.getByRole('link', { name: 'Search', exact: true }).first();
  readonly filterSearch = this.main.getByRole('link', { name: 'Search', exact: true }).nth(1);
  readonly exportLink = this.main.getByRole('link', { name: 'Export to CSV' }).first();

  // As a user: Manage Readers > Quicklinks > Fasstap Summary
  async openSummary(): Promise<void> {
    await this.openQuicklink('Fasstap Summary');
    await expect(this.page, 'Fasstap Summary opens /fasstap').toHaveURL(/\/fasstap/);
  }

  async fresh(): Promise<void> {
    await this.page.goto(FASSTAP_LIST, { waitUntil: 'load' });
  }

  // "Search for a" box (MID / Business Name) > its Search
  async searchMid(q: string): Promise<void> {
    await this.fresh();
    await this.midBox.click();
    await this.midBox.fill(q);
    await this.midSearch.click();
    await this.page.waitForLoadState('load');
  }

  // Device UUID / Mobile User ID / Status > the filter form's Search
  async filterBy(v: { uuid?: string; muid?: string; status?: string }): Promise<void> {
    await this.fresh();
    if (v.uuid !== undefined) await this.uuidBox.fill(v.uuid);
    if (v.muid !== undefined) await this.muidBox.fill(v.muid);
    if (v.status !== undefined) await this.statusSelect.selectOption({ label: v.status });
    await this.filterSearch.click();
    await this.page.waitForLoadState('load');
  }

  // Rows of the page shown
  async rowsData(): Promise<FasstapRow[]> {
    return this.rows.evaluateAll((trs) => trs.map((tr) => {
      // a device with several UUIDs shows them on separate lines (<br>); the CSV joins them with ";" (10 Dec 2026)
      const td = Array.from(tr.querySelectorAll('td')).map((c, i) => i === 1
        ? (c as HTMLElement).innerText.split(String.fromCharCode(10)).map((x) => x.trim()).filter(Boolean).join(';')
        : (c.textContent ?? '').replace(/\s+/g, ' ').trim());
      const m = (td[0] ?? '').match(/^(\S+?)\s*\((.*)\)$/);
      const a = Array.from(tr.querySelectorAll('a')).find((x) => /View Details/i.test(x.textContent ?? ''));
      return { mid: m?.[1] ?? td[0] ?? '', business: m?.[2] ?? '', uuid: td[1] ?? '', muid: td[2] ?? '', dates: td[3] ?? '', status: td[4] ?? '', detailsHref: a?.getAttribute('href') ?? '' };
    }));
  }

  async result(): Promise<{ total: number; noRecord: boolean; error: boolean; url: string }> {
    const text = (await this.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
    return {
      total: Number((text.match(/Total Records:\s*([\d,]+)/)?.[1] ?? '0').replace(/,/g, '')),
      noRecord: /No record found/i.test(text),
      error: /An error has occurred|Page not found|Whitelabel|Exception/i.test(text) || /\/issue\//.test(this.page.url()),
      url: this.page.url().replace(/^https?:\/\/[^/]+/, '')
    };
  }

  // Export to CSV of the list shown -> header + rows (split on , or ; outside quotes)
  async exportFasstapCsv(): Promise<{ name: string; header: string[]; rows: string[][]; text: string }> {
    const [dl] = await Promise.all([this.page.waitForEvent('download', { timeout: 120_000 }), this.exportLink.click()]);
    const file = await dl.path();
    const text = file ? (await import('node:fs')).readFileSync(file, 'utf8').replace(/^﻿/, '') : '';
    const sep = (text.split(/\r?\n/)[0].match(/;/g)?.length ?? 0) > (text.split(/\r?\n/)[0].match(/,/g)?.length ?? 0) ? ';' : ',';
    const parse = (line: string) => {
      const out: string[] = []; let cur = ''; let q = false;
      for (const ch of line) {
        if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur.trim()); cur = ''; } else cur += ch;
      }
      out.push(cur.trim()); return out;
    };
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    return { name: dl.suggestedFilename(), header: parse(lines[0] ?? ''), rows: lines.slice(1).map(parse), text };
  }

  // Fasstap Details of a row (its View Details link)
  async openDetailsOf(row: FasstapRow): Promise<void> {
    await this.page.goto(row.detailsHref.startsWith('/') ? row.detailsHref : `/fasstap/${row.detailsHref}`, { waitUntil: 'load' });
  }

  detailsRow(uuid: string): Locator {
    return this.main.locator('tr').filter({ hasText: uuid });
  }
}
