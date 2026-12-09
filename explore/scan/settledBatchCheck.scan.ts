// READ-ONLY check (8 Dec 2026) of the batch settled by TC-CS-010 (sheet STL-004): status, Settle Credit link, settlement
// report link, transactions. Batch from .env <ENV>_SETTLE_BATCH. Output (git-ignored): explore/scan/results/settledBatchCheck-<env>.*
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settledBatchCheck
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { CreditSettlementPage } from '../../common/pages/CreditSettlementPage';
import { settleBatch } from '../../common/testdata/settleBatches';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();

test(`check settled batch on ${ENV_NAME}`, async ({ page }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const cs = new CreditSettlementPage(page);
  await cs.open();
  await cs.searchBatch(settleBatch.batchNo);
  const rows = await cs.readRows();
  const i = rows.findIndex((r) => Number(r.batchNo) === Number(settleBatch.batchNo) && r.tid === settleBatch.tid);
  const log: Record<string, unknown> = { batch: settleBatch, rows, row: rows[i] ?? null };
  if (i >= 0) {
    await cs.openDetails(i);
    const c = page.locator('#rightMainContent');
    log.details = (await c.innerText()).replace(/\s+/g, ' ').slice(0, 800);
    log.settleCredit = await cs.settleCreditHref();
    log.reportLinks = await c.locator('a').filter({ hasText: /report/i }).allInnerTexts();
    await page.screenshot({ path: `${OUT}/settledBatchCheck-${env}.png`, fullPage: true });
  }
  fs.writeFileSync(`${OUT}/settledBatchCheck-${env}.json`, JSON.stringify(log, null, 2));
  console.log(JSON.stringify(log, null, 1));
});
