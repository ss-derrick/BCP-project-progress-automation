import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { mainText } from '../../flows/listing';
import { mpScreens as S } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Setting > Support (sheet module SET). Read-only: each guide is fetched, not opened in a tab.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/setting

const MODULE = 'Setting';
const SP = S.support;

test.describe('Merchant Portal Setting', { tag: '@setting' }, () => {
  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-SET-001', HQ: 'TC-FB-MP-SET-002', Merchant: 'TC-FB-MP-SET-003' })) {
    test(`Support page shows the hotline, email and user guides - ${level}`, testCase({ id, module: MODULE, priority: 'Low' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        test.setTimeout(6 * 60_000);    // four guide PDFs of several MB each
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/setting/support');
        await mpStep(`${SP.email}, ${SP.phone}, ${SP.guides.join(' / ')}`, async () => {
          const text = await mainText(page);
          expect.soft(text, 'email').toContain(SP.email);
          await expect.soft(page.locator(`a[href="mailto:${SP.email}"]`), 'email link').toHaveCount(1);
          expect.soft(text, 'hotline').toContain(SP.phone);
          for (const g of SP.guides) await expect.soft(page.locator('a').filter({ hasText: g }), g).toHaveCount(1);
          await homePage.captureStep(`${level}: Merchant Support`);
        });
        for (const g of SP.guides) {
          await mpStep(`${g}: the PDF opens`, async () => {
            const href = (await page.locator('a').filter({ hasText: g }).first().getAttribute('href').catch(() => '')) ?? '';
            expect.soft(href, `${g} link`).toMatch(/\.pdf$/i);
            if (!href) return;
            const res = await page.request.get(new URL(href, page.url()).href, { timeout: 120_000 });   // the guides are several MB
            const body = await res.body();
            test.info().annotations.push({ type: 'info', description: `${g}: ${href} - HTTP ${res.status()}, ${res.headers()['content-type']}, ${body.length} bytes` });
            expect.soft(res.status(), `${g}: HTTP status`).toBe(200);
            expect.soft(body.subarray(0, 5).toString(), `${g}: a PDF file`).toBe('%PDF-');
          });
        }
      });
  }
});
