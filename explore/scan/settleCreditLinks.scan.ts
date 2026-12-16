// READ ONLY (16 Dec 2026, TC-CS-010): for the first batch of each status, every "settleCredit" link on Batch Details:
// its href, whether the user can see it, and the batch's text. Nothing is clicked except list / View Details.
//   ENV_NAME=UAT-FASSBAYAR npx playwright test --config explore/scan/scan.config.ts settleCreditLinks
// Output: explore/scan/results/settleCreditLinks-<env>.json, screenshots test-results/settleCreditLinks-*.png
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { CreditSettlementPage, SETTLEMENT_STATUSES } from '../../common/pages/CreditSettlementPage';
import { Credentials, ENV_NAME } from '../../portals.config';

test(`settle credit links on ${ENV_NAME} (read only)`, async ({ page }) => {
  test.setTimeout(600_000);
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const cs = new CreditSettlementPage(page);
  for (const status of SETTLEMENT_STATUSES) {
    try {
      const row = await cs.openFirstBatchWithStatus(status);
      if (!row) { out[status] = 'no batch'; continue; }
      const links = await page.locator('#rightMainContent a[href*="settleCredit"]').evaluateAll((as) => as.map((a) => {
        const r = a.getBoundingClientRect(); const s = getComputedStyle(a);
        return { text: (a.textContent || '').trim(), href: a.getAttribute('href'), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
          display: s.display, visibility: s.visibility, parentHidden: !!a.closest('[style*="display: none"], .hidden, [hidden]') };
      }));
      out[status] = { batch: row.batchNo, tid: row.tid, links, text: (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ').slice(0, 400) };
      await page.screenshot({ path: `test-results/settleCreditLinks-${status}.png`, fullPage: true });
    } catch (e) { out[status] = { error: String(e).split('\n')[0].slice(0, 300) }; }
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/settleCreditLinks-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2));
});
