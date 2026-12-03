// READ-ONLY exploration (1 Dec 2026) for baseline XCUT-001 / 003 / 004 (both sheets, area 12.1 Listing behaviour):
//   001 pagination on every listing (page 2, next, previous, last; Total Records; "Page x of y"),
//   003 browser title of every screen = "{Screen name} | Soft Space",
//   004 every screen reachable from the top menu, the left panels (Quicklinks) and Home.
// Only GET links are followed: top menu, left-panel links, Home Quicklinks, pagination links. Nothing is submitted;
// action pages (suspend / activate / void / settle / delete / reset / logout) are never opened.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts crossCutting
// Output: explore/scan/results/crossCutting-<env>.json (git-ignored), screenshots test-results/crossCutting-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/crossCutting-${env}`;
const OUT = `explore/scan/results/crossCutting-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();
const rel = (u: string) => u.replace(/^https?:\/\/[^/]+/, '');
const NEVER = /logout|suspend|activate|unsuspend|void|settleCredit|delete|reset|revoke|retry|toggle|getEnable|getDisable|unlink|doUpdate|submit|export|download/i;

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}

// GET links of the top menu, the left panel and the page body's Quicklinks boxes
async function navLinks(page: Page) {
  return page.evaluate(() => {
    const vis = (e: Element) => !!((e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight);
    const pick = (sel: string, where: string) => Array.from(document.querySelectorAll(sel)).map((a) => ({
      where, text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') ?? '', visible: vis(a)
    })).filter((l) => l.href && !l.href.startsWith('javascript') && !l.href.startsWith('#'));
    return [
      ...pick('#topNavi a', 'top menu'),
      ...pick('.quicklinkBox a', 'Home Quicklinks'),
      ...pick('#leftPanel a', 'left panel')
    ];
  });
}

// Pagination block of a listing: its text, links, Total Records, rows on the page
async function pagination(page: Page) {
  return page.evaluate(() => {
    const t = (e: Element | null) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const main = document.querySelector('#rightMainContent') ?? document.body;
    const text = t(main);
    const pager = Array.from(main.querySelectorAll('.pagination, .paging, .pager, #pagination, [class*=pagin], [id*=pagin], [class*=page]'))
      .filter((e) => /page|next|prev|last|first|\b\d+\b/i.test(t(e))).slice(0, 3);
    const links = Array.from(main.querySelectorAll('a')).filter((a) => /^(\d+|next|previous|prev|last|first|>|>>|<|<<|»|«|›|‹)$/i.test(t(a)))
      .map((a) => ({ text: t(a), href: a.getAttribute('href'), onclick: a.getAttribute('onclick'), cls: a.className }));
    return {
      totalRecords: text.match(/Total Records?\s*:?\s*[\d,]+/i)?.[0] ?? null,
      pageOf: text.match(/Page\s*\d+\s*of\s*\d+/i)?.[0] ?? null,
      showing: text.match(/(Showing|Display(ing)?)[^.]{0,60}/i)?.[0] ?? null,
      rows: main.querySelectorAll('#dataRow tr.dataListMid, tr.dataListMid, #dataRow tr').length,
      pagerHtml: pager.map((e) => `${e.tagName.toLowerCase()}#${e.id}.${e.className}: ${t(e).slice(0, 160)}`),
      links
    };
  });
}

test('XCUT-001 / 003 / 004 (read-only)', async ({ page }) => {
  test.setTimeout(900_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  page.on('dialog', (d) => d.dismiss().catch(() => undefined));
  await login(page);

  // 004: walk the UI. Start at Home, follow every top-menu and left-panel link once (GET only), collecting links.
  const seen = new Map<string, { from: string; where: string; text: string }>();
  const queue: string[] = ['/console'];
  const visited = new Set<string>();
  const titles: Record<string, { title: string; heading: string }> = {};
  while (queue.length && visited.size < 60) {
    const url = queue.shift()!;
    const key = url.split('?')[0];
    if (visited.has(key)) continue;
    visited.add(key);
    try {
      await page.goto(url, { timeout: 45_000 });
      await page.waitForLoadState('load');
    } catch (e) { titles[url] = { title: `ERROR ${String(e).slice(0, 80)}`, heading: '' }; continue; }
    titles[rel(page.url())] = {
      title: await page.title(),
      heading: sp(await page.locator('#rightMainContent h1, #rightMainContent h2, #rightMainContent .title, #rightMainContent .pageTitle').first().innerText({ timeout: 2_000 }).catch(() => ''))
    };
    for (const l of await navLinks(page)) {
      const href = rel(new URL(l.href, page.url()).toString());
      if (!href.startsWith('/') || NEVER.test(href)) continue;
      if (!seen.has(href.split('?')[0])) seen.set(href.split('?')[0], { from: key, where: l.where, text: l.text });
      if (!visited.has(href.split('?')[0])) queue.push(href);
    }
  }
  out.reachable = Object.fromEntries(seen);
  out.titles = titles;

  // 001: pagination on each listing (first page, then page 2 / next / last as links allow)
  const listings = ['/company', '/company/parentCompanyListing', '/mobileUser', '/terminal', '/reader', '/fasstap/list',
    '/transaction', '/creditSettlement', '/admin', '/admin/errorLog', '/admin/auditTrail', '/admin/ippList', '/admin/getCardBrandList'];
  const pag: Record<string, unknown> = {};
  for (const l of listings) {
    try {
      await page.goto(l, { timeout: 45_000 });
      await page.waitForLoadState('load');
      const first = await pagination(page);
      const r: Record<string, unknown> = { url: rel(page.url()), title: await page.title(), first };
      const next = first.links.find((x) => /^(next|>|»|›)$/i.test(x.text)) ?? first.links.find((x) => x.text === '2');
      if (next) {
        await page.locator('#rightMainContent a').filter({ hasText: new RegExp(`^\\s*${next.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) }).first().click({ timeout: 10_000 });
        await page.waitForLoadState('load');
        r.afterNext = { url: rel(page.url()), ...(await pagination(page)) };
        const last = (await pagination(page)).links.find((x) => /^(last|>>|»»)$/i.test(x.text));
        if (last) {
          await page.locator('#rightMainContent a').filter({ hasText: new RegExp(`^\\s*${last.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) }).first().click({ timeout: 10_000 });
          await page.waitForLoadState('load');
          r.afterLast = { url: rel(page.url()), ...(await pagination(page)) };
        }
      }
      await page.screenshot({ path: `${SHOTS}/list${l.replace(/\//g, '-')}.png`, fullPage: false });
      pag[l] = r;
    } catch (e) { pag[l] = { error: String(e).slice(0, 200) }; }
  }
  out.pagination = pag;

  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log('done', Object.keys(titles).length, 'pages,', seen.size, 'links');
});
