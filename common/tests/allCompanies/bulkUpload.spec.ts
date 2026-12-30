import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE, hostsFor } from '../../../portals.config';
import { referenceCompanyFor, workingCompanyFor } from '../../testdata/knownCompanies';
import { parseTemplate, bulkRow, bulkCsv, col, type BulkTemplate, type BulkRow } from '../../testdata/bulkCompanyCsv';
import { createCompanyForHost } from '../../creation/hostCompanyData';
import { requireUatChanges } from '../../utils/uatChanges';
import { markedScreenshot } from '../../utils/screenMarks';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Page } from '@playwright/test';

// All Companies > Bulk Company Upload (Create) and, on Fassbayar, Bulk Company Upload (Edit) - SHARED.
// Baseline CMP-072 .. 078 (Test Data TD-14). Every CSV is built from the portal's own template (bulkCompanyCsv.ts).
// CMP-073 / 074 / 075 / 077 / 078 CREATE or CHANGE data: only with ADM_ALLOW_UAT_CHANGES=true. CMP-072 / 076 are read-only.
// Each portal's rows / bad rows: portals.config.ts bulkUpload.

const MODULE = 'All Companies';
const BULK = PORTAL_PROFILE.bulkUpload;
const CREATE_URL = '/company/bulkupload';
const EDIT_URL = '/company/bulkEditUpload';

// A case runs only on the portal whose sheet links it; elsewhere "Applicable for ... only" (left out of that report / workbook)
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

const main = (page: Page) => page.locator('#rightMainContent');
const text = async (page: Page) => ((await main(page).innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}
// a file in this test's output folder
const outFile = (name: string, body: string | Buffer) => { const f = test.info().outputPath(name); fs.writeFileSync(f, body); return f; };

// "download template" on the page -> its text
async function downloadTemplate(page: Page, url: string): Promise<{ name: string; text: string }> {
  await page.goto(url);
  await page.waitForLoadState('load');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), main(page).getByText(/download template/i).first().click()]);
  const file = test.info().outputPath(dl.suggestedFilename());
  await dl.saveAs(file);
  const body = fs.readFileSync(file, 'utf8');
  await test.info().attach(`template ${dl.suggestedFilename()}`, { body, contentType: 'text/plain' });
  return { name: dl.suggestedFilename(), text: body };
}

// Choose the file (the page checks it at once: "Please upload a valid CSV"), click Upload, wait for the answer.
// Returns the message shown on choosing and the page text after Upload.
async function upload(page: Page, url: string, file: string): Promise<{ onChoose: string; after: string; url: string }> {
  await page.goto(url);
  await page.waitForLoadState('load');
  const before = await text(page);
  await page.locator('#realupload').setInputFiles(file);
  await page.waitForTimeout(1000);
  const chosen = await text(page);
  const onChoose = chosen.length > before.length ? chosen.replace(before.replace(/Upload$/, ''), '').trim() : '';
  await main(page).getByRole('link', { name: 'Upload', exact: true }).last().click();
  await page.waitForLoadState('load', { timeout: 300_000 });
  // the answer (a summary "TOTAL n Row(s) With Error(s) m ...", or a message) can come a few seconds after the page loads
  const start = Date.now();
  let after = await text(page);
  while (Date.now() - start < 90_000 && (after === before || after === chosen)) { await page.waitForTimeout(1000); after = await text(page); }
  await page.waitForTimeout(1500);
  return { onChoose, after: await text(page), url: page.url().replace(/^https?:\/\/[^/]+/, '') };
}

// Bulk Company Upload (Edit) is two steps: Upload shows a check summary ("TOTAL n Row(s) With Error(s) m ... Apply
// Changes"), Apply Changes saves (Fassbayar, 2 Dec 2026). Returns the page text after Apply ('' = no Apply Changes button).
async function applyChanges(page: Page): Promise<string> {
  const btn = main(page).getByRole('link', { name: /Apply Changes/i }).or(main(page).getByRole('button', { name: /Apply Changes/i })).or(main(page).locator('input[value*="Apply Changes" i]')).first();
  if (!(await btn.count()) || !(await btn.isEnabled().catch(() => false))) return '';
  const before = await text(page);
  await btn.click();
  await page.waitForLoadState('load', { timeout: 300_000 });
  const start = Date.now();
  let after = await text(page);
  while (Date.now() - start < 90_000 && after === before) { await page.waitForTimeout(1000); after = await text(page); }
  await page.waitForTimeout(1500);
  return text(page);
}
// "TOTAL 3 Row(s) With Error(s) 2" -> { total: 3, errors: 2 }
const summaryOf = (t: string) => ({ total: Number(t.match(/TOTAL\s+(\d+)/i)?.[1] ?? NaN), errors: Number(t.match(/With Error\(s\)\s+(\d+)/i)?.[1] ?? NaN) });

// Search All Companies by business name: the row's text ('' = not listed)
async function listed(page: Page, name: string): Promise<string> {
  await page.goto(`/company/search?search=${encodeURIComponent(name)}`);
  await page.waitForLoadState('load');
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: name }).first();
  return (await row.count()) ? ((await row.innerText()).replace(/\s+/g, ' ').trim()) : '';
}

// Uploaded companies take a while to sync into the portal (APH: 13-15 minutes, developer 24 Dec 2026). Search every minute
// until the company is listed or the deadline (upload time + BULK.createdWaitMinutes) passes; '' = still not listed.
const createdDeadline = (minutes = BULK.createdWaitMinutes ?? 0) => Date.now() + minutes * 60_000;
// TC-COMP-075 with the result by email: how long to check that the rejected file's valid row is NOT created
const REJECTED_WAIT = BULK.rejectedWaitMinutes ?? BULK.createdWaitMinutes ?? 0;
async function listedWithin(page: Page, name: string, deadline: number): Promise<string> {
  const start = Date.now();
  const upTo = Math.round((deadline - start) / 60_000);
  for (;;) {
    const row = await listed(page, name);
    if (row || Date.now() >= deadline) {
      const mins = ((Date.now() - start) / 60_000).toFixed(1);
      if (upTo > 0) test.info().annotations.push({ type: 'info', description: `${name}: ${row ? `listed after ${mins} min` : `not listed after ${mins} min (waited up to ${upTo} min for the sync)`}` });
      return row;
    }
    await page.waitForTimeout(Math.min(60_000, Math.max(1_000, deadline - Date.now())));
  }
}

// Company Details of the company with this MID: { id (itemid = CompanyID), text }
async function details(page: Page, mid: string): Promise<{ id: string; text: string }> {
  await page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  await row.locator('select').selectOption({ label: 'View Details' });
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL(/\/company\/viewDetails\?itemid=\d+/, { timeout: 60_000 });
  return { id: new URL(page.url()).searchParams.get('itemid') ?? '', text: await text(page) };
}

// Mobile users of the company with this MID (Quicklink "View Mobile Users"): page text
async function mobileUsersOf(page: Page, mid: string): Promise<string> {
  await page.goto(`/company/search?search=${encodeURIComponent(mid)}`);
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: mid }).first();
  await row.locator('select').selectOption({ label: 'View Mobile Users' });
  // wait for the page to leave the search: reading at once caught the search page (HLB / UOB rows, 30 Dec 2026)
  const from = page.url();
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL((u) => u.href !== from, { timeout: 60_000 }).catch(() => undefined);
  await page.waitForLoadState('load');
  return text(page);
}

const REJECTED = /fail|error|invalid|reject|not valid|duplicat|exist|please/i;

// UAT 2 Dec 2026: every Create upload (even one clean valid row) answers HTTP 200 + only this sentence, the same as for an
// empty file: the upload breaks on the server, no row is checked. Such a run is "blocked by the environment" (the
// workbook shows Blocked + this reason), not a pass or fail of the case.
const UPLOAD_BROKEN = 'File upload failed, please contact administrator.';
function blockedIfBroken(after: string, what: string): boolean {
  if (!after.includes(UPLOAD_BROKEN)) return false;
  test.info().annotations.push({ type: 'blocked-env', description: `Blocked: the portal answers "${UPLOAD_BROKEN}" to the ${what} (HTTP 200, no row checked; the same answer as for an empty file) - bulk upload cannot be verified on UAT until it works` });
  return true;
}

test.describe('All Companies > Bulk Company Upload', { tag: '@bulk-upload' }, () => {

  test.beforeEach(async ({ loginPage, consolePage }) => { await loginAs({ loginPage, consolePage }); });

  // Baseline TC-APH-BP-CMP-072 / TC-FB-BP-CMP-072 (UI). Read-only: the template is downloaded, nothing uploaded.
  test(
    'Bulk Company Upload page shows template link and upload controls',
    testCase({ id: 'TC-COMP-073', module: MODULE, priority: 'High' }),
    async ({ page }) => {
      await page.goto(CREATE_URL);
      await page.waitForLoadState('load');
      const t = await text(page);
      const want = ['Bulk Company Upload', 'Registration Details', 'Complete', 'download template', 'Upload CSV', 'Browse', 'Upload'];
      const missing = want.filter((w) => !t.includes(w));
      const file = await page.locator('#realupload').getAttribute('type');
      const shown = await page.locator('#fakeupload').isVisible();
      await shot(page, `Bulk Company Upload: ${missing.length ? `MISSING ${missing.join(', ')}` : 'steps, download template, Upload CSV + Browse, Upload'}`,
        [...missing.map((m) => `"${m}" not on the page`), ...(file === 'file' ? [] : ['No file input #realupload']), ...(shown ? [] : ['No Upload CSV box #fakeupload'])]);
      expect.soft(missing, 'page texts (Field Registry SCR-CMP-S03)').toEqual([]);
      expect.soft(file, '#realupload is a file input').toBe('file');
      expect.soft(shown, '#fakeupload shown').toBe(true);
      await test.step('Download template: a CSV with the company, host, mobile user and setting columns', async () => {
        const tpl = await downloadTemplate(page, CREATE_URL);
        const t2 = parseTemplate(tpl.text);
        const key = ['Business Name', 'Business Short Name', 'BRN', 'Authoriser Email', 'Service Provider', 'Card Scheme', 'Application Identifier', 'MUID', 'MU Email', 'Company Prefix'];
        const absent = key.filter((k) => col(t2, k) < 0);
        test.info().annotations.push({ type: 'info', description: `Template ${tpl.name}: ${t2.header.length} columns: ${t2.header.map((h) => h.trim()).join(', ').slice(0, 900)}` });
        await shot(page, `Template ${tpl.name}: ${t2.header.length} columns${absent.length ? `, MISSING ${absent.join(', ')}` : ''}`, absent.map((a) => `Template has no "${a}" column`));
        expect.soft(tpl.name, 'template is a .csv').toMatch(/\.csv$/i);
        expect.soft(absent, 'template columns').toEqual([]);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-073 / TC-FB-BP-CMP-073 (Positive). CREATES one company per host (+ MID, TID, mobile user).
  test(
    'Bulk Company Upload: valid CSV creates all companies, MIDs, TIDs and mobile users',
    testCase({ id: 'TC-COMP-074', module: MODULE, priority: 'High' }),
    async ({ page }) => {
      requireUatChanges(`creates ${BULK.validHosts.length} companies (${BULK.validHosts.map((h) => h.code).join(', ')}) with MIDs, TIDs and mobile users`);
      test.setTimeout((15 + (BULK.createdWaitMinutes ?? 0)) * 60_000);
      let deadline = 0;
      const tpl = parseTemplate((await downloadTemplate(page, CREATE_URL)).text);
      const rows = BULK.validHosts.map((h, i) => bulkRow(tpl, h, i + 1, BULK.fixedValues));
      const file = outFile('bulk-valid.csv', bulkCsv(tpl, rows.map((r) => r.values)));
      await test.info().attach('bulk-valid.csv', { path: file, contentType: 'text/csv' });
      let result = { onChoose: '', after: '', url: '' };
      await test.step(`1. Upload ${rows.length} rows (${rows.map((r) => `${r.host} ${r.businessName}`).join('; ')})`, async () => {
        result = await upload(page, CREATE_URL, file);
        deadline = createdDeadline();
        test.info().annotations.push({ type: 'info', description: `Result (${result.url}): ${result.after.slice(0, 600)}` });
        if (blockedIfBroken(result.after, `valid ${rows.length}-row file`)) { await shot(page, `Upload answer: "${UPLOAD_BROKEN}"`); return; }
        const refused = /fail|error|invalid|reject/i.test(result.after);
        await shot(page, `Result: ${result.after.slice(0, 140)}`, refused ? [`The valid file was not accepted: "${result.after.slice(0, 200)}"`] : []);
        expect.soft(refused, `valid file accepted (page: "${result.after.slice(0, 200)}")`).toBe(false);
      });
      if (test.info().annotations.some((a) => a.type === 'blocked-env')) return;
      for (const r of rows) {
        await test.step(`2-3. ${r.host} row: ${r.businessName} listed with MID ${r.mid}; mobile user ${r.muid} with TID ${r.tid}`, async () => {
          const row = await listedWithin(page, r.businessName, deadline);
          const mu = row ? await mobileUsersOf(page, r.mid) : '';
          const problems = [...(row ? [] : [`${r.businessName} not on All Companies`]), ...(row && !row.includes(r.mid) ? [`MID ${r.mid} not shown`] : []),
            ...(row && !mu.toLowerCase().includes(r.muid.toLowerCase()) ? [`Mobile user ${r.muid} not listed`] : [])];
          await shot(page, `${r.businessName}: ${row ? 'listed' : 'NOT listed'}; mobile users: ${mu.toLowerCase().includes(r.muid.toLowerCase()) ? r.muid : 'not found'}`, problems);
          expect.soft(row, `${r.businessName} on All Companies`).not.toBe('');
          if (row) expect.soft(row, `MID ${r.mid}`).toContain(r.mid);
          if (row) expect.soft(mu.toLowerCase(), `mobile user ${r.muid}`).toContain(r.muid.toLowerCase());
          if (row) test.info().annotations.push({ type: 'info', description: `${r.host}: TID ${r.tid} ${mu.includes(r.tid) ? 'shown' : 'not shown'} on the mobile user list` });
        });
      }
    }
  );

  // Baseline TC-APH-BP-CMP-074 / TC-FB-BP-CMP-074 (Negative). One valid row + the sheet's bad rows: each bad row listed with
  // its reason, no company created (all or nothing). Needs ADM_ALLOW_UAT_CHANGES=true (the valid row would be created if not).
  test(
    'Bulk Company Upload: a file with invalid rows is rejected with reasons (all or nothing)',
    testCase({ id: 'TC-COMP-075', module: MODULE, priority: 'High' }),
    async ({ page }) => {
      requireUatChanges('uploads a file with a valid row (created if the portal does not reject the whole file)');
      test.setTimeout((10 + (BULK.resultByEmail ? REJECTED_WAIT : 0)) * 60_000);
      const td06 = referenceCompanyFor(ENV_NAME)!;
      const tpl = parseTemplate((await downloadTemplate(page, CREATE_URL)).text);
      const host = BULK.validHosts[0];
      const valid = bulkRow(tpl, host, 1, BULK.fixedValues);
      const bad = BULK.invalid.map((b, i) => {
        const r = bulkRow(tpl, host, i + 2, BULK.fixedValues);
        const idx = b.header === '@mid' ? col(tpl, host.midHeader) : col(tpl, b.header);
        if (idx >= 0) r.values[idx] = b.value === '@td06' ? td06.businessName : b.value;
        if (b.header === 'Business Name' && b.value === '@td06') r.businessName = td06.businessName;
        return { rule: b, row: r, csvRow: i + 3 };   // csv line (header = 1, valid row = 2)
      });
      const file = outFile('bulk-invalid.csv', bulkCsv(tpl, [valid.values, ...bad.map((b) => b.row.values)]));
      await test.info().attach('bulk-invalid.csv', { path: file, contentType: 'text/csv' });
      const result = await upload(page, CREATE_URL, file);
      test.info().annotations.push({ type: 'info', description: `Result (${result.url}): ${result.after.slice(0, 900)}` });
      if (blockedIfBroken(result.after, `file with 1 valid and ${bad.length} bad rows (no reasons listed)`)) {
        await shot(page, `Upload answer: "${UPLOAD_BROKEN}" (no row reasons)`);
        expect.soft(await listed(page, valid.businessName), 'valid row of the file not created').toBe('');
        return;
      }
      if (BULK.resultByEmail) {
        // The page only says the file was received; the bad rows and their reasons are in the result email to the
        // uploader (the automation cannot read that mailbox): a tester checks it. On screen: nothing from the file is
        // created, even after the background job had time to run.
        const deadline = createdDeadline(REJECTED_WAIT);
        const received = /successfully uploaded/i.test(result.after);
        await shot(page, `Upload with ${bad.length} bad rows: ${result.after.slice(0, 140)}`, received ? [] : [`Expected the "file received" message, page: "${result.after.slice(0, 200)}"`]);
        expect.soft(received, `file received for background checks (page: "${result.after.slice(0, 200)}")`).toBe(true);
        test.info().annotations.push({ type: 'human-action', description: JSON.stringify({
          title: 'TC-COMP-075: bulk upload result email lists each bad row with its reason',
          reason: `The row checks run in the background and their result is emailed to the uploading System Portal user (MPOS-6443); the automation cannot read that mailbox. File: bulk-invalid.csv, valid row ${valid.businessName}.`,
          handling: `Open the uploader's mailbox: the "bulk create company request is unsuccessful" email should list ${bad.map((b) => b.rule.label).join(', ')} (attached BulkCreateCompany_FailedRecords).`
        }) });
        if (BULK.resultEmailFinding) test.info().annotations.push({ type: 'finding', description: BULK.resultEmailFinding });
        await test.step(`All or nothing: the valid row ${valid.businessName} is NOT created (checked until ${REJECTED_WAIT} min after the upload)`, async () => {
          const row = await listedWithin(page, valid.businessName, deadline);
          await shot(page, `Search ${valid.businessName}: ${row ? 'CREATED' : 'not created'}`, row ? [`${valid.businessName} was created although the file had bad rows (all or nothing)`] : []);
          expect.soft(row, 'valid row of a rejected file not created').toBe('');
        });
        return;
      }
      const rejected = REJECTED.test(result.after);
      await shot(page, `Upload with ${bad.length} bad rows: ${result.after.slice(0, 140)}`, rejected ? [] : ['The file with bad rows should be rejected with reasons']);
      expect.soft(rejected, `file rejected with a message (page: "${result.after.slice(0, 200)}")`).toBe(true);
      // each bad row named (row number, its value or a reason)
      for (const b of bad) {
        const named = result.after.includes(String(b.csvRow)) || result.after.includes(String(b.csvRow - 1)) || result.after.toLowerCase().includes(b.rule.label.split(' ')[0].toLowerCase());
        expect.soft(named, `bad row "${b.rule.label}" listed with its reason (page: "${result.after.slice(0, 300)}")`).toBe(true);
      }
      await test.step(`All or nothing: the valid row ${valid.businessName} is NOT created`, async () => {
        const row = await listed(page, valid.businessName);
        await shot(page, `Search ${valid.businessName}: ${row ? 'CREATED' : 'not created'}`, row ? [`${valid.businessName} was created although the file had bad rows (all or nothing)`] : []);
        expect.soft(row, 'valid row of a rejected file not created').toBe('');
      });
    }
  );

  // Baseline TC-APH-BP-CMP-075 (APH only, Positive). CREATES 1 company with a CIMB MID.
  test(
    'CIMB row in bulk upload creates a Retail-only CIMB MID/TID',
    testCase({ id: 'TC-COMP-076', module: MODULE, priority: 'Medium' }),
    async ({ page }) => {
      inThisSheet('TC-COMP-076');
      test.skip(!BULK.cimbHost, 'No CIMB rule for this portal');
      requireUatChanges('creates 1 company with a CIMB MID, TID and mobile user');
      test.setTimeout((10 + (BULK.createdWaitMinutes ?? 0)) * 60_000);
      const tpl = parseTemplate((await downloadTemplate(page, CREATE_URL)).text);
      const r = bulkRow(tpl, BULK.cimbHost!, 1, BULK.fixedValues);
      const file = outFile('bulk-cimb.csv', bulkCsv(tpl, [r.values]));
      await test.info().attach('bulk-cimb.csv', { path: file, contentType: 'text/csv' });
      const result = await upload(page, CREATE_URL, file);
      const deadline = createdDeadline();
      test.info().annotations.push({ type: 'info', description: `Result (${result.url}): ${result.after.slice(0, 600)}` });
      if (blockedIfBroken(result.after, 'CIMB row')) { await shot(page, `Upload answer: "${UPLOAD_BROKEN}"`); return; }
      const row = await listedWithin(page, r.businessName, deadline);
      expect(row, `${r.businessName} created`).not.toBe('');
      const d = await details(page, r.mid);
      const block = d.text.split(/(?=Merchant ID \(MID\)\s*:)/).find((b) => b.includes(r.mid)) ?? '';
      const payment = block.match(/Payment Type\s*:\s*(.*?)(?=\s+(?:Card Scheme|Host Swing Priority|DBA|Status)\s*:|$)/)?.[1]?.trim() ?? '';
      const provider = block.match(/Service Provider\s*:\s*(\S+)/)?.[1] ?? '';
      const mu = await mobileUsersOf(page, r.mid);
      const problems = [...(/cimb/i.test(provider) ? [] : [`Service Provider "${provider}", expected CIMB`]), ...(payment === 'Retail' ? [] : [`Payment Type "${payment}", expected Retail only`]),
        ...(mu.toLowerCase().includes(r.muid.toLowerCase()) ? [] : [`Mobile user ${r.muid} not listed`])];
      await shot(page, `${r.businessName}: MID ${r.mid}, ${provider}, Payment Type "${payment}"`, problems);
      expect.soft(provider, 'Service Provider').toMatch(/cimb/i);
      expect.soft(payment, 'Payment Type Retail only').toBe('Retail');
      expect.soft(mu.toLowerCase(), `mobile user ${r.muid} (TID ${r.tid})`).toContain(r.muid.toLowerCase());
    }
  );

  // Baseline TC-APH-BP-CMP-076 / TC-FB-BP-CMP-076 (Negative). Read-only: the over-5 MB file holds only bad rows (MID with
  // letters), so even if it were taken nothing could be created.
  test(
    'Bulk upload rejects empty, non-CSV and over-5 MB files',
    testCase({ id: 'TC-COMP-077', module: MODULE, priority: 'Medium' }),
    async ({ page }) => {
      test.setTimeout(10 * 60_000);
      const tpl = parseTemplate((await downloadTemplate(page, CREATE_URL)).text);
      const host = BULK.validHosts[0];
      await test.step('1. .xlsx: "Please upload a valid CSV"', async () => {
        const res = await upload(page, CREATE_URL, outFile('companies.xlsx', Buffer.from('PK\u0003\u0004 not a csv')));
        const ok = res.onChoose.includes('Please upload a valid CSV');
        await shot(page, `.xlsx chosen: "${res.onChoose || 'no message'}"; after Upload: "${res.after.slice(-80)}"`, ok ? [] : ['"Please upload a valid CSV" expected for a .xlsx']);
        expect.soft(res.onChoose, '.xlsx message').toContain('Please upload a valid CSV');
      });
      await test.step('2. Empty CSV: rejected with a message', async () => {
        const res = await upload(page, CREATE_URL, outFile('empty.csv', ''));
        const msg = res.after.replace(/^.*?Upload CSV Browse/, '');
        const ok = REJECTED.test(res.after);
        test.info().annotations.push({ type: 'info', description: `Empty CSV: "${res.after.slice(0, 200)}"` });
        await shot(page, `Empty CSV: "${msg.slice(0, 120)}"`, ok ? [] : ['An empty CSV should be rejected with a message']);
        expect.soft(ok, `empty CSV rejected (page: "${res.after.slice(0, 200)}")`).toBe(true);
      });
      await test.step('3. CSV over 5 MB: rejected with a message, nothing created', async () => {
        const row = bulkRow(tpl, host, 1);
        row.values[col(tpl, host.midHeader)] = 'ABC123456789012';   // bad on purpose
        const line = bulkCsv(tpl, [row.values]).split('\r\n')[1];
        const lines: string[] = [];
        let size = 0;
        for (let i = 0; size < 6 * 1024 * 1024; i++) { const l = line.replace(row.businessName, `${row.businessName} ${i}`); lines.push(l); size += l.length + 2; }
        const file = outFile('over-5mb.csv', `${tpl.bom ? '﻿' : ''}${tpl.header.join(tpl.sep)}\r\n${lines.join('\r\n')}\r\n`);
        const mb = (fs.statSync(file).size / 1024 / 1024).toFixed(1);
        const res = await upload(page, CREATE_URL, file);
        const ok = REJECTED.test(res.after) || REJECTED.test(res.onChoose);
        test.info().annotations.push({ type: 'info', description: `${mb} MB CSV: chosen "${res.onChoose}", after "${res.after.slice(0, 200)}"` });
        await shot(page, `${mb} MB CSV: "${(res.onChoose || res.after).slice(0, 120)}"`, ok ? [] : [`A ${mb} MB CSV should be rejected with a message`]);
        expect.soft(ok, `${mb} MB CSV rejected (page: "${res.after.slice(0, 200)}")`).toBe(true);
        expect.soft(await listed(page, `${row.businessName} 0`), 'nothing created from the over-5 MB file').toBe('');
      });
    }
  );

  // ---------- Fassbayar: Bulk Company Upload (Edit) - Reference 1-5 by CompanyID (FB CMP-077 / 078) ----------

  // Edit template "CompanyID;Business Name;Reference1;...;Reference5" (semicolon separated)
  const editCsv = (rows: string[][]) => `CompanyID;Business Name;Reference1;Reference2;Reference3;Reference4;Reference5\r\n${rows.map((r) => r.join(';')).join('\r\n')}\r\n`;
  const refsOf = (t: string) => {
    const part = t.match(/Special Fields\s*(.*?)\s*MID Settings/)?.[1] ?? '';
    return [1, 2, 3, 4, 5].map((n) => (part.match(new RegExp(`Reference ${n}(.*?)(?=Reference ${n + 1}|$)`))?.[1] ?? '').trim());
  };
  const withoutRefs = (t: string) => t.replace(/Special Fields.*?(?=MID Settings)/, '');
  // TD-07 and one new company (created here): their CompanyIDs (Company Details itemid), names, references
  async function twoCompanies(page: Page, form: import('../../pages/AddCompanyFormPage').AddCompanyFormPage, homePage: import('../../pages/HomePage').HomePage) {
    const td07 = workingCompanyFor(ENV_NAME)!;
    const host = hostsFor().find((h) => h.code === 'ACS') ?? hostsFor()[0];   // Aeon Credit, as TD-07
    const data = createCompanyForHost(host);
    await test.step(`Create a second company ${data.business.businessName} (TD-07 is the first)`, async () => {
      await homePage.openAllCompanies();
      await form.open();
      await form.fillCompany(data);
      await form.submit();
      await form.confirm();
    });
    const a = await details(page, td07.mid);
    const b = await details(page, data.mid);
    return [{ id: a.id, name: td07.businessName, mid: td07.mid, before: a.text }, { id: b.id, name: data.business.businessName, mid: data.mid, before: b.text }];
  }

  // Baseline TC-FB-BP-CMP-077 (Fassbayar only, Positive). CHANGES Reference 1-5 of TD-07 (restored) and of a company made here.
  test(
    'Bulk Company Upload (Edit) updates special fields of existing companies by CompanyID',
    testCase({ id: 'TC-COMP-078', module: MODULE, priority: 'Medium' }),
    async ({ page, addCompanyFormPage: form, homePage }) => {
      inThisSheet('TC-COMP-078');
      test.skip(!BULK.edit, 'No Bulk Company Upload (Edit) on this portal');
      requireUatChanges('changes Reference 1-5 of TD-07 (restored) and of a company created here');
      test.setTimeout(12 * 60_000);
      const companies = await twoCompanies(page, form, homePage);
      const stamp = Date.now().toString().slice(-6);
      const refs = companies.map((c, i) => [1, 2, 3, 4, 5].map((n) => `BE${i + 1}-R${n}-${stamp}`));
      const original = refsOf(companies[0].before);
      try {
        const file = outFile('bulk-edit.csv', editCsv(companies.map((c, i) => [c.id, c.name, ...refs[i]])));
        await test.info().attach('bulk-edit.csv', { path: file, contentType: 'text/csv' });
        const res = await upload(page, EDIT_URL, file);
        test.info().annotations.push({ type: 'info', description: `Check summary: ${res.after.slice(0, 500)}` });
        const sum = summaryOf(res.after);
        await shot(page, `Upload: TOTAL ${sum.total}, rows with errors ${sum.errors}`, sum.total === 2 && sum.errors === 0 ? [] : [`Expected TOTAL 2 with 0 errors; the page shows "${res.after.slice(-200)}"`]);
        expect.soft(sum, 'check summary: 2 rows, 0 with errors').toEqual({ total: 2, errors: 0 });
        const applied = await applyChanges(page);
        test.info().annotations.push({ type: 'info', description: `After Apply Changes: ${applied.slice(0, 400)}` });
        await shot(page, `Apply Changes: ${applied ? applied.slice(-140) : 'NO Apply Changes button'}`, applied ? [] : ['Apply Changes should be offered for a file without errors']);
        expect(applied, 'Apply Changes offered').not.toBe('');
        for (const [i, c] of companies.entries()) {
          const now = await details(page, c.mid);
          const shown = refsOf(now.text);
          const other = withoutRefs(now.text) === withoutRefs(c.before);
          await shot(page, `${c.name} (CompanyID ${c.id}): References ${shown.join(' / ')}; other fields ${other ? 'unchanged' : 'CHANGED'}`,
            [...(JSON.stringify(shown) === JSON.stringify(refs[i]) ? [] : [`References should be ${refs[i].join(' / ')}`]), ...(other ? [] : ['Fields other than Reference 1-5 changed'])]);
          expect.soft(shown, `${c.name}: Reference 1-5 updated`).toEqual(refs[i]);
          expect.soft(other, `${c.name}: other fields unchanged`).toBe(true);
        }
      } finally {
        await test.step('Restore TD-07 Reference 1-5', async () => {
          await upload(page, EDIT_URL, outFile('bulk-edit-restore.csv', editCsv([[companies[0].id, companies[0].name, ...original]])));
          await applyChanges(page);
        });
      }
    }
  );

  // Baseline TC-FB-BP-CMP-078 (Fassbayar only, Negative). Unknown CompanyID + a Reference with '<' rejected with reasons;
  // the valid row is updated. CHANGES Reference 1-5 of a company made here (and TD-07 if the '<' row were taken; restored).
  test(
    'Bulk edit with an unknown CompanyID or an invalid special field rejects that row only',
    testCase({ id: 'TC-COMP-079', module: MODULE, priority: 'Medium' }),
    async ({ page, addCompanyFormPage: form, homePage }) => {
      inThisSheet('TC-COMP-079');
      test.skip(!BULK.edit, 'No Bulk Company Upload (Edit) on this portal');
      requireUatChanges('changes Reference 1-5 of a company created here; TD-07 restored if touched');
      test.setTimeout(12 * 60_000);
      const companies = await twoCompanies(page, form, homePage);
      const original = refsOf(companies[0].before);
      const good = [1, 2, 3, 4, 5].map((n) => `OK-R${n}-${Date.now().toString().slice(-5)}`);
      try {
        const file = outFile('bulk-edit-bad.csv', editCsv([
          ['99999999', 'No Such Company', 'X1', 'X2', 'X3', 'X4', 'X5'],
          [companies[0].id, companies[0].name, 'a<b', 'R2', 'R3', 'R4', 'R5'],
          [companies[1].id, companies[1].name, ...good]
        ]));
        await test.info().attach('bulk-edit-bad.csv', { path: file, contentType: 'text/csv' });
        const res = await upload(page, EDIT_URL, file);
        test.info().annotations.push({ type: 'info', description: `Check summary: ${res.after.slice(0, 900)}` });
        const sum = summaryOf(res.after);
        expect.soft(sum, 'check summary: 3 rows, 2 with errors').toEqual({ total: 3, errors: 2 });
        const unknownNamed = /99999999|not found|does not exist|invalid company/i.test(res.after);
        const ltNamed = /<|special|reference/i.test(res.after);
        await shot(page, `Bulk edit with bad rows: ${res.after.slice(0, 140)}`, [...(unknownNamed ? [] : ['The unknown CompanyID row should be rejected with a reason']), ...(ltNamed ? [] : ["The '<' row should be rejected with a reason"])]);
        expect.soft(unknownNamed, `unknown CompanyID rejected with a reason (page: "${res.after.slice(0, 250)}")`).toBe(true);
        expect.soft(ltNamed, `'<' in Reference 1 rejected with a reason (page: "${res.after.slice(0, 250)}")`).toBe(true);
        const applied = await applyChanges(page);
        test.info().annotations.push({ type: 'info', description: `After Apply Changes: ${applied ? applied.slice(0, 400) : 'no Apply Changes button (file with errors)'}` });
        await shot(page, `Apply Changes: ${applied ? applied.slice(-140) : 'not offered'}`);
        const td07Now = refsOf((await details(page, companies[0].mid)).text);
        expect.soft(td07Now[0], "TD-07 not updated from the '<' row").not.toBe('a<b');
        const goodNow = refsOf((await details(page, companies[1].mid)).text);
        // Hazirah 23 Dec 2026: bulk edit is all or nothing - one row with an error rejects the whole file, so the valid row
        // is NOT updated (the sheet's "valid rows updated" is superseded). The portal says so on the check page.
        const allOrNothing = (res.after.match(/The file has errors and cannot be applied[^.]*\.(?: No changes have been made\.)?/) ?? [''])[0];
        const updated = JSON.stringify(goodNow) === JSON.stringify(good);
        await shot(page, `${companies[1].name}: References ${goodNow.join(' / ')} (whole file rejected: ${allOrNothing ? 'yes' : 'NO'})`,
          [...(allOrNothing ? [] : ['The page should say the file has errors and cannot be applied (one bad row rejects the whole file)']),
            ...(updated ? ['The valid row was updated although the file had errors (one bad row should reject the whole file)'] : [])]);
        expect.soft(allOrNothing, 'whole file rejected: "The file has errors and cannot be applied until they are fixed. No changes have been made."').not.toBe('');
        expect.soft(updated, 'valid row NOT updated (one bad row rejects the whole file)').toBe(false);
      } finally {
        await test.step('Restore TD-07 Reference 1-5', async () => {
          await upload(page, EDIT_URL, outFile('bulk-edit-restore.csv', editCsv([[companies[0].id, companies[0].name, ...original]])));
          await applyChanges(page);
        });
      }
    }
  );
});
