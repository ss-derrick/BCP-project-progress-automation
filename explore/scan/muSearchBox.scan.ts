// READ ONLY (9 Dec 2026): the search box and result rows of Mobile User Summary and Add a Mobile User (searches only)
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts muSearchBox
import { test } from '../../common/fixtures/base';
import { loginAs } from '../../common/flows/loginFlow';

test('Mobile Users search boxes (read only)', async ({ loginPage, consolePage, page }) => {
  test.setTimeout(4 * 60_000);
  await loginAs({ loginPage, consolePage });
  for (const url of ['/mobileUser', '/mobileUser/registerSearch']) {
    await page.goto(url, { waitUntil: 'load', timeout: 120_000 });
    const boxes = await page.locator('input[type=text], input:not([type])').evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0)
      .map((e) => `${(e as HTMLInputElement).name}#${e.id} value="${(e as HTMLInputElement).value}" placeholder="${e.getAttribute('placeholder') ?? ''}" in ${e.closest('#rightMainContent') ? 'main' : e.closest('[id]')?.id}`));
    const links = await page.locator('a, button').evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0 && /search/i.test(e.textContent ?? '')).map((e) => `${e.tagName} "${(e.textContent ?? '').trim()}"`));
    const mainIds = await page.evaluate(() => Array.from(document.querySelectorAll('[id]')).map((e) => e.id).filter((i) => /main|content/i.test(i)).slice(0, 10));
    console.log(`URL ${url} -> ${page.url()}\n  boxes: ${boxes.join(' | ')}\n  search links: ${links.join(' | ')}\n  containers: ${mainIds.join(', ')}`);
  }
});
