// READ-ONLY demo (9 Dec 2026): replays the Fassbayar Terminal Summary error slowly in a visible browser, with a screenshot per step.
// Same account as the suite (.env). GET pages only: nothing is clicked except the menu links and Search.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts terminalsErrorDemo --headed
// Screenshots: test-results/scan/terminalsErrorDemo-<env>/  (git-ignored)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';

const DIR = `test-results/scan/terminalsErrorDemo-${ENV_NAME.toLowerCase()}`;

test(`Terminal Summary error demo on ${ENV_NAME}`, async ({ browser, baseURL }) => {
  test.setTimeout(6 * 60_000);
  fs.mkdirSync(DIR, { recursive: true });
  const ctx = await browser.newContext({ baseURL, ignoreHTTPSErrors: true, viewport: { width: 1366, height: 768 } });
  // (no video: the ffmpeg add-on is not installed; a screenshot per step instead)
  let n = 1;
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  const pause = (s = 4) => page.waitForTimeout(s * 1000);
  // a banner on the page so the video says what each step is
  const say = async (text: string) => {
    console.log(`[demo] ${new Date().toLocaleTimeString()} ${text} -> ${page.url().replace(/^https?:\/\/[^/]+/, '')}`);
    await page.evaluate((t) => {
      let b = document.getElementById('__demo');
      if (!b) { b = document.createElement('div'); b.id = '__demo'; document.body.appendChild(b); }
      b.setAttribute('style', 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#ffeb3b;color:#000;font:bold 16px Arial;padding:8px;');
      b.textContent = t;
    }, `${text}   |   URL: ${page.url().replace(/^https?:\/\/[^/]+/, '')}`).catch(() => {});
    await page.screenshot({ path: `${DIR}/${String(n++).padStart(2, '0')}.png` }).catch(() => {});
    await pause();
  };

  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/);
  await say('Logged in (automation account)');

  await page.locator('#topNavi a[href="/mobileUser"]').click();
  await page.waitForLoadState('load');
  await say('Step 1: Manage Mobile Users');

  await page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Terminal Summary\s*$/ }).first().click();
  await page.waitForLoadState('load');
  await say('Step 2: clicked Terminal Summary (default range = last 3 months)');

  const q = (p: Record<string, string>) => '/terminal/list?' + new URLSearchParams({ mid: '', muid: '', status: '', from: '', to: '', ...p }).toString();
  const steps: [string, Record<string, string>][] = [
    ['Step 3: Status Available, last 3 months (should LOAD)', { status: 'Available', from: '10 Sep 2026', to: '09 Dec 2026' }],
    ['Step 4: Status Active, last 3 months (ERROR?)', { status: 'Active', from: '10 Sep 2026', to: '09 Dec 2026' }],
    ['Step 5: Active, 22 Nov 2026 only (should LOAD)', { status: 'Active', from: '22 Nov 2026', to: '22 Nov 2026' }],
    ['Step 6: Active, 23 Nov 2026 only (ERROR?)', { status: 'Active', from: '23 Nov 2026', to: '23 Nov 2026' }],
    ['Step 7: Mobile User ID bnpldevtest1, 23 Nov 2026 (ERROR?)', { muid: 'bnpldevtest1', from: '23 Nov 2026', to: '23 Nov 2026' }],
  ];
  for (const [label, p] of steps) {
    await page.goto(q(p));
    await say(`${label}: ${/An error has occurred/.test(await page.locator('body').innerText()) ? 'ERROR PAGE' : 'list loaded'}`);
  }

  await page.goto('/mobileUser/list?' + new URLSearchParams({ mid: '', muid: 'bnpldevtest1', status: '', from: '23 Nov 2026', to: '23 Nov 2026' }).toString());
  await say('Step 8: the same mobile user in Mobile User list (loads fine)');
  await pause(3);
  await ctx.close();
});
