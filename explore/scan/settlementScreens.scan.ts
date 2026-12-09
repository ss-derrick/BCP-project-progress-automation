// READ-ONLY scan for sheet STL-003, 005, 008 ... 015 (8 Dec 2026), before writing the tests:
//   STL-008  a Successful batch with sales: "Download Settlement Report" (href), the PDF downloaded (GET, nothing saved) -> text
//   STL-009  Credit Settlement Summary Date: default, and days 3 / 7 / 30 back (rows, message)
//   STL-010  list filters TID / Mobile User ID / Batch No. search: maxlength, Max+1 and ' " < > % typed (result)
//   STL-011  Batch Details filters (tid, approvalCode, status, amount, date): maxlength, options, Status = Voided
//   STL-003  Batch Details totals vs rows
//   STL-012 / 015  Schedule Force Settlement company search (#search): maxlength, blank, TD-07 by name / MID / part
//   STL-013  step 2 #hour options; Submit with no change (Confirm NEVER; Back if Review opens)
// Never presses Settle Credit, Submit on Settle Credit, or Confirm. Output (git-ignored):
// explore/scan/results/settlementScreens-<env>.json / .png / .pdf
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settlementScreens
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME, PORTAL_PROFILE } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { CreditSettlementPage } from '../../common/pages/CreditSettlementPage';
import { pdfTexts } from '../../common/utils/receiptRegistry';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };
const save = () => fs.writeFileSync(`${OUT}/settlementScreens-${env}.json`, JSON.stringify(log, null, 2));

async function state(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate(() => {
    const txt = (e: Element | null | undefined) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const c = document.querySelector('#rightMainContent') ?? document.body;
    const leaves = Array.from(c.querySelectorAll('*')).filter((e) => !e.children.length && e.tagName !== 'SCRIPT').map(txt).filter(Boolean);
    return {
      url: location.href,
      error: /error|exception/i.test(location.pathname) || /Internal Error|Exception/i.test(document.body.innerText.slice(0, 2000)),
      rows: document.querySelectorAll('#dataRow tr.dataListMid').length,
      firstRows: Array.from(document.querySelectorAll('#dataRow tr.dataListMid')).slice(0, 4).map((r) => Array.from(r.querySelectorAll('td')).map((t) => txt(t).slice(0, 50))),
      messages: leaves.filter((t) => /record|archive|error|please|invalid/i.test(t) && t.length < 200).slice(0, 6),
      total: leaves.find((t) => /^Total Records:/.test(t)) ?? ''
    };
  });
}

async function inputs(page: Page, scope: string): Promise<unknown[]> {
  return page.locator(scope).evaluateAll((forms) => forms.flatMap((f) => Array.from(f.querySelectorAll('input, select')).map((e) => {
    const i = e as HTMLInputElement & HTMLSelectElement;
    return { tag: e.tagName, name: i.name, id: i.id, type: i.type, maxlength: i.getAttribute('maxlength'), value: i.value,
      placeholder: i.getAttribute('placeholder'), readOnly: i.readOnly,
      options: e.tagName === 'SELECT' ? Array.from(i.options).map((o) => o.text.trim()) : undefined };
  })));
}

test(`scan settlement screens on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(900_000);
  fs.mkdirSync(OUT, { recursive: true });
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const cs = new CreditSettlementPage(page);

  // ---- STL-009: Date default and older days ----
  await cs.open();
  log.listInputs = await inputs(page, '#rightMainContent');
  const days: Record<string, unknown> = {};
  for (const back of [0, 1, 3, 7, 14, 30]) {
    const d = new Date(Date.now() - back * 86_400_000);
    const v = `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-GB', { month: 'short' })} ${d.getFullYear()}`;
    await cs.open();
    await cs.searchDate(v);
    days[`${back} days back (${v})`] = { ...(await state(page)), dateBox: await cs.dateFilter.inputValue() };
  }
  log.dateDays = days;
  save();

  // ---- STL-010: list filters / batch search with Max+1 and specials ----
  const tries: Record<string, unknown> = {};
  for (const [field, value] of [['tid', '9'.repeat(101)], ['tid', `'"<>%`], ['muid', '9'.repeat(101)], ['muid', `'"<>%`]] as const) {
    await cs.open();
    const box = cs.filterForm.locator(`input[name="${field}"]`);
    await box.fill(value);
    const kept = (await box.inputValue()).length;
    await cs.filterSearchButton.click();
    await page.waitForLoadState('load');
    tries[`${field} ${value.length > 10 ? `${value.length} chars` : value}`] = { kept, ...(await state(page)) };
  }
  for (const value of ['9'.repeat(101), `'"<>%`, '', '%', '61', '000061']) {
    await cs.open();
    await cs.batchSearchBox.fill(value);
    const kept = (await cs.batchSearchBox.inputValue()).length;
    await cs.batchSearchBox.press('Enter');
    await page.waitForLoadState('load');
    tries[`batch "${value.length > 10 ? `${value.length} chars` : value}"`] = { kept, ...(await state(page)) };
  }
  log.listTries = tries;
  save();

  // ---- STL-003 / 011 / 008: Successful batch with sales ----
  await cs.open();
  await cs.searchAllDates();
  await cs.filter({ status: 'Successful' });
  const succ = await cs.readRows();
  log.successfulFirst = succ.slice(0, 15);
  let opened: Record<string, unknown> | null = null;
  for (let i = 0; i < Math.min(succ.length, 15) && !opened; i++) {
    await cs.open();
    await cs.searchAllDates();
    await cs.filter({ status: 'Successful' });
    await cs.openDetails(i);
    const n = await cs.rows.count();
    if (n > 0) opened = { batch: succ[i], url: page.url(), rows: n };
  }
  log.batchWithSales = opened;
  if (opened) {
    const c = page.locator('#rightMainContent');
    log.batchText = (await c.innerText()).replace(/\s+/g, ' ').slice(0, 1500);
    log.batchInputs = await inputs(page, '#rightMainContent');
    log.batchRows = await c.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.slice(0, 30).map((tr) => Array.from(tr.querySelectorAll('td')).map((t) => (t.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40))));
    await page.screenshot({ path: `${OUT}/settlementScreens-${env}-batch.png`, fullPage: true });
    const rep = c.getByText('Download Settlement Report');
    log.reportLink = (await rep.count()) ? { href: await rep.first().getAttribute('href'), onclick: await rep.first().getAttribute('onclick'), tag: await rep.first().evaluate((e) => e.outerHTML.slice(0, 300)) } : null;
    save();
    if (await rep.count()) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }).catch(() => null), rep.first().click()]);
      if (dl) {
        const buf = fs.readFileSync((await dl.path())!);
        fs.writeFileSync(`${OUT}/settlementScreens-${env}-report.pdf`, buf);
        log.report = { file: dl.suggestedFilename(), size: buf.length, url: dl.url(), texts: pdfTexts(buf).slice(0, 200) };
      } else {
        log.report = { noDownload: true, url: page.url(), pages: page.context().pages().map((p) => p.url()) };
      }
      save();
    }
    // Batch Details filter: Status = Voided, Amount = Below MYR 999
    await page.goto(String(opened.url));
    await page.waitForLoadState('load');
    const form = page.locator('#rightMainContent form').filter({ has: page.locator('select[name="status"]') }).first();
    await form.locator('select[name="status"]').selectOption({ label: 'Voided' }).catch(() => {});
    await form.getByText('Search', { exact: true }).first().click().catch(() => {});
    await page.waitForLoadState('load');
    log.batchVoided = await state(page);
    await page.goto(String(opened.url));
    await page.waitForLoadState('load');
    await form.locator('select[name="amount"]').selectOption({ index: 1 }).catch(() => {});
    await form.getByText('Search', { exact: true }).first().click().catch(() => {});
    await page.waitForLoadState('load');
    log.batchAmount = await state(page);
    for (const [field, value] of [['tid', '9'.repeat(101)], ['approvalCode', `'"<>%`]] as const) {
      await page.goto(String(opened.url));
      await page.waitForLoadState('load');
      const box = form.locator(`input[name="${field}"]`);
      if (!(await box.count())) continue;
      await box.fill(value);
      const kept = (await box.inputValue()).length;
      await form.getByText('Search', { exact: true }).first().click();
      await page.waitForLoadState('load');
      (log.batchTries ??= {} as Record<string, unknown>);
      (log.batchTries as Record<string, unknown>)[`${field} ${value.length > 10 ? `${value.length} chars` : value}`] = { kept, ...(await state(page)) };
    }
    save();
  }

  // ---- STL-012 / 015: Schedule Force Settlement company search ----
  const td07 = PORTAL_PROFILE.mobileUsers.workCompany;
  log.td07 = td07;
  const sched: Record<string, unknown> = {};
  await cs.open();
  await cs.openScheduleForceSettlement();
  log.scheduleInputs = await inputs(page, '#rightMainContent');
  for (const value of ['', '9'.repeat(101), `'"<>%`, td07.name, td07.mid, td07.name.slice(2, 6), td07.name.toUpperCase(), ` ${td07.name}`, '%', '_', '*', 'zzqq9xx']) {
    await cs.open();
    await cs.openScheduleForceSettlement();
    await page.locator('#search').fill(value);
    const kept = (await page.locator('#search').inputValue()).length;
    await page.locator('#search').press('Enter');
    await page.waitForLoadState('load');
    const s = await state(page);
    sched[`"${value.length > 15 ? `${value.length} chars` : value}"`] = { kept, ...s, hasTd07: (await page.locator('#rightMainContent').innerText()).includes(td07.mid) };
    if (value === td07.mid) await page.screenshot({ path: `${OUT}/settlementScreens-${env}-schedule-search.png`, fullPage: true });
  }
  log.scheduleSearch = sched;
  save();

  // ---- STL-013: step 2 hour options; Submit unchanged (Back if Review opens; never Confirm) ----
  await cs.openScheduleFor(td07.mid).catch((e) => { log.td07ScheduleError = String(e).slice(0, 200); });
  if (/scheduleSettlement/.test(page.url())) {
    log.step2 = { url: page.url(), current: await cs.currentSchedule(), inputs: await inputs(page, '#rightMainContent'),
      hourError: await page.locator('#hourError').evaluate((e) => ({ text: e.textContent, shown: (e as HTMLElement).offsetParent !== null })).catch(() => null) };
    await page.screenshot({ path: `${OUT}/settlementScreens-${env}-step2.png`, fullPage: true });
    save();
  }
  save();
});
