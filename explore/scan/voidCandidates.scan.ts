// READ-ONLY scan (8 Dec 2026): test data for the void / settle tests (sheet TXN-013 / 014 / 015, STL-004) after
// Kai Wen's OK to void and settle on UAT:
//   - every sale of today and yesterday: status, and on its details the card / QR type and "Void Payment Now" (href only)
//   - the Pending batches (all dates) and the transactions of each
// Opens pages and reads them only: never opens a void or settle page, never presses Submit.
// Output (git-ignored): explore/scan/results/voidCandidates-<env>.json
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts voidCandidates
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { TransactionSummaryPage } from '../../common/pages/TransactionSummaryPage';
import { CreditSettlementPage } from '../../common/pages/CreditSettlementPage';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };

test(`scan void / settle candidates on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(900_000);
  fs.mkdirSync(OUT, { recursive: true });
  const save = () => fs.writeFileSync(`${OUT}/voidCandidates-${env}.json`, JSON.stringify(log, null, 2));
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();

  // ---- sales of today and yesterday ----
  const trx = new TransactionSummaryPage(page);
  await page.goto('/transaction/list');
  await page.waitForLoadState('load');
  const rows = await trx.rowsOfTodayAndYesterday();
  log.rows = rows;
  save();
  const details: unknown[] = [];
  for (const r of rows.slice(0, 25)) {
    const col = Object.keys(r).find((h) => h.startsWith('Transaction ID')) ?? '';
    const id = (r[col] ?? '').split(/\s+/)[0];
    if (!id) continue;
    const res = await trx.openDetailsOf(id).catch((e) => `error ${String(e).slice(0, 80)}`);
    const d: Record<string, unknown> = { id, status: r['Status'], result: res };
    if (res === 'details') {
      const content = page.locator('#rightMainContent');
      const text = (await content.innerText()).replace(/\s+/g, ' ');
      d.type = (text.match(/(Issuer \/ Card Application|QR Type|Card Type|Payment Method|Transaction Type)\s*:?\s*([^:]{0,40})/g) ?? []).slice(0, 4);
      const v = content.getByText('Void Payment Now', { exact: true });
      d.voidLink = (await v.count()) ? await v.first().getAttribute('href') : null;
      d.text = text.slice(0, 700);
    }
    details.push(d);
    log.details = details;
    save();
  }

  // ---- Pending batches and their transactions ----
  const cs = new CreditSettlementPage(page);
  await cs.open();
  await cs.searchAllDates();
  await cs.filter({ status: 'Pending' });
  const pending = await cs.readRows();
  log.pending = pending;
  const batches: unknown[] = [];
  for (let i = 0; i < Math.min(pending.length, 5); i++) {
    await cs.open();
    await cs.searchAllDates();
    await cs.filter({ status: 'Pending' });
    await cs.openDetails(i);
    batches.push({
      batch: pending[i], url: page.url(),
      transactions: await page.locator('#dataRow tr.dataListMid').evaluateAll((trs) =>
        trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)))),
      settleCredit: await cs.settleCreditHref()
    });
    log.batches = batches;
    save();
  }
  save();
});
