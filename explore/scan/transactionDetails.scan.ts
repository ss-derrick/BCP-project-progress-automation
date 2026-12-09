// READ-ONLY scan for sheet TXN-008 / 009 / 010 / 011 / 012 (8 Dec 2026), before writing the tests:
//   the newest transaction of today, else of yesterday (APH lists yesterday in the day) -> View Details:
//   labels per section (TXN-008), PAN / expiry / cardholder VALUES masked? (TXN-009, values never logged in full),
//   Merchant / Customer Receipt (PDF) links + downloaded file type / size (TXN-010), "Void Payment Now" -> the Void
//   Payment Review & Confirm page (TXN-012: NEVER Submit), Export to CSV of today's list (TXN-011: header + rows).
// Never Submit, never confirm, no void. Output (git-ignored): explore/scan/results/transactionDetails-<env>.json / .png
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionDetails
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { TransactionSummaryPage } from '../../common/pages/TransactionSummaryPage';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };
const mask = (v: string) => v.replace(/\d(?=\d{4})/g, (d, i) => (i < 6 ? d : '#'));   // keep first 6 / last 4 at most

// label -> value pairs and section titles of the content area (values of PAN-like fields masked)
async function readPage(page: Page, name: string) {
  await page.waitForLoadState('networkidle').catch(() => {});
  const s = await page.evaluate(() => {
    const txt = (e: Element | null | undefined) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const c = document.querySelector('#rightMainContent') ?? document.body;
    const leaves = Array.from(c.querySelectorAll('*')).filter((e) => !e.children.length).map(txt).filter(Boolean);
    const pairs = Array.from(c.querySelectorAll('tr')).map((tr) => Array.from(tr.querySelectorAll('td, th')).map(txt))
      .filter((r) => r.length >= 2 && r.length <= 4);
    const links = Array.from(c.querySelectorAll('a, input[type=button], input[type=submit], button'))
      .map((a) => ({ text: txt(a) || (a as HTMLInputElement).value || '', href: a.getAttribute('href') ?? '', onclick: (a.getAttribute('onclick') ?? '').slice(0, 120) }))
      .filter((l) => l.text);
    const headings = Array.from(c.querySelectorAll('h1, h2, h3, h4, .sectionTitle, .title, legend, .tabTitle')).map(txt).filter(Boolean);
    return { url: location.href, title: document.title, headings, leaves: Array.from(new Set(leaves)).slice(0, 200), pairs, links };
  });
  const sensitive = /PAN|Account No|Card Holder|Expiry/i;
  s.pairs = s.pairs.map((r) => (sensitive.test(r[0]) ? [r[0], ...r.slice(1).map(mask)] : r));
  s.leaves = s.leaves.map((t) => (/^\d{12,19}$/.test(t) ? mask(t) : t));
  log[name] = s;
  await page.screenshot({ path: `${OUT}/transactionDetails-${env}-${name}.png`, fullPage: true });
  console.log(`[${name}] ${s.url} | ${s.title} | headings: ${s.headings.join(' / ')}`);
  return s;
}

test(`scan transaction details, receipts, void page, export on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(600_000);
  fs.mkdirSync(OUT, { recursive: true });
  const save = () => fs.writeFileSync(`${OUT}/transactionDetails-${env}.json`, JSON.stringify(log, null, 2));

  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const trx = new TransactionSummaryPage(page);
  await trx.open();

  // ---- TXN-011: Export to CSV of today's list (download only) ----
  log.todayRows = await trx.rows.count();
  const exportBtn = page.locator('#rightMainContent').getByText(/Export to CSV/i).first();
  log.exportButton = { count: await exportBtn.count() };
  if (await exportBtn.count()) {
    const dl = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), exportBtn.click()]).then(([d]) => d).catch((e) => String(e));
    if (typeof dl === 'string') log.export = { error: dl.slice(0, 300) };
    else {
      const p = await dl.path();
      const text = fs.readFileSync(p, 'utf8');
      const lines = text.split(/\r?\n/).filter(Boolean);
      log.export = { file: dl.suggestedFilename(), url: dl.url(), lines: lines.length, header: lines[0], firstRow: (lines[1] ?? '').replace(/\d{12,19}/g, mask) };
    }
  }
  save();

  // ---- pick a transaction: today's newest, else yesterday's ----
  let day = 'today';
  if (!(await trx.rows.count())) {
    await trx.searchDate(new Date(Date.now() - 86_400_000));
    day = 'yesterday';
  }
  log.dayUsed = day;
  log.rowsOfDay = await trx.rows.count();
  if (!(await trx.rows.count())) { log.stop = 'no transaction today or yesterday'; save(); return; }
  log.rowUsed = await trx.readRow(trx.rows.first());
  const opened = await trx.openDetails(trx.rows.first());
  log.detailsOpened = opened;
  const details = await readPage(page, '1-details');
  save();
  if (opened !== 'details') return;
  const detailsUrl = page.url();

  // ---- TXN-010: receipt links + downloaded file ----
  const receipts: unknown[] = [];
  for (const name of ['Merchant Receipt', 'Customer Receipt']) {
    const link = page.locator('#rightMainContent').getByText(new RegExp(name, 'i')).first();
    const r: Record<string, unknown> = { name, count: await link.count() };
    if (await link.count()) {
      r.href = await link.getAttribute('href').catch(() => null);
      const res = await Promise.race([
        page.waitForEvent('download', { timeout: 30_000 }).then(async (d) => {
          const p = await d.path(); const b = fs.readFileSync(p); fs.writeFileSync(`${OUT}/transactionDetails-${env}-${name.split(' ')[0].toLowerCase()}.pdf`, b);
          return { kind: 'download', file: d.suggestedFilename(), bytes: b.length, magic: b.subarray(0, 5).toString('latin1') };
        }),
        page.context().waitForEvent('page', { timeout: 30_000 }).then(async (p) => {
          await p.waitForLoadState('load').catch(() => {});
          const out = { kind: 'popup', url: p.url(), title: await p.title().catch(() => '') }; await p.close(); return out;
        }),
        link.click().then(() => new Promise((res) => setTimeout(res, 31_000))).then(() => ({ kind: 'none' }))
      ]).catch((e) => ({ kind: 'error', error: String(e).slice(0, 200) }));
      r.result = res;
      if (page.url() !== detailsUrl) { r.navigatedTo = page.url(); await page.goto(detailsUrl); }
    }
    receipts.push(r);
  }
  log.receipts = receipts;
  save();

  // ---- TXN-012: Void Payment Now -> Review & Confirm (NEVER Submit) ----
  const voidLink = page.locator('#rightMainContent').getByText('Void Payment Now', { exact: true }).first();
  log.voidButton = { count: await voidLink.count(), href: await voidLink.getAttribute('href').catch(() => null), status: (details.pairs as string[][]).find((p) => /Payment Status/i.test(p[0])) };
  const vhref = String((log.voidButton as { href: string | null }).href ?? '');
  const vonclick = await voidLink.getAttribute('onclick').catch(() => null);
  (log.voidButton as Record<string, unknown>).onclick = vonclick;
  // only a plain link to the Void Payment PAGE is followed (a script / ajax action could void at once: not clicked)
  if (await voidLink.count() && /^(\/transaction\/)?void\?itemid=\d+$/.test(vhref) && !vonclick && !/submit|confirm|doVoid/i.test(vhref)) {
    await page.goto(vhref.startsWith("/") ? vhref : `/transaction/${vhref}`);
    await page.waitForLoadState('load');
    await readPage(page, '2-void-review');   // read only: Submit is NOT clicked
    await page.goto(detailsUrl);
  }
  save();
});
