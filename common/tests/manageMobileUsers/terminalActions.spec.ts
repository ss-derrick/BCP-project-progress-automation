import { test, expect } from '../../fixtures/portal';
import * as fs from 'node:fs';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { requireUatChanges } from '../../utils/uatChanges';
import { trmCompany } from '../../testdata/terminalCompanies';
import { registerAvailable, newMobileUser, findTerminal, shot, store, stored } from '../../utils/terminalFlows';
import { runStandard, report, boxListing } from '../../utils/searchStandardListing';
import type { TerminalsPage } from '../../pages/TerminalsPage';

// Manage Mobile Users > Terminal Summary actions, both baseline sheets (10 Dec 2026): TRM-022 / 023 Delete, TRM-025 status
// effect, TRM-027 Fassbayar Sync History (APH), TRM-028 Export, TRM-037 field validation, TRM-038 Search Standard.
// Terminals deleted / assigned are the automation's OWN (registered on its UOB TRM test company); TRM-023 opens the delete
// link only for its own Active TID (never another merchant's).

// its own module in both sheets (Module TRM, Screen Index "Terminals"); the file stays under manageMobileUsers/ (menu)
const MODULE = 'Terminals';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const TR = PORTAL_PROFILE.terminals;

async function total(t: TerminalsPage): Promise<{ total: number; noRecord: boolean; error: boolean }> {
  const text = (await t.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
  return { total: Number((text.match(/Total Records:\s*([\d,]+)/)?.[1] ?? '0').replace(/,/g, '')), noRecord: /No record found/i.test(text), error: /An error has occurred|Internal Error|Page not found/i.test(text) || /\/issue\//.test(t.page.url()) };
}

// Terminal Summary as a user opens it (menu). FassBayar (10 Dec 2026): the menu page and the TID search open a General
// Error page while the filter form's list (/terminal/list?...) works - then that is noted as a failure and the case goes on
// from the list URL. Returns the URL to use as "the listing".
const LIST = '/terminal/list?mid=&muid=&status=';
async function openSummary(t: TerminalsPage): Promise<string> {
  await t.openQuicklink('Terminal Summary').catch(() => {});
  if (!/\/issue\//.test(t.page.url())) return '/terminal';
  await shot(t.page, `Manage Mobile Users > Terminal Summary: General Error page (${t.page.url().replace(/^https?:\/\/[^/]+/, '')})`, ['Terminal Summary opens a General Error page from the menu']);
  expect.soft(t.page.url(), 'Terminal Summary opens from the menu (not a General Error page)').not.toMatch(/\/issue\//);
  await t.page.goto(LIST, { waitUntil: 'load', timeout: 120_000 });
  return LIST;
}

test.describe('Manage Mobile Users > Terminal Summary actions (TRM)', { tag: '@terminals' }, () => {

  // TRM-025: a newly registered Available TID assigned to a new mobile user becomes Active with the Mobile User ID.
  test('Available TID becomes Active when assigned to a mobile user', testCase({ id: 'TC-TRM-025', module: MODULE, priority: 'High' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-025');
      requireUatChanges('registers a TID and one mobile user on the automation\'s UOB TRM test company');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      const { tid, mid } = await registerAvailable({ reg, form, terminals }, 'UOB');
      const before = await findTerminal(terminals, tid, mid);
      await shot(terminals.page, `Step 0: TID ${tid} ${before?.status ?? 'NOT LISTED'}, Mobile User ID "${before?.muid ?? ''}"`);
      const muid = await newMobileUser(mu, (await trmCompany('UOB', form)).name, tid);
      const after = await findTerminal(terminals, tid, mid);
      const ok = !!after && /Active/i.test(after.status) && after.muid === muid;
      await shot(terminals.page, `Step 2: TID ${tid} after assigning to ${muid}: ${after?.status ?? 'NOT LISTED'}, Mobile User ID "${after?.muid ?? ''}"`, ok ? [] : [`expected Active with Mobile User ID ${muid}; portal: ${after ? `${after.status}, "${after.muid}"` : 'not listed'}`]);
      expect.soft(ok, `TID ${tid}: Available -> Active, Mobile User ID ${muid}`).toBe(true);
      if (ok) store('activeTid', { tid, mid, muid });
    });

  // TRM-022: Delete an Available TID (reason / description if the page asks) -> Deleted (filter Status = Deleted).
  test('Delete a TID with status Available', testCase({ id: 'TC-TRM-022', module: MODULE, priority: 'Medium', gaps: [{
    description: 'The audit entry (DELETE_TERMINAL) is not looked up in the Audit Trail by this test.', impact: 'A missing audit entry would not be seen.' }] }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals }) => {
      inThisSheet('TC-TRM-022');
      requireUatChanges('registers one TID on the automation\'s UOB TRM test company and deletes it');
      test.setTimeout(30 * 60_000);
      await loginAs({ loginPage, consolePage });
      const { tid, mid } = await registerAvailable({ reg, form, terminals }, 'UOB');
      const row = await findTerminal(terminals, tid, mid);
      const link = terminals.rows.filter({ hasText: tid }).first().locator('a[href*="deleteItem"]').first();
      const offered = await link.count() > 0;
      await shot(terminals.page, `Step 1: TID ${tid} (${row?.status}) - Delete ${offered ? 'offered' : 'NOT offered'}`, offered ? [] : [`Delete should be offered for an Available TID (${tid})`]);
      expect(offered, `Delete offered for Available TID ${tid}`).toBe(true);
      terminals.page.on('dialog', (d) => d.accept().catch(() => {}));
      await link.click();
      await terminals.page.waitForLoadState('load');
      const page1 = (await terminals.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
      await shot(terminals.page, `Delete clicked: "${page1.slice(0, 140)}"`);
      // a reason / description form, when the page shows one
      const reason = terminals.main.locator('select').first();
      if (await reason.isVisible().catch(() => false)) {
        const opts = (await reason.locator('option').allInnerTexts()).map((o) => o.trim()).filter((o) => o && !/select one/i.test(o));
        if (opts.length) await reason.selectOption({ label: opts[0] });
      }
      const desc = terminals.main.locator('textarea').first();
      if (await desc.isVisible().catch(() => false)) await desc.fill('QA TRM-022 delete (automation test TID)');
      const submit = terminals.main.locator('a, button, input[type=submit]').filter({ hasText: /^\s*(Submit|Confirm|Delete|Yes)\s*$/i }).first();
      if (await submit.isVisible().catch(() => false)) {
        await Promise.all([terminals.page.waitForLoadState('load'), submit.evaluate((el) => (el as HTMLElement).click())]);
        await terminals.page.waitForTimeout(1500);
        const confirm = terminals.main.locator('a, button').filter({ hasText: /^\s*Confirm\s*$/i }).first();
        if (await confirm.isVisible().catch(() => false)) { await confirm.click(); await terminals.page.waitForLoadState('load'); }
      }
      const done = (await terminals.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
      await shot(terminals.page, `After the delete: "${done.slice(0, 140)}"`, /Internal Error|error has occurred/i.test(done) ? [`the delete page shows an error: "${done.slice(0, 120)}"`] : []);
      await terminals.page.goto(`/terminal/list?mid=${mid}&muid=&status=Deleted`, { waitUntil: 'load', timeout: 120_000 });
      const del = (await terminals.readRows()).find((r) => r.tid === tid);
      const ok = !!del && /Deleted/i.test(del.status);
      await shot(terminals.page, `Step 2: Status = Deleted, TID ${tid}: ${del ? del.status : 'NOT LISTED'}`, ok ? [] : [`TID ${tid} should show Deleted; portal: ${del ? del.status : 'not listed'}`]);
      expect.soft(ok, `TID ${tid} Deleted`).toBe(true);
      if (ok) store('deletedTid', { tid, mid });
    });

  // TRM-023: Delete not offered for Active / Deleted TIDs; the direct delete request for the (own) Active TID is refused.
  test('Delete is not available for a TID whose status is not Available', testCase({ id: 'TC-TRM-023', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-023');
      requireUatChanges('uses the automation\'s own Active TID (TRM-025; registered and assigned when there is none)');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      let active = stored<{ tid: string; mid: string; muid: string }>('activeTid');
      if (!active) {
        const { tid, mid } = await registerAvailable({ reg, form, terminals }, 'UOB');
        const muid = await newMobileUser(mu, (await trmCompany('UOB', form)).name, tid);
        active = { tid, mid, muid }; store('activeTid', active);
      }
      const row = await findTerminal(terminals, active.tid, active.mid);
      const tr = terminals.rows.filter({ hasText: active.tid }).first();
      const href = await terminals.deleteHref(tr);
      await shot(terminals.page, `Step 1a: own Active TID ${active.tid} (${row?.status}, ${row?.muid}) - Delete ${href ? 'OFFERED' : 'not offered'}`, href ? [`Delete is offered for Active TID ${active.tid} (${href})`] : []);
      expect.soft(href, `no Delete for Active TID ${active.tid}`).toBe('');
      await terminals.page.goto(`${LIST}Deleted`, { waitUntil: 'load', timeout: 120_000 });
      const deletedRows = await terminals.readRows();
      const withDelete = await terminals.rows.locator('a[href*="deleteItem"]').count();
      await shot(terminals.page, `Step 1b: Deleted TIDs (${deletedRows.length} on page 1) - Delete offered on ${withDelete}`, withDelete ? [`Delete is offered on ${withDelete} Deleted TID(s)`] : []);
      expect.soft(withDelete, 'no Delete for Deleted TIDs').toBe(0);
      // Step 2: the direct delete request for the own Active TID (id from its links); refused, status unchanged
      const id = href.match(/item=(\d+)/)?.[1] ?? (await tr.locator('a[href*="item="]').first().getAttribute('href').catch(() => '') ?? '').match(/item=(\d+)/)?.[1];
      if (!id) { test.info().annotations.push({ type: 'info', description: `Step 2 not run: the item id of TID ${active.tid} is not on the page (no Delete / Sync History link)` }); return; }
      terminals.page.on('dialog', (d) => d.dismiss().catch(() => {}));
      await terminals.page.goto(`/terminal/deleteItem?item=${id}`, { waitUntil: 'load' });
      const answer = (await terminals.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
      await shot(terminals.page, `Step 2: /terminal/deleteItem?item=${id} opened directly for Active TID ${active.tid}: "${answer.slice(0, 140)}"`);
      const afterRow = await findTerminal(terminals, active.tid, active.mid);
      const unchanged = !!afterRow && /Active/i.test(afterRow.status);
      await shot(terminals.page, `Step 2: TID ${active.tid} after the direct request: ${afterRow?.status ?? 'NOT LISTED'}`, unchanged ? [] : [`the direct delete request changed Active TID ${active.tid} to ${afterRow?.status ?? 'not listed'}`]);
      expect.soft(unchanged, `Active TID ${active.tid} unchanged after the direct delete request`).toBe(true);
    });

  // TRM-027 (APH): View Sync History >> on a row -> pop-up with the registry columns (FR-TRM-S03-001 .. 007).
  test('Fassbayar Sync History pop-up for a terminal', testCase({ id: 'TC-TRM-027', module: MODULE, priority: 'Low' }),
    async ({ loginPage, consolePage, terminalsPage: terminals }) => {
      inThisSheet('TC-TRM-027');
      test.skip(!TR.syncHistory, `${PORTAL_PROFILE.name} has no Fassbayar Sync History column`);
      await loginAs({ loginPage, consolePage });
      await terminals.open();
      const link = terminals.syncHistoryLinks.first();
      await expect(link, 'a View Sync History >> link').toBeVisible();
      await link.click();
      const frame = await (async () => { for (let i = 0; i < 20; i++) { const f = terminals.page.frames().find((x) => /syncHistory/i.test(x.url())); if (f) return f; await terminals.page.waitForTimeout(500); } return undefined; })();
      expect(frame, 'Sync History pop-up opened').toBeTruthy();
      await frame!.waitForLoadState('load');
      await frame!.locator('body').waitFor();
      const body = (await frame!.locator('body').innerText()).replace(/\s+/g, ' ');
      const want = ['Date / Time', 'Action', 'Direction', 'Status', 'Triggered By', 'Reason', 'Request ID'];
      const missing = want.filter((w) => !body.replace(/\s/g, '').includes(w.replace(/\s/g, '')));
      const heads = want.filter((w) => !missing.includes(w));
      await shot(terminals.page, `Fassbayar Sync History pop-up: columns ${heads.join(' | ')}`, missing.length ? [`columns missing: ${missing.join(', ')} (FR-TRM-S03-001 .. 007)`] : []);
      expect.soft(missing, 'Sync History columns as the registry').toEqual([]);
    });

  // TRM-028: Filter by MID > Export to CSV: CSV rows equal the screen rows; same columns.
  test('Export to CSV matches the filtered list', testCase({ id: 'TC-TRM-028', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalsPage: terminals }) => {
      inThisSheet('TC-TRM-028');
      test.setTimeout(15 * 60_000);
      await loginAs({ loginPage, consolePage });
      await openSummary(terminals);
      const mid = (await terminals.readRows())[0]?.mid;
      expect(mid, 'a MID on the listing').toBeTruthy();
      await terminals.filterBy({ mid });
      const screen = await total(terminals);
      const shown = (await terminals.allRowCells()).filter((c) => c.length >= 5);
      const cols = (await terminals.columns()).filter((c) => !/Quicklink|Sync History/i.test(c));
      const [dl] = await Promise.all([terminals.page.waitForEvent('download', { timeout: 120_000 }), terminals.exportLink.click()]);
      const text = fs.readFileSync((await dl.path())!, 'utf8').replace(/^﻿/, '');
      await test.info().attach(`CSV ${dl.suggestedFilename()}`, { body: text.slice(0, 200_000), contentType: 'text/plain' });
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const sep = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ';' : ',';
      const split = (l: string) => l.split(sep).map((v) => v.replace(/^"|"$/g, '').trim());
      const header = split(lines[0]); const csvRows = lines.slice(1).map(split);
      const missing = shown.filter((c) => !csvRows.some((r) => r.includes(c[0]))).map((c) => c[0]);
      const sameCols = header.length === cols.length && header.every((h, i) => h.replace(/\s/g, '').toLowerCase() === cols[i].replace(/\s/g, '').toLowerCase());
      const ok = csvRows.length === screen.total && !missing.length && sameCols;
      await shot(terminals.page, `MID ${mid}: screen ${screen.total} records (${cols.join(' | ')}); CSV ${csvRows.length} rows (${header.join(' | ')})${missing.length ? `; ${missing.length} TIDs NOT in the CSV` : ''}`,
        ok ? [] : [`expected the CSV to equal the screen: ${screen.total} rows and columns ${cols.join(' | ')}; CSV ${csvRows.length} rows, columns ${header.join(' | ')}${missing.length ? `, missing ${missing.slice(0, 3).join(', ')}` : ''}`]);
      expect.soft(ok, `CSV equals the filtered list (MID ${mid}): screen ${screen.total} records, columns ${cols.join(' | ')}; CSV ${csvRows.length} rows, columns ${header.join(' | ')}${missing.length ? `; missing ${missing.slice(0, 3).join(', ')}` : ''}`).toBe(true);
    });

  // TRM-037: search / filter field validation (hint, maxlength, 256 characters, ' " < > <script>, % _ [ as plain text (search
  // standard 17 Dec 2026, developers' cross-check: no wildcard, "No record found", no error page), Status options,
  // date fields picker-only with the default range today - 3 months .. today).
  test('All Terminals (Terminal Summary): search and filter field validation', testCase({ id: 'TC-TRM-037', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalsPage: t }) => {
      inThisSheet('TC-TRM-037');
      test.setTimeout(30 * 60_000);
      await loginAs({ loginPage, consolePage });
      const base = await openSummary(t);
      const all = (await total(t)).total;
      const filterFill = async (name: string, q: string) => {
        await t.page.goto(base, { waitUntil: 'load', timeout: 120_000 });
        await t.filterForm.locator(`[name="${name}"]`).first().fill(q);
        await t.filterForm.locator('a.button').filter({ hasText: /^\s*Search\s*$/ }).first().click();
        await t.page.waitForLoadState('load', { timeout: 120_000 });
      };
      const boxes: [string, string, (q: string) => Promise<void>][] = [
        ['Terminal ID search box', 'search', async (q) => { await t.page.goto(base, { waitUntil: 'load', timeout: 120_000 }); await t.searchBox.click(); await t.searchBox.fill(q); await t.searchBox.press('Enter'); await t.page.waitForLoadState('load'); }],
        ['Merchant ID (MID)', 'mid', (q) => filterFill('mid', q)],
        ['Mobile User ID', 'muid', (q) => filterFill('muid', q)]
      ];
      for (const [label, name, go] of boxes) {
        await test.step(`${label}: hint / maxlength`, async () => {
          await t.page.goto(base, { waitUntil: 'load', timeout: 120_000 });
          const box = name === 'search' ? t.searchBox : t.main.locator(`[name="${name}"]`).first();
          const a = await box.evaluate((e) => { const i = e as HTMLInputElement; return { v: i.value, p: i.placeholder, max: i.getAttribute('maxlength') }; });
          const want = name === 'search' ? 'Terminal ID' : '';
          const ok = (a.p || a.v) === want;
          await shot(t.page, `${label}: shows "${a.p || a.v}", maxlength ${a.max ?? 'none'}`, ok ? [] : [`${label} should show "${want}"; portal "${a.p || a.v}"`]);
          expect.soft(ok, `${label} hint "${want}"`).toBe(true);
        });
        for (const [what, q, wantAll] of [['256 characters', 'A'.repeat(256), false], ["'", "'", false], ['"', '"', false], ['<', '<', false], ['>', '>', false], ['<script>alert(1)</script>', '<script>alert(1)</script>', false], ['% (plain text, not a wildcard)', '%', false], ['_ (plain text, not a wildcard)', '_', false], ['[ (plain text)', '[', false]] as [string, string, boolean][]) {
          await test.step(`${label} = ${what}: ${wantAll ? `every record within the filters (${all})` : 'plain text - no error page, no extra rows'}`, async () => {
            await go(q);
            const r = await total(t);
            // plain text (Hazirah's rule): no rows, or only rows that really contain the text
            const texts = !r.error && !r.noRecord && r.total > 0 ? await t.main.locator('#dataRow tr.dataListMid').allInnerTexts() : [];
            const contain = texts.length > 0 && texts.every((x) => x.toLowerCase().includes(q.toLowerCase()));
            const ok = wantAll ? !r.error && r.total === all : !r.error && (r.noRecord || r.total === 0 || contain);
            await shot(t.page, `${label} = ${what.replace(/</g, '‹').replace(/>/g, '›')}: ${r.error ? 'ERROR PAGE' : r.noRecord ? 'No record found' : `${r.total} records`}`,
              ok ? [] : [wantAll ? `% should list every record within the filters (${all}); portal ${r.error ? 'error page' : `${r.total}`}` : `should be plain text ("No record found", no error page); portal ${r.error ? 'error page' : `${r.total} records`}`]);
            expect.soft(ok, `${label} = ${what}: expected ${wantAll ? `every record within the filters (${all})` : '"No record found", no error page'}; portal ${r.error ? 'error page' : r.noRecord ? 'No record found' : `${r.total} records`}`).toBe(true);
          });
        }
      }
      await test.step(`Status options ${TR.statuses.join(' / ')}; dates picker-only, default today - 3 months .. today`, async () => {
        await t.page.goto(base, { waitUntil: 'load', timeout: 120_000 });
        const opts = (await t.main.locator('select[name="status"] option').allInnerTexts()).map((o) => o.trim());
        const d = await t.main.locator('[name="from"], [name="to"]').evaluateAll((es) => es.map((e) => ({ name: (e as HTMLInputElement).name, value: (e as HTMLInputElement).value, readonly: (e as HTMLInputElement).readOnly })));
        // the portal's format "10 Sep 2026" (toLocaleDateString en-GB writes "Sept": not used)
        const fmt = (x: Date) => { const k = new Date(x.getTime() + 8 * 3600_000); return `${String(k.getUTCDate()).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][k.getUTCMonth()]} ${k.getUTCFullYear()}`; };
        const today = new Date(); const from = new Date(today); from.setMonth(from.getMonth() - 3);
        const problems = [
          ...(JSON.stringify(opts) === JSON.stringify(TR.statuses) ? [] : [`Status options ${opts.join(' / ')} (expected ${TR.statuses.join(' / ')})`]),
          ...d.filter((x) => !x.readonly).map((x) => `${x.name} can be typed in (expected picker-only)`),
          ...(d.find((x) => x.name === 'from')?.value === fmt(from) ? [] : [`from = "${d.find((x) => x.name === 'from')?.value}" (expected ${fmt(from)})`]),
          ...(d.find((x) => x.name === 'to')?.value === fmt(today) ? [] : [`to = "${d.find((x) => x.name === 'to')?.value}" (expected ${fmt(today)})`])
        ];
        await shot(t.page, `Status ${opts.join(' / ')}; dates ${d.map((x) => `${x.name} "${x.value}"${x.readonly ? ' (read-only)' : ''}`).join(', ')}`, problems);
        for (const p of problems) expect.soft(p, 'Status / date fields as the registry').toBe('');
      });
    });

  // TRM-038: Search Standard SR-01 .. 07 on the Terminal ID box (match type Partial). Known record: a TID of the listing
  // (sheet TD-10: a company with Available TIDs).
  test('All Terminals (Terminal Summary): search behaviour – full, partial, case, spaces, no match, wildcard and blank', testCase({ id: 'TC-TRM-038', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalsPage: t }) => {
      inThisSheet('TC-TRM-038');
      test.setTimeout(40 * 60_000);
      await loginAs({ loginPage, consolePage });
      const base = await openSummary(t);
      const defaultTotal = (await total(t)).total || undefined;
      await t.filterBy({ status: 'Available' });
      const rec = (await t.readRows())[0] ?? (await (async () => { await t.page.goto(base, { waitUntil: 'load' }); return (await t.readRows())[0]; })());
      expect(rec, 'a known terminal').toBeTruthy();
      await test.step(`Known record: TID ${rec.tid} (${rec.status}, ${rec.mid} ${rec.business}); default listing ${defaultTotal} records = "every record within the filters"`, async () => {});
      const l = boxListing(t.page, 'Terminal Summary', base, '#dataRow tr.dataListMid', 120_000);
      await report(t.page, l, await runStandard(t.page, l, rec.tid, [['Terminal ID', rec.tid]], { defaultTotal }));
    });
});
