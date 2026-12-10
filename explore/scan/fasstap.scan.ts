// READ ONLY (10 Dec 2026, FB FTP-001 .. 007): Fasstap Summary and Fasstap Details - how they are reached, the search
// form (names, placeholders, maxlength, options), listing columns, totals per status, Export to CSV, one Details page,
// TD-07's devices, and the search behaviour of each box. Searches and views only: nothing is changed.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts fasstap.scan
// Output: explore/scan/results/fasstap-<env>* (git-ignored: real MIDs / device UUIDs)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { workingCompanyFor } from '../../common/testdata/knownCompanies';

const OUT = `explore/scan/results/fasstap-${ENV_NAME.toLowerCase()}`;

test(`Fasstap Summary / Details (${ENV_NAME}, read only)`, async ({ loginPage, consolePage, homePage, page }) => {
  test.setTimeout(15 * 60_000);
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  const main = page.locator('#rightMainContent');
  const total = async () => { const t = (await main.innerText()).replace(/\s+/g, ' '); return t.match(/Total Records:\s*([\d,]+)/)?.[1] ?? (/No record found/i.test(t) ? '0' : '?'); };
  const rows = async (n = 5) => page.locator('#dataRow tr.dataListMid, #rightMainContent table tr').evaluateAll((trs, n) => trs
    .map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim()).join(' | '))
    .filter((t) => t && t.includes('|')).slice(0, n as number), n);
  await loginAs({ loginPage, consolePage });

  // how it is reached: Home quicklinks
  await homePage.openHome?.();
  out.homeLinks = await page.locator('a:visible').evaluateAll((as) => as.filter((a) => /fasstap/i.test(a.textContent ?? '') || /fasstap/i.test((a as HTMLAnchorElement).href))
    .map((a) => `${(a.textContent ?? '').trim()} -> ${(a as HTMLAnchorElement).getAttribute('href') ?? (a as HTMLElement).getAttribute('onclick')}`));
  const link = page.locator('a:visible').filter({ hasText: /^\s*Fasstap Summary\s*$/ }).first();
  if (await link.count()) { await link.click(); await page.waitForLoadState('load'); } else await page.goto('/fasstap', { waitUntil: 'load' });
  out.summaryUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.title = await page.title();
  out.heading = (await main.locator('h1, h2, .title, .pageTitle').first().innerText({ timeout: 3000 }).catch(() => '')).trim();
  out.form = await main.locator('input, select, textarea').evaluateAll((es) => es.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => {
    const i = e as HTMLInputElement; const s = e as unknown as HTMLSelectElement;
    return { tag: i.tagName, type: i.type, name: i.name, id: i.id, placeholder: i.placeholder, maxlength: i.getAttribute('maxlength'), value: i.value,
      options: i.tagName === 'SELECT' ? Array.from(s.options).map((o) => `${o.text}=${o.value}`) : undefined, label: (i.closest('td,div,li')?.previousElementSibling?.textContent ?? '').trim().slice(0, 40) };
  }));
  out.links = await main.locator('a:visible').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href') ?? a.getAttribute('onclick') ?? ''}`.slice(0, 160)));
  out.headers = await main.locator('th').allInnerTexts();
  out.defaultTotal = await total();
  out.defaultRows = await rows(8);
  await page.screenshot({ path: `${OUT}-1-summary.png`, fullPage: true });
  save();

  const statusSel = main.locator('select[name="status"]');
  const searchBtns = main.getByRole('link', { name: 'Search', exact: true });
  out.searchButtons = await searchBtns.count();
  const totals: Record<string, unknown> = {};
  if (await statusSel.count()) {
    for (const o of (await statusSel.locator('option').allInnerTexts()).map((t) => t.trim())) {
      await page.goto(page.url().split('?')[0], { waitUntil: 'load' });
      await statusSel.selectOption({ label: o });
      await searchBtns.last().click(); await page.waitForLoadState('load');
      totals[o] = { total: await total(), url: page.url().replace(/^https?:\/\/[^/]+/, ''), sample: await rows(3) };
    }
  }
  out.statusTotals = totals;
  save();

  // TD-07 devices
  const td07 = workingCompanyFor(ENV_NAME);
  const box = main.locator('[name="search"]').first();
  if (td07 && await box.count()) {
    for (const v of [td07.mid, td07.businessName]) {
      await page.goto(String(out.summaryUrl), { waitUntil: 'load' });
      await box.fill(v); await searchBtns.first().click(); await page.waitForLoadState('load');
      (out.td07 ??= {} as Record<string, unknown>);
      (out.td07 as Record<string, unknown>)[v] = { total: await total(), url: page.url().replace(/^https?:\/\/[^/]+/, ''), rows: await rows(10) };
    }
    await page.screenshot({ path: `${OUT}-2-td07.png`, fullPage: true });
  }
  save();

  // each other search box: what its Search sends
  for (const name of ['uuid', 'muid']) {
    const b = main.locator(`[name="${name}"]`).first();
    if (!(await b.count())) continue;
    await page.goto(String(out.summaryUrl), { waitUntil: 'load' });
    await b.fill('%');
    const btnIdx = await main.locator(`[name="${name}"]`).first().evaluate((el) => { const f = el.closest('form'); return f ? Array.from(document.querySelectorAll('form')).indexOf(f) : -1; });
    await b.press('Enter').catch(() => {}); await page.waitForLoadState('load');
    (out.boxSearch ??= {} as Record<string, unknown>);
    (out.boxSearch as Record<string, unknown>)[name] = { formIndex: btnIdx, afterEnter: page.url().replace(/^https?:\/\/[^/]+/, ''), total: await total() };
  }
  out.forms = await page.goto(String(out.summaryUrl), { waitUntil: 'load' }).then(() => page.locator('form').evaluateAll((fs2) => fs2.map((f) => ({
    action: (f as HTMLFormElement).getAttribute('action'), method: (f as HTMLFormElement).method, fields: Array.from(f.querySelectorAll('input,select')).map((i) => (i as HTMLInputElement).name).filter(Boolean) }))));
  save();

  // Export to CSV link
  const exp = main.getByText(/Export to CSV/i).first();
  out.export = await exp.count() ? await exp.evaluate((e) => ({ tag: e.tagName, href: e.getAttribute('href'), onclick: e.getAttribute('onclick'), parent: e.parentElement?.outerHTML.slice(0, 300) })) : 'NOT FOUND';
  save();

  // Details of the first listed device
  const view = page.locator('#dataRow tr.dataListMid').first();
  if (await view.count()) {
    await view.hover().catch(() => {});
    const vd = view.getByText('View Details').first();
    out.viewDetailsHtml = await view.evaluate((tr) => tr.outerHTML.slice(0, 1500));
    if (await vd.count()) { await vd.click({ force: true }); await page.waitForLoadState('load'); }
    out.detailsUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
    out.detailsTitle = await page.title();
    out.detailsText = (await main.innerText()).replace(/\s+/g, ' ').slice(0, 2500);
    out.detailsHeaders = await main.locator('th').allInnerTexts();
    out.detailsLinks = await main.locator('a:visible').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href') ?? a.getAttribute('onclick') ?? ''}`.slice(0, 160)));
    await page.screenshot({ path: `${OUT}-3-details.png`, fullPage: true });
  }
  save();
  console.log(JSON.stringify(out, null, 2).slice(0, 12000));
});
