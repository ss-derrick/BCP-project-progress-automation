import type { Page } from '@playwright/test';
import { merchantPortal as MP, mpScreens } from '../../portals.config';
import { portalDaysAgo, portalToday } from '../../common/utils/portalDate';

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
