import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { checkFormAgainstRegistry, fieldRegistry } from '../../utils/fieldRegistry';
import { humanAction, requireUatChanges, stopBeforeSaving } from '../../utils/uatChanges';
import { pdfTexts, receiptRegistry } from '../../utils/receiptRegistry';
import { portalDaysAgo, portalToday } from '../../utils/portalDate';
import { settleBatch } from '../../testdata/settleBatches';
import { SETTLEMENT_STATUSES } from '../../pages/CreditSettlementPage';

// Manage Credit Settlements > Settle Credit and Schedule Force Settlement - SHARED: APH and Fassbayar.
// Sheet STL-004 / STL-006 (8 Dec 2026, scan explore/scan/settlementActions.scan.ts); STL-007 / 008 / 009 (8 Dec 2026,
// scan explore/scan/settlementScreens.scan.ts).
// TC-CS-010: who is offered "Settle Credit" is read only; SETTLING (Submit on the Settle Credit page) runs only with
//   ADM_ALLOW_UAT_CHANGES=true AND a batch named in .env (testdata/settleBatches.ts): a settlement cannot be undone.
// TC-CS-011: the current time submitted again on Schedule Force Settlement step 2 (the portal refuses it on that step;
//   a different time would only reach Review & Confirm, whose Confirm saves and is never pressed).
// Run only this submodule:  npx playwright test --grep @settlement-actions

const MODULE = 'Manage Credit Settlements';

test.describe('Manage Credit Settlements > Settle Credit / Schedule', { tag: '@settlement-actions' }, () => {

  test.beforeEach(async ({ loginPage, consolePage }) => {
    await loginAs({ loginPage, consolePage });
  });

  test(
    'Settle Credit settles a Pending batch; not offered for other statuses',
    testCase({ id: 'TC-CS-010', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(6 * 60_000);
      const findings: string[] = [];
      const notRun: string[] = [];

      await test.step('3. One batch per status: Settle Credit only for Pending', async () => {
        const bad: string[] = [];
        for (const status of SETTLEMENT_STATUSES) {
          const row = await cs.openFirstBatchWithStatus(status);
          if (!row) { notRun.push(`no ${status} batch`); continue; }
          const offered = !!(await cs.settleCreditHref());
          await cs.captureScreen(`${status} batch ${row.batchNo} (TID ${row.tid}): Settle Credit ${offered ? 'shown' : 'not shown'}`);
          const again = await cs.settleAgainLink.count();   // Unsuccessful batches: "Settle Again" (a retry), recorded only
          findings.push(`${status} ${row.batchNo}/${row.tid}: Settle Credit ${offered ? 'shown' : 'not shown'}${again ? ', "Settle Again" shown' : ''}`);
          // Kai Wen 14 Dec 2026: follow the portal - a Pending batch without Settle Credit is recorded, not failed (not every
          // Pending batch offers it: APH 000211, Fassbayar 299 on 11 Dec). Settle Credit on another status still fails.
          if (offered && status !== 'Pending') bad.push(`${status} batch ${row.batchNo}: Settle Credit shown`);
          if (!offered && status === 'Pending') test.info().annotations.push({ type: 'finding', description: `Pending batch ${row.batchNo} (TID ${row.tid}): Settle Credit not shown` });
        }
        expect(bad, 'Settle Credit shown for a status other than Pending').toEqual([]);
      });

      await test.step('1. Pending batch -> Batch Details -> Settle Credit: Review & Confirm (Field Registry SCR-STL-S06)', async () => {
        // a Pending batch that offers Settle Credit (not every one does: Kai Wen 14 Dec 2026; 16 Dec: 000059 did not)
        const row = await cs.openFirstBatchOfferingSettle('Pending');
        if (!row) { notRun.push('step 1: no Pending batch offers Settle Credit'); return; }
        await cs.openSettleCreditReview();
        const reg = fieldRegistry('SCR-STL-S06');
        if (reg) {
          // the Settle Credit page is stand-alone (no #rightMainContent): the whole page
          const bad = await checkFormAgainstRegistry(cs.page.locator('body'), reg, reg.rows);
          expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`), 'Field Registry SCR-STL-S06').toEqual([]);
        }
        await cs.captureScreen(`Settle Credit - Review & Confirm of batch ${row.batchNo} (NOT submitted)`);
      });

      await test.step('2. Review the totals -> Submit: batch Successful, transactions Settled, settlement report', async () => {
        if (process.env.ADM_ALLOW_UAT_CHANGES !== 'true' || !settleBatch.batchNo) {
          notRun.push(`step 2 settles a batch (needs ADM_ALLOW_UAT_CHANGES=true and a Pending batch named in .env ${settleBatch.envName}=<Batch No.>/<TID>)`);
          return;
        }
        requireUatChanges('settles a Pending batch named in .env; a settlement cannot be undone');
        // step 1 ends on the Settle Credit page, a stand-alone page without the top menu: back to the list first
        await cs.page.goto('/creditSettlement/list');
        await cs.open();
        await cs.searchBatch(settleBatch.batchNo);
        const rows = await cs.readRows();
        const i = rows.findIndex((r) => Number(r.batchNo) === Number(settleBatch.batchNo) && (!settleBatch.tid || r.tid === settleBatch.tid));
        expect(i, `batch ${settleBatch.batchNo} / TID ${settleBatch.tid} listed`).toBeGreaterThanOrEqual(0);
        test.skip(rows[i].status !== 'Pending', `Human action required: batch ${settleBatch.batchNo} is "${rows[i].status}", not Pending: name a new Pending batch in .env`);
        await cs.openDetails(i);
        const batchUrl = cs.page.url();
        // transactions of the batch before settling (an empty batch has nothing to turn Settled)
        const trxCount = await cs.rows.count();
        findings.push(`settled batch ${settleBatch.batchNo}/${settleBatch.tid}: ${trxCount} transaction(s)`);
        await cs.openSettleCreditReview();
        await stopBeforeSaving(cs, `Settle Credit Submit of batch ${settleBatch.batchNo} (a settlement cannot be undone)`);
        const after = await cs.submitSettle();
        await cs.captureScreen(`After Settle Credit Submit: ${after.slice(0, 80)}`);
        expect.soft(after, 'Complete page').toMatch(/The credit settlement for this batch was successful/);
        await cs.page.goto(batchUrl);
        await cs.page.waitForLoadState('load');
        const text = (await cs.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        expect.soft(text, 'batch status Successful').toMatch(/Successful/);
        expect.soft(await cs.settleCreditHref(), 'Settle Credit no longer offered').toBe('');
        expect.soft(await cs.page.locator('#rightMainContent').getByText(/Download Settlement Report/).count(), 'settlement report').toBeGreaterThan(0);
        if (trxCount) expect.soft(text, 'transactions Settled').toMatch(/Settled/);
        await cs.captureScreen(`Batch ${settleBatch.batchNo} after Settle Credit`);
      });

      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
      test.skip(notRun.length > 0, `Human action required: ${notRun.join('; ')}`);
    }
  );

  test(
    'Same time as the current schedule is refused',
    testCase({ id: 'TC-CS-011', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      // Company: the TD-06 reference company (READ ONLY: Confirm is never pressed, so its schedule never changes)
      const ref = PORTAL_PROFILE.mobileUsers.refCompany;
      test.info().annotations.push({ type: 'test data', description: `${ref.name} (${ref.mid}), sheet TD-06` });
      let current = '';

      await test.step(`Schedule Force Settlement -> ${ref.mid} -> Schedule Settlement (step 2, Field Registry SCR-STL-S05)`, async () => {
        await cs.openScheduleFor(ref.mid);
        current = await cs.currentSchedule();
        const reg = fieldRegistry('SCR-STL-S05');
        if (reg) {
          // the hour list default is the first hour (00:00) in the sheet; the page preselects it too
          const bad = await checkFormAgainstRegistry(cs.page.locator('#rightMainContent'), reg, reg.rows);
          expect.soft(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`), 'Field Registry SCR-STL-S05').toEqual([]);
        }
        await cs.captureScreen(`Schedule Force Settlement - ${ref.mid}: Current Schedule "Daily at ${current}"`);
        test.skip(!current, `Human action required: no "Current Schedule Daily at HH:MM" for ${ref.mid} on ${ENV_NAME}`);
      });

      await test.step(`1. Submit the current time again (${current}): refused, stays on Details, nothing changed`, async () => {
        await cs.submitScheduleHour(current);
        await expect(cs.scheduleMessage.first(), 'message under the hour').toBeVisible();
        expect(await cs.scheduleMessage.first().innerText(), 'message').toMatch(/^\s*Please select a different time if you wish to reschedule\s*$/);
        expect(await cs.activeStep(), 'still on step 2 (Review & Confirm not opened)').toBe('Details');
        await cs.captureScreen(`Same time ${current} submitted: refused`);
        await cs.page.reload();
        await cs.page.waitForLoadState('load');
        expect(await cs.currentSchedule(), 'Current Schedule unchanged').toBe(current);
      });
    }
  );

  // Sheet STL-007 (Tier R, Integration, HAR): the scheduled settlement runs at the set hour (a batch job; waiting for the
  // hour on UAT is a tester's job)
  test(
    'Scheduled settlement runs at the set hour',
    testCase({ id: 'TC-CS-012', module: MODULE, priority: 'Medium' }),
    async () => { humanAction('the scheduled settlement batch job runs at the set hour: wait for the hour, then check Credit Settlement Summary (sheet: HAR)'); }
  );

  // Sheet STL-008 (Tier R): Settlement report of a settled batch with sales (TD-16f) vs the Receipt Registry RPT-01.
  // "Download Settlement Report" (doPrintSettlementReport) opens the PDF in a new tab: fetched with the session (GET).
  test(
    'Settlement report download and print',
    testCase({ id: 'TC-CS-013', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      const findings: string[] = [];
      // Kai Wen 14 Dec 2026: the portal offers Download / Print Settlement Report only after the batch was settled with
      // Settle Credit. So: a Successful batch with sales that shows the link; if none, settle the batch named in .env first
      // (same rules as TC-CS-010 step 2: ADM_ALLOW_UAT_CHANGES=true, never any other batch); otherwise Human action.
      let batch = await cs.openSettledBatchWithReport();
      if (!batch && process.env.ADM_ALLOW_UAT_CHANGES === 'true' && settleBatch.batchNo) {
        requireUatChanges('settles the Pending batch named in .env so its settlement report can be downloaded; a settlement cannot be undone');
        await test.step(`0. Settle batch ${settleBatch.batchNo} first (Settle Credit), then its report`, async () => {
          await cs.open();
          await cs.searchBatch(settleBatch.batchNo);
          const rows = await cs.readRows();
          const i = rows.findIndex((r) => Number(r.batchNo) === Number(settleBatch.batchNo) && (!settleBatch.tid || r.tid === settleBatch.tid));
          expect(i, `batch ${settleBatch.batchNo} / TID ${settleBatch.tid} listed`).toBeGreaterThanOrEqual(0);
          test.skip(rows[i].status !== 'Pending', `Human action required: batch ${settleBatch.batchNo} is "${rows[i].status}", not Pending: name a new Pending batch in .env`);
          await cs.openDetails(i);
          const url = cs.page.url();
          await cs.openSettleCreditReview();
          await stopBeforeSaving(cs, `Settle Credit Submit of batch ${settleBatch.batchNo} (a settlement cannot be undone)`);
          await cs.submitSettle();
          await cs.page.goto(url);
          await cs.page.waitForLoadState('load');
          batch = { row: { ...rows[i], status: 'Successful' }, url };
        });
      }
      test.skip(!batch, `Human action required: no settled batch with a settlement report on ${ENV_NAME}: settle a batch first (Settle Credit; or name one in .env ${settleBatch.envName} and run with ADM_ALLOW_UAT_CHANGES=true), then download (sheet TD-16f)`);
      const { row } = batch!;
      test.info().annotations.push({ type: 'test data', description: `Batch ${row.batchNo} / TID ${row.tid} / MID ${row.mid} (${row.mobileUserId})` });
      const trxs = await cs.batchTransactions();
      const pageTotal = await cs.batchTotalAmount();
      // Kai Wen 28 Dec 2026: only "Successful" transactions count in the settlement total; "Voided" / "Reversed" ones are
      // listed in the batch but their amount is not counted (24 Dec: batch 000070, 1 Reversed 0.58, Total Amount 0.00)
      const amountOf = (t: Record<string, string>) => Number((t['Amount'] ?? '0').replace(/,/g, ''));
      const statusOf = (t: Record<string, string>) => (t['Status'] ?? '').trim();
      const counted = trxs.filter((t) => /^success/i.test(statusOf(t)));
      const excluded = trxs.filter((t) => !counted.includes(t));
      const sum = counted.reduce((a, t) => a + amountOf(t), 0);
      const excludedText = excluded.map((t) => `${t['Transaction ID'] ?? '?'} ${statusOf(t) || '(no status)'} ${amountOf(t).toFixed(2)}`).join(', ');
      await cs.captureScreen(`Batch ${row.batchNo}: ${trxs.length} transactions (${counted.length} Successful counted${excluded.length ? `; not counted: ${excludedText}` : ''}), Total Amount MYR${pageTotal}`);
      // a status that is neither Successful nor Voided / Reversed is not counted either, but recorded for review
      const otherStatus = excluded.filter((t) => !/void|revers/i.test(statusOf(t)));
      if (excluded.length) findings.push(`not counted in the total (only Successful): ${excludedText}`);
      if (otherStatus.length) findings.push(`statuses other than Successful / Voided / Reversed (not counted, check): ${otherStatus.map(statusOf).join(', ')}`);
      let texts: string[] = [];

      await test.step('1. Open the settled batch -> Download Settlement Report: a PDF', async () => {
        await expect(cs.downloadSettlementReport.first(), 'Download Settlement Report').toBeVisible();
        const rep = await cs.settlementReport();
        expect(rep.body.subarray(0, 5).toString('latin1'), 'a PDF').toBe('%PDF-');
        texts = pdfTexts(rep.body);
        findings.push(`file "${rep.file || '(no file name: opened inline)'}", sheet "receipt_${row.batchNo}.pdf"`);
        if (rep.file) expect.soft(rep.file, 'file name').toBe(`receipt_${row.batchNo}.pdf`);
      });

      await test.step('2. Layout and values as in the Receipt Registry RPT-01; totals = the batch', async () => {
        const reg = receiptRegistry()?.['RPT-01'];
        const all = texts.join(' | ').replace(/\s+:/g, ':');
        // static labels of RPT-01 (headings, "Label:") -> in the PDF
        const labels = (reg?.lines ?? []).map((l) => l.label.trim()).filter((l) => l && !/^Table columns/i.test(l));
        // a label written as a pattern ("Copyright © Fass Payment Solutions Sdn. … Page x of y"): each part between "…",
        // "Page x of y" = "Page <n>" and "of <n>"; "©" compared apart (recorded)
        const has = (l: string) => l.split('…').map((p) => p.trim()).filter(Boolean).every((p) => /^Page x of y$/i.test(p)
          ? /Page \d+/.test(all) && /of \d+/.test(all) : all.replace(/©\s*/g, '').includes(p.replace(/\s+:/g, ':').replace(/©\s*/g, '')));
        const missing = labels.filter((l) => !has(l));
        expect.soft(missing, 'RPT-01 labels in the PDF').toEqual([]);
        for (const l of labels.filter((x) => x.includes('©'))) if (!all.includes('©')) findings.push(`footer without "©" (sheet "${l}")`);
        // the batch's own values
        for (const [what, v] of [['Batch No.', row.batchNo], ['TID', row.tid], ['MID', row.mid]] as const) expect.soft(texts, `${what} ${v} in the report`).toContain(v);
        // TOTAL row: count and amount = the batch's transactions and Total Amount
        const t = texts.indexOf('TOTAL');
        const totalCount = Number(texts[t + 1]);
        const totalAmount = Number((texts[t + 2] ?? '').replace(/,/g, ''));
        expect.soft(totalCount, 'TOTAL count = Successful transactions in the batch (Voided / Reversed not counted)').toBe(counted.length);
        expect.soft(totalAmount, 'TOTAL amount = batch Total Amount').toBeCloseTo(pageTotal, 2);
        expect.soft(sum, 'batch Total Amount = sum of its Successful transactions (Voided / Reversed not counted)').toBeCloseTo(pageTotal, 2);
        // card numbers masked (no 13 - 19 digit run that is not an ID shown on the page)
        const ids = new Set([row.mid, row.tid, ...trxs.map((x) => x['Transaction ID'])]);
        expect.soft(texts.filter((s) => /^\d{13,19}$/.test(s) && !ids.has(s)), 'no full card number').toEqual([]);
        // the registry's table columns vs the report's headings: recorded
        const tables = (reg?.lines ?? []).filter((l) => /^Table columns/i.test(l.label)).map((l) => l.label.replace(/^Table columns:\s*/i, ''));
        findings.push(`RPT-01 tables (sheet): ${tables.join(' || ')}; report headings: ${texts.slice(texts.indexOf('Issuer'), texts.indexOf('MASTERCARD') > 0 ? texts.indexOf('MASTERCARD') : texts.indexOf('Issuer') + 8).join(' ')} / ${texts.slice(texts.indexOf('No.'), texts.indexOf('No.') + 8).join(' ')}`);
        findings.push(`TOTAL ${totalCount} / ${totalAmount.toFixed(2)}, batch ${counted.length} Successful of ${trxs.length} / ${pageTotal.toFixed(2)}`);
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // Sheet STL-009 (Tier R): Credit Settlement Summary opens on today; an older date (3+ days, the archive) lists its
  // batch. APH shows the archive only 22:00 - 06:00: outside it, the portal's message is recorded and the case skips.
  test(
    'Search an archived credit settlement batch (older date)',
    testCase({ id: 'TC-CS-014', module: MODULE, priority: 'Medium' }),
    async ({ creditSettlementPage: cs }) => {
      test.setTimeout(5 * 60_000);
      await test.step('1. Credit Settlement Summary: Date = today by default', async () => {
        await cs.open();
        await expect(cs.dateFilter, 'Date default').toHaveValue(portalToday());
      });
      let message = '';
      let found = '';
      await test.step('2. Older dates (3, 7, 14, 30 days back) -> Search: the archived batches are listed', async () => {
        for (const back of [3, 7, 14, 30]) {
          await cs.open();
          await cs.searchDate(portalDaysAgo(back));
          const rows = await cs.readRows();
          message = await cs.listMessageText();
          await cs.captureScreen(`${portalDaysAgo(back)}: ${rows.length} batches${message ? `, "${message}"` : ''}`);
          if (rows.length) { found = `${portalDaysAgo(back)}: ${rows.length} batch(es), first ${rows[0].batchNo} ${rows[0].status}`; break; }
          if (/Archive/i.test(message)) break;       // the archive is closed: the same for every older day
        }
      });
      test.info().annotations.push({ type: 'finding', description: found || `older date: "${message}" (${new Date().toTimeString().slice(0, 5)})` });
      test.skip(!found && /Archive/i.test(message), `Human action required: the archive opens only in its hours; portal says "${message}" (run between 22:00 and 06:00)`);
      // Kai Wen 14 Dec 2026: follow the portal - no batch on the older dates tried (APH 11 Dec) is recorded, not failed;
      // the search itself must not end on an error page.
      expect(await cs.isErrorPage(), 'older-date search: no error page').toBe(false);
      if (!found) test.info().annotations.push({ type: 'finding', description: `no batch listed ${[3, 7, 14, 30].map((d) => portalDaysAgo(d)).join(', ')}${message ? ` ("${message}")` : ''}` });
    }
  );
});
