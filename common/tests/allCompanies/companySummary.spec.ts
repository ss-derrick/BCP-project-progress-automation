import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { syncCompanyFor, referenceCompanyFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { portalDate } from '../../pages/AdministratorPage';
import {
  COMPANY_SEARCH_HINT, COMPANY_COLUMNS, COMPANY_QUICKLINKS, COMPANY_QUICKLINKS_SUSPENDED,
  COMPANY_SECTION, COMPANY_FILTER_LABELS, type CompanySummaryPage
} from '../../pages/CompanySummaryPage';
import type { Locator } from '@playwright/test';
import * as fs from 'node:fs';
import { markedScreenshot } from '../../utils/screenMarks';

// TC-COMP-004: the sync company, with this portal's authoriser (they differ since Dec 2026)
const syncCompany = syncCompanyFor(ENV_NAME);

// MID(Business Name) cell layout (CMP-002 expected result): "{MID}-{HOST}" on the first line,
// the business name on its own line under it (the portal shows it in brackets)
async function expectMidCellLayout(cs: CompanySummaryPage, row: Locator, businessName: string): Promise<void> {
  const lines = await cs.midCellLines(row);
  expect.soft(lines[0] ?? '', 'first line "{MID}-{HOST}"').toMatch(/^\d{10,15}-[A-Z0-9]+/);
  expect.soft(lines.length, `business name on its own line (cell: ${lines.join(' | ')})`).toBeGreaterThan(1);
  expect.soft((lines[lines.length - 1] ?? '').replace(/^\(|\)$/g, '').trim().toLowerCase(), 'last line = business name')
    .toBe(businessName.toLowerCase());
}

// Every export button any portal has; the ones this portal does not have must not be shown
const ALL_EXPORT_BUTTONS = ['Export to CSV', 'Export SSO List'];

// ---------- evidence pictures (TC-COMP-019): red boxes with labels on the exact part of the screen ----------
// failures = red "FAILED HERE" lines in the caption bar; such screens are named "FAILED - ..." so the report
// viewer marks them red and "Go to first failure" jumps to them.
async function evidence(cs: CompanySummaryPage, caption: string, failures: string[], marks: [Locator, string][]): Promise<void> {
  for (const [loc, label] of marks) {
    if (!(await loc.count())) continue;
    await loc.first().evaluate((el, text) => {
      const h = el as HTMLElement;
      h.dataset.qaEvid = h.getAttribute('style') ?? '';
      h.style.outline = '4px solid #d32f2f';
      h.style.outlineOffset = '3px';
      h.style.position = h.style.position || 'relative';
      const tag = document.createElement('span');
      tag.className = 'qa-evid-tag';
      tag.textContent = text;
      tag.style.cssText = 'position:absolute;top:-24px;left:0;background:#d32f2f;color:#fff;font:bold 12px Arial;padding:3px 8px;border-radius:3px;z-index:99999;white-space:nowrap;';
      h.appendChild(tag);
    }, label);
  }
  const body = await markedScreenshot(cs.page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
  await cs.page.evaluate(() => {
    document.querySelectorAll('.qa-evid-tag').forEach((t) => t.remove());
    document.querySelectorAll('[data-qa-evid]').forEach((e) => { const h = e as HTMLElement; h.setAttribute('style', h.dataset.qaEvid ?? ''); delete h.dataset.qaEvid; });
  });
}

// The downloaded CSV drawn as a readable page: counts (screen vs CSV), listing columns vs CSV columns, and the
// CSV rows that are not on the screen. Rows marked 'bad' are red, 'warn' amber.
async function csvPicture(cs: CompanySummaryPage, d: { title: string; counts: string[][]; columns: string[][]; header: string[]; extra: string[][] }): Promise<void> {
  const esc = (t: string) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const cls = (k: string) => (k === 'bad' ? 'bad' : k === 'warn' ? 'warn' : 'ok');
  const failed = [...d.counts, ...d.columns].some((r) => r[2] === 'bad');
  const show = d.header.slice(0, 7);
  const html = `<html><head><style>
    body{font:14px Arial;margin:0;color:#222} h1{font-size:18px;margin:0;padding:12px 16px;color:#fff;background:${failed ? '#b71c1c' : '#263238'}}
    h2{font-size:15px;margin:18px 16px 6px} table{border-collapse:collapse;margin:0 16px;min-width:640px} td,th{border:1px solid #ccc;padding:6px 10px;text-align:left;vertical-align:top}
    th{background:#eceff1} tr.bad td{background:#ffebee;color:#b71c1c;font-weight:bold} tr.warn td{background:#fff8e1;color:#8d6e00} tr.ok td:last-child{color:#2e7d32}
    .cols{margin:0 16px;font:12px Consolas,monospace;color:#555;max-width:1100px}</style></head><body>
    <h1>${failed ? '&#10060; ' : ''}${esc(d.title)}</h1>
    <h2>1. How many companies</h2><table><tr><th>What</th><th>Count</th></tr>${d.counts.map((r) => `<tr class="${cls(r[2])}"><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
    <h2>2. One CSV column per listing column</h2><table><tr><th>Listing column</th><th>CSV column</th></tr>${d.columns.map((r) => `<tr class="${cls(r[2])}"><td>${esc(r[0])}</td><td>${esc(r[1])}${r[2] === 'warn' ? ' (different name)' : ''}</td></tr>`).join('')}</table>
    <p class="cols">All ${d.header.length} CSV columns: ${esc(d.header.join(' | '))}</p>
    ${d.extra.length ? `<h2>3. In the CSV but NOT on any page of the list</h2><table><tr>${show.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${d.extra.map((r) => `<tr class="bad">${show.map((_, i) => `<td>${esc((r[i] ?? '').slice(0, 60))}</td>`).join('')}</tr>`).join('')}</table>` : ''}
    </body></html>`;
  const view = await cs.page.context().newPage();
  try {
    await view.setViewportSize({ width: 1280, height: 800 });
    await view.setContent(html);
    const body = await view.screenshot({ fullPage: true, type: 'jpeg', quality: 80 });
    await test.info().attach(`screen: ${failed ? 'FAILED - ' : ''}The exported CSV compared with the screen`, { body, contentType: 'image/jpeg' });
  } finally {
    await view.close();
  }
}

// All Companies > Company Summary - SHARED: runs on APH and Fassbayar.
// Read-only: searches existing companies, creates nothing (CMP-006 downloads the Export to CSV file).
// Run only this submodule:  npx playwright test --grep @company-summary

const MODULE = 'All Companies';

test.describe('All Companies > Company Summary', { tag: '@company-summary' }, () => {

  test.beforeEach(async ({ loginPage, consolePage, homePage, companySummaryPage }) => {
    await loginAs({ loginPage, consolePage });
    await test.step('Open All Companies > Company Summary', async () => {
      await homePage.openAllCompanies();
      await companySummaryPage.verifyOpened();
    });
  });

  test(
    'Search the sync company by MID',
    testCase({ id: 'TC-COMP-004', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage }) => {

      // Content: search with the plain MID (no -ACS suffix)
      await test.step(`Search MID ${syncCompany.mid}`, async () => {
        await companySummaryPage.search(syncCompany.mid);
      });

      // Validation: exactly this company comes back, with its data
      await test.step('Verify the sync company data is returned', async () => {
        expect(await companySummaryPage.getTotalRecords(), 'Total Records').toBe(1);

        const row = companySummaryPage.row(syncCompany.mid);
        await expect(row).toHaveCount(1);

        const shown = await companySummaryPage.readRow(row);
        expect(shown.mids, 'MIDs').toContain(syncCompany.midShown);
        expect(shown.businessName, 'Business Name').toBe(syncCompany.businessName);
        expect(shown.authoriser, 'Authoriser').toBe(syncCompany.authoriser);
        expect(shown.status.toUpperCase(), 'Status').toBe(syncCompany.status);

        await companySummaryPage.captureScreen(`Search result - ${syncCompany.mid}`);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-001 / TC-FB-BP-CMP-001 (Tier S). Expected content: Field Registry SCR-CMP-S01.
  // Soft checks: every difference from the sheet is listed, then the test fails.
  test(
    'All Companies page shows search, filters, columns, Quicklink and export',
    testCase({ id: 'TC-COMP-007', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage: cs }) => {

      await test.step(`Search box: hint "${COMPANY_SEARCH_HINT}" and its Search button`, async () => {
        expect.soft(await cs.searchHint(), 'search box hint').toBe(COMPANY_SEARCH_HINT);
        await expect.soft(cs.searchButton, 'Search button (search box)').toBeVisible();
      });

      await test.step(`Section "${COMPANY_SECTION}"; filter labels ${Object.values(COMPANY_FILTER_LABELS).join(', ')}`, async () => {
        await expect.soft(cs.main.getByText(COMPANY_SECTION, { exact: true }).first(), `section "${COMPANY_SECTION}"`).toBeVisible();
        for (const [name, label] of Object.entries(COMPANY_FILTER_LABELS)) {
          expect.soft(await cs.labelOf(name), `label next to the ${name} field`).toMatch(new RegExp(`\\b${label}\\b`));
        }
      });

      const statuses = PORTAL_PROFILE.companySummary.statuses;   // Fassbayar adds "Disabled"
      await test.step(`Status options ${statuses.join(' / ')}; Date ${portalDate({ years: -10 })} - ${portalDate()}, picker only`, async () => {
        await cs.captureOptions('status', 'Status filter (All Companies)', statuses);
        expect.soft(await cs.options('status'), 'Status options (Field Registry)').toEqual(statuses);
        expect.soft(await cs.selected('status'), 'Status default').toBe('Select One');
        await expect.soft(cs.input('from'), 'Date from = today - 10 years').toHaveValue(portalDate({ years: -10 }));
        await expect.soft(cs.input('to'), 'Date to = today').toHaveValue(portalDate());
        // Read-only = Y (FR-CMP-S01-005 / 006): cannot be typed into, only set from the date picker
        await expect.soft(cs.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
        await expect.soft(cs.input('to'), 'Date to: picker only (read-only)').not.toBeEditable();
        await expect.soft(cs.filterSearchButton, 'Search button (filter)').toBeVisible();
      });

      await test.step(`Columns ${COMPANY_COLUMNS.join(' | ')}`, async () => {
        await cs.expectColumns(COMPANY_COLUMNS);
      });

      await test.step('Quicklink of an Active company, in order, and its Go button', async () => {
        const row = await cs.firstRowWithStatus('Active');
        expect.soft(await cs.quicklinkOptions(row), 'Quicklink options (Active company)').toEqual(COMPANY_QUICKLINKS);
        await expect.soft(row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first(), 'Go button').toBeVisible();
      });

      // FR-CMP-S01-017 / 018: a suspended company offers Reinstate instead of Suspend.
      // Created Date: follows the PORTAL (Kai Wen, 24 Nov 2026) - both portals show only the created date
      // ("09 Jul 2026"), not the sheet's "{created} /{suspended}". Read-only: only the Status filter is used.
      await test.step('Suspended company: Reinstate instead of Suspend; Created Date = one date "DD Mon YYYY"', async () => {
        const row = await cs.firstRowWithStatus('Suspended');
        const shown = await cs.readRow(row);
        expect.soft(shown.status.toLowerCase(), 'Status column').toBe('suspended');
        expect.soft(await cs.quicklinkOptions(row), 'Quicklink options (Suspended company)').toEqual(COMPANY_QUICKLINKS_SUSPENDED);
        expect.soft(shown.date.replace(/\s+/g, ' '), 'Created Date = created date only "DD Mon YYYY"').toMatch(/\d{2}\s[A-Za-z]{3}\s\d{4}/);
        await cs.captureScreen(`Suspended company ${shown.mids[0] ?? ''}`);
      });

      await test.step(`Export buttons: ${PORTAL_PROFILE.companySummary.exportButtons.join(', ')}`, async () => {
        for (const name of ALL_EXPORT_BUTTONS) {
          const shown = PORTAL_PROFILE.companySummary.exportButtons.includes(name);
          if (shown) await expect.soft(cs.button(name), `${name} shown`).toBeVisible();
          else await expect.soft(cs.button(name), `${name} not on ${PORTAL_PROFILE.name}`).toHaveCount(0);
        }
        await cs.captureScreen('All Companies - search, filters, columns, Quicklink, export');
      });
    }
  );

  // Baseline TC-APH-BP-CMP-002 / TC-FB-BP-CMP-002 (Tier S) on the reference company (Test Data TD-06).
  // The sheet names only the company: found by part of its name first, then searched by its MID and authoriser.
  test(
    'Search companies by MID, by business name and by authoriser',
    testCase({ id: 'TC-COMP-008', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ companySummaryPage: cs }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!ref) return;
      const isRef = (name: string) => name.trim().toLowerCase() === ref.businessName.toLowerCase();
      let mid = '';
      let authoriser = '';

      await test.step(`Part of the business name "${ref.partialName}": ${ref.businessName} is listed`, async () => {
        await cs.search(ref.partialName);
        const row = await cs.findRow((r) => isRef(r.businessName));   // every page of the results
        expect(row, `"${ref.businessName}" in the results of "${ref.partialName}" (${await cs.getTotalRecords()} records)`).not.toBeNull();
        const found = await cs.readRow(row!);
        await expectMidCellLayout(cs, row!, ref.businessName);
        mid = (found.mids.find((m) => /^\d{15}-/.test(m)) ?? found.mids[0]).split('-')[0];
        authoriser = found.authoriser;
        expect(authoriser, 'Authoriser column').not.toBe('');
        await cs.captureScreen(`Search "${ref.partialName}" - ${ref.businessName}`);
      });

      await test.step(`Full MID (read from the list): ${ref.businessName} is returned`, async () => {
        await cs.search(mid);
        const row = cs.row(mid);
        await expect(row.first(), `row with MID ${mid}`).toBeVisible();
        const shown = await cs.readRow(row.first());
        expect(isRef(shown.businessName), `business name "${shown.businessName}"`).toBe(true);
        expect(shown.authoriser, 'Authoriser').toBe(authoriser);
        await expectMidCellLayout(cs, row.first(), ref.businessName);
        await cs.captureScreen(`Search MID ${mid}`);
      });

      await test.step(`Authoriser (read from the list): ${ref.businessName} is returned`, async () => {
        await cs.search(authoriser);
        // A common authoriser name (Fassbayar "Tester": 71 companies, 5 pages) -> look on every page
        const total = await cs.getTotalRecords();
        const row = await cs.findRow((r) => isRef(r.businessName));
        expect(row, `"${ref.businessName}" in the results of "${authoriser}" (${total} records, all pages)`).not.toBeNull();
        expect((await cs.readRow(row!)).authoriser, 'Authoriser column').toBe(authoriser);
        await expectMidCellLayout(cs, row!, ref.businessName);
        await cs.captureScreen(`Search authoriser "${authoriser}"`);
      });
    }
  );
  // ---------- 3.1 List & search (continued): Baseline CMP-003 .. 006 (APH rows 24-27, Fassbayar rows 24-27) ----------
  // Read-only: filters, searches, opens pages and downloads the export; nothing is submitted.

  // Baseline TC-APH-BP-CMP-003 / TC-FB-BP-CMP-003 (Tier R). Test Data: TD-06 + a suspended company.
  // The sheet's "range that includes one known company only": the Created Date of the first Active company
  // on the list, used as a one-day range (read from the list itself, so it stays valid when data changes).
  test(
    'Filter companies by Status and Created Date range',
    testCase({ id: 'TC-COMP-016', module: MODULE, priority: 'Medium' }),
    async ({ companySummaryPage: cs }) => {
      const dateOf = (s: string) => (s.match(/\d{2}\s[A-Za-z]{3}\s\d{4}/) ?? [''])[0].replace(/\s+/g, ' ');

      await test.step('1. Status = Suspended > Search: only Suspended companies', async () => {
        await cs.firstRowWithStatus('Suspended');
        const statuses = await cs.rows.evaluateAll((trs) => trs.map((tr) => (tr.querySelectorAll('td')[2]?.textContent ?? '').trim()));
        expect(statuses.length, 'suspended companies listed').toBeGreaterThan(0);
        expect.soft(statuses.filter((s) => s.toLowerCase() !== 'suspended'), 'rows that are not Suspended').toEqual([]);
        await cs.captureScreen(`Status Suspended: ${await cs.getTotalRecords()} companies`);
      });

      const known = await test.step('A known Active company and its Created Date (from the list)', async () => {
        const row = await cs.firstRowWithStatus('Active');
        const r = await cs.readRow(row);
        return { name: r.businessName, mid: (r.mids[0] ?? '').split('-')[0], created: dateOf(r.date) };
      });

      await test.step(`2. Status = Active, Date ${known.created} - ${known.created} > Search: only Active companies created that day`, async () => {
        await cs.input('status').selectOption({ label: 'Active' });
        for (const name of ['from', 'to']) await cs.input(name).evaluate((e, v) => { (e as HTMLInputElement).value = v; }, known.created);
        await cs.filterSearchButton.click();
        await cs.page.waitForLoadState('load');
        const rows = await cs.rows.evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));
        await cs.captureScreen(`Active, created ${known.created}: ${rows.length} companies`);
        expect(rows.length, 'companies listed').toBeGreaterThan(0);
        expect.soft(rows.filter((c) => (c[2] ?? '').toLowerCase() !== 'active').map((c) => c[0]), 'rows that are not Active').toEqual([]);
        expect.soft(rows.filter((c) => dateOf(c[3] ?? '') !== known.created).map((c) => `${c[0]}: ${c[3]}`), `rows created outside ${known.created}`).toEqual([]);
        expect.soft(rows.some((c) => c[0].includes(known.mid)), `the known company ${known.name} (${known.mid}) is listed`).toBe(true);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-004 / TC-FB-BP-CMP-004 (Tier F). Test Data: 'ZZNOMATCH999'.
  // Message = what the portal shows (user decision 30 Nov 2026: the portal's wording is correct); the sheet's
  // "No record found. Please try again." differs, so that is noted in the report, not failed.
  const NO_MATCH = 'ZZNOMATCH999';
  const NO_RECORD_MESSAGES = ['No record found. Please key in the correct MID / Name of Business / Authoriser',
    `Your search entry (${NO_MATCH}) does not exist.`];
  test(
    'Search with no match shows "No record found"',
    testCase({ id: 'TC-COMP-017', module: MODULE, priority: 'Low' }),
    async ({ companySummaryPage: cs }) => {
      await cs.search(NO_MATCH);
      const text = (await cs.main.innerText()).replace(/\s+/g, ' ');
      await cs.captureScreen(`Search ${NO_MATCH}`);
      expect(await cs.rows.count(), 'no rows').toBe(0);
      await expect(cs.errorPage, 'no error page').toHaveCount(0);
      for (const message of NO_RECORD_MESSAGES) expect.soft(text, `message "${message}"`).toContain(message);
      test.info().annotations.push({ type: 'finding', description: 'The sheet says "No record found. Please try again."; the portal\'s wording is used (correct, user decision 30 Nov 2026)' });
    }
  );

  // Baseline TC-APH-BP-CMP-005 / TC-FB-BP-CMP-005 (Tier R), reference company TD-06 (read only).
  // Each Quicklink except Suspend opens that company's page; every listed row belongs to the company.
  test(
    'Quicklink actions open the correct page for the selected company',
    testCase({ id: 'TC-COMP-018', module: MODULE, priority: 'Medium' }),
    async ({ companySummaryPage: cs }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!ref) return;
      await cs.search(ref.mid);
      const company = await cs.readRow(cs.row(ref.mid).first());
      const mids = company.mids.map((m) => m.split('-')[0].trim());
      const sameName = (t: string) => t.toLowerCase().includes(company.businessName.toLowerCase());
      const options = (await cs.quicklinkOptions(cs.row(ref.mid).first())).filter((o) => !/Suspend|Reinstate/.test(o));
      const cells = () => cs.page.locator('#dataRow tr.dataListMid').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.textContent ?? '').replace(/\s+/g, ' ').trim())));

      for (const option of options) {
        await test.step(`${option}: ${company.businessName}'s page`, async () => {
          await cs.page.goto('/company');                   // back to All Companies (the last page has no search box)
          await cs.search(ref.mid);
          await cs.quicklinkGo(cs.row(ref.mid).first(), option);
          await expect(cs.errorPage, 'no error page').toHaveCount(0);
          const header = ((await cs.main.innerText()).replace(/\s+/g, ' ').match(/You are currently viewing (MID: ?\d+|Company: [^|]+?)(?= View| Switch| All|$)/) ?? ['', ''])[1];
          expect.soft(header.includes(ref.mid) || sameName(header), `header "You are currently viewing ${header}" = ${company.businessName}`).toBe(true);
          const rows = await cells();
          if (option === 'View Readers') {
            expect.soft(rows.filter((c) => !mids.some((m) => (c[3] ?? '').includes(m)) && !sameName(c[3] ?? '')).map((c) => `${c[0]}: ${c[3]}`), 'readers of another company').toEqual([]);
          } else if (option === 'View Credit Settlements') {
            expect.soft(rows.filter((c) => !mids.some((m) => (c[4] ?? '').includes(m))).map((c) => `${c[2]}: ${c[4]}`), 'settlements of another company (TID (MID) column)').toEqual([]);
          } else if (option === 'View Mobile Users') {
            // the company view does not show the MID per row: look the first users up on Mobile User Summary
            const others: string[] = [];
            for (const id of rows.slice(0, 5).map((c) => c[0])) {
              await cs.page.goto(`/mobileUser/search?search=${encodeURIComponent(id)}`);
              const own = (await cells()).find((c) => (c[1] ?? '').toLowerCase() === id.toLowerCase());
              if (own && !sameName(own[0]) && !mids.some((m) => own[0].includes(m))) others.push(`${id}: ${own[0]}`);
            }
            expect.soft(others, 'mobile users of another company (first 5 checked)').toEqual([]);
          } else if (option === 'View Transactions' && rows.length) {
            expect.soft(rows.filter((c) => !c.some((t) => mids.some((m) => t.includes(m)) || sameName(t))).length, 'transactions of another company').toBe(0);
          }
          test.info().annotations.push({ type: 'info', description: `${option}: ${new URL(cs.page.url()).pathname}, ${rows.length} row(s) on page 1` });
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-006 / TC-FB-BP-CMP-006 (Tier R). Exporting every Active company takes ~35 s on APH.
  test(
    'Export to CSV downloads the filtered list',
    testCase({ id: 'TC-COMP-019', module: MODULE, priority: 'Medium' }),
    async ({ companySummaryPage: cs }) => {
      test.setTimeout(10 * 60_000);
      const download = async (button: string) => {
        const [file] = await Promise.all([cs.page.waitForEvent('download', { timeout: 300_000 }), cs.button(button).click({ noWaitAfter: true })]);
        const path = test.info().outputPath(`${button.replace(/\W+/g, '-')}-${file.suggestedFilename()}`);
        await file.saveAs(path);
        const text = fs.readFileSync(path, 'utf8');
        await test.info().attach(`${button} (first lines)`, { body: text.split(/\r?\n/).slice(0, 6).join('\n'), contentType: 'text/plain' });
        return text;
      };
      // one CSV line -> its cells, EMPTY cells kept (e.g. the blank "AEON ID" column: ,,) so every column stays in place
      // (Derrick 22 Dec 2026: the old match skipped empty cells and shifted "Business Name" onto "Business Short Name")
      const parse = (line: string) => {
        const cells: string[] = [];
        let cell = '', quoted = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (quoted) {
            if (ch === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch;
          } else if (ch === '"') quoted = true;
          else if (ch === ',') { cells.push(cell.trim()); cell = ''; } else cell += ch;
        }
        cells.push(cell.trim());
        return cells;
      };

      // key of a company row, the same on the screen and in the CSV: its first MID, number only (the screen writes
      // "{MID}-{HOST}", the CSV "{MID}({HOST})"), of ANY length (NDPS MIDs have 6 digits), else its business name
      // (some companies have no MID). Derrick 22 Dec 2026: the old 10-15-digit filter skipped NDPS / no-MID rows, so
      // full pages of 15 looked short (MPOS-6438 was a test error, not a portal bug).
      const keyOf = (midText: string, name: string) => {
        const mid = midText.match(/\d+/);
        const n = name.replace(/\s+/g, ' ').trim().toLowerCase();
        return mid ? mid[0] : n ? `name:${n}` : '';
      };
      // screen cell: "{MID}-{HOST}, {MID}-{HOST}" then "({Business Name})"; every row gets a key, so every row is counted
      const pageMids = () => cs.rows.evaluateAll((trs) => trs.map((tr) => tr.querySelector('td')?.textContent ?? ''))
        .then((a) => a.map((t, i) => keyOf(t.split('(')[0], (t.match(/\(([^()]*)\)\s*$/) ?? ['', ''])[1]) || `row ${i + 1} (no MID or name)`));
      await cs.firstRowWithStatus('Active');
      const total = await cs.getTotalRecords();
      const pageCount = Number(((await cs.main.innerText()).match(/Page\s+\d+\s+of\s+(\d+)/) ?? ['', '1'])[1]);
      const pageSize = await cs.rows.count();
      await evidence(cs, `Step 1 done: Status = Active > Search. The list says "Total Records: ${total}" on ${pageCount} pages of ${pageSize}`, [], [
        [cs.totalRecords.first(), `PORTAL COUNT: ${total} companies`], [cs.main.getByText(/Page\s+\d+\s+of\s+\d+/).first(), `${pageCount} pages`]]);

      await test.step(`2. Export to CSV: the same ${total} rows as the screen (every page), one column per listing column`, async () => {
        const csv = await download('Export to CSV');
        const lines = csv.split(/\r?\n/).filter((l) => l.trim());
        await evidence(cs, `Step 2: Export to CSV clicked - the file downloaded with ${lines.length - 1} company rows`, [],
          [[cs.button('Export to CSV'), `CLICKED: ${lines.length - 1} ROWS IN THE CSV`]]);
        const header = parse(lines[0] ?? '');
        const midCol = header.indexOf('MID');
        const nameCol = header.indexOf('Business Name');
        const csvRows = lines.slice(1).map((l, i) => {
          const cells = parse(l);
          return { line: i + 2, cells, mid: keyOf(midCol >= 0 ? (cells[midCol] ?? '') : l, nameCol >= 0 ? (cells[nameCol] ?? '') : '') };
        });
        const csvMids = csvRows.map((r) => r.mid).filter(Boolean);
        test.info().annotations.push({ type: 'info', description: `CSV columns: ${header.join(' | ')}` });

        // every page of the filtered list, opened by its address; a page with fewer rows than the page size
        // (and not the last page) is shown with its rows boxed
        const base = new URL(cs.page.url());
        const screen: string[] = [];
        const shortPages: string[] = [];
        for (let p = 1; p <= pageCount; p++) {
          base.searchParams.set('page', String(p));
          await cs.page.goto(base.toString());
          await cs.page.waitForLoadState('load');
          // a login page here = the session ended (e.g. someone else logged in as this user): stop, don't count it
          expect(await cs.page.locator('#t_username').count(), `still logged in at page ${p} of ${pageCount} ` +
            '(the portal showed the login page: the session ended, e.g. another login as the same user)').toBe(0);
          const mids = await pageMids();
          screen.push(...mids);
          if (p < pageCount && mids.length === 0 && await cs.errorPage.count()) {
            // the portal's error page instead of the list (seen on Fassbayar page 78, 30 Nov 2026)
            shortPages.push(`page ${p}: error page`);
            await evidence(cs, `FAILED - Page ${p} of ${pageCount} shows "An error has occurred." instead of its ${pageSize} companies`,
              [`Opening page ${p} of the Active list gives the portal's error page: its companies cannot be seen on the screen`],
              [[cs.errorPage.first(), 'PORTAL ERROR PAGE']]);
          } else if (p < pageCount && mids.length < pageSize) {
            shortPages.push(`page ${p}: ${mids.length}`);
            await evidence(cs, `Page ${p} of ${pageCount} lists ${mids.length} companies, every other full page lists ${pageSize}`,
              [`${pageSize - mids.length} Active compan${pageSize - mids.length === 1 ? 'y is' : 'ies are'} counted in "Total Records" but not listed on this page`],
              [[cs.page.locator('#dataRow'), `ONLY ${mids.length} ROWS HERE (should be ${pageSize})`]]);
          }
        }
        await cs.captureStep(`Screen read: ${screen.length} companies listed on ${pageCount} pages (the list says ${total})`);

        // CSV companies that are not on the screen: search each one (up to 3) to show the portal cannot find it
        const notOnScreen = csvRows.filter((r) => r.mid && !screen.includes(r.mid));
        for (const r of notOnScreen.slice(0, 3)) {
          const name = nameCol >= 0 ? (r.cells[nameCol] ?? '') : '';
          await cs.search(r.mid.startsWith('name:') ? name : r.mid);
          // what the search shows: the count the portal gives vs the rows it actually draws
          const counted = Number((((await cs.main.innerText()).match(/Total Records:\s*([\d,]+)/) ?? ['', '0'])[1]).replace(/,/g, ''));
          const drawn = await cs.rows.count();
          const why = counted > drawn
            ? `Searching its MID ${r.mid}: the portal COUNTS it ("Total Records: ${counted}") but the table shows ${drawn} row${drawn === 1 ? '' : 's'} - the company exists but its row is not drawn (the same reason the short pages miss rows), so the CSV is not "the same rows as the screen"`
            : `Searching its MID ${r.mid} finds nothing, so the CSV is not "the same rows as the screen"`;
          await evidence(cs, `Company ${r.mid}${name ? ` (${name})` : ''} is in the CSV (line ${r.line}) but is not on any page of the list`, [why],
            counted > drawn
              ? [[cs.main.getByText(/Total Records:/).first(), `PORTAL COUNTS ${counted}`], [cs.page.locator('#dataRow'), `BUT SHOWS ${drawn} ROW${drawn === 1 ? '' : 'S'}`]]
              : [[cs.main.getByText(/No record found/).first(), 'PORTAL CANNOT FIND IT']]);
        }

        // the CSV as a readable table: counts, listing columns vs CSV columns, the rows not on the screen
        // CSV injection (FB CMP-006 remark): a cell that starts with = + - @ is run as a formula by Excel; a safe export
        // neutralises it (e.g. a leading apostrophe). Negative numbers are not formulas.
        const FORMULA = /^\s*([=+@]|-(?![\d.\s]))/;
        const injection = PORTAL_PROFILE.companySummary.csvInjectionCheck ? csvRows.filter((r) => r.cells.some((c) => FORMULA.test(c))) : [];
        const formulaNames = csvRows.map((r) => r.cells.find((c) => /HYPERLINK|^'\s*[=+@]/i.test(c))).filter(Boolean).map((c) => String(c).slice(0, 40));
        const wanted: [string, string[]][] = [['MID(Business Name)', ['MID', 'Business Name']], ['Authoriser', ['Authoriser', 'Full Name']],
          ['Status', ['Status']], ['Created Date', ['Created Date']]];
        await csvPicture(cs, {
          title: `Export to CSV (${csvRows.length} rows) compared with the screen (Status = Active)`,
          counts: [[`"Total Records" on the screen`, String(total), ''], [`Companies actually listed on the ${pageCount} pages`, String(screen.length), screen.length === total ? '' : 'bad'],
            ['Rows in the CSV', String(csvRows.length), csvRows.length === screen.length ? '' : 'bad'], ['Short pages', shortPages.join(', ') || 'none', shortPages.length ? 'bad' : ''], ...(PORTAL_PROFILE.companySummary.csvInjectionCheck
            ? [['Cells starting with = + - @ (CSV injection)', injection.length ? injection.map((r) => `line ${r.line}`).join(', ') : 'none', injection.length ? 'bad' : '']] : [])],
          columns: wanted.map(([col, names]) => { const hit = names.find((n) => header.includes(n)); return [col, hit ?? 'NO COLUMN', hit ? (hit === names[0] ? '' : 'warn') : 'bad']; }),
          header, extra: [...notOnScreen.slice(0, 5), ...injection.slice(0, 5)].map((r) => r.cells)
        });
        if (PORTAL_PROFILE.companySummary.csvInjectionCheck) {
          test.info().annotations.push({ type: 'info', description: `CSV injection check: ${injection.length ? injection.map((r) => `line ${r.line}: ${r.cells.find((c) => FORMULA.test(c))?.slice(0, 40)}`).join('; ') : `no cell starts with = + - @ (formula-like business names in the export: ${formulaNames.join(', ') || 'none'})`}` });
          expect.soft(injection.map((r) => `line ${r.line}: ${r.cells.find((c) => FORMULA.test(c))?.slice(0, 60)}`), 'CSV cells that Excel would run as a formula (CSV injection)').toEqual([]);
        }

        expect.soft(csvRows.length, `CSV data rows = ${total} on the screen`).toBe(total);
        expect.soft(screen.length, `companies listed on the screen = "Total Records" ${total}`).toBe(total);
        expect.soft(screen.filter((m) => !csvMids.includes(m)), 'screen companies missing from the CSV').toEqual([]);
        expect.soft(notOnScreen.map((r) => r.mid), 'CSV companies not on the screen').toEqual([]);
        // the FILTERED list: no Suspended company in the file
        await cs.page.goto('/company');
        await cs.firstRowWithStatus('Suspended');
        const suspended = await pageMids();
        expect.soft(suspended.filter((m) => csvMids.includes(m)), 'Suspended companies in the Active export').toEqual([]);
        // listing columns (except Quicklink) -> CSV column names
        const missing = wanted.filter(([, names]) => !names.some((n) => header.includes(n))).map(([col]) => col);
        if (!header.includes('Authoriser') && header.includes('Full Name')) test.info().annotations.push({ type: 'finding', description: 'The CSV has no "Authoriser" column; the authoriser is in "Full Name"' });
        expect.soft(missing, 'listing columns with no CSV column').toEqual([]);
      });

      if (PORTAL_PROFILE.companySummary.exportButtons.includes('Export SSO List')) {
        await test.step('3. Export SSO List: the list is sent ("Successfully ..." pop-up) or a CSV downloads (Fassbayar)', async () => {
          await cs.firstRowWithStatus('Active');
          // Seen 30 Nov 2026: Fassbayar does not download a file, it E-MAILS the list and shows a pop-up
          // "Successfully Send SSO List - Merchant SSO Identifier has been successfully sent to <mailbox>".
          // the pop-up is a dialog box drawn in an IFRAME (paragraphs + an "Ok" link that reloads the page)
          const dialog = cs.page.frameLocator('iframe').last();
          const popup = dialog.getByText(/Successfully Send SSO List/i).first();
          const file = cs.page.waitForEvent('download', { timeout: 60_000 }).catch(() => null);
          await cs.button('Export SSO List').click({ noWaitAfter: true });
          const outcome = await Promise.race([file.then((d) => (d ? 'download' : 'none')), popup.waitFor({ timeout: 60_000 }).then(() => 'popup').catch(() => 'none')]);
          // Derrick 23 Dec 2026: the e-mail is the expected result - a pop-up saying "Successfully ..." passes the step
          if (outcome === 'popup') {
            const text = (await dialog.getByText(/has been successfully sent to/i).first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
              || (await popup.innerText());
            const ok = /successful/i.test(`${await popup.innerText().catch(() => '')} ${text}`);
            await evidence(cs, `Export SSO List: pop-up "${text.slice(0, 120)}"`,
              ok ? [] : [`The pop-up should say the SSO list was sent successfully; it shows: "${text.slice(0, 160)}"`], [[cs.page.locator('iframe').last(), ok ? 'SSO LIST SENT' : 'NOT SUCCESSFUL']]);
            test.info().annotations.push({ type: 'info', description: `Export SSO List e-mails the list (pop-up: "${text.slice(0, 160)}"); a "Successfully" pop-up passes (Derrick 23 Dec 2026)` });
            expect.soft(ok, `Export SSO List pop-up says "Successfully ..." (pop-up: "${text.slice(0, 160)}")`).toBe(true);
            await dialog.getByRole('link', { name: /^Ok$/i }).first().click().catch(() => {});
            return;
          }
          const dl = await file;
          expect.soft(dl, 'Export SSO List downloads a CSV').not.toBeNull();
          if (dl) {
            const path = test.info().outputPath(`Export-SSO-List-${dl.suggestedFilename()}`);
            await dl.saveAs(path);
            expect.soft(fs.readFileSync(path, 'utf8').split(/\r?\n/).filter((l) => l.trim()).length, 'Export SSO List has a header and rows').toBeGreaterThan(1);
          }
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-102 (FR-CMP-S01-002, 004-006, 013) / TC-FB-BP-CMP-102 (FR-CMP-S01-001-004). Read-only.
  // Data-driven from the Field Registry: search box (no Max Length in the registry, so a long value is used), Status
  // options + default, Date from / to (read-only = picker only, default today - 10 years .. today), Quicklink options.
  // Special characters ' " < > % must be plain text: no error page, no extra rows.
  const SPECIALS = `'"<>%`;
  test(
    'All Companies (Company Summary): search and filter field validation',
    testCase({ id: 'TC-COMP-072', module: MODULE, priority: 'Medium' }),
    async ({ companySummaryPage: cs }) => {
      test.setTimeout(6 * 60_000);
      const page = cs.page;
      const errorPage = async () => (await cs.errorPage.count()) > 0 || /error/i.test(await page.title());
      const statuses = PORTAL_PROFILE.companySummary.statuses;

      await test.step(`1. Search box: hint "${COMPANY_SEARCH_HINT}", maxlength; Status options ${statuses.join(' / ')} (default Select One); dates picker-only`, async () => {
        const hint = await cs.searchHint();
        const maxlength = await cs.searchInput.getAttribute('maxlength');
        const opts = await cs.options('status');
        const from = await cs.input('from').inputValue();
        const to = await cs.input('to').inputValue();
        const typable = { from: await cs.input('from').isEditable(), to: await cs.input('to').isEditable() };
        const problems = [
          ...(hint === COMPANY_SEARCH_HINT ? [] : [`Search box hint "${hint}", expected "${COMPANY_SEARCH_HINT}"`]),
          ...(JSON.stringify(opts) === JSON.stringify(statuses) ? [] : [`Status options ${opts.join(' / ')}, expected ${statuses.join(' / ')}`]),
          ...(from === portalDate({ years: -10 }) && to === portalDate() ? [] : [`Dates ${from} - ${to}, expected ${portalDate({ years: -10 })} - ${portalDate()}`]),
          ...(typable.from || typable.to ? ['A date field can be typed into (should be picker only)'] : [])
        ];
        test.info().annotations.push({ type: 'info', description: `Search box maxlength: ${maxlength ?? 'none (no Max Length in the Field Registry)'}` });
        await evidence(cs, `Fields: hint "${hint}", Status ${opts.join('/')}, Date ${from} - ${to} (${typable.from || typable.to ? 'TYPABLE' : 'picker only'})`, problems,
          [[cs.searchInput, `HINT / MAXLENGTH ${maxlength ?? 'NONE'}`], [cs.input('status'), 'STATUS OPTIONS'], [cs.input('from'), 'PICKER ONLY']]);
        expect.soft(hint, 'search box hint (Field Registry)').toBe(COMPANY_SEARCH_HINT);
        expect.soft(opts, 'Status options (Field Registry)').toEqual(statuses);
        expect.soft(await cs.selected('status'), 'Status default').toBe('Select One');
        expect.soft(from, 'Date from default = today - 10 years').toBe(portalDate({ years: -10 }));
        expect.soft(to, 'Date to default = today').toBe(portalDate());
        expect.soft(typable, 'Date from / to cannot be typed into (picker only)').toEqual({ from: false, to: false });
      });

      await test.step(`2a. Search box with special characters ${SPECIALS} > Search: plain text, no error page, no rows`, async () => {
        await cs.searchInput.click(); await cs.searchInput.fill(SPECIALS);
        await cs.searchButton.click();
        await page.waitForLoadState('load');
        const err = await errorPage();
        const rows = err ? -1 : await cs.rows.count();
        const kept = err ? '' : await cs.searchInput.inputValue().catch(() => '');
        await evidence(cs, `Search ${SPECIALS}: ${err ? 'ERROR PAGE' : `${rows} rows`}`, err ? [`Searching ${SPECIALS} opened the error page`] : rows > 0 ? [`Searching ${SPECIALS} listed ${rows} rows (expected none)`] : [],
          [[cs.searchInput, `SEARCHED ${SPECIALS}`]]);
        expect.soft(err, `search ${SPECIALS}: no error page`).toBe(false);
        expect.soft(rows, `search ${SPECIALS}: no rows`).toBe(0);
        test.info().annotations.push({ type: 'info', description: `After the search the box holds "${kept}"` });
      });

      for (const [label, value] of [['51 characters', 'M'.repeat(51)], ['101 characters', 'N'.repeat(101)]] as const) {
        await test.step(`2b. Search box with ${label} > Search: no error page`, async () => {
          await homeOfList(cs);
          await cs.searchInput.click(); await cs.searchInput.fill(value);
          const typed = (await cs.searchInput.inputValue()).length;
          await cs.searchButton.click();
          await page.waitForLoadState('load');
          const err = await errorPage();
          await evidence(cs, `Search ${label} (${typed} kept in the box): ${err ? 'ERROR PAGE' : `${await cs.rows.count()} rows`}`, err ? [`A ${label} search opened the error page`] : [], [[cs.searchInput, `${typed} CHARACTERS`]]);
          expect.soft(err, `search ${label}: no error page`).toBe(false);
        });
      }

      await test.step(`2c. Status / Date filter with special characters in the request (as an edited link): no error page`, async () => {
        await page.goto(`/company/list?status=${encodeURIComponent(SPECIALS)}&from=${encodeURIComponent(SPECIALS)}&to=${encodeURIComponent(SPECIALS)}`);
        await page.waitForLoadState('load');
        const err = await errorPage();
        await evidence(cs, `Filter request with ${SPECIALS}: ${err ? 'ERROR PAGE' : 'list shown'}`, err ? [`A filter request with ${SPECIALS} opened the error page`] : [], []);
        expect.soft(err, `filter with ${SPECIALS}: no error page`).toBe(false);
      });

      await test.step('3. Each dropdown: Status filtered list, Quicklink options of an Active company', async () => {
        await homeOfList(cs);
        const row = await cs.firstRowWithStatus('Active');
        const quick = await cs.quicklinkOptions(row);
        await evidence(cs, `Quicklink options: ${quick.join(' / ')}`, JSON.stringify(quick) === JSON.stringify(COMPANY_QUICKLINKS) ? [] : [`Quicklink options ${quick.join(' / ')}, expected ${COMPANY_QUICKLINKS.join(' / ')}`],
          [[row.locator('select').first(), 'QUICKLINK']]);
        expect.soft(quick, 'Quicklink options (Active company)').toEqual(COMPANY_QUICKLINKS);
      });

      await test.step('4. Date fields: typing is refused (only the picker sets them)', async () => {
        await homeOfList(cs);
        const before = await cs.input('from').inputValue();
        await cs.input('from').click();
        await page.keyboard.type('01 Jan 1999');
        await page.keyboard.press('Escape');
        const after = await cs.input('from').inputValue();
        await evidence(cs, `Typed "01 Jan 1999" into Date from: it shows "${after}"`, after === before || !after.includes('1999') ? [] : ['Date from accepted typed text (should be picker only)'], [[cs.input('from'), 'TYPED HERE']]);
        expect.soft(after.includes('1999'), 'typed text not accepted in Date from').toBe(false);
      });
    }
  );

});

// Back to the All Companies list (Company Summary)
async function homeOfList(cs: CompanySummaryPage): Promise<void> {
  await cs.page.goto('/company');
  await cs.page.waitForLoadState('load');
}
