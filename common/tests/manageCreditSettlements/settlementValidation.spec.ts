import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { checkFormAgainstRegistry, fieldRegistry, type Registry, type RegistryRow } from '../../utils/fieldRegistry';
import { portalToday } from '../../utils/portalDate';
import { runSearchStandard, type SearchCheck } from '../../utils/searchStandard';
import type { CreditSettlementPage } from '../../pages/CreditSettlementPage';

// Manage Credit Settlements > field validation and search behaviour - SHARED: APH and Fassbayar.
// Sheet STL-010 ... 015 (8 Dec 2026, read-only scan explore/scan/settlementScreens.scan.ts), data-driven from each
// workbook's Field Registry (SCR-STL-S01 list, S03 Batch Details, S04 / S05 Schedule Force Settlement) and the shared
// Search Standard function (common/utils/searchStandard.ts). Nothing is saved: Schedule Force Settlement goes at most
// to Review & Confirm and back (Confirm is never pressed).
// Run only this submodule:  npx playwright test --grep @settlement-validation

const MODULE = 'Manage Credit Settlements';
const SPECIALS = `'"<>%`;
const MAXPLUS = '9'.repeat(101);           // the inputs have no maxlength (scan 8 Dec): 101 characters
const td07 = PORTAL_PROFILE.mobileUsers.workCompany;   // sheet TD-07 working company

const show = (bad: { fieldId: string; label: string; what: string; expected: string; actual: string }[]) =>
  bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`);
const inputs = (reg: Registry): RegistryRow[] => reg.rows.filter((r) => /input/i.test(r.type));
const dateRow = (r: RegistryRow) => /^\d{1,2} \w{3} \d{4}$|\{today\}/i.test(r.default.trim());
const maxlengths = (reg: Registry) => inputs(reg).filter((r) => /text/i.test(r.control)).map((r) => `${r.label} "${r.maxlength || '-'}"`).join(', ');

// Search Standard checks -> one finding line
const standardFinding = (checks: SearchCheck[]) => `Search Standard: ${checks.filter((c) => c.ok).length}/${checks.length} rules as the sheet. ` +
  checks.map((c) => `${c.ok ? 'OK' : 'DIFF'} ${c.rule} ${c.value}: expected ${c.expected}, portal ${c.actual}`).join('; ');

// Schedule Force Settlement step 1 result: the companies listed (each has "Schedule Settlement"); TD-07 found by its MID.
// A 1 - 2 character search lists many companies over several pages: when Total Records is more than page 1 shows, the
// record is taken as listed on a later page (the pages are not walked), and the message says so.
async function scheduleResult(cs: CreditSettlementPage, mid: string) {
  const text = await cs.content.innerText().catch(() => '');
  const rows = await cs.content.getByText('Schedule Settlement', { exact: true }).count();
  const total = Number((text.match(/Total Records:\s*(\d+)/) ?? [])[1] ?? 0);
  const onPage = !!mid && text.includes(mid);
  const later = !onPage && total > rows;
  return {
    rows,
    hasRecord: onPage || later,
    // each result row's text (SR-06 plain text: rows that really contain the searched text are right)
    texts: rows ? await cs.content.getByText('Schedule Settlement', { exact: true }).evaluateAll((els) => els.map((e) => (e.closest('tr') ?? e.parentElement?.parentElement)?.textContent ?? '')) : [],
    errorPage: await cs.isErrorPage(),
    message: (await cs.listMessageText()) || (later ? `Total Records: ${total}, not on page 1` : '')
  };
}

test.describe('Manage Credit Settlements > field validation and search', { tag: '@settlement-validation' }, () => {

  test.beforeEach(async ({ loginPage, consolePage }) => {
    await loginAs({ loginPage, consolePage });
  });

  // Sheet STL-010 (Tier R, Negative): FR-STL-S01-002, 004 ... 007
  test(
    'All Credit Settlements: search and filter field validation',
    testCase({ id: 'TC-CS-015', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      const reg = fieldRegistry('SCR-STL-S01');
      test.skip(!reg, `No Field Registry SCR-STL-S01 for ${ENV_NAME} (workbook not on this PC)`);
      const findings: string[] = [`maxlength (sheet): ${maxlengths(reg!)}`];

      await test.step('1. Placeholder, maxlength and default as in the Field Registry (Date default = today)', async () => {
        await cs.open();
        const rows = inputs(reg!).map((r) => (dateRow(r) ? { ...r, default: portalToday() } : r));
        expect.soft(show(await checkFormAgainstRegistry(cs.content, reg!, rows)), 'Field Registry SCR-STL-S01').toEqual([]);
        findings.push(`maxlength (page): ${await cs.content.locator('input[type="text"]').evaluateAll((es) => es.map((e) => `${(e as HTMLInputElement).name} "${e.getAttribute('maxlength') ?? 'none'}"`).join(', '))}`);
        await cs.captureScreen('Credit Settlement Summary - search box and filters');
      });

      for (const [label, value] of [['Max Length + 1 (101 characters)', MAXPLUS], [`special characters ${SPECIALS}`, SPECIALS]] as const) {
        await test.step(`2. ${label} in the Batch No. search, TID and Mobile User ID: no error page, no rows`, async () => {
          for (const [field, run] of [
            ['Batch No. search', () => cs.searchBatchRaw(value)],
            ['Terminal ID (TID)', () => cs.filterRaw({ tid: value })],
            ['Mobile User ID', () => cs.filterRaw({ muid: value })]
          ] as const) {
            await run();
            const err = await cs.isErrorPage();
            expect.soft(err, `${field} ${label}: no error page`).toBe(false);
            if (!err) expect.soft(await cs.rows.count(), `${field} ${label}: no rows`).toBe(0);
            findings.push(`${field} ${label}: ${err ? 'ERROR PAGE' : `${await cs.rows.count()} rows, "${await cs.listMessageText()}"`}`);
          }
          await cs.captureScreen(`Mobile User ID = ${label}`);
        });
      }

      await test.step('3. Dropdowns: Status options as in the Field Registry (checked in step 1); % as a wildcard = TC-CS-019', async () => {
        findings.push(`dropdowns: ${inputs(reg!).filter((r) => /select/i.test(r.control)).map((r) => `${r.label} (${r.options})`).join(', ') || 'none'}`);
      });

      await test.step('4. Date picker only (read-only box), also on "View all credit settlements"', async () => {
        await cs.open();
        await expect.soft(cs.dateFilter, 'list Date box: picker only').not.toBeEditable();
        if (await cs.rows.count()) {
          await cs.openViewAll(0);
          const box = cs.page.locator('input.filterDate').first();
          if (await box.count()) {
            await expect.soft(box, 'company view Date box: picker only').not.toBeEditable();
            findings.push(`company view Date default "${await box.inputValue()}"`);
          } else findings.push('company view: no Date box');
          await cs.captureScreen('View all credit settlements - Date box');
        } else findings.push('no settlement today: company view not checked');
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet STL-011 (Tier R, Negative): Batch Details filters FR-STL-S03-005 ... 009, on a settled batch with sales
  test(
    'Batch Details: search and filter field validation',
    testCase({ id: 'TC-CS-016', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      const reg = fieldRegistry('SCR-STL-S03');
      test.skip(!reg, `No Field Registry SCR-STL-S03 for ${ENV_NAME} (workbook not on this PC)`);
      const batch = await cs.openBatchWithSales('Successful');
      test.skip(!batch, `Human action required: no Successful batch with sales on ${ENV_NAME} (sheet TD-16f)`);
      test.info().annotations.push({ type: 'test data', description: `Batch ${batch!.row.batchNo} / TID ${batch!.row.tid}` });
      const findings: string[] = [`maxlength (sheet): ${maxlengths(reg!)}`];
      const reopen = async () => { await cs.page.goto(batch!.url); await cs.page.waitForLoadState('load'); };
      const all = (await cs.batchTransactions()).length;

      await test.step('1. Placeholder, maxlength and default as in the Field Registry', async () => {
        // the Batch Details Date box carries the list's date (opened from "every date" here): recorded, not compared
        const date = inputs(reg!).find(dateRow);
        const rows = inputs(reg!).map((r) => (dateRow(r) ? { ...r, default: '' } : r));
        expect.soft(show(await checkFormAgainstRegistry(cs.content, reg!, rows)), 'Field Registry SCR-STL-S03').toEqual([]);
        if (date) findings.push(`Date box "${await cs.content.locator(date.locator).first().inputValue().catch(() => '?')}" (sheet default "${date.default}")`);
        await cs.captureScreen(`Batch ${batch!.row.batchNo} - filters`);
      });

      for (const [label, value] of [['Max Length + 1 (101 characters)', MAXPLUS], [`special characters ${SPECIALS}`, SPECIALS]] as const) {
        await test.step(`2. ${label} in Terminal ID and Approval Code: no error page, no rows`, async () => {
          for (const name of ['tid', 'approvalCode']) {
            await reopen();
            await cs.filterForm.locator(`input[name="${name}"]`).fill(value);
            await cs.filterSearchButton.click();
            await cs.page.waitForLoadState('load');
            const err = await cs.isErrorPage();
            expect.soft(err, `${name} ${label}: no error page`).toBe(false);
            if (!err) expect.soft(await cs.rows.count(), `${name} ${label}: no rows`).toBe(0);
            findings.push(`${name} ${label}: ${err ? 'ERROR PAGE' : `${await cs.rows.count()} rows, "${await cs.listMessageText()}"`}`);
          }
          await cs.captureScreen(`Approval Code = ${label}`);
        });
      }

      await test.step('3. Dropdowns Status / Amount: options checked in step 1; filters work (Status = Settled, Amount = Below MYR 999)', async () => {
        await reopen();
        await cs.statusFilter.selectOption({ label: 'Settled' });
        await cs.filterSearchButton.click();
        await cs.page.waitForLoadState('load');
        const settled = await cs.batchTransactions();
        expect.soft(settled.filter((t) => t['Status'] !== 'Settled').map((t) => `${t['Transaction ID']} ${t['Status']}`), 'Status = Settled lists only Settled').toEqual([]);
        await reopen();
        await cs.filterForm.locator('select[name="amount"]').selectOption({ label: 'Below MYR 999' });
        await cs.filterSearchButton.click();
        await cs.page.waitForLoadState('load');
        const small = await cs.batchTransactions();
        expect.soft(small.filter((t) => Number((t['Amount'] ?? '0').replace(/,/g, '')) >= 1000).map((t) => `${t['Transaction ID']} ${t['Amount']}`), 'Below MYR 999 lists only those').toEqual([]);
        findings.push(`batch ${all} rows; Status Settled ${settled.length}; Below MYR 999 ${small.length}`);
        await cs.captureScreen(`Amount = Below MYR 999: ${small.length} rows`);
      });

      await test.step('4. Date picker only (read-only box)', async () => {
        await reopen();
        // the Batch Details Date box (FR-STL-S03-009, #todate5) has no class "filterDate": found by the registry locator
        const date = inputs(reg!).find(dateRow);
        if (date) await expect.soft(cs.content.locator(date.locator).first(), 'Batch Details Date box: picker only').not.toBeEditable();
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet STL-012 (Tier R, Negative): Schedule Force Settlement step 1, company search FR-STL-S04-006
  test(
    'Schedule Force Settlement company search: field validation',
    testCase({ id: 'TC-CS-017', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      const reg = fieldRegistry('SCR-STL-S04');
      test.skip(!reg, `No Field Registry SCR-STL-S04 for ${ENV_NAME} (workbook not on this PC)`);
      const findings: string[] = [`maxlength (sheet): ${maxlengths(reg!)}`];

      await test.step('1. Search box: placeholder, maxlength, default as in the Field Registry', async () => {
        await cs.page.goto('/creditSettlement/searchCompany');
        await cs.page.waitForLoadState('load');
        expect.soft(show(await checkFormAgainstRegistry(cs.content, reg!, reg!.rows)), 'Field Registry SCR-STL-S04').toEqual([]);
        findings.push(`maxlength (page) "${await cs.page.locator('#search').getAttribute('maxlength') ?? 'none'}"`);
        await cs.captureScreen('Schedule Force Settlement - Search company');
      });

      for (const [label, value] of [['blank', ''], ['Max Length + 1 (101 characters)', MAXPLUS], [`special characters ${SPECIALS}`, SPECIALS], [`TD-07 MID ${td07.mid}`, td07.mid]] as const) {
        if (!value && label !== 'blank') continue;
        await test.step(`2-4. Search ${label}: no error page, nothing saved`, async () => {
          await cs.searchScheduleCompany(value);
          const r = await scheduleResult(cs, td07.mid);
          expect.soft(r.errorPage, `search ${label}: no error page`).toBe(false);
          if (value === MAXPLUS || value === SPECIALS) expect.soft(r.rows, `search ${label}: no company listed`).toBe(0);
          if (value === td07.mid) expect.soft(r.hasRecord, 'TD-07 listed').toBe(true);
          findings.push(`${label}: ${r.errorPage ? 'ERROR PAGE' : `${r.rows} companies${r.message ? `, "${r.message}"` : ''}`}`);
          await cs.captureScreen(`Search company ${label}: ${r.rows} companies`);
        });
      }
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet STL-013 (Tier R, Negative): Schedule Force Settlement step 2 for TD-07, settlement hour FR-STL-S05-009.
  // A different hour reaches Review & Confirm, then "Back to Previous Page": Confirm (saves) is NEVER pressed.
  test(
    'Schedule Force Settlement company: field validation',
    testCase({ id: 'TC-CS-018', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      const reg = fieldRegistry('SCR-STL-S05');
      test.skip(!reg, `No Field Registry SCR-STL-S05 for ${ENV_NAME} (workbook not on this PC)`);
      test.skip(!td07.mid, `No TD-07 MID for ${ENV_NAME} in portals.config.ts (mobileUsers.workCompany)`);
      test.info().annotations.push({ type: 'test data', description: `${td07.name} (${td07.mid}), sheet TD-07` });
      const findings: string[] = [];
      let current = '';

      await test.step(`1. Schedule Force Settlement -> ${td07.mid} -> Schedule Settlement: hour options and default as in the Field Registry`, async () => {
        await cs.openScheduleFor(td07.mid);
        current = await cs.currentSchedule();
        const hour = inputs(reg!);
        // the hour box shows the company's current schedule when it has one (TC-CS-011): the default is that hour then
        const rows = hour.map((r) => (r.id === 'hour' && current ? { ...r, default: current } : r));
        expect.soft(show(await checkFormAgainstRegistry(cs.content, reg!, rows)), 'Field Registry SCR-STL-S05').toEqual([]);
        findings.push(`current schedule "${current || 'none'}", hour box "${await cs.scheduleHour.inputValue()}"; blank hour not possible (a list without an empty option)`);
        await cs.captureScreen(`${td07.mid}: Current Schedule "${current || '-'}"`);
      });

      await test.step('2. A different hour -> Submit: Review & Confirm shows Current Schedule and Reschedule to; Back (never Confirm)', async () => {
        const other = current === '02:00' ? '03:00' : '02:00';
        await cs.submitScheduleHour(other);
        expect(await cs.activeStep(), 'Review & Confirm opened').toBe('Review & Confirm');
        const text = (await cs.content.innerText()).replace(/\s+/g, ' ');
        expect.soft(text, 'Reschedule to the chosen hour').toMatch(new RegExp(`Reschedule to\\s*Daily at ${other}`));
        await cs.captureScreen(`Review & Confirm: reschedule to ${other} (NOT confirmed)`);
        await cs.backFromScheduleReview();
        expect(await cs.activeStep(), 'back on Details').toBe('Details');
      });

      await test.step('3. Nothing saved: the current schedule is unchanged', async () => {
        await cs.openScheduleFor(td07.mid);
        expect(await cs.currentSchedule(), 'Current Schedule unchanged').toBe(current);
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet STL-014 (Tier R, Negative): Search Standard on the Batch No. search (known batch TD-16f). Kai Wen 8 Dec 2026
  // (TXN-022, same decision for the exact-match listings): rules not met = finding; only an error page fails.
  test(
    'All Credit Settlements: Batch No. search behaviour (Search Standard SR-01 ... SR-07)',
    testCase({ id: 'TC-CS-019', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(8 * 60_000);
      await cs.open();
      let [row] = await cs.readRows();
      if (!row) { await cs.searchAllDates(); [row] = await cs.readRows(); }
      test.skip(!row, `Human action required: no settlement batch on ${ENV_NAME} (sheet TD-16f)`);
      const record = row.batchNo;
      test.info().annotations.push({ type: 'test data', description: `Known record: Batch No. ${record} (TID ${row.tid})` });

      const checks = await runSearchStandard({
        search: (value) => cs.searchBatchRaw(value),
        read: async (rec) => ({
          rows: await cs.rows.count(),
          hasRecord: (await cs.readRows()).some((r) => Number(r.batchNo) === Number(rec)),
          errorPage: await cs.isErrorPage(),
          message: await cs.listMessageText()
        })
      }, record, { noMatch: '999999' });
      await cs.captureScreen('Batch No. Search Standard - last search');
      test.info().annotations.push({ type: 'finding', description: standardFinding(checks) });
      expect(checks.filter((c) => c.actual === 'ERROR PAGE').map((c) => `${c.rule} ${c.value}`), 'searches that end on an error page').toEqual([]);
    }
  );

  // Sheet STL-015 (Tier R, Negative): Search Standard on the Schedule Force Settlement company search, known record TD-07,
  // for each "Searchable by" attribute with data (Name of Business, MID). The Search Standard sheet notes "Contains" here.
  test(
    'Schedule Force Settlement company search behaviour (Search Standard SR-01 ... SR-07)',
    testCase({ id: 'TC-CS-020', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(12 * 60_000);
      test.skip(!td07.mid, `No TD-07 MID for ${ENV_NAME} in portals.config.ts (mobileUsers.workCompany)`);
      test.info().annotations.push({ type: 'test data', description: `Known record: ${td07.name} (${td07.mid}), sheet TD-07` });
      const failed: string[] = [];
      const lines: string[] = [];
      for (const [attr, record] of [['Name of Business', td07.name], ['MID', td07.mid]] as const) {
        await test.step(`Search Standard on ${attr} "${record}"`, async () => {
          const checks = await runSearchStandard({
            search: (value) => cs.searchScheduleCompany(value),
            read: () => scheduleResult(cs, td07.mid)
          }, record, { noMatch: 'zzqq9xx' });
          await cs.captureScreen(`${attr}: Search Standard - last search`);
          lines.push(`${attr}: ${standardFinding(checks)}`);
          failed.push(...checks.filter((c) => !c.ok).map((c) => `${attr} ${c.rule} ${c.value}: expected ${c.expected}, portal ${c.actual}`));
        });
      }
      test.info().annotations.push({ type: 'finding', description: lines.join(' || ') });
      expect(failed, 'Search Standard rules not met').toEqual([]);
    }
  );
});
