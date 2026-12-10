// READ-ONLY dry run (10 Dec 2026): Fassbayar sheet TXN-007 (Scheme Ref Id), TXN-018 (Reporting / billing report),
// TXN-022 (Bill Payment Report field validation), TXN-015 step 2 (Void Payment Now on wallet QR sales, NOT clicked).
// GET pages and searches only; Export to CSV is downloaded to read its header line only. Nothing is voided or saved.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts txnFbCases
// Output: explore/scan/results/txnFbCases-<env>.json (git-ignored: real Transaction IDs), screenshots
// test-results/scan/txnFbCases-<env>/
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { TransactionSummaryPage } from '../../common/pages/TransactionSummaryPage';
import { TransactionDetailsPage } from '../../common/pages/TransactionDetailsPage';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/scan/txnFbCases-${env}`;
const OUT = `explore/scan/results/txnFbCases-${env}.json`;

test(`TXN-007 / 018 / 022 / 015 dry run on ${ENV_NAME} (read-only)`, async ({ page }) => {
  test.setTimeout(9 * 60_000);
  page.setDefaultTimeout(45_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, scannedAt: new Date().toISOString() };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  let n = 1;
  const shot = (p: Page, l: string) => p.screenshot({ path: `${SHOTS}/${String(n++).padStart(2, '0')}-${l}.png`, fullPage: true }).catch(() => {});
  const body = async () => (await page.locator('#rightMainContent').innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
  const errorPage = async () => /\/issue\//.test(page.url()) || /An error has occurred|Page not found|Internal Error/i.test(await body());
  const step = async (key: string, fn: () => Promise<unknown>) => {
    console.log(`[scan] ${new Date().toLocaleTimeString()} ${key}`);
    try { out[key] = await fn(); } catch (e) { out[key] = { failed: String(e).split('\n')[0].slice(0, 300), url: page.url() }; }
    save();
  };

  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });

  const list = new TransactionSummaryPage(page);
  const details = new TransactionDetailsPage(page);

  // ---------- TXN-007: Scheme Ref Id ----------
  let pick: Record<string, string> | undefined;
  await step('txn007_find', async () => {
    await page.goto('/transaction/list', { waitUntil: 'load' });
    const headers = await list.headers();
    const days: Record<string, unknown> = {};
    for (let d = 0; d < 14 && !pick; d++) {
      const day = new Date(Date.now() - d * 86_400_000);
      await list.searchDate(day);
      const rows = [];
      for (const r of await list.rows.all()) rows.push(await list.readRow(r));
      const withRef = rows.filter((r) => { const v = r['Scheme Ref Id'] ?? ''; return v && v !== '-'; });
      days[day.toDateString()] = { rows: rows.length, withSchemeRef: withRef.length,
        methods: [...new Set(rows.map((r) => r['Verification Method']))] };
      pick = withRef.find((r) => /qr/i.test(r['Verification Method'] ?? '')) ?? withRef[0];
    }
    if (pick) await shot(page, 'txn007-listing-with-scheme-ref');
    return { headers, days, pick };
  });
  if (pick) {
    const trxId = (pick[Object.keys(pick).find((h) => h.startsWith('Transaction ID')) ?? ''] ?? '').split(/\s+/)[0];
    const ref = pick['Scheme Ref Id'];
    await step('txn007_searchSchemeRef', async () => {
      await list.searchRaw(ref);
      const r = { url: page.url(), error: await errorPage(), rows: await list.rows.count(), text: (await body()).slice(0, 300) };
      await shot(page, 'txn007-search-scheme-ref');
      return r;
    });
    await step('txn007_searchTrxId', async () => {
      await list.searchRaw(trxId);
      return { rows: await list.rows.count() };
    });
    await step('txn007_details', async () => {
      const res = await list.openDetailsOf(trxId);
      const v = res === 'details' ? await details.values(['Scheme Ref Id', 'Transaction ID', 'Payment Status', 'Verification Method']) : {};
      const labels = res === 'details' ? (await page.locator('#rightMainContent').innerText()).match(/Scheme Ref[^\n:]*/g) : null;
      await shot(page, 'txn007-details');
      return { res, v, labels, voidShown: res === 'details' ? !!(await details.voidPageHref()) : null };
    });
    await step('txn007_csv', async () => {
      await page.goto('/transaction/list', { waitUntil: 'load' });
      const createdDay = new Date(Date.parse((pick!['Date/Time'] ?? '').replace(/\s*\/.*/, '')) || Date.now());
      await list.searchDate(createdDay);
      const csv = await list.exportCsv();
      const lines = csv.text.split(/\r?\n/);
      return { file: csv.file, header: lines[0], hasSchemeRefColumn: /scheme\s*ref/i.test(lines[0]),
        refInFile: csv.text.includes(ref), lines: lines.length };
    });
  }

  // ---------- TXN-018: Reporting (billing report) ----------
  await step('txn018_reporting', async () => {
    await page.goto('/transaction/list', { waitUntil: 'load' });
    const link = page.locator('#leftPanel a:visible').filter({ hasText: /^\s*Reporting\s*$/ }).first();
    const href = await link.getAttribute('href').catch(() => null);
    if (await link.count()) await link.click(); else await page.goto('/transaction/billingReport');
    await page.waitForLoadState('load');
    const r = { leftPanelHref: href, url: page.url(), title: await page.title(), error: await errorPage(), text: (await body()).slice(0, 800),
      links: await page.locator('#rightMainContent a').evaluateAll((as) => as.map((a) => `${(a.textContent ?? '').trim()} -> ${a.getAttribute('href')}`).slice(0, 30)),
      tables: await page.locator('#rightMainContent table').count() };
    await shot(page, 'txn018-reporting');
    return r;
  });

  // ---------- TXN-022: Bill Payment Report fields ----------
  const fields = async () => page.locator('form[name="filterForm"] input, form[name="filterForm"] select').evaluateAll((els) => els.map((e) => {
    const el = e as HTMLInputElement & HTMLSelectElement;
    return { tag: el.tagName, type: el.type, name: el.name, id: el.id, value: el.value, maxlength: el.getAttribute('maxlength'),
      placeholder: el.getAttribute('placeholder'), readonly: el.readOnly, disabled: el.disabled,
      options: el.tagName === 'SELECT' ? Array.from(el.options).map((o) => `${o.text.trim()}=${o.value}`) : undefined, cls: el.className };
  }));
  await step('txn022_form', async () => {
    await page.goto('/transaction/billPaymentBatchList', { waitUntil: 'load' });
    const r = { url: page.url(), fields: await fields(), total: ((await body()).match(/Total Records:?\s*[\d,]+/) ?? [''])[0],
      searchBox: await page.locator('#rightMainContent form:not([name="filterForm"]) input').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name)) };
    await shot(page, 'txn022-form');
    return r;
  });
  const q = (p: Record<string, string>) => '/transaction/billPaymentBatchList?' + new URLSearchParams({ businessName: '', mid: '', status: '', from: '', to: '', ...p }).toString();
  await step('txn022_searches', async () => {
    const res: Record<string, unknown> = {};
    // the form's own default date range (as the page submits it)
    await page.goto('/transaction/billPaymentBatchList', { waitUntil: 'load' });
    const from = await page.locator('#fromdate3').inputValue(); const to = await page.locator('#todate3').inputValue();
    res.defaults = { from, to };
    const tries: [string, Record<string, string>][] = [
      ['blank', {}],
      ['name 101 chars', { businessName: 'N'.repeat(101) }], ['name 256 chars', { businessName: 'N'.repeat(256) }],
      ['mid 16 digits', { mid: '1234567890123456' }], ['mid 51 chars', { mid: '9'.repeat(51) }],
      ['name quote', { businessName: "'" }], ['name dquote', { businessName: '"' }], ['name lt gt', { businessName: '<script>' }],
      ['name %', { businessName: '%' }], ['name a%', { businessName: 'a%' }], ['mid %', { mid: '%' }], ['mid specials', { mid: `'"<>%` }],
      ['status bad', { status: `'"<>` }], ['from bad', { from: `'"<>`, to }],
    ];
    for (const [label, p] of tries) {
      await page.goto(q({ from, to, ...p }), { waitUntil: 'load' });
      res[label] = { error: await errorPage(), rows: await page.locator('#dataRow tr.dataListMid').count(),
        total: ((await body()).match(/Total Records:?\s*[\d,]+/) ?? [''])[0], msg: ((await body()).match(/No record[^.]*\.?/) ?? [''])[0],
        nameEcho: await page.locator('input[name="businessName"]').inputValue().catch(() => null) };
      if ((res[label] as { error: boolean }).error) await shot(page, `txn022-${label.replace(/\W+/g, '-')}`);
    }
    // typing past maxlength in the real box
    await page.goto('/transaction/billPaymentBatchList', { waitUntil: 'load' });
    for (const name of ['businessName', 'mid']) {
      const box = page.locator(`form[name="filterForm"] input[name="${name}"]`);
      await box.fill(''); await box.pressSequentially('X'.repeat(260), { delay: 0 });
      res[`typed 260 into ${name}`] = (await box.inputValue()).length;
    }
    for (const id of ['fromdate3', 'todate3']) {
      const box = page.locator(`#${id}`);
      const before = await box.inputValue();
      await box.press('End').catch(() => {}); await page.keyboard.type('99').catch(() => {});
      res[`typed into ${id}`] = { before, after: await box.inputValue() };
      await page.keyboard.press('Escape').catch(() => {});
    }
    return res;
  });

  // ---------- TXN-015 step 2: non-voidable wallet QR sales (Void Payment Now shown?) ----------
  await step('txn015_wallets', async () => {
    const seen: string[] = [];
    await page.goto('/transaction/list', { waitUntil: 'load' });
    for (let d = 0; d < 7; d++) {
      await list.searchDate(new Date(Date.now() - d * 86_400_000));
      const rows = [];
      for (const r of await list.rows.all()) rows.push(await list.readRow(r));
      for (const r of rows.filter((x) => /qr/i.test(x['Verification Method'] ?? '')).slice(0, 4)) {
        seen.push(`${new Date(Date.now() - d * 86_400_000).toDateString()} | ${r['Status']} | ${r['Verification Method']} | ${Object.values(r).join(' ; ').slice(0, 140)}`);
      }
    }
    return { qrSalesLast7Days: seen };
  });
  save();
});
