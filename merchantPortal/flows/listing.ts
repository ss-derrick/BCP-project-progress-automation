import type { Page } from '@playwright/test';
import { merchantPortal as MP, mpScreens } from '../../portals.config';
import { portalDaysAgo, portalToday } from '../../common/utils/portalDate';
import type { SearchListing } from '../../common/utils/searchStandard';

// Merchant Portal listings (Transactions, Web Users, Audit Trail ...): same page layout as the System Portal
// (form searchForm + filterForm, table #dataRow, "Total Records: n", "No record found. Please try again").
// The searches here are GET URLs, as the page's own Search builds them, so a check never depends on typing speed.

export interface ListResult { url: string; total: number; columns: string[]; rows: string[][]; noRecord: boolean; denied: boolean; error: boolean }

export async function readList(page: Page): Promise<ListResult> {
  await page.waitForLoadState('load');
  const r = await page.evaluate(() => {
    const txt = document.body.innerText;
    const total = (document.querySelector('#totalRecord, .leftTR') as HTMLElement | null)?.innerText.match(/Total Records?\s*:?\s*([\d,]+)/i);
    return {
      total: total ? Number(total[1].replace(/,/g, '')) : 0,
      columns: Array.from(document.querySelectorAll('#dataRow tr.dataTitleMid th')).map((t) => (t as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).filter(Boolean),
      rows: Array.from(document.querySelectorAll('#dataRow tr.dataListMid')).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td as HTMLElement).innerText.replace(/\s+/g, ' ').trim())),
      noRecord: /No record found/i.test(txt),
      error: /An error has occurred|General Error|Internal Error/i.test(txt)
    };
  });
  return { ...r, url: page.url(), denied: page.url().includes(MP.accessDenied.path) };
}

const qs = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

// Transactions listing (filterForm) over the last month by default (the page allows one month at most)
export async function transactionList(page: Page, filters: Partial<Record<'mid' | 'tid' | 'muid' | 'thirdPartyReferenceNo' | 'qrRefId' | 'status' | 'from' | 'to', string>> = {}, base = '/transaction/list'): Promise<ListResult> {
  const all = { mid: '', tid: '', muid: '', thirdPartyReferenceNo: '', qrRefId: '', status: '', from: portalDaysAgo(mpScreens.monthDays), to: portalToday(), ...filters };
  await page.goto(`${base}${base.includes('?') ? '&' : '?'}${qs(all)}`);
  return readList(page);
}

// Search box (searchForm) of a listing: /transaction/search?search=..., /admin/search?search=..., /admin/auditTrailSearch?...
export async function searchBox(page: Page, listPath: string, value: string): Promise<ListResult> {
  await page.goto(listPath);
  await page.waitForLoadState('load');
  const box = page.locator('#search');
  await box.click();
  await box.fill(value);
  await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), box.press('Enter')]);
  return readList(page);
}

// Rows that hold a value anywhere (cell texts)
export const rowsWith = (r: ListResult, value: string) => r.rows.filter((cells) => cells.some((c) => c.includes(value)));

// Options of a <select name=...> as shown
export async function selectOptions(page: Page, name: string): Promise<string[]> {
  return page.locator(`select[name="${name}"]`).first().evaluate((s) => Array.from((s as HTMLSelectElement).options).map((o) => (o.textContent ?? '').trim()));
}

// Opens a URL and tells whether the portal refused it (Access Denied page)
export async function openDenied(page: Page, path: string): Promise<{ denied: boolean; url: string; title: string }> {
  await page.goto(path);
  await page.waitForLoadState('load');
  return { denied: page.url().includes(MP.accessDenied.path), url: page.url(), title: (await page.title()).replace(/\s+/g, ' ').trim() };
}

export const squash = (a: string[]) => a.map((c) => c.replace(/\s+/g, ''));

// Fill the page's filterForm (selects by label, read-only dates set like the picker) and press its Search
export async function filterOnPage(page: Page, values: Record<string, string>): Promise<ListResult> {
  const form = page.locator('form[name="filterForm"]');
  for (const [name, v] of Object.entries(values)) {
    const el = form.locator(`[name="${name}"]`).first();
    const tag = await el.evaluate((e) => ({ select: e.tagName === 'SELECT', readOnly: (e as HTMLInputElement).readOnly }));
    if (tag.select) await el.selectOption({ label: v });
    else if (tag.readOnly) await el.evaluate((e, x) => { (e as HTMLInputElement).value = x; }, v);
    else await el.fill(v);
  }
  await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}),
    form.locator('a.button, a').filter({ hasText: /^\s*Search\s*$/ }).first().click()]);
  return readList(page);
}

// itemid of a listing row (its Quicklink "Go" link: javascript:document.go2071.submit())
export async function rowItemId(page: Page, rowText: string): Promise<string> {
  const href = await page.locator('#dataRow tr.dataListMid').filter({ hasText: rowText }).first().locator('a[href*="document.go"]').first().getAttribute('href').catch(() => null);
  return href?.match(/go(\d+)/)?.[1] ?? '';
}

// 13-19 digit numbers that pass the Luhn check = a full card number. Use on PAN values only (IDs and MIDs can pass Luhn too)
export function fullPans(text: string): string[] {
  const luhn = (d: string) => { let s = 0; for (let i = 0; i < d.length; i++) { let n = Number(d[d.length - 1 - i]); if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; };
  return [...new Set((text.match(/(?<![\d*])\d{13,19}(?![\d*])/g) ?? []).filter(luhn))];
}

// Every page of the listing now open ("Page 1 of N"; pager links GET <list>?page=n), rows joined
export async function readAllPages(page: Page, maxPages = 30): Promise<ListResult & { pages: number }> {
  const first = await readList(page);
  const m = ((await page.locator('#totalRecord, .leftTR').first().innerText().catch(() => '')) ?? '').match(/Page\s+\d+\s+of\s+(\d+)/);
  const pages = m ? Number(m[1]) : 1;
  const base = first.url.replace(/([?&])page=\d+&?/, '$1').replace(/[?&]$/, '');
  const rows = [...first.rows];
  for (let p = 2; p <= Math.min(pages, maxPages); p++) {
    await page.goto(`${base}${base.includes('?') ? '&' : '?'}page=${p}`);
    rows.push(...(await readList(page)).rows);
  }
  return { ...first, rows, pages };
}

// Status History page / pop-up: div grid (#tblHeaderMid .col = columns; #tblWhiteMid / #tblGreyMid .col = rows), or a table
export async function readHistory(page: Page): Promise<{ columns: string[]; rows: string[][] }> {
  await page.waitForLoadState('load');
  return page.evaluate(() => {
    const cells = (el: Element) => Array.from(el.querySelectorAll(':scope > .col')).map((c) => (c as HTMLElement).innerText.replace(/\s+/g, ' ').trim());
    const head = document.querySelector('#tblHeaderMid');
    if (head) return { columns: cells(head).filter(Boolean), rows: Array.from(document.querySelectorAll('[id="tblWhiteMid"], [id="tblGreyMid"]')).map(cells).filter((r) => r.some(Boolean)) };
    const all = Array.from(document.querySelectorAll('tr')).map((tr) => Array.from(tr.children).map((c) => (c as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
    const h = all.findIndex((r) => r.some((c) => /^Date\s*\/\s*Time/i.test(c)));
    return h < 0 ? { columns: [], rows: [] } : { columns: all[h].filter(Boolean), rows: all.slice(h + 1).filter((r) => r.some(Boolean)) };
  });
}

// "dd Mon yyyy" (optionally "/ hh:mm:ss") -> time value, for order checks
export const portalTime = (s: string) => { const d = Date.parse(s.replace(/\s*\/\s*(\d{2}:\d{2}(:\d{2})?)/, ' $1').trim()); return Number.isNaN(d) ? NaN : d; };

// Options of the first row's Quicklink dropdown
export async function quicklinkOptions(page: Page): Promise<string[]> {
  return page.locator('#dataRow tr.dataListMid select').first().evaluate((s) => Array.from((s as HTMLSelectElement).options).map((o) => (o.textContent ?? '').trim())).catch(() => []);
}

// Press the form's Submit with the mandatory text empty, never letting the request reach the portal: the form's own
// action URL is aborted first. Returns the alert / inline messages shown, and whether a request was attempted at all.
export async function submitEmpty(page: Page, formName: string): Promise<{ messages: string[]; attempted: boolean }> {
  const action = await page.locator(`form[name="${formName}"]`).first().evaluate((f) => (f as HTMLFormElement).action).catch(() => '');
  let attempted = false;
  const target = action ? new URL(action).pathname : '';
  const matcher = (u: URL) => !!target && u.pathname === target;
  const blocker = (route: import('@playwright/test').Route) => { attempted = true; return route.abort(); };
  await page.route(matcher, blocker);
  const messages: string[] = [];
  const onDialog = (d: import('@playwright/test').Dialog) => { messages.push(d.message()); d.dismiss().catch(() => {}); };
  page.on('dialog', onDialog);
  await page.locator(`form[name="${formName}"] a, a`).filter({ hasText: /^\s*Submit\s*$/ }).first().click();
  await page.waitForTimeout(1500);
  page.off('dialog', onDialog);
  // the block is lifted again, so a later real Submit on this page goes through (28 Dec 2026: it stayed and blocked ADM-038)
  await page.unroute(matcher, blocker);
  const inline = await page.locator('.error, .errorMsg, label.error, .errMsg, [id*="error" i]').allInnerTexts().catch(() => []);
  messages.push(...inline.map((t) => t.trim()).filter(Boolean));
  return { messages, attempted };
}

// Visible text of the main content
// (textContent, so collapsed sections count; inline <script> / <style> blocks are left out)
export const mainText = async (page: Page) => (await page.locator('#rightMainContent').evaluate((el) => {
  const c = el.cloneNode(true) as HTMLElement;
  c.querySelectorAll('script, style, title').forEach((x) => x.remove());
  return c.textContent ?? '';
}).catch(() => '')).replace(/\s+/g, ' ');

// Editable fields inside the main content (read-only pages must have none)
export const editableFields = (page: Page) =>
  page.locator('#rightMainContent').locator('input:not([type=hidden]):not([readonly]):not([type=submit]):not([type=button]), select, textarea').count();

// The Search Standard (common/utils/searchStandard.ts) on a Merchant Portal listing: types the value in the page's own
// search box (searchBox above) and reads the result. The known record may be on a later page (% alone, blank, one
// character): then up to scanPages pages are read. listPath may carry filters, e.g. a date range.
export function mpSearchListing(page: Page, listPath: string, scanPages = 30): SearchListing {
  return {
    search: async (value) => { await searchBox(page, listPath, value); },
    read: async (record) => {
      const r = await readList(page);
      const texts = r.rows.map((c) => c.join(' '));
      const has = (rows: string[]) => rows.some((t) => t.toLowerCase().includes(record.toLowerCase()));
      let hasRecord = has(texts);
      if (!hasRecord && r.rows.length && !r.error && scanPages > 1) hasRecord = has((await readAllPages(page, scanPages)).rows.map((c) => c.join(' ')));
      return { rows: r.rows.length, hasRecord, errorPage: r.error || /\/issue\//.test(r.url), message: r.noRecord ? 'No record found' : '', texts };
    }
  };
}
