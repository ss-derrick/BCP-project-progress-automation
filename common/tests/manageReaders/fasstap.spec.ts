import { test, expect } from '../../fixtures/base';
import type { Page } from '@playwright/test';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { workingCompanyFor, referenceCompanyFor } from '../../testdata/knownCompanies';
import { humanAction, requireUatChanges } from '../../utils/uatChanges';
import { markedScreenshot } from '../../utils/screenMarks';
import { runStandard, report, boxListing } from '../../utils/searchStandardListing';
import { FASSTAP_LIST, FASSTAP_COLUMNS, FASSTAP_STATUSES, MID_HINT, type FasstapRow, type FasstapPage } from '../../pages/FasstapPage';

// Manage Readers > Fasstap Summary / Fasstap Details (FassBayar baseline v1.1, module FTP, SCR-FTP-S01 / S02).
//   TC-FTP-001 = FTP-001 Summary: search, columns, export          TC-FTP-005 = FTP-005 billing report (sheet HAR)
//   TC-FTP-002 = FTP-002 search per filter, Export = screen        TC-FTP-006 = FTP-006 search / filter field validation
//   TC-FTP-003 = FTP-003 Fasstap Details                           TC-FTP-007 = FTP-007 Search Standard SR-01 .. 07
//   TC-FTP-004 = FTP-004 Fasstap status independent of the mobile user status
// Read-only, except TC-FTP-004 (suspends and reinstates a TD-07 mobile user, only when TD-07 has a Fasstap device).
// Scan 10 Dec 2026 (explore/scan/fasstap.scan.ts): 262 devices (245 Active, 5 Suspended, 12 Terminated); TD-07 TEST
// COMPANY AUTOMATION 1 has NO Fasstap device, so TC-FTP-007's known record is TD-06 (SS FP Test, which has devices).

// its own module in the FassBayar sheet (Module FTP, Screen Index SCR-FTP-S01 / S02 "Fasstap"); the file stays under manageReaders/ (menu)
const MODULE = 'Fasstap';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const where = `page: ${(await page.title()).replace(/\s*\|.*$/, '')} (${page.url().replace(/^https?:\/\/[^/]+/, '')})`;
  const body = await markedScreenshot(page, { caption: `${caption} | ${where}`, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`.slice(0, 200), { body, contentType: 'image/jpeg' });
}
const squash = (s: string) => s.replace(/\s+/g, '');
// a soft check with a screenshot that marks it when wrong
async function check(page: Page, ok: boolean, caption: string, why: string): Promise<void> {
  await shot(page, `${ok ? 'ok' : 'FAIL'} - ${caption}`, ok ? [] : [why]);
  expect.soft(ok, `${caption}: ${why}`).toBe(true);
}
// first rows of a status (filter), as the known records
async function firstOf(ft: FasstapPage, status: string): Promise<FasstapRow | undefined> {
  await ft.filterBy({ status });
  return (await ft.rowsData())[0];
}

test.describe('Manage Readers > Fasstap (FassBayar sheet FTP)', () => {

  // Baseline TC-FB-BP-FTP-001 (Tier S, UI, SCR-FTP-S01, FR-FTP-S01-001..013): Fasstap Summary as the Field Registry.
  test(
    'Fasstap Summary shows search, columns and export',
    testCase({ id: 'TC-FTP-001', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, fasstapPage: ft }) => {
      inThisSheet('TC-FTP-001');
      const page = ft.page;
      await loginAs({ loginPage, consolePage });
      await test.step('1. Manage Readers > Quicklinks > Fasstap Summary', async () => { await ft.openSummary(); });
      const title = (await page.title()).replace(/\s*\|.*$/, '');
      await test.step('Search: MID / Business Name box, Device UUID, Mobile User ID, Status (Select One / Active / Suspended / Terminated), 2 Search buttons', async () => {
        const hint = await ft.midBox.evaluate((e) => { const i = e as HTMLInputElement; return { value: i.value, placeholder: i.placeholder }; });
        const options = (await ft.statusSelect.locator('option').allInnerTexts()).map((o) => o.trim());
        const shown = { uuid: await ft.uuidBox.isVisible(), muid: await ft.muidBox.isVisible(), status: await ft.statusSelect.isVisible(), searches: await ft.main.getByRole('link', { name: 'Search', exact: true }).count() };
        const problems = [
          ...(hint.value === MID_HINT || hint.placeholder === MID_HINT ? [] : [`MID / Business Name box shows "${hint.value || hint.placeholder}" (expected "${MID_HINT}", FR-FTP-S01-001)`]),
          ...(shown.uuid ? [] : ['Device UUID box missing (FR-FTP-S01-002)']), ...(shown.muid ? [] : ['Mobile User ID box missing (FR-FTP-S01-003)']),
          ...(JSON.stringify(options) === JSON.stringify(FASSTAP_STATUSES) ? [] : [`Status options ${options.join(' / ')} (expected ${FASSTAP_STATUSES.join(' / ')}, FR-FTP-S01-004)`]),
          ...(shown.searches >= 2 ? [] : [`${shown.searches} Search button(s) (expected one per search form, FR-FTP-S01-005)`])
        ];
        if (!hint.placeholder && hint.value === MID_HINT) test.info().annotations.push({ type: 'info', description: `FR-FTP-S01-001: "${MID_HINT}" is the box's pre-filled VALUE, not a placeholder attribute (it is sent as the search when the box is not cleared, SR-07)` });
        await ft.midBox.scrollIntoViewIfNeeded();
        await shot(page, `Search: box "${hint.value || hint.placeholder}", Device UUID ${shown.uuid ? 'shown' : 'MISSING'}, Mobile User ID ${shown.muid ? 'shown' : 'MISSING'}, Status options ${options.join(' / ')}, ${shown.searches} Search buttons`, problems);
        for (const p of problems) expect.soft(p, 'search form as the Field Registry').toBe('');
      });
      await test.step(`Columns ${FASSTAP_COLUMNS.join(' | ')}; every row has View Details; Export to CSV shown`, async () => {
        const cols = (await ft.columns());
        const rows = await ft.rowsData();
        const noDetails = rows.filter((r) => !r.detailsHref).length;
        const exportShown = await ft.exportLink.isVisible();
        const problems = [
          ...(JSON.stringify(cols.map(squash)) === JSON.stringify(FASSTAP_COLUMNS.map(squash)) ? [] : [`columns "${cols.join(' | ')}" (expected "${FASSTAP_COLUMNS.join(' | ')}", FR-FTP-S01-006..011)`]),
          ...(rows.length && !noDetails ? [] : [`${noDetails} of ${rows.length} rows without View Details (FR-FTP-S01-012)`]),
          ...(exportShown ? [] : ['Export to CSV missing (FR-FTP-S01-013)'])
        ];
        await shot(page, `Listing: ${cols.join(' | ')}; ${rows.length} rows on page 1 (${(await ft.result()).total} records), View Details on ${rows.length - noDetails}; Export to CSV ${exportShown ? 'shown' : 'MISSING'}`, problems);
        for (const p of problems) expect.soft(p, 'listing as the Field Registry').toBe('');
      });
      test.info().annotations.push({ type: 'info', description: `Browser title "${title}" (sheet Remarks / OQ-FB-08: shows "All Readers"; page titles are checked by the XCUT page-title case)` });
    }
  );

  // Baseline TC-FB-BP-FTP-002 (Tier R, Positive): each filter lists the matching rows; Export to CSV equals the screen.
  // Known records: the first Active / Suspended / Terminated devices of the list.
  test(
    'Search by MID/Business Name, Device UUID, Mobile User ID, status; export',
    testCase({ id: 'TC-FTP-002', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, fasstapPage: ft }) => {
      inThisSheet('TC-FTP-002');
      test.setTimeout(15 * 60_000);
      const page = ft.page;
      await loginAs({ loginPage, consolePage });
      await ft.openSummary();
      const all = (await ft.result()).total;
      const rec = (await ft.rowsData())[0];
      expect(rec, 'a Fasstap device on the list').toBeTruthy();
      await test.step(`Known record: ${rec.mid} (${rec.business}), Device UUID ${rec.uuid}, Mobile User ID ${rec.muid}, ${rec.status}; ${all} records in all`, async () => {});
      const runs: { label: string; go: () => Promise<void>; match: (r: FasstapRow) => boolean; want: string }[] = [
        { label: `MID "${rec.mid}"`, go: () => ft.searchMid(rec.mid), match: (r) => r.mid === rec.mid, want: `rows of MID ${rec.mid}` },
        { label: `Business Name "${rec.business}"`, go: () => ft.searchMid(rec.business), match: (r) => r.business.toLowerCase().includes(rec.business.toLowerCase()), want: `rows of "${rec.business}"` },
        { label: `Device UUID "${rec.uuid.split(';')[0]}"`, go: () => ft.filterBy({ uuid: rec.uuid.split(';')[0] }), match: (r) => r.uuid.includes(rec.uuid.split(';')[0]), want: `rows with UUID ${rec.uuid.split(';')[0]}` },
        { label: `Mobile User ID "${rec.muid}"`, go: () => ft.filterBy({ muid: rec.muid }), match: (r) => r.muid.toLowerCase().includes(rec.muid.toLowerCase()), want: `rows of ${rec.muid}` },
        ...['Active', 'Suspended', 'Terminated'].map((s) => ({ label: `Status ${s}`, go: () => ft.filterBy({ status: s }), match: (r: FasstapRow) => r.status === s, want: `only ${s} rows` }))
      ];
      for (const run of runs) {
        await test.step(`Search ${run.label}: ${run.want}`, async () => {
          await run.go();
          const r = await ft.result();
          const rows = await ft.rowsData();
          const wrong = rows.filter((x) => !run.match(x));
          const recShown = run.label.startsWith('Status') ? true : rows.some((x) => x.uuid === rec.uuid && x.muid === rec.muid);
          const ok = !r.error && rows.length > 0 && !wrong.length && recShown;
          await check(page, ok, `Search ${run.label}: ${r.error ? 'ERROR PAGE' : r.noRecord ? 'No record found' : `${r.total} records, ${rows.length} on page 1${wrong.length ? `, ${wrong.length} NOT matching` : ''}`}`,
            `expected ${run.want}${run.label.startsWith('Status') ? '' : ' incl. the known record'}; portal: ${r.error ? 'error page' : r.noRecord ? 'No record found' : `${wrong.length} rows not matching (${wrong.slice(0, 2).map((x) => `${x.mid} ${x.muid} ${x.status}`).join('; ')})${recShown ? '' : ', known record not listed'}`}`);
        });
      }
      for (const [label, prep] of [['the whole list (no search)', () => ft.fresh()], ['Status Suspended', () => ft.filterBy({ status: 'Suspended' })]] as [string, () => Promise<void>][]) {
        await test.step(`Export to CSV of ${label}: the CSV equals the screen (same number of rows, the screen's rows in it)`, async () => {
          await prep();
          const screen = await ft.result();
          const shownRows = await ft.rowsData();
          const csv = await ft.exportFasstapCsv();
          const inCsv = (r: FasstapRow) => csv.rows.some((c) => c.some((v) => v.includes(r.uuid)) && c.some((v) => v.toLowerCase() === r.muid.toLowerCase() || v.toLowerCase().includes(r.muid.toLowerCase())));
          const missing = shownRows.filter((r) => !inCsv(r));
          const ok = csv.rows.length === screen.total && !missing.length;
          test.info().annotations.push({ type: 'info', description: `Export of ${label}: ${csv.name}, header "${csv.header.join(' | ')}", ${csv.rows.length} rows; screen ${screen.total} records` });
          await test.info().attach(`CSV - ${label}`, { body: csv.text.slice(0, 200_000), contentType: 'text/plain' });
          await check(page, ok, `Export to CSV of ${label}: CSV ${csv.rows.length} rows (${csv.header.join(' | ')}), screen ${screen.total} records${missing.length ? `, ${missing.length} screen rows NOT in the CSV` : ''}`,
            `expected the CSV to equal the screen (${screen.total} rows); CSV has ${csv.rows.length}${missing.length ? `; missing ${missing.slice(0, 2).map((r) => `${r.uuid}/${r.muid}`).join(', ')}` : ''}`);
        });
      }
    }
  );

  // Baseline TC-FB-BP-FTP-003 (Tier R, UI, SCR-FTP-S02, FR-FTP-S02-001..008): View Details of an Active device; also a
  // Terminated one: its date reads "Suspended Date" (intended, QA Lead 19 Nov; FR-FTP-S02-003).
  test(
    'Fasstap Details shows Mobile User ID, status and device history',
    testCase({ id: 'TC-FTP-003', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, fasstapPage: ft }) => {
      inThisSheet('TC-FTP-003');
      const page = ft.page;
      await loginAs({ loginPage, consolePage });
      await ft.openSummary();
      for (const status of ['Active', 'Terminated']) {
        await test.step(`View Details of the first ${status} device: MID header, View Company Details, ${status === 'Active' ? 'Activation' : 'Suspended'} Date, Status History, Mobile User ID, Status, Device UUID / Last Login Date`, async () => {
          const rec = await firstOf(ft, status);
          expect(rec, `a ${status} Fasstap device`).toBeTruthy();
          await ft.openDetailsOf(rec!);
          const text = (await ft.main.innerText()).replace(/\s+/g, ' ');
          const heads = (await ft.main.locator('th').allInnerTexts()).map((h) => h.trim()).filter(Boolean);
          const devRow = ft.detailsRow(rec!.uuid.slice(0, 16));
          const lastLogin = ((await devRow.first().innerText().catch(() => '')).match(/\d{2} \w{3} \d{4} \d{2}:\d{2}:\d{2}/) ?? [''])[0];
          const dateLabel = status === 'Active' ? 'Activation Date' : 'Suspended Date';
          const problems = [
            ...(text.includes(`MID: ${rec!.mid}`) ? [] : [`header "MID: ${rec!.mid}" not shown (FR-FTP-S02-001)`]),
            ...(await ft.main.getByRole('link', { name: 'View Company Details' }).count() ? [] : ['View Company Details missing (FR-FTP-S02-002)']),
            ...(text.includes(`${dateLabel}:`) ? [] : [`"${dateLabel}:" not shown (FR-FTP-S02-003)`]),
            ...(await ft.main.getByText(/Status History/).count() ? [] : ['Status History >> missing (FR-FTP-S02-004)']),
            ...(new RegExp(`Mobile User ID\\s*${rec!.muid}`, 'i').test(text) ? [] : [`Mobile User ID ${rec!.muid} not shown (FR-FTP-S02-005)`]),
            ...(new RegExp(`Status\\s*${status}`, 'i').test(text) ? [] : [`Status ${status} not shown (FR-FTP-S02-006)`]),
            ...(heads.includes('Device UUID') && heads.includes('Last Login Date') ? [] : [`device table columns "${heads.join(' | ')}" (expected Device UUID, Last Login Date; FR-FTP-S02-007 / 008)`]),
            ...(await devRow.count() ? [] : [`device ${rec!.uuid} not in the device table`])
          ];
          await shot(page, `Fasstap Details of ${rec!.mid} / ${rec!.muid} (${status}): ${dateLabel} ${text.match(new RegExp(`${dateLabel}: ([\\d\\w ]+?)(?= Status| Fasstap|$)`))?.[1] ?? 'NOT SHOWN'}, device ${rec!.uuid.slice(0, 24)} last login ${lastLogin || '-'}`, problems);
          for (const p of problems) expect.soft(p, `Fasstap Details (${status})`).toBe('');
        });
      }
      test.info().annotations.push({ type: 'info', description: `Browser title of Fasstap Details: "${(await page.title()).replace(/\s*\|.*$/, '')}" (sheet / OQ-FB-08: "Reader Details")` });
    }
  );

  // Baseline TC-FB-BP-FTP-004 (Tier R, QA Lead 19 Nov, TD-07 Fasstap user): Fasstap status does not change when the
  // mobile user is suspended / reinstated. Needs an Active Fasstap device of a TD-07 mobile user (activated from the
  // Fasstap app): with one, the 4 steps run (!! suspends and reinstates that mobile user); without, Human Action.
  test(
    'Fasstap status is independent of the mobile user status',
    testCase({ id: 'TC-FTP-004', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, fasstapPage: ft, mobileUsersPage: mu }) => {
      inThisSheet('TC-FTP-004');
      test.setTimeout(15 * 60_000);
      const td07 = workingCompanyFor(ENV_NAME)!;
      const page = ft.page;
      await loginAs({ loginPage, consolePage });
      await ft.openSummary();
      await ft.searchMid(td07.mid);
      const dev = (await ft.rowsData()).find((r) => r.status === 'Active');
      await shot(page, `TD-07 ${td07.businessName} (${td07.mid}) on Fasstap Summary: ${dev ? `Active device ${dev.uuid} of ${dev.muid}` : 'NO Active Fasstap device'}`);
      if (!dev) {
        humanAction(`TD-07 "${td07.businessName}" (MID ${td07.mid}) has no Active Fasstap device (Fasstap Summary, ${new Date().toISOString().slice(0, 10)}). Activate Fasstap from the app on a TD-07 mobile user, then: 1. note the device status on Fasstap Summary 2. suspend that mobile user 3. check Fasstap Summary again 4. reinstate the mobile user - the Fasstap status must not change (this test runs these steps itself once the device exists)`);
      }
      requireUatChanges(`suspends and reinstates TD-07 mobile user ${dev!.muid}`);
      const statusOnFasstap = async () => { await ft.filterBy({ uuid: dev!.uuid }); return (await ft.rowsData()).find((r) => r.muid === dev!.muid)?.status ?? '?'; };
      const submitStatus = async (action: 'Suspend' | 'Reinstate') => {
        await mu.quicklinkGo(await mu.findUser(dev!.muid), `${action} Mobile User Access`);
        if (action === 'Suspend') await mu.input('reason').selectOption({ label: 'Others' });
        await mu.fillCounted('description', `QA FTP-004 ${action.toLowerCase()}`);
        await mu.button('Submit').click();
        await mu.page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
      };
      const before = await statusOnFasstap();
      await test.step(`1. Fasstap status of ${dev!.uuid}: ${before}`, async () => { await shot(page, `Step 1: Fasstap status ${before}`); });
      await test.step(`2-3. Suspend mobile user ${dev!.muid}; Fasstap status still ${before}`, async () => {
        await submitStatus('Suspend');
        const after = await statusOnFasstap();
        await check(page, after === before, `Step 3: mobile user suspended, Fasstap status ${after}`, `Fasstap status changed from ${before} to ${after} when the mobile user was suspended`);
      });
      await test.step(`4. Reinstate mobile user ${dev!.muid}; Fasstap status still ${before}`, async () => {
        await submitStatus('Reinstate');
        const after = await statusOnFasstap();
        await check(page, after === before, `Step 4: mobile user reinstated, Fasstap status ${after}`, `Fasstap status changed from ${before} to ${after} when the mobile user was reinstated`);
      });
    }
  );

  // Baseline TC-FB-BP-FTP-005 (sheet Automation HAR: "Monthly report - needs a billing run"; confirm the billing rule per
  // status with QA Lead / Finance). Not run: listed for a tester (Human Action table).
  test(
    'Fasstap status drives the billing report',
    testCase({ id: 'TC-FTP-005', module: MODULE, priority: 'Low' }),
    async () => {
      inThisSheet('TC-FTP-005');
      humanAction('sheet Automation HAR - needs a monthly billing run: generate / open the monthly billing report (/transaction/billingReport) for a month with Active, Suspended and Terminated Fasstap devices, compare the billed devices with their Fasstap Summary status, and record the rule (which statuses are billed, from / to which date); confirm the rule with the QA Lead / Finance');
    }
  );

  // Baseline TC-FB-BP-FTP-006 (Tier R, Negative, FR-FTP-S01-001..004): each search / filter field - hint, maxlength and
  // default vs the Field Registry; Max Length + 1 (the registry gives none: 256 characters), then ' " < > and %; the Status
  // options; no date fields on this screen. No error page, no extra rows; % and _ are plain text, not wildcards (search
  // standard 17 Dec 2026, developers' cross-check: "No record found" unless a value contains them).
  test(
    'Fasstap Summary: search and filter field validation',
    testCase({ id: 'TC-FTP-006', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, fasstapPage: ft }) => {
      inThisSheet('TC-FTP-006');
      test.setTimeout(20 * 60_000);
      const page = ft.page;
      await loginAs({ loginPage, consolePage });
      await ft.openSummary();
      const all = (await ft.result()).total;
      const boxes: { label: string; field: string; box: () => ReturnType<FasstapPage['main']['locator']>; go: (q: string) => Promise<void> }[] = [
        { label: 'MID / Business Name (FR-FTP-S01-001)', field: 'search', box: () => ft.midBox, go: (q) => ft.searchMid(q) },
        { label: 'Device UUID (FR-FTP-S01-002)', field: 'uuid', box: () => ft.uuidBox, go: (q) => ft.filterBy({ uuid: q }) },
        { label: 'Mobile User ID (FR-FTP-S01-003)', field: 'muid', box: () => ft.muidBox, go: (q) => ft.filterBy({ muid: q }) }
      ];
      for (const b of boxes) {
        await test.step(`${b.label}: hint / maxlength / default as the registry`, async () => {
          await ft.fresh();
          const a = await b.box().evaluate((e) => { const i = e as HTMLInputElement; return { value: i.value, placeholder: i.placeholder, max: i.getAttribute('maxlength') }; });
          const want = b.field === 'search' ? MID_HINT : '';
          const ok = (a.placeholder || a.value) === want && !a.max;
          await b.box().scrollIntoViewIfNeeded();
          await check(page, ok, `${b.label}: shows "${a.placeholder || a.value}", maxlength ${a.max ?? 'none'}`, `expected "${want}" and no maxlength (registry: none); portal "${a.placeholder || a.value}", maxlength ${a.max ?? 'none'}`);
        });
        const runs: [string, string, 'none' | 'all'][] = [
          ['256 characters (Max Length + 1: the registry gives none)', 'A'.repeat(256), 'none'],
          ["' (quote)", "'", 'none'], ['" (double quote)', '"', 'none'], ['< ', '<', 'none'], ['>', '>', 'none'],
          ['<script>alert(1)</script>', '<script>alert(1)</script>', 'none'],
          ['% (plain text, SR-06)', '%', 'none'], ['_ (plain text, SR-06)', '_', 'none']
        ];
        for (const [what, q, expect2] of runs) {
          await test.step(`${b.label}: ${what} > Search - ${expect2 === 'all' ? `every record (${all})` : 'plain text: no error page, no extra rows'}`, async () => {
            await b.go(q);
            const r = await ft.result();
            const kept = await b.box().inputValue().catch(() => '');
            // plain text (Hazirah's rule): no rows, or only rows that really contain the text
            const texts = !r.error && !r.noRecord && r.total > 0 ? await ft.rows.allInnerTexts() : [];
            const contain = texts.length > 0 && texts.every((x) => x.toLowerCase().includes(q.toLowerCase()));
            const ok = expect2 === 'all' ? !r.error && r.total === all : !r.error && (r.noRecord || r.total === 0 || contain);
            await check(page, ok, `${b.label} = ${what}: ${r.error ? 'ERROR PAGE' : r.noRecord ? 'No record found' : `${r.total} records`}${q.length > 50 ? `; box kept ${kept.length} characters` : ''}`,
              expect2 === 'all' ? `% should list every record (${all}); portal: ${r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records`}${!r.error && r.total < all ? ` - ${all - r.total} record(s) not listed (e.g. devices whose ${b.field === 'uuid' ? 'Device UUID' : 'value'} is empty, shown "-")` : ''}` : `"${q.slice(0, 40)}" should be plain text (no error page, "No record found"); portal: ${r.error ? 'error page' : `${r.total} records`}`);
          });
        }
      }
      await test.step(`Status (FR-FTP-S01-004): options ${FASSTAP_STATUSES.join(' / ')}, default Select One; no date fields on this screen`, async () => {
        await ft.fresh();
        const options = (await ft.statusSelect.locator('option').allInnerTexts()).map((o) => o.trim());
        const def = (await ft.statusSelect.evaluate((s) => (s as HTMLSelectElement).selectedOptions[0]?.text ?? '')).trim();
        const dates = await ft.main.locator('input[name*="date" i], input[id*="date" i]').count();
        await ft.statusSelect.scrollIntoViewIfNeeded();
        await check(page, JSON.stringify(options) === JSON.stringify(FASSTAP_STATUSES) && def === 'Select One', `Status options ${options.join(' / ')}, default "${def}"; ${dates} date fields`,
          `expected ${FASSTAP_STATUSES.join(' / ')} with default Select One; portal ${options.join(' / ')}, default "${def}"`);
        test.info().annotations.push({ type: 'info', description: `Step 4 (date fields picker-only): Fasstap Summary has ${dates} date fields - nothing to check` });
      });
    }
  );

  // Baseline TC-FB-BP-FTP-007 (Tier R, Search Standard row, match type Partial, FR-FTP-S01-001 MID / Business Name):
  // SR-01 .. SR-07 with the shared runner. Sheet data TD-07 has no Fasstap device: TD-06 (SS FP Test) is the known record.
  test(
    'Fasstap Summary: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-FTP-007', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, fasstapPage: ft }) => {
      inThisSheet('TC-FTP-007');
      test.setTimeout(40 * 60_000);
      const page = ft.page;
      const td07 = workingCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await ft.openSummary();
      const defaultTotal = (await ft.result()).total || undefined;
      await ft.searchMid(td07.mid);
      let rec = { mid: td07.mid, name: td07.businessName };
      if ((await ft.result()).noRecord) {
        const td06 = referenceCompanyFor(ENV_NAME)!;
        await ft.searchMid(td06.mid);
        const row = (await ft.rowsData())[0];
        rec = { mid: td06.mid, name: row?.business || td06.businessName };
        test.info().annotations.push({ type: 'finding', description: `Test data: TD-07 "${td07.businessName}" has no Fasstap device; TD-06 "${rec.name}" (${rec.mid}) is the known record` });
      }
      await test.step(`Known record: ${rec.name} (MID ${rec.mid}); default listing ${defaultTotal} records = the SR-06 / SR-07 "every record"`, async () => {});
      const l = boxListing(page, 'Fasstap Summary', FASSTAP_LIST, '#dataRow tr.dataListMid');
      await report(page, l, await runStandard(page, l, rec.name, [['MID', rec.mid], ['Business Name', rec.name]], { defaultTotal }));
    }
  );
});
