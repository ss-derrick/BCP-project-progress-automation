// READ-ONLY scan of Parent / Child company linking (baseline CMP-085, 086, 087, 110, 113, 114): Add a Parent Company
// form, Parent Child Company Link search, Link Companies / Unlink Companies of a reference parent (TD-09), a child
// company's details ("Unlink This Company"). Nothing is submitted, confirmed or clicked that saves.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentLink
// Output: explore/scan/results/parentLink-<env>.json + screenshots (local only)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { referenceCompanyFor } from '../../common/testdata/knownCompanies';

const OUT = `explore/scan/results/parentLink-${ENV_NAME.toLowerCase()}`;
const PARENTS: Record<string, string> = { 'UAT-APH': 'APH MM 261117160905', 'UAT-FASSBAYAR': 'parent B' };   // TD-09 Master merchant

test(`Parent link scan on ${ENV_NAME}`, async ({ loginPage, consolePage, homePage, page }) => {
  test.setTimeout(12 * 60_000);
  page.setDefaultTimeout(15_000);
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  const main = () => page.locator('#rightMainContent');
  const txt = async () => ((await main().innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
  const controls = () => main().evaluate((root) => Array.from(root.querySelectorAll('input, select, textarea, a, button'))
    .filter((e) => (e as HTMLElement).offsetWidth > 0 || e.tagName === 'SELECT')
    .map((e) => { const i = e as HTMLInputElement & HTMLSelectElement; return `${e.tagName}:${i.type ?? ''}:${i.name ?? ''}#${e.id} max=${e.getAttribute('maxlength') ?? ''} "${(e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}" ${e.tagName === 'SELECT' ? `options=${i.options.length} ${Array.from(i.options).slice(0, 4).map((o) => o.text.trim()).join(' | ')}` : ''} href=${e.getAttribute('href') ?? ''}`.slice(0, 260); })).catch(() => []);
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  out.quicklinks = await page.locator('#leftPanel a').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href')}`));
  save();

  // Add a Parent Company (form only)
  await page.goto('/company/registerMasterMerchant');
  await page.waitForLoadState('load');
  out.addParent = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await txt()).slice(0, 1500), controls: await controls() };
  await page.screenshot({ path: `${OUT}-addParent.png`, fullPage: true });
  save();

  // Parent Child Company Link: search page, blank search, long search, reference parent
  await page.goto('/company/registerParentCompanySearch');
  await page.waitForLoadState('load');
  const link: Record<string, unknown> = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await txt()).slice(0, 1200), controls: await controls() };
  out.linkSearch = link;
  const box = main().locator('#search').first();
  link.searchAttrs = await box.evaluate((e) => ({ max: e.getAttribute('maxlength'), placeholder: e.getAttribute('placeholder'), value: (e as HTMLInputElement).value })).catch(() => null);
  const search = async (q: string) => {
    await box.fill(q);
    await main().getByRole('link', { name: 'Search', exact: true }).first().click().catch(() => box.press('Enter'));
    await page.waitForLoadState('load'); await page.waitForTimeout(1500);
    return { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await txt()).slice(0, 900) };
  };
  link.blank = await search('');
  await page.goBack().catch(() => {});
  link.special = await search(`'"<>%`);
  await page.goBack().catch(() => {});
  link.parent = await search(PARENTS[ENV_NAME.toUpperCase()]);
  link.parentRows = await page.locator('#dataRow tr, table tr').evaluateAll((trs) => trs.map((tr) => (tr.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 8));
  link.parentLinks = await controls();
  await page.screenshot({ path: `${OUT}-linkSearch.png`, fullPage: true });
  save();

  // Parent Company Summary: the reference parent's Quicklink, Link Companies / Unlink Companies pages (no Submit)
  await page.goto('/company/parentCompanyListing');
  await page.waitForLoadState('load');
  await main().locator('#search').first().fill(PARENTS[ENV_NAME.toUpperCase()]);
  await main().getByRole('link', { name: 'Search', exact: true }).first().click().catch(() => {});
  await page.waitForLoadState('load'); await page.waitForTimeout(1500);
  const prow = page.locator('#dataRow tr.dataListMid, #dataRow tr').filter({ hasText: PARENTS[ENV_NAME.toUpperCase()] }).first();
  out.parentRow = (await prow.innerText().catch(() => '')).replace(/\s+/g, ' ');
  out.parentQuicklink = await prow.locator('select').first().evaluate((s) => Array.from((s as HTMLSelectElement).options).map((o) => `${o.value}=${o.text.trim()}`)).catch(() => []);
  save();
  for (const action of ['Link Companies', 'Unlink Companies', 'View Details']) {
    await page.goBack().catch(() => {});
    await page.waitForLoadState('load');
    const row = page.locator('#dataRow tr.dataListMid, #dataRow tr').filter({ hasText: PARENTS[ENV_NAME.toUpperCase()] }).first();
    if (!(await row.count())) { out[action] = 'parent row not found'; continue; }
    await row.locator('select').first().selectOption({ label: action }).catch(() => {});
    await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click().catch(() => {});
    await page.waitForLoadState('load'); await page.waitForTimeout(2000);
    const sn = main().locator('#snList');
    out[action] = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), text: (await txt()).slice(0, 1500), controls: await controls(),
      snOptions: (await sn.count()) ? await sn.evaluate((s) => ({ multiple: (s as HTMLSelectElement).multiple, n: (s as HTMLSelectElement).options.length, first: Array.from((s as HTMLSelectElement).options).slice(0, 6).map((o) => o.text.trim()) })) : null };
    await page.screenshot({ path: `${OUT}-${action.replace(/\s+/g, '')}.png`, fullPage: true });
    // blank Submit on Link / Unlink (nothing selected): the answer, nothing saved
    if (action !== 'View Details' && (await sn.count())) {
      await main().locator('a[id="1"], #\\31').first().click().catch(() => {});
      await page.waitForTimeout(3000);
      (out[action] as Record<string, unknown>).blankSubmit = (await txt()).slice(-500);
      await page.screenshot({ path: `${OUT}-${action.replace(/\s+/g, '')}-blank.png`, fullPage: true });
    }
    save();
  }

  // a child company (TD-06 is a child on APH): its details, "Unlink This Company" (not clicked)
  const td06 = referenceCompanyFor(ENV_NAME)!;
  await page.goto(`/company/search?search=${td06.mid}`);
  const crow = page.locator('#dataRow tr.dataListMid').filter({ hasText: td06.mid }).first();
  await crow.locator('select').selectOption({ label: 'View Details' }).catch(() => {});
  await crow.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click().catch(() => {});
  await page.waitForLoadState('load');
  const ct = await txt();
  out.child = { url: page.url().replace(/^https?:\/\/[^/]+/, ''), parentLine: ct.match(/Parent[^.]{0,120}/)?.[0] ?? '', unlinkButton: await main().getByText(/Unlink This Company/i).count() };
  save();
});
