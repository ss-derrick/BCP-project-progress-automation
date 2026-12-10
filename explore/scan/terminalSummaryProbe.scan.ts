// READ ONLY (10 Dec 2026): does Terminal Summary (/terminal) open on this portal, via the menu and directly?
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts terminalSummaryProbe
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';
test('Terminal Summary opens (read only)', async ({ loginPage, consolePage, page }) => {
  test.setTimeout(8 * 60_000);
  await loginAs({ loginPage, consolePage });
  for (const [label, go] of [
    ['menu', async () => { await page.goto('/mobileUser', { waitUntil: 'load', timeout: 180_000 }); await page.locator('#leftPanel a').filter({ hasText: /^\s*Terminal Summary\s*$/ }).first().click(); await page.waitForLoadState('load', { timeout: 180_000 }); }],
    ['/terminal', async () => { await page.goto('/terminal', { waitUntil: 'load', timeout: 180_000 }); }],
    ['/terminal/list?status=Available', async () => { await page.goto('/terminal/list?mid=&muid=&status=Available', { waitUntil: 'load', timeout: 180_000 }); }],
    ['/terminal/search?search=6', async () => { await page.goto('/terminal/search?search=6', { waitUntil: 'load', timeout: 180_000 }); }]
  ] as [string, () => Promise<void>][]) {
    const t0 = Date.now();
    await go().catch((e) => console.log(label, 'ERR', String(e).split('\n')[0]));
    const text = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
    console.log(`${label}: ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${page.url().replace(/^https?:\/\/[^/]+/, '')} | ${text.match(/Total Records:\s*[\d,]+/)?.[0] ?? ''} | ${text.slice(0, 160)}`);
  }
});
