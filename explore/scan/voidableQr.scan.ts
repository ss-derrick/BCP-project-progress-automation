// READ-ONLY (10 Dec 2026): find QR sales that can still be voided (sheet TXN-015 / TC-TRX-014 step 1) on the last 7 days.
// Lists each QR sale with its status and whether its details show "Void Payment Now". Nothing is clicked except
// Search and View Details: the void link is only read, never opened.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts voidableQr
// Output: explore/scan/results/voidableQr-<env>.json (git-ignored: real Transaction IDs)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { TransactionSummaryPage } from '../../common/pages/TransactionSummaryPage';
import { TransactionDetailsPage } from '../../common/pages/TransactionDetailsPage';

const OUT = `explore/scan/results/voidableQr-${ENV_NAME.toLowerCase()}.json`;

test(`Voidable QR sales on ${ENV_NAME} (read-only)`, async ({ page }) => {
  test.setTimeout(9 * 60_000);
  page.setDefaultTimeout(45_000);
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  const list = new TransactionSummaryPage(page);
  const details = new TransactionDetailsPage(page);
  const out: Record<string, unknown>[] = [];
  const statuses: Record<string, number> = {};
  const qr: { day: string; trxId: string; row: Record<string, string> }[] = [];
  await page.goto('/transaction/list', { waitUntil: 'load' });
  for (let d = 0; d < 7; d++) {
    const day = new Date(Date.now() - d * 86_400_000);
    await list.searchDate(day);
    for (const r of await list.rows.all()) {
      const row = await list.readRow(r);
      const st = row['Transaction Type Status'] ?? row['Status'] ?? '';
      statuses[st] = (statuses[st] ?? 0) + 1;
      if (/qr/i.test(`${row['Verification Method']} ${st}`) && !/settled|void/i.test(st)) {
        qr.push({ day: day.toDateString(), trxId: (row[Object.keys(row).find((h) => h.startsWith('Transaction ID')) ?? ''] ?? '').split(/\s+/)[0], row });
      }
    }
  }
  for (const s of qr.slice(0, 12)) {
    const res = await list.openDetailsOf(s.trxId);
    const v = res === 'details' ? await details.values(['Payment Status', 'Payment Type', 'QR Type', 'Mobile User ID', 'Business Name']) : {};
    out.push({ ...s, res, v, voidLink: res === 'details' ? !!(await details.voidPageHref().catch(() => '')) : null });
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ env: ENV_NAME, scannedAt: new Date().toISOString(), statuses, candidates: out }, null, 2));
});
