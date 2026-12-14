import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { portalDate } from '../../pages/AdministratorPage';
import type { TerminalRow, TerminalsPage } from '../../pages/TerminalsPage';
import { checkFormAgainstRegistry, fieldRegistry } from '../../utils/fieldRegistry';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';

// Manage Mobile Users > Terminal Summary (All Terminals) - SHARED by APH and Fassbayar (Kai Wen, 9 Dec 2026).
// Baseline TRM-001 / TRM-002 of both sheets (APH TC-APH-BP-TRM-001 / 002, Fassbayar TC-FB-BP-TRM-001 / 002), screen
// SCR-TRM-S01, Field Registry FR-TRM-S01-*. Explored first with explore/scan/terminals.scan.ts (dry run 9 Dec, UAT-APH).
// READ ONLY: the listing and its filters are GET searches. Delete (a plain link that removes a terminal) and Export to
// CSV are only checked on the page, never clicked.
// Search values are taken from the listing at run time (no fixed TID / MID: terminals come and go on UAT).
// Per-portal data: portals.config.ts terminals (APH adds the Fassbayar Sync History column).
// Run:  $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageMobileUsers/terminals.spec.ts

// its own module in both sheets (Module TRM, Screen Index "Terminals"); the file stays under manageMobileUsers/ (menu)
const MODULE = 'Terminals';
const T = PORTAL_PROFILE.terminals;
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const finding = (description: string) => test.info().annotations.push({ type: 'finding', description });
const info = (description: string) => test.info().annotations.push({ type: 'info', description });
const FIVE = ['TID', 'Status', 'Mobile User ID', 'MID(Business Name)', 'Created Date'];

// Rows of every result page (a search that runs to more than 5 pages: first page only, noted)
async function resultRows(t: TerminalsPage, what: string): Promise<TerminalRow[]> {
  const { pages } = await t.pageOf();
  if (pages > 5) { info(`${what}: ${pages} result pages, only the first page checked`); return t.readRows(); }
  const cells = await t.allRowCells();
  return cells.filter((c) => c.length >= 5).map((c) => ({
    tid: c[0], status: c[1], muid: c[2], mid: (c[3].match(/\d{6,}/) ?? [''])[0], business: (c[3].match(/\((.*)\)\s*$/) ?? ['', ''])[1],
    created: c[4], quicklink: c[5] ?? ''
  }));
}

// Every result row matches, and has its five columns filled ("-" counts as filled: an Available TID has no mobile user)
function expectOnly(rows: TerminalRow[], what: string, match: (r: TerminalRow) => boolean): void {
  expect.soft(rows.length, `${what}: terminals listed`).toBeGreaterThan(0);
  expect.soft(rows.filter((r) => !match(r)).map((r) => `${r.tid} ${r.status} ${r.muid} ${r.mid} ${r.created}`), `${what}: rows that do not match`).toEqual([]);
  expect.soft(rows.filter((r) => [r.tid, r.status, r.muid, r.mid, r.created].some((v) => !v)).map((r) => r.tid),
    `${what}: rows with an empty column (${FIVE.join(', ')})`).toEqual([]);
}

test.describe('Manage Mobile Users > Terminal Summary', { tag: '@terminals' }, () => {

  // Baseline TRM-001 (both sheets), Tier S (Smoke), UI. Data-driven from the Field Registry (SCR-TRM-S01), then the
  // sheet's Expected Result: Status options, Date from = today - 3 months, columns, Delete, Export to CSV.
  test(
    'All Terminals page shows search, filters, columns, Delete and export',
    testCase({ id: 'TC-TRM-001', module: MODULE, priority: 'High', suite: ['smoke'],
      gaps: [{ description: 'Delete and Export to CSV are checked on the page only, never clicked (Delete removes the terminal).',
        impact: 'What Delete does and the CSV content are not checked here.' }] }),
    async ({ loginPage, consolePage, terminalsPage: t }) => {
      inThisSheet('TC-TRM-001');
      await loginAs({ loginPage, consolePage });
      await test.step('Open Manage Mobile Users > Quicklinks > Terminal Summary', async () => {
        await t.open();
        await expect.soft(t.title, 'section title').toHaveText(/All Terminals/);
      });

      await test.step(`Every element of the Field Registry (${T.screen})`, async () => {
        const reg = fieldRegistry(T.screen);
        if (!reg) { info(`No Field Registry ${T.screen}: the baseline workbook is not on this PC; checked against the sheet's Expected Result only`); return; }
        // date defaults are "today - 3 months .. today" (the registry holds the day it was captured)
        const rows = reg.rows.map((r) => r.name === 'from' ? { ...r, default: portalDate({ months: -3 }) } : r.name === 'to' ? { ...r, default: portalDate() } : r);
        const bad = await checkFormAgainstRegistry(t.main, reg, rows);
        expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} expected "${b.expected}", portal "${b.actual}"`), 'differences from the Field Registry').toEqual([]);
      });

      await test.step(`Status options ${T.statuses.join(' / ')}; Date ${portalDate({ months: -3 })} - ${portalDate()}, picker only`, async () => {
        await t.captureOptions('status', 'Status filter (Terminal Summary)', T.statuses);
        expect.soft(await t.options('status'), 'Status options').toEqual(T.statuses);
        expect.soft(await t.selected('status'), 'Status default').toBe('Select One');
        await expect.soft(t.input('from'), 'Date from = today - 3 months').toHaveValue(portalDate({ months: -3 }));
        await expect.soft(t.input('to'), 'Date to = today').toHaveValue(portalDate());
        await expect.soft(t.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(t.input('to'), 'Date to: picker only (read-only)').not.toBeEditable();
        expect.soft(await t.searchHint(), 'search box hint').toBe('Terminal ID');
      });

      await test.step(`Columns ${T.columns.join(' | ')}`, async () => {
        await t.expectColumns(T.columns);
      });

      await test.step(`Delete in the Quicklink column${T.syncHistory ? '; "View Sync History >>" on every row' : ''}; Export to CSV (none clicked)`, async () => {
        const rows = await t.readRows();
        expect.soft(rows.length, 'terminals listed').toBeGreaterThan(0);
        expect.soft(await t.deleteLinks.count(), 'Delete link on the listed terminals').toBeGreaterThan(0);
        const without = rows.filter((r) => !/Delete/.test(r.quicklink));
        if (without.length) info(`No Delete on ${without.length} row(s) with status ${[...new Set(without.map((r) => r.status))].join(', ')} (Quicklink "-")`);
        const other = [...new Set(rows.map((r) => r.status))].filter((s) => !T.statuses.includes(s));
        // "Active(New)" (dry run 9 Dec: 70 of 79 Active terminals, the ones with a Delete link) is returned by the Active
        // filter; it has no option of its own and is not in either sheet
        if (other.length) finding(`Listed status(es) ${other.map((s) => `"${s}"`).join(', ')} not in the sheet / not offered in the Status filter (${T.statuses.join(' / ')}); the Active filter returns them`);
        if (T.syncHistory) expect.soft(await t.syncHistoryLinks.count(), '"View Sync History >>" on every row').toBe(rows.length);
        await expect.soft(t.exportLink, 'Export to CSV').toBeVisible();
        await t.captureScreen('Terminal Summary - list');
      });
    }
  );

  // Baseline TRM-002 (both sheets), Tier S (Smoke), Positive: full TID, MID, Mobile User ID, Status = Available,
  // a date range around a known terminal (its Created Date). Values from the listing's first terminal with a mobile user.
  test(
    'Search terminals by TID, MID, Mobile User ID, Status and date',
    testCase({ id: 'TC-TRM-002', module: MODULE, priority: 'High', suite: ['smoke'],
      gaps: [{ description: 'Search values come from the listing at run time (latest terminal with a mobile user, last 3 months), not a fixed record; a result over 5 pages is checked on its first page only.',
        impact: 'Old terminals outside the default 3 months are only reached by the TID search box.' }] }),
    async ({ loginPage, consolePage, terminalsPage: t }) => {
      inThisSheet('TC-TRM-002');
      await loginAs({ loginPage, consolePage });
      await t.open();

      let known!: TerminalRow;
      await test.step('Pick a listed terminal with a mobile user (its TID, MID, Mobile User ID, Created Date)', async () => {
        const withUser = (rows: TerminalRow[]) => rows.find((r) => r.tid && r.mid && r.muid && r.muid !== '-' && r.created);
        let pick = withUser(await t.readRows());
        // the newest terminals can all be Available ones with no mobile user (11 Dec 2026: the Register New Terminal
        // tests of the same run filled page 1): then take one from Status = Active (a terminal assigned to a mobile user)
        if (!pick) {
          await t.filterBy({ status: 'Active' });
          pick = withUser(await t.readRows());
          await t.open();
        }
        expect(pick, 'a terminal with a mobile user (default list, else Status = Active)').toBeTruthy();
        known = pick!;
        info(`Searched with TID ${known.tid}, MID ${known.mid}, Mobile User ID ${known.muid}, Created Date ${known.created}`);
      });

      await test.step(`1. Search box, full TID ${known?.tid ?? ''}: only that TID`, async () => {
        await t.searchTid(known.tid);
        const rows = await resultRows(t, 'TID search');
        expectOnly(rows, `TID ${known.tid}`, (r) => r.tid === known.tid);
        expect.soft(rows.some((r) => r.mid === known.mid), `the picked terminal (MID ${known.mid}) is in the result`).toBe(true);
        if (new Set(rows.map((r) => r.mid)).size > 1) info(`TID ${known.tid} is listed on ${new Set(rows.map((r) => r.mid)).size} MIDs (the same TID number on several companies)`);
      });

      await test.step('2. Filter MID: only that MID', async () => {
        await t.open();
        await t.filterBy({ mid: known.mid });
        expectOnly(await resultRows(t, 'MID filter'), `MID ${known.mid}`, (r) => r.mid === known.mid);
      });

      await test.step('3. Filter Mobile User ID: only that mobile user', async () => {
        await t.open();
        await t.filterBy({ muid: known.muid });
        expectOnly(await resultRows(t, 'Mobile User ID filter'), `Mobile User ID ${known.muid}`, (r) => r.muid.toLowerCase() === known.muid.toLowerCase());
      });

      await test.step('4. Filter Status = Available: only Available terminals', async () => {
        await t.open();
        await t.filterBy({ status: 'Available' });
        expectOnly(await resultRows(t, 'Status Available'), 'Status Available', (r) => r.status === 'Available');
      });

      await test.step('5. Date range = the picked terminal\'s Created Date: only that day, picked terminal included', async () => {
        await t.open();
        await t.filterBy({ from: known.created, to: known.created });
        const rows = await resultRows(t, 'Date range');
        expectOnly(rows, `Created Date ${known.created}`, (r) => r.created === known.created);
        expect.soft(rows.some((r) => r.tid === known.tid && r.mid === known.mid), `TID ${known.tid} in the date range result`).toBe(true);
      });
    }
  );
});
