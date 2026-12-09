// READ-ONLY scan for sheet TXN-004 / 005 (APH + Fassbayar sheets, 8 Dec 2026), before writing the tests:
//   TXN-004  Company Details (TD-06) -> "View Transactions" (/transaction/company) and a mobile user of TD-06 ->
//            "View Transactions" (/transaction/mobileUser): URL, headers, rows, the MIDs / users listed
//   TXN-005  today's Transaction Summary (/transaction/list): the page SOURCE checked for a full card number (PAN),
//            cardholder name and expiry date
// Opens pages and reads them only: no Submit, Export, void, refund, suspend. Output (git-ignored):
// explore/scan/results/transactionViews-<env>.json / .png
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionViews
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME, PORTAL_PROFILE } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { CompanyDetailsPage } from '../../common/pages/CompanyDetailsPage';
import { MobileUsersPage } from '../../common/pages/MobileUsersPage';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };

// headers, rows and texts of a transaction listing
async function listing(page: Page, name: string): Promise<Record<string, unknown>> {
  await page.waitForLoadState('networkidle').catch(() => {});
  const s = await page.evaluate(() => {
    const txt = (e: Element | null | undefined) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const content = document.querySelector('#rightMainContent') ?? document.body;
    const leaves = Array.from(content.querySelectorAll('*')).filter((e) => e.children.length === 0).map(txt).filter(Boolean);
    return {
      url: location.href, title: document.title,
      heading: txt(content.querySelector('h1, h2, .pageTitle')),
      headers: Array.from(document.querySelectorAll('#dataRow tr.dataTitleMid th')).map(txt),
      rows: Array.from(document.querySelectorAll('#dataRow tr.dataListMid')).slice(0, 15)
        .map((r) => Array.from(r.querySelectorAll('td')).map((c) => txt(c).slice(0, 80))),
      totalRecords: leaves.find((t) => /^Total Records:/.test(t)) ?? '',
      messages: leaves.filter((t) => /record|archive|error|please/i.test(t) && t.length < 200).slice(0, 10),
      texts: Array.from(new Set(leaves.filter((t) => t.length < 60))).slice(0, 80),
      dateBoxes: Array.from(document.querySelectorAll('input.filterDate')).map((e) => ({ id: e.id, name: (e as HTMLInputElement).name, value: (e as HTMLInputElement).value }))
    };
  });
  log[name] = s;
  await page.screenshot({ path: `${OUT}/transactionViews-${env}-${name}.png`, fullPage: true });
  console.log(`[${name}] ${s.url} | ${s.totalRecords} | ${s.rows.length} rows | headers: ${s.headers.join(' | ')}`);
  return s;
}

test(`scan transaction views + listing source on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(600_000);
  fs.mkdirSync(OUT, { recursive: true });
  const save = () => fs.writeFileSync(`${OUT}/transactionViews-${env}.json`, JSON.stringify(log, null, 2));
  const ref = PORTAL_PROFILE.mobileUsers.refCompany;   // TD-06 (read only)
  log.refCompany = ref;

  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();

  // ---- TXN-004 step 1: Company Details -> View Transactions ----
  const details = new CompanyDetailsPage(page);
  await details.openFor(ref.mid);
  const viewTrx = details.main.getByRole('link', { name: 'View Transactions', exact: true })
    .or(details.main.getByRole('button', { name: 'View Transactions', exact: true })).first();
  log.companyButton = { count: await viewTrx.count(), href: await viewTrx.getAttribute('href').catch(() => null) };
  if (await viewTrx.count()) {
    await viewTrx.click();
    await page.waitForLoadState('load');
    await listing(page, '1-company-view');
  }
  save();

  // ---- TXN-004 step 2: a mobile user of TD-06 -> View Transactions ----
  const mu = new MobileUsersPage(page);
  const users = await mu.usersOf(ref.mid);
  log.refCompanyUsers = users.slice(0, 5);
  const muid = Object.entries(users[0] ?? {}).find(([k]) => /mobile user id/i.test(k))?.[1] ?? '';
  log.mobileUserUsed = muid;
  if (muid) {
    await mu.openDetails(muid);
    const btn = page.locator('#rightMainContent').getByRole('link', { name: 'View Transactions', exact: true })
      .or(page.locator('#rightMainContent').getByRole('button', { name: 'View Transactions', exact: true })).first();
    log.mobileUserButton = { count: await btn.count(), href: await btn.getAttribute('href').catch(() => null) };
    if (await btn.count()) {
      await btn.click();
      await page.waitForLoadState('load');
      await listing(page, '2-mobile-user-view');
    }
  }
  save();

  // ---- TXN-005: today's listing and its page SOURCE ----
  await page.goto('/transaction/list');
  const list = await listing(page, '3-today-list');
  const html = await page.content();
  const shownIds = new Set(((list.rows as string[][]) ?? []).flat().join(' ').match(/\d{6,}/g) ?? []);
  const digitRuns = Array.from(new Set(html.match(/(?<![\d])\d{13,19}(?![\d])/g) ?? []));
  const luhn = (n: string) => n.split('').reverse().reduce((s, d, i) => { let x = Number(d); if (i % 2) { x *= 2; if (x > 9) x -= 9; } return s + x; }, 0) % 10 === 0;
  log.source = {
    length: html.length,
    // 13-19 digit numbers in the source: transaction IDs / MIDs are shown on the page; a PAN would not be
    digitRuns13to19: digitRuns.map((d) => ({ value: `${d.slice(0, 6)}…${d.slice(-4)} (${d.length})`, shownOnPage: [...shownIds].some((s) => s.includes(d)), luhn: luhn(d) })),
    maskedPans: Array.from(new Set(html.match(/\b\d{4,6}[*Xx•]{4,}\d{4}\b/g) ?? [])).slice(0, 10),
    cardWords: Array.from(new Set(html.match(/card\s*holder|cardholder|holder\s*name|expiry|exp\.?\s*date|valid\s*thru|\bPAN\b/gi) ?? [])),
    expiryLike: Array.from(new Set(html.match(/\b(0[1-9]|1[0-2])\/(2\d|\d{4})\b/g) ?? [])).slice(0, 10)
  };
  console.log('[source]', JSON.stringify(log.source).slice(0, 600));
  save();
});
