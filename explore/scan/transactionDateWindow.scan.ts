// READ-ONLY scan of Manage Transactions > Transaction Summary: the Date box and the 1-day window
// (sheet TXN-001 / 002 / 003, APH + Fassbayar, 7 Dec 2026). Before writing those tests, learn:
//   - the Date box (id, name, read-only?, value, datepicker min / max date)
//   - Date = today -> Search: rows, Total Records, dates of the rows
//   - Date = yesterday -> can it be picked? -> Search: rows / message
//   - search box with an older Transaction ID (yesterday's, else the known one): rows / message
// Clicks only the datepicker, the two Search buttons and the search box. Never Export, View Details,
// void / refund / settle. Output: explore/scan/results/transactionDateWindow-<env>-*.json / .png (git-ignored).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionDateWindow
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { knownTransactionFor } from '../../common/testdata/knownTransactions';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };

async function state(page: Page, name: string): Promise<Record<string, unknown>> {
  await page.waitForLoadState('networkidle').catch(() => {});
  const s = await page.evaluate(() => {
    const txt = (e: Element | null | undefined) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const box = document.querySelector('form[name="filterForm"] input.filterDate') as HTMLInputElement | null;
    const headers = Array.from(document.querySelectorAll('#dataRow tr.dataTitleMid th')).map(txt);
    const rows = Array.from(document.querySelectorAll('#dataRow tr.dataListMid')).map((r) =>
      Array.from(r.querySelectorAll('td')).map((c) => txt(c).slice(0, 60)));
    const content = document.querySelector('#rightMainContent') ?? document.body;
    const messages = Array.from(content.querySelectorAll('*'))
      .filter((e) => e.children.length === 0)
      .map(txt)
      .filter((t) => /record|archive|only|between|please|error|not available|no data/i.test(t) && t.length < 200);
    return {
      url: location.href,
      dateBox: box && { id: box.id, name: box.name, cls: box.className, value: box.value, readOnly: box.readOnly,
        disabled: box.disabled },
      totalRecords: txt(Array.from(content.querySelectorAll('*')).find((e) => /^Total Records:/.test(txt(e)) && e.children.length === 0)),
      headers, rowCount: rows.length, firstRows: rows.slice(0, 5), rowDates: rows.map((r) => r[0]?.slice(0, 11)),
      messages: Array.from(new Set(messages)).slice(0, 20)
    };
  });
  // jQuery UI datepicker limits, if the page uses it
  const limits = await page.evaluate(() => {
    const $ = (window as unknown as { jQuery?: (s: string) => { datepicker?: (a: string, b: string) => unknown } }).jQuery;
    const el = document.querySelector('form[name="filterForm"] input.filterDate');
    if (!$ || !el) return null;
    try {
      const j = $(`#${el.id}`);
      return { minDate: String(j.datepicker?.('option', 'minDate')), maxDate: String(j.datepicker?.('option', 'maxDate')) };
    } catch { return 'no datepicker options'; }
  });
  const out = { ...s, datepicker: limits };
  log[name] = out;
  await page.screenshot({ path: `${OUT}/transactionDateWindow-${env}-${name}.png`, fullPage: true });
  console.log(`[${name}] ${s.url} | ${s.totalRecords} | rows ${s.rowCount} | date box ${JSON.stringify(s.dateBox)} | ${JSON.stringify(limits)}`);
  return out;
}

test(`scan Transaction Summary date window on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(300_000);
  fs.mkdirSync(OUT, { recursive: true });
  const save = () => fs.writeFileSync(`${OUT}/transactionDateWindow-${env}.json`, JSON.stringify(log, null, 2));

  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  await page.locator('#topNavi a[href="/transaction"]').click();
  await page.waitForURL(/\/transaction\/list/, { timeout: 60_000 });
  await state(page, '1-open');

  const box = page.locator('form[name="filterForm"] input.filterDate');
  const filterSearch = page.locator('form[name="filterForm"]').getByRole('link', { name: 'Search', exact: true });

  // Date = today -> Search
  await filterSearch.click();
  await page.waitForLoadState('domcontentloaded');
  await state(page, '2-today-search');

  // Date = yesterday: open the datepicker, record what it allows, pick yesterday if it can be picked
  const y = new Date(); y.setDate(y.getDate() - 1);
  await box.click();
  const picker = page.locator('#ui-datepicker-div');
  const shown = await picker.isVisible().catch(() => false);
  if (shown && y.getMonth() !== new Date().getMonth()) await picker.locator('.ui-datepicker-prev').click().catch(() => {});
  const dayCell = picker.locator('td').filter({ has: page.locator(`a:text-is("${y.getDate()}"), span:text-is("${y.getDate()}")`) }).first();
  log.yesterdayPicker = {
    pickerShown: shown,
    month: shown ? (await picker.locator('.ui-datepicker-title').innerText().catch(() => '')) : '',
    yesterday: y.toDateString(),
    yesterdayCellClass: shown ? await dayCell.getAttribute('class').catch(() => 'not found') : 'no picker',
    disabledDays: shown ? (await picker.locator('td.ui-datepicker-unselectable').count()) : -1
  };
  await page.screenshot({ path: `${OUT}/transactionDateWindow-${env}-3-picker.png`, fullPage: true });
  console.log('[3-picker]', JSON.stringify(log.yesterdayPicker));
  const selectable = shown && !(/unselectable|disabled/.test(String(log.yesterdayPicker && (log.yesterdayPicker as { yesterdayCellClass: string }).yesterdayCellClass)));
  let olderId = '';
  if (selectable) {
    await dayCell.locator('a').click();
    await filterSearch.click();
    await page.waitForLoadState('domcontentloaded');
    const yest = await state(page, '4-yesterday-search');
    olderId = (((yest.firstRows as string[][])[0] ?? [])[1] ?? '').split(/\s+/)[0];
  } else {
    await page.keyboard.press('Escape');
    log['4-yesterday-search'] = 'yesterday cannot be picked in the datepicker';
  }
  save();

  // "No record found" for yesterday can also mean no sales that day: also pick the date of the known transaction
  // (it surely had one), through the datepicker's month / year lists
  const knownTrx = knownTransactionFor(ENV_NAME);
  const kd = knownTrx && /^\d{8}(\d{2})(\d{2})(\d{2})/.exec(knownTrx.trxId);   // <TID 8><dd><MM><yy>... (APH / Fassbayar IDs)
  if (kd) {
    const [dd, mm, yy] = [Number(kd[1]), Number(kd[2]), 2000 + Number(kd[3])];
    log.knownDate = `${dd}/${mm}/${yy}`;
    await box.click();
    await picker.locator('select.ui-datepicker-year').selectOption(String(yy)).catch(() => {});
    await picker.locator('select.ui-datepicker-month').selectOption(String(mm - 1)).catch(() => {});
    const cell = picker.locator('td:not(.ui-datepicker-other-month) a').filter({ hasText: new RegExp(`^${dd}$`) });
    if (await cell.count()) {
      await cell.first().click();
      await filterSearch.click();
      await page.waitForLoadState('domcontentloaded');
      await state(page, '4b-known-date-search');
    } else {
      log['4b-known-date-search'] = 'known date not offered by the datepicker';
      await page.keyboard.press('Escape');
    }
    save();
  }

  // Search box: an older Transaction ID (yesterday's newest if the list showed one, else the known transaction)
  const known = knownTransactionFor(ENV_NAME);
  const id = /^\d{10,}$/.test(olderId) ? olderId : known?.trxId ?? '';
  log.olderIdUsed = { id, from: id === olderId ? 'yesterday list' : 'knownTransactions.ts' };
  if (id) {
    await page.locator('#topNavi a[href="/transaction"]').click();
    await page.waitForURL(/\/transaction\/list/, { timeout: 60_000 });
    const search = page.locator('form[name="searchForm"] #search');
    await search.click();
    await search.fill(id);
    await page.locator('form[name="searchForm"]').getByRole('link', { name: 'Search', exact: true }).click();
    await page.waitForLoadState('domcontentloaded');
    await state(page, '5-older-id-search');
  }
  save();
});
