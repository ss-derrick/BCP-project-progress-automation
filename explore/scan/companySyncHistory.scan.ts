// READ-ONLY exploration (30 Nov 2026) for baseline APH CMP-059 (SCR-CMP-S04 / S07, AEON BCP SSR-496):
//   Company Details > "Fassbayar Sync Status" (Last Sync Date, Last Sync Status) > "View Sync History >>"
//   (/company/syncHistory). Which values, columns, rows, paging and buttons does the screen have on TD-07?
// NOTHING IS CLICKED that changes data ("Retrigger FassBayar Sync" is never clicked).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companySyncHistory
// Output: explore/scan/results/companySyncHistory-<env>.json (local only, git-ignored), screenshots test-results/companySyncHistory-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { editViewCompanyFor, referenceCompanyFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/companySyncHistory-${env}`;
const OUT = `explore/scan/results/companySyncHistory-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}

async function openDetails(page: Page, mid: string): Promise<boolean> {
  await page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  if (!(await row.isVisible({ timeout: 20_000 }).catch(() => false))) return false;
  await row.locator('select.selectInTable').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/\/company\/viewDetails\?itemid=\d+/, { timeout: 30_000 });
  await page.waitForLoadState('load');
  return true;
}

// The "Fassbayar Sync Status" section of Company Details: its text, and the sync link / button as the page has them
async function syncSection(page: Page) {
  const main = page.locator('#rightMainContent');
  const text = sp(await main.innerText());
  const at = text.search(/Fassbayar Sync Status/i);
  const links = await main.locator('a, button, input[type=button]').evaluateAll((els) => els
    .map((e) => ({ tag: e.tagName.toLowerCase(), id: e.id, text: (e.textContent || (e as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim(),
      href: e.getAttribute('href'), onclick: e.getAttribute('onclick'), target: e.getAttribute('target') }))
    .filter((l) => /sync/i.test(`${l.text} ${l.id} ${l.href} ${l.onclick}`)));
  return { sectionText: at >= 0 ? text.slice(at, at + 400) : '(no "Fassbayar Sync Status" on the page)', syncLinks: links };
}

// The Sync History screen: headings, table headers, rows, paging, buttons
async function historyScreen(page: Page) {
  const main = page.locator('#rightMainContent');
  const tables = await main.locator('table').evaluateAll((ts) => ts.map((t) => ({
    id: t.id, cls: t.className,
    headers: Array.from(t.querySelectorAll('th')).map((h) => (h.textContent ?? '').replace(/\s+/g, ' ').trim()),
    rows: Array.from(t.querySelectorAll('tr')).filter((r) => r.querySelector('td')).slice(0, 8)
      .map((r) => Array.from(r.querySelectorAll('td')).map((d) => (d.textContent ?? '').replace(/\s+/g, ' ').trim())),
    rowCount: Array.from(t.querySelectorAll('tr')).filter((r) => r.querySelector('td')).length
  })));
  const buttons = await main.locator('a, button, input[type=button], input[type=submit]').evaluateAll((els) => els
    .map((e) => (e.textContent || (e as HTMLInputElement).value || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
  const fields = await main.locator('input:not([type=hidden]), select').evaluateAll((els) => els.map((e) => ({
    tag: e.tagName.toLowerCase(), id: e.id, name: (e as HTMLInputElement).name, type: (e as HTMLInputElement).type,
    options: e.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()) : undefined })));
  const text = sp(await main.innerText());
  return {
    url: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title(),
    headings: (await main.locator('h1, h2, h3, h4, .pageTitle, .title, legend').allInnerTexts()).map(sp).filter(Boolean),
    steps: (await page.locator('.steps li, .step, ul.stepNav li').allInnerTexts().catch(() => [])).map(sp).filter(Boolean),
    tables, buttons, fields, textStart: text.slice(0, 900), totalRecords: text.match(/Total Records?\s*:?\s*\d+/i)?.[0] ?? null
  };
}

test('APH CMP-059: Fassbayar Sync Status + Sync History (read-only)', async ({ page }) => {
  test.setTimeout(240_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  await login(page);

  // TD-07 (sheet test data) first, then TD-06 for comparison
  const companies = [
    { td: 'TD-07', ...editViewCompanyFor(ENV_NAME) },
    { td: 'TD-06', ...referenceCompanyFor(ENV_NAME) }
  ].filter((c) => c.mid);
  for (const c of companies) {
    const r: Record<string, unknown> = { businessName: c.businessName, mid: c.mid };
    out[c.td] = r;
    if (!(await openDetails(page, c.mid!))) { r.error = 'not found on All Companies'; continue; }
    r.detailsUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
    Object.assign(r, await syncSection(page));
    await shot(page, `${c.td}-details`);

    // View Sync History >> (a link: may open in the same tab, a new tab or a pop-up)
    const link = page.locator('#rightMainContent').locator('a, button, input[type=button]').filter({ hasText: /View Sync History/i }).first();
    if (!(await link.count())) { r.history = '(no View Sync History link)'; continue; }
    const popup = page.context().waitForEvent('page', { timeout: 5_000 }).catch(() => null);
    const calls: string[] = [];
    page.on('request', (q) => { if (/sync/i.test(q.url())) calls.push(`${q.method()} ${q.url().replace(/^https?:\/\/[^/]+/, '')}`); });
    await link.click();
    r.syncRequests = calls;
    const newPage = await popup;
    const hp = newPage ?? page;
    await hp.waitForLoadState('load');
    await hp.waitForTimeout(1_000);
    r.historyOpensIn = newPage ? 'new tab / window' : 'same tab';
    // 30 Nov first run: it is a pop-up ("Fassbayar Sync History") over Company Details, not a page
    await hp.waitForTimeout(2_000);
    // every visible element whose OWN text is the pop-up title, and visible dialog-like containers
    r.popupCandidates = await hp.evaluate(() => {
      const desc = (e: Element) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''}`;
      const vis = (e: Element) => !!((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
      const own = Array.from(document.querySelectorAll('body *')).filter((e) => vis(e) &&
        Array.from(e.childNodes).some((n) => n.nodeType === 3 && /Sync History/i.test(n.textContent ?? '')))
        .map((e) => { const chain: string[] = []; for (let x: Element | null = e; x && chain.length < 7; x = x.parentElement) chain.push(desc(x)); return chain; });
      const dialogs = Array.from(document.querySelectorAll('[role=dialog], .ui-dialog, .modal, .popup, .fancybox-wrap, #colorbox, #cboxContent, .lightbox, [id*=popup i], [id*=dialog i], [class*=popup i], [class*=dialog i]'))
        .filter(vis).map((e) => ({ el: desc(e), text: (e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 300),
          ths: Array.from(e.querySelectorAll('th')).map((h) => (h.textContent ?? '').trim()),
          tbodyRows: e.querySelectorAll('tbody tr').length,
          closers: Array.from(e.querySelectorAll('a, button, span, img, div')).filter((c) => /close/i.test(`${c.className} ${c.id} ${c.getAttribute('title') ?? ''}`)).map(desc) }));
      return { own, dialogs };
    });
    // fancybox iframe (30 Nov 2nd run): read inside it
    const fb = hp.frameLocator('.fancybox-wrap iframe');
    r.iframe = await fb.locator('body').evaluate((b) => ({
      src: location.pathname + location.search,
      headings: Array.from(b.querySelectorAll('h1, h2, h3, h4, .title, .pageTitle, legend')).map((h) => (h.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean),
      tables: Array.from(b.querySelectorAll('table')).map((t) => ({ id: t.id, cls: t.className,
        headerCells: Array.from(t.querySelectorAll('th, thead td, tr.header td, tr:first-child td')).map((h) => `${h.tagName.toLowerCase()}${h.className ? '.' + h.className : ''}: ${(h.textContent ?? '').replace(/\s+/g, ' ').trim()}`),
        rows: Array.from(t.querySelectorAll('tr')).map((tr) => `${tr.className}|${tr.id}| ${(tr.textContent ?? '').replace(/\s+/g, ' ').trim()}`).slice(0, 8) })),
      text: (b.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 600)
    })).catch((e) => `iframe not readable: ${String(e).slice(0, 200)}`);
    await hp.locator('a.fancybox-close').click().catch(() => undefined);
    r.closedPopup = !(await hp.locator('.fancybox-wrap').isVisible().catch(() => false));
    const title = hp.getByText('Fassbayar Sync History', { exact: true }).first();
    if (await title.isVisible({ timeout: 2_000 }).catch(() => false)) {
      r.popup = await title.evaluate((t) => {
        // the pop-up box: the nearest ancestor that also holds the table
        let box: HTMLElement | null = t as HTMLElement;
        while (box && !box.querySelector('table, th, iframe')) box = box.parentElement;
        const frame = box?.querySelector('iframe');
        const desc = (e: Element | null) => e ? `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className ? '.' + String(e.className).trim().split(/\s+/).join('.') : ''}` : null;
        const chain: string[] = [];
        for (let e: Element | null = t; e && chain.length < 6; e = e.parentElement) chain.push(desc(e)!);
        return {
          titleChain: chain, box: desc(box), iframeSrc: frame?.getAttribute('src') ?? null,
          headers: Array.from(box?.querySelectorAll('th, thead td') ?? []).map((h) => (h.textContent ?? '').replace(/\s+/g, ' ').trim()),
          tables: Array.from(box?.querySelectorAll('table') ?? []).map((tb) => ({ id: tb.id, cls: tb.className,
            bodyRows: Array.from(tb.querySelectorAll('tbody tr')).map((tr) => (tr.textContent ?? '').replace(/\s+/g, ' ').trim()) })),
          text: (box?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 600),
          closers: Array.from(document.querySelectorAll('a, button, span, img, div')).filter((e) => {
            const s = `${e.className} ${e.id} ${e.getAttribute('title') ?? ''} ${e.getAttribute('alt') ?? ''}`;
            return /close/i.test(s) && ((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
          }).slice(0, 5).map((e) => desc(e))
        };
      });
      // the network call that fills the table (if any)
      r.popupUrlNow = hp.url().replace(/^https?:\/\/[^/]+/, '');
    }
    r.history = await historyScreen(hp);
    await hp.screenshot({ path: `${SHOTS}/${c.td}-sync-history.png`, fullPage: true });
    if (newPage) await newPage.close(); else await page.goBack().catch(() => undefined);
  }

  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
