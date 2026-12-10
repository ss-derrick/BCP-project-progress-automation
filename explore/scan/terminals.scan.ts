// READ-ONLY dry run (9 Dec 2026) for baseline TRM-001 / TRM-002 (APH TC-APH-BP-TRM-001 / 002, rows 154-155;
// SCR-TRM-S01 All Terminals = Terminal Summary, /terminal, Field Registry FR-TRM-S01-001 ... 019):
//   001 page elements: search box, MID / Mobile User ID / Status / Date filters, columns, Quicklink, Fassbayar Sync
//       History (APH), Delete, Export to CSV. Delete and Export are only READ (never clicked: Delete removes terminals).
//   002 searches: full TID (search box), MID, Mobile User ID, Status = Available, a date range around a known terminal.
// Every search is a GET listing: nothing is changed.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts terminals
// Output: explore/scan/results/terminals-<env>.json (git-ignored: real TIDs / MIDs), screenshots test-results/scan/terminals-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/scan/terminals-${env}`;
const OUT = `explore/scan/results/terminals-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();

let n = 1;
const shot = async (page: Page, label: string) =>
  page.screenshot({ path: `${SHOTS}/${String(n++).padStart(2, '0')}-${label.replace(/[^\w-]+/g, '_').slice(0, 60)}.png`, fullPage: true }).catch(() => {});

// Everything a test needs from the listing
async function dump(page: Page) {
  await page.waitForLoadState('load').catch(() => {});
  return page.evaluate(() => {
    const vis = (e: Element) => !!((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
    const txt = (e: Element | null) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const main = document.querySelector('#rightMainContent') ?? document.body;
    return {
      url: location.pathname + location.search,
      title: document.title,
      headings: [...main.querySelectorAll('h1,h2,h3,h4,.barPaddTitle,.title24Black,.title18Black,.sectionTitle,legend')].filter(vis).map(txt).filter(Boolean),
      fields: [...document.querySelectorAll('input,select,textarea')].filter((e) => (e as HTMLInputElement).type !== 'hidden').map((e) => {
        const i = e as HTMLInputElement;
        return { tag: e.tagName, name: i.name, id: i.id, type: i.type, maxlength: i.maxLength, placeholder: i.placeholder, value: i.value,
          readonly: i.readOnly, disabled: i.disabled, visible: vis(e), cls: i.className,
          options: e.tagName === 'SELECT' ? [...(e as HTMLSelectElement).options].map((o) => o.text.trim()) : undefined };
      }),
      forms: [...main.querySelectorAll('form')].map((f) => ({ id: f.id, name: f.getAttribute('name'), action: f.getAttribute('action'), method: f.getAttribute('method') })),
      columns: [...main.querySelectorAll('table th, thead td')].filter(vis).map(txt).filter(Boolean),
      rows: [...main.querySelectorAll('#dataRow tr.dataListMid')].slice(0, 15).map((r) => [...r.querySelectorAll('td')].map(txt)),
      rowCount: [...main.querySelectorAll('#dataRow tr.dataListMid')].length,
      links: [...main.querySelectorAll('a,button,input[type=button],input[type=submit]')].filter(vis)
        .map((a) => ({ text: txt(a) || (a as HTMLInputElement).value, href: a.getAttribute('href'), id: a.id, cls: (a as HTMLElement).className,
          onclick: (a.getAttribute('onclick') ?? '').slice(0, 160) }))
        .filter((a) => a.text),
      leftPanel: [...document.querySelectorAll('.quicklinkBox a, #leftPanel a, .leftNav a, .sideBar a')].filter(vis).map(txt),
      total: ((main as HTMLElement).innerText.match(/Total Records:?\s*\d+/) ?? [''])[0],
      pageOf: ((main as HTMLElement).innerText.match(/Page \d+ of \d+/) ?? [''])[0],
      errors: [...main.querySelectorAll('[id$="Error"], .error, .errorMsg, .errormsg')].filter(vis).map((e) => ({ id: e.id, text: txt(e) })).filter((e) => e.text),
      text: (main as HTMLElement).innerText.replace(/[ \t]+/g, ' ').slice(0, 3000)
    };
  });
}

test(`dry run TRM-001 / 002 on ${ENV_NAME} (read-only)`, async ({ page }) => {
  test.setTimeout(10 * 60_000);
  page.setDefaultTimeout(20_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, scannedAt: new Date().toISOString() };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  const safe = async (key: string, fn: () => Promise<unknown>) => {
    console.log(`[scan] ${new Date().toLocaleTimeString()} ${key}`);
    try { out[key] = await fn(); } catch (e) { out[key] = { error: String(e).split('\n')[0].slice(0, 300) }; }
    save();
  };
  const dialogs: string[] = [];
  out.dialogs = dialogs;
  page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });

  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  // ---------- TRM-001: the page ----------
  await safe('summary', async () => {
    await page.goto('/terminal');
    await shot(page, 'terminal-summary');
    return dump(page);
  });
  await safe('quicklinkCells', () => page.locator('#dataRow tr.dataListMid').evaluateAll((rows) => rows.slice(0, 15).map((r) => {
    const tds = [...r.querySelectorAll('td')];
    return { status: (tds[1]?.textContent ?? '').trim(), quicklink: tds[5]?.innerHTML.replace(/\s+/g, ' ').trim().slice(0, 300), sync: tds[6]?.innerHTML.replace(/\s+/g, ' ').trim().slice(0, 300) };
  })));
  // Delete / Export / row checkboxes / Sync History links: attributes only
  await safe('actions', () => page.locator('#rightMainContent').evaluate((m) => {
    const pick = (re: RegExp) => [...m.querySelectorAll('a,button,input')].filter((e) => re.test((e.textContent ?? '') + ((e as HTMLInputElement).value ?? '')))
      .map((e) => ({ tag: e.tagName, text: (e.textContent ?? '').trim() || (e as HTMLInputElement).value, href: e.getAttribute('href'), id: e.id,
        onclick: e.getAttribute('onclick'), disabled: (e as HTMLButtonElement).disabled, cls: (e as HTMLElement).className }));
    return {
      delete: pick(/Delete/i), export: pick(/Export/i), syncHistory: pick(/Sync History/i).slice(0, 3),
      rowCheckboxes: [...m.querySelectorAll('#dataRow input[type=checkbox]')].slice(0, 3).map((c) => ({ name: (c as HTMLInputElement).name, value: (c as HTMLInputElement).value })),
      headerCheckbox: [...m.querySelectorAll('thead input[type=checkbox], th input[type=checkbox]')].map((c) => (c as HTMLInputElement).name || c.id)
    };
  }));
  await safe('statusFilterAvailable', async () => {
    await page.goto('/terminal');
    const status = page.locator('select[name="status"]').first();
    const opts = await status.evaluate((s) => [...(s as HTMLSelectElement).options].map((o) => o.text.trim()));
    const avail = opts.find((o) => /^available$/i.test(o));
    if (!avail) return { opts, note: 'no Available option' };
    await status.selectOption({ label: avail });
    await page.locator('#rightMainContent a, #rightMainContent button, #rightMainContent input[type=submit], #rightMainContent input[type=button]')
      .filter({ hasText: /^\s*Search\s*$/ }).last().click();
    await page.waitForLoadState('load');
    await shot(page, 'filter-available');
    return dump(page);
  });

  // Every terminal of the default list (all pages) and the Status = Active filter: which rows are "Active(New)" (9 Dec 4:40 PM)
  await safe('allRows', async () => {
    await page.goto('/terminal');
    const read = () => page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) =>
      Array.from(tr.querySelectorAll('td')).slice(0, 5).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
    const rows = await read();
    const pages = Number(((await page.locator('#pageInfo').first().innerText().catch(() => '')).match(/of\s*(\d+)/) ?? ['', '1'])[1]);
    for (let p = 2; p <= pages; p++) {
      await page.goto(`/terminal/list?page=${p}`);
      rows.push(...(await read()));
    }
    return rows;
  });
  await safe('filterActive', async () => {
    await page.goto('/terminal');
    await page.locator('select[name="status"]').first().selectOption({ label: 'Active' });
    await page.locator('#rightMainContent a, #rightMainContent button, #rightMainContent input[type=submit], #rightMainContent input[type=button]')
      .filter({ hasText: /^\s*Search\s*$/ }).last().click();
    await page.waitForLoadState('load');
    return dump(page);
  });

  // ---------- TRM-002: the searches ----------
  const searchBox = async (label: string, value: string) => {
    await page.goto('/terminal');
    await page.locator('#search').fill(value);
    await page.locator('#search').press('Enter');
    await page.waitForLoadState('load');
    await shot(page, `search-${label}`);
    const d = await dump(page);
    return { value, url: d.url, total: d.total, rowCount: d.rowCount, rows: d.rows, errors: d.errors };
  };
  // A filter of the All Terminals section; dates are set through the page (the boxes may be read-only date pickers)
  const filter = async (label: string, values: Record<string, string>) => {
    await page.goto('/terminal');
    for (const [name, v] of Object.entries(values)) {
      const box = page.locator(`[name="${name}"]`).first();
      if ((await box.evaluate((e) => e.tagName)) === 'SELECT') await box.selectOption({ label: v });
      else await box.evaluate((e, val) => { (e as HTMLInputElement).value = val; e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    }
    await page.locator('#rightMainContent a, #rightMainContent button, #rightMainContent input[type=submit], #rightMainContent input[type=button]')
      .filter({ hasText: /^\s*Search\s*$/ }).last().click();
    await page.waitForLoadState('load');
    await shot(page, `filter-${label}`);
    const d = await dump(page);
    return { values, url: d.url, total: d.total, rowCount: d.rowCount, rows: d.rows, errors: d.errors };
  };

  const first = ((out.summary as { rows?: string[][] })?.rows ?? []).find((r) => r.length > 4) ?? [];
  out.firstRow = first;
  const avRow = ((out.statusFilterAvailable as { rows?: string[][] })?.rows ?? []).find((r) => r.length > 4) ?? [];
  out.availableRow = avRow;
  const summaryCols = (out.summary as { columns?: string[] })?.columns ?? [];
  const col = (row: string[], name: RegExp) => row[summaryCols.findIndex((c) => name.test(c))] ?? '';
  const tid = col(first, /^TID/);
  const muid = col(first, /Mobile User ID/) || col(avRow, /Mobile User ID/);
  const midText = col(first, /^MID/) || col(avRow, /^MID/);
  const mid = (midText.match(/\d{9,15}/) ?? [''])[0];
  const created = col(first, /Created Date/);
  out.picked = { tid, muid, mid, created, columnsUsed: summaryCols };

  if (tid) await safe('searchTid', () => searchBox('tid', tid));
  if (mid) await safe('searchMidBox', () => searchBox('mid', mid));
  if (mid) await safe('filterMid', () => filter('mid', { mid }));
  if (muid && muid !== '-') await safe('filterMuid', () => filter('muid', { muid }));
  // date range: from / to = the first terminal's Created Date (the page's own format, read from the default From value)
  const dateFrom = ((out.summary as { fields?: { name: string; value: string }[] })?.fields ?? []).find((f) => f.name === 'from')?.value ?? '';
  out.defaultDates = { from: dateFrom, to: ((out.summary as { fields?: { name: string; value: string }[] })?.fields ?? []).find((f) => f.name === 'to')?.value ?? '' };
  const createdDay = (created.match(/\d{1,2}[ /-]\w{2,3}[ /-]\d{4}|\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/) ?? [''])[0];
  out.createdDay = createdDay;
  if (createdDay) await safe('filterDate', () => filter('date', { from: createdDay, to: createdDay }));

  save();
});
