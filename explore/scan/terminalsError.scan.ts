// READ-ONLY (9 Dec 2026): why Fassbayar Terminal Summary opens /issue/generalError (TC-TRM-001 / 002, XCUT-001 / 004).
// Follows the user's path (Home -> Manage Mobile Users -> Quicklinks "Terminal Summary") and records every document
// request / redirect, then tries the same list by its address, a TID search and narrower date ranges. GET pages only.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts terminalsError
// Output: explore/scan/results/terminalsError-<env>.json (git-ignored), screenshots test-results/scan/terminalsError-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/scan/terminalsError-${env}`;
const OUT = `explore/scan/results/terminalsError-${env}.json`;
const rel = (u: string) => u.replace(/^https?:\/\/[^/]+/, '');

test(`Terminal Summary error on ${ENV_NAME} (read-only)`, async ({ page }) => {
  test.setTimeout(8 * 60_000);
  page.setDefaultTimeout(60_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, scannedAt: new Date().toISOString() };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  let n = 1;
  const shot = (p: Page, l: string) => p.screenshot({ path: `${SHOTS}/${String(n++).padStart(2, '0')}-${l}.png`, fullPage: true }).catch(() => {});

  // every main-document response: url, status, redirect target, time
  let docs: { url: string; status: number; location?: string; ms: number }[] = [];
  const started = new Map<string, number>();
  page.on('request', (r) => { if (r.isNavigationRequest()) started.set(r.url(), Date.now()); });
  page.on('response', async (r) => {
    if (!r.request().isNavigationRequest()) return;
    docs.push({ url: rel(r.url()), status: r.status(), location: r.headers()['location'], ms: Date.now() - (started.get(r.url()) ?? Date.now()) });
  });
  const state = async () => ({
    url: rel(page.url()), title: await page.title(),
    error: /An error has occurred/.test(await page.locator('body').innerText().catch(() => '')),
    total: ((await page.locator('body').innerText().catch(() => '')).match(/Total Records:?\s*\d+/) ?? [''])[0]
  });
  const run = async (key: string, fn: () => Promise<unknown>) => {
    docs = [];
    console.log(`[scan] ${new Date().toLocaleTimeString()} ${key}`);
    try { await fn(); out[key] = { ...(await state()), chain: docs }; }
    catch (e) { out[key] = { failed: String(e).split('\n')[0].slice(0, 200), ...(await state()), chain: docs }; }
    await shot(page, key);
    save();
  };

  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  // 1. the user's path: top menu Manage Mobile Users, then the left panel link
  await run('1-menuManageMobileUsers', async () => {
    await page.locator('#topNavi a[href="/mobileUser"]').click();
    await page.waitForLoadState('load');
  });
  await run('2-leftPanelTerminalSummary', async () => {
    out.leftPanelHref = await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Terminal Summary\s*$/ }).first().getAttribute('href');
    await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Terminal Summary\s*$/ }).first().click();
    await page.waitForLoadState('load');
  });
  // 3. the same by address
  await run('3-gotoTerminal', () => page.goto('/terminal', { waitUntil: 'load' }));
  await run('4-gotoTerminalList', () => page.goto('/terminal/list', { waitUntil: 'load' }));
  // 5. TID search box (no date range); a TID that exists on Fassbayar is not known, so a short number
  await run('5-searchTid', () => page.goto('/terminal/search?search=1', { waitUntil: 'load' }));
  // 6. narrower date ranges on the list (default is the last 3 months)
  const d = (offsetDays: number) => {
    const x = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kuala_Lumpur' }));
    x.setDate(x.getDate() + offsetDays);
    return x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace('Sept', 'Sep');
  };
  for (const [key, from] of [['6-range1day', d(0)], ['7-range7days', d(-7)], ['8-range30days', d(-30)]] as const) {
    await run(key, () => page.goto(`/terminal/list?mid=&muid=&status=&from=${encodeURIComponent(from)}&to=${encodeURIComponent(d(0))}`, { waitUntil: 'load' }));
  }
  for (const s of ['Available', 'Active', 'Deleted']) {
    await run(`9-status-${s}`, () => page.goto(`/terminal/list?mid=&muid=&status=${s}&from=${encodeURIComponent(d(-90))}&to=${encodeURIComponent(d(0))}`, { waitUntil: 'load' }));
  }
  // 10. one day at a time, Active only, 9 Nov .. 2 Dec (where the 30-day range fails and 7 days does not)
  const days: Record<string, string> = {};
  for (let off = -7; off >= -31; off--) {
    const day = d(off);
    docs = [];
    await page.goto(`/terminal/list?mid=&muid=&status=Active&from=${encodeURIComponent(day)}&to=${encodeURIComponent(day)}`, { waitUntil: 'load' });
    const st = await state();
    days[day] = st.error ? 'ERROR' : (st.total || 'no rows');
    if (st.error) await shot(page, `10-day-${day.replace(/ /g, '')}`);
  }
  out.activeByDay = days;
  // 11. mobile users created on the failing day (their TIDs), then each TID with the Status filter on that day
  const bad = Object.entries(days).filter(([, v]) => v === 'ERROR').map(([k]) => k);
  out.badDays = bad;
  const mu: Record<string, unknown> = {};
  for (const day of bad) {
    await page.goto(`/mobileUser/list?mid=&muid=&status=&from=${encodeURIComponent(day)}&to=${encodeURIComponent(day)}`, { waitUntil: 'load' });
    await shot(page, `11-mobileUsers-${day.replace(/ /g, '')}`);
    mu[day] = { url: rel(page.url()), rows: await page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) =>
      Array.from(tr.querySelectorAll('td')).slice(0, 5).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim()))) };
  }
  out.mobileUsersOnBadDays = mu;
  // each mobile user of that day: Terminal Summary filtered by its Mobile User ID (Active, that day)
  const muRows = Object.values(mu).flatMap((v) => (v as { rows: string[][] }).rows);
  const perMu: Record<string, string> = {};
  for (const r of muRows.slice(0, 15)) {
    const id = r[1];
    if (!id) continue;
    for (const day of bad) {
      await page.goto(`/terminal/list?mid=&muid=${encodeURIComponent(id)}&status=&from=${encodeURIComponent(day)}&to=${encodeURIComponent(day)}`, { waitUntil: 'load' });
      const st = await state();
      perMu[`${id} @ ${day}`] = st.error ? 'ERROR' : (st.total || 'no rows');
    }
  }
  out.terminalByMobileUser = perMu;
  save();
});
