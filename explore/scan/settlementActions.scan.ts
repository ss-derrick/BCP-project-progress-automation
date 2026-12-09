// READ-ONLY scan for sheet STL-004 / STL-006 (8 Dec 2026), before writing the tests:
//   STL-004  Credit Settlement list (all dates, by status): one batch per status -> View Details -> is "Settle Credit"
//            shown (its href only; the Settle Credit page's Submit settles the batch: NEVER pressed)
//   STL-006  Schedule Force Settlement for the TD-06 reference company: Current Schedule, hour options; the current
//            hour submitted again -> message. Submit here leads to Review & Confirm (Confirm saves): if Review opens,
//            "Back to Previous Page" is pressed, Confirm NEVER.
// Output (git-ignored): explore/scan/results/settlementActions-<env>.json / .png
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settlementActions
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME, PORTAL_PROFILE } from '../../portals.config';
import { LoginPage } from '../../common/pages/LoginPage';
import { CreditSettlementPage, SETTLEMENT_STATUSES } from '../../common/pages/CreditSettlementPage';

const OUT = 'explore/scan/results';
const env = ENV_NAME.toLowerCase();
const log: Record<string, unknown> = { env: ENV_NAME, when: new Date().toString() };

async function leaves(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const c = document.querySelector('#rightMainContent') ?? document.body;
    return Array.from(new Set(Array.from(c.querySelectorAll('*')).filter((e) => !e.children.length && e.tagName !== 'SCRIPT')
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 160))).slice(0, 120);
  });
}

test(`scan settle credit + schedule same time on ${ENV_NAME}`, async ({ page }) => {
  test.setTimeout(600_000);
  fs.mkdirSync(OUT, { recursive: true });
  const save = () => fs.writeFileSync(`${OUT}/settlementActions-${env}.json`, JSON.stringify(log, null, 2));
  const login = new LoginPage(page);
  await login.goto();
  await login.login(Credentials.username, Credentials.password);
  await login.verifyLoggedIn();
  const cs = new CreditSettlementPage(page);

  // ---- STL-004: one batch per status ----
  const perStatus: Record<string, unknown> = {};
  for (const status of SETTLEMENT_STATUSES) {
    await cs.open();
    await cs.searchAllDates();
    await cs.filter({ status });
    const rows = await cs.readRows();
    const r: Record<string, unknown> = { total: await cs.totalCount(), first: rows[0] ?? null };
    if (rows.length) {
      await cs.openDetails(0);
      const settle = page.locator('#rightMainContent').getByText('Settle Credit', { exact: true });
      r.detailsUrl = page.url();
      const n = await settle.count();
      r.settleCredit = { count: n, href: n ? await settle.first().getAttribute('href') : null, onclick: n ? await settle.first().getAttribute('onclick') : null };
      r.texts = (await leaves(page)).slice(0, 40);
      await page.screenshot({ path: `${OUT}/settlementActions-${env}-batch-${status}.png`, fullPage: true });
    }
    perStatus[status] = r;
    console.log(`[${status}] ${JSON.stringify(r).slice(0, 300)}`);
    save();
  }
  log.batches = perStatus;
  save();

  // ---- STL-006: schedule the current time again (Submit -> message or Review; Confirm never) ----
  const ref = PORTAL_PROFILE.mobileUsers.refCompany;
  log.company = ref;
  await cs.open();
  await cs.openScheduleForceSettlement();
  await page.locator('#search').fill(ref.mid);
  await page.locator('#search').press('Enter');
  await page.waitForLoadState('load');
  log.searchUrl = page.url();
  log.searchTexts = (await leaves(page)).slice(0, 40);
  const pick = page.locator('#rightMainContent a').filter({ hasText: /schedule|select/i }).first();
  log.pickLink = (await pick.count()) ? { count: 1, text: await pick.innerText(), href: await pick.getAttribute('href') } : { count: 0 };
  await page.screenshot({ path: `${OUT}/settlementActions-${env}-schedule-search.png`, fullPage: true });
  save();
  if (!(await pick.count())) return;
  await pick.click();
  await page.waitForLoadState('load');
  const hour = page.locator('#hour');
  log.schedulePage = {
    url: page.url(), texts: await leaves(page),
    hourOptions: (await hour.count()) ? await hour.locator('option').allInnerTexts() : [],
    hourSelected: (await hour.count()) ? await hour.inputValue() : ''
  };
  await page.screenshot({ path: `${OUT}/settlementActions-${env}-schedule.png`, fullPage: true });
  // the step bar (which step is active, and how the page marks it)
  log.stepsHtml = await page.evaluate(() => {
    const steps = document.querySelector('#steps');
    const infos = Array.from(document.querySelectorAll('[id^=info]')).map((e) => `${e.tagName}#${e.id}.${e.className}: ${(e.textContent ?? '').replace(/\s+/g, ' ').trim()}`);
    return { steps: steps ? steps.outerHTML.replace(/\s+/g, ' ').slice(0, 1500) : '', infos };
  });
  save();
  // the current schedule as the portal shows it, e.g. "Current Schedule 23:00"
  const texts = (log.schedulePage as { texts: string[] }).texts;
  const i = texts.indexOf('Current Schedule');
  // the value after "Current Schedule" (a label such as "Reschedule to" = no own schedule), else the default text
  // "Default daily settlement at 11pm." (APH TD-06, 8 Dec 2026)
  const next = i >= 0 ? texts[i + 1] ?? '' : '';
  const own = /\d/.test(next) ? next : '';
  const dflt = texts.find((t) => /default daily settlement at/i.test(t)) ?? '';
  log.currentSchedule = { own, default: dflt };
  const m12 = dflt.match(/at (\d{1,2})\s*(am|pm)/i);
  // the Review part (in the page, hidden until Submit) holds the real one: "Current Schedule  Daily at 01:00"
  const daily = texts.find((t) => /^Daily at \d{2}:\d{2}$/.test(t)) ?? '';
  (log.currentSchedule as Record<string, string>).reviewCurrent = daily;
  const hh = daily ? daily.slice(9, 11) : own ? (own.match(/\b(\d{1,2}):\d{2}\b/) ?? [])[1]
    : m12 ? String((Number(m12[1]) % 12) + (/pm/i.test(m12[2]) ? 12 : 0)) : undefined;
  log.currentHour = hh ?? null;
  if (!hh) { log.stop = 'current schedule not read: Submit not pressed'; save(); return; }
  const value = await hour.locator('option').evaluateAll((os, h) => (os as HTMLOptionElement[]).find((o) => o.text.trim().startsWith(h.padStart(2, '0')))?.value ?? '', hh);
  log.hourValueChosen = value;
  if (!value) { log.stop = 'no hour option for the current schedule: Submit not pressed'; save(); return; }
  await hour.selectOption(value);
  await page.locator('#rightMainContent').getByText('Submit', { exact: true }).first().click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(1500);
  // the Review part (Back to Previous Page / Confirm) is in the page but hidden until Submit is accepted
  const confirm = page.locator('#rightMainContent').getByText('Confirm', { exact: true }).first();
  log.afterSubmit = {
    url: page.url(), texts: await leaves(page), reviewOpened: await confirm.isVisible(),
    visibleMessages: await page.locator('#rightMainContent').locator('.error, [id$=Error], .errorMsg, .alert, .message').evaluateAll((es) =>
      es.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean))
  };
  await page.screenshot({ path: `${OUT}/settlementActions-${env}-schedule-same-time.png`, fullPage: true });
  save();
  if ((log.afterSubmit as { reviewOpened: boolean }).reviewOpened) {
    await page.locator('#rightMainContent').getByText('Back to Previous Page', { exact: true }).first().click();   // never Confirm
    await page.waitForLoadState('load');
    log.wentBack = page.url();
    save();
  }
});
