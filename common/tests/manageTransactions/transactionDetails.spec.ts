import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { checkFormAgainstRegistry, fieldRegistry } from '../../utils/fieldRegistry';
import { pdfTexts, receiptIdsFor, receiptRegistry } from '../../utils/receiptRegistry';
import { humanAction, requireUatChanges, stopBeforeSaving, UAT_CHANGES_ALLOWED } from '../../utils/uatChanges';
import { voidTransactions } from '../../testdata/voidTransactions';
import type { TransactionRow, TransactionSummaryPage } from '../../pages/TransactionSummaryPage';
import type { TransactionDetailsPage } from '../../pages/TransactionDetailsPage';

// Manage Transactions > Transaction Details, receipts, Export to CSV, Void Payment page - SHARED: APH and Fassbayar.
// Sheet TXN-008 ... 015 (8 Dec 2026). TXN-008 ... 012 are READ ONLY. TXN-013 / 014 / 015 void a sale ONLY when
// ADM_ALLOW_UAT_CHANGES=true AND the sale is named in .env (testdata/voidTransactions.ts); their read-only steps always run.
// Test data (sheet TD-16 "approved card sale"): the newest transaction of today, else of yesterday (APH lists
// yesterday's sales in the day). None = Human action (a sale is needed). Expected labels come from THIS portal's
// workbook: Field Registry SCR-TXN-S04 / S05 and the Receipt Registry (local caches, git-ignored).
// Run only this submodule:  npx playwright test --grep @transaction-details

const MODULE = 'Manage Transactions';
// Tests that only one portal's sheet has (Kai Wen, 10 Dec 2026: Fassbayar TXN-016 / 017): skip on the other portal
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const NO_SALE = `Human action required: no transaction today or yesterday on ${ENV_NAME} (sheet TD-16: an approved card sale)`;
const ARCHIVED = 'Human action required: the transaction is archived; its details can only be viewed in the archive hours';

test.describe('Manage Transactions > Transaction Details', { tag: '@transaction-details' }, () => {

  test.beforeEach(async ({ loginPage, consolePage, transactionSummaryPage }) => {
    await loginAs({ loginPage, consolePage });
    await test.step('Open Manage Transactions > Transaction Summary', async () => {
      await transactionSummaryPage.open();
    });
  });

  test(
    'Transaction Details shows every section label',
    testCase({ id: 'TC-TRX-007', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const reg = fieldRegistry('SCR-TXN-S04');
      test.skip(!reg, `No Field Registry SCR-TXN-S04 for ${ENV_NAME} (workbook not on this PC)`);
      const t = await test.step('1. Open a transaction -> View Details', async () => transactionSummaryPage.openNewestDetails());
      test.skip(t.result === 'none', NO_SALE);
      test.skip(t.result === 'archive', ARCHIVED);
      test.info().annotations.push({ type: 'test data', description: `Transaction ${t.trxId} (${t.day}, ${t.row['Status'] ?? ''})` });

      await test.step('2. Every Field Registry row of SCR-TXN-S04 is on the page', async () => {
        // "Void Payment Now" only on voidable sales (sheet): checked only when the portal offers it
        const voidable = !!(await transactionDetailsPage.voidPageHref());
        const rows = reg!.rows.filter((r) => voidable || !/^Void Payment Now$/i.test(r.label));
        if (!voidable) test.info().annotations.push({ type: 'finding', description: `"Void Payment Now" not shown: transaction ${t.trxId} is ${t.row['Status'] ?? '?'} (not voidable)` });
        const bad = await checkFormAgainstRegistry(transactionDetailsPage.content, reg!, rows);
        await transactionDetailsPage.captureScreen(`Transaction Details - ${t.trxId}`);
        expect(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`),
          'Field Registry rows that differ from the page').toEqual([]);
      });
    }
  );

  test(
    'PAN is masked and expiry/cardholder data protected on Transaction Details',
    testCase({ id: 'TC-TRX-008', module: MODULE, priority: 'High' }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const t = await test.step('1. Open a card sale', async () => transactionSummaryPage.openNewestDetails());
      test.skip(t.result === 'none', NO_SALE);
      test.skip(t.result === 'archive', ARCHIVED);
      test.info().annotations.push({ type: 'test data', description: `Transaction ${t.trxId} (${t.day}, ${t.row['Verification Method'] ?? ''})` });

      await test.step('2. PAN, Expiry Date, Card Holder Name values', async () => {
        const labels = (fieldRegistry('SCR-TXN-S04')?.rows ?? []).map((r) => r.label);
        const v = await transactionDetailsPage.values(labels.length ? labels
          : ['Card Holder Name', 'Issuer / Card Application', 'Primary Account No.(PAN)', 'PAN Sequence', 'Expiry Date', 'Receipt Details']);
        await transactionDetailsPage.captureScreen(`Customer Details - ${t.trxId}`);
        const pan = v['Primary Account No.(PAN)'] ?? '';
        // first 6 / last 4 at most, the rest masked
        const m = pan.replace(/\s/g, '').match(/^(\d*)[*Xx#•]+(\d*)$/);
        if (pan) {
          expect(m, `PAN "${pan.replace(/\d(?=\d{4})/g, '#')}" is masked`).not.toBeNull();
          expect(m![1].length, 'PAN: digits shown before the mask (max 6)').toBeLessThanOrEqual(6);
          expect(m![2].length, 'PAN: digits shown after the mask (max 4)').toBeLessThanOrEqual(4);
        }
        // expiry / cardholder: "per PCI policy (confirm)" (sheet): recorded, not judged; the value itself is not logged
        const expiry = v['Expiry Date'] ?? '';
        const holder = v['Card Holder Name'] ?? '';
        test.info().annotations.push({ type: 'finding', description: `Transaction ${t.trxId}: PAN ${pan ? `"${pan.replace(/\d(?=\d{4})/g, (d, i) => (i < 6 ? d : '#'))}"` : 'blank'}; ` +
          `Expiry Date ${expiry ? (/\d/.test(expiry) ? 'SHOWN with digits' : `"${expiry}"`) : 'blank'}; ` +
          `Card Holder Name ${holder ? `shown (${holder.length} characters)` : 'blank'} - sheet: expiry / cardholder per PCI policy (to confirm)` });
      });

      await test.step('3. No full card number in the page source', async () => {
        expect(await transactionDetailsPage.fullCardNumbersInSource(), 'full card numbers in the page source').toEqual([]);
      });
    }
  );

  test(
    'Receipts (PDF) match the Receipt Registry',
    testCase({ id: 'TC-TRX-009', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const registry = receiptRegistry();
      test.skip(!registry, `No Receipt Registry for ${ENV_NAME} (workbook not on this PC)`);
      const t = await test.step('1. Open Transaction Details', async () => transactionSummaryPage.openNewestDetails());
      test.skip(t.result === 'none', NO_SALE);
      test.skip(t.result === 'archive', ARCHIVED);

      const labels = (fieldRegistry('SCR-TXN-S04')?.rows ?? []).map((r) => r.label).concat('Payment Type');
      const v = await transactionDetailsPage.values(labels);
      const ids = receiptIdsFor({ status: v['Payment Status'] ?? '', paymentType: v['Payment Type'] ?? '', verification: t.row['Verification Method'] ?? '' });
      test.skip(!ids, `Human action required: receipt type of transaction ${t.trxId} not mapped (payment type "${v['Payment Type']}", ` +
        `verification "${t.row['Verification Method']}", status "${v['Payment Status']}")`);
      test.info().annotations.push({ type: 'test data', description: `Transaction ${t.trxId} (${t.day}): ${ids!.join(' / ')} (${registry![ids![0]]?.receipt ?? '?'})` });
      const findings: string[] = [];

      for (const [i, copy] of (['Merchant', 'Customer'] as const).entries()) {
        const rcp = registry![ids![i]];
        await test.step(`2. ${copy} Receipt (PDF) vs Receipt Registry ${ids![i]}`, async () => {
          expect(rcp, `Receipt Registry has ${ids![i]}`).toBeTruthy();
          const { file, pdf } = await transactionDetailsPage.downloadReceipt(copy);
          expect(pdf.subarray(0, 5).toString('latin1'), `${file} is a PDF`).toBe('%PDF-');
          const texts = pdfTexts(pdf);
          const all = ` ${texts.join(' ')} `.replace(/\s+/g, ' ');
          const missing: string[] = [];
          // every label / static line (a line with two labels, "MID: TID:", is checked label by label)
          for (const line of rcp.lines.filter((l) => l.label)) {
            for (const piece of line.label.split(/(?<=:)\s+(?=\S)/)) {
              if (all.includes(` ${piece.trim()}`) || all.includes(piece.trim())) continue;
              const alt = (line.fasspay.match(/"([^"]+)"/) ?? [])[1];   // Fasspay Bayar template wording
              if (alt && all.includes(alt)) { findings.push(`${ids![i]} line ${line.line}: Fasspay template wording "${alt}"`); continue; }
              missing.push(`line ${line.line} "${piece}"`);
            }
          }
          // values = Transaction Details
          const amount = (v['Amount'] ?? '').replace(/[^\d.]/g, '');
          const want: Record<string, string> = { Amount: amount, 'Approval Code': v['Approval Code'] ?? '', TID: v['TID'] ?? '', 'Batch No.': v['Batch No.'] ?? '', 'Invoice No.': v['Invoice No.'] ?? '' };
          for (const [k, val] of Object.entries(want)) if (val && !all.includes(val)) missing.push(`value ${k} "${val}"`);
          // PAN first 6 / last 4 at most; expiry "**/**" or N/A
          const pans = texts.filter((s) => /^\d*[*Xx#]{3,}\d*$/.test(s.replace(/\s/g, '')));
          for (const p of pans) {
            const m = p.replace(/\s/g, '').match(/^(\d*)[*Xx#]+(\d*)$/)!;
            if (m[1].length > 6 || m[2].length > 4) missing.push(`PAN not masked to first 6 / last 4 (${m[1].length} + ${m[2].length} digits shown)`);
          }
          if (texts.some((s) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(s))) missing.push('EXP DATE shown with digits (registry: "**/**" or N/A)');
          await transactionDetailsPage.captureScreen(`${copy} Receipt ${file}: ${texts.length} text lines, ${missing.length} differences`);
          expect(missing, `${copy} Receipt (${ids![i]}) differences from the Receipt Registry`).toEqual([]);
        });
      }
      if (findings.length) test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
      // The sheet wants EVERY receipt type (TD-16g: one sale per RCP ID, incl. CDCVM): only this one is on UAT today
      const others = Object.keys(registry!).filter((k) => /^RCP-/.test(k) && !ids!.includes(k));
      test.skip(true, `Human action required: ${ids!.join(' / ')} checked on ${t.trxId} (pass); the other receipt types ` +
        `(${others.join(', ')}) need TD-16g sales (one per receipt type, incl. contactless CDCVM, and a voided sale)`);
    }
  );

  test(
    "Export CSV of today's transactions",
    testCase({ id: 'TC-TRX-010', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage }) => {
      const total = (await transactionSummaryPage.rows.count()) ? await transactionSummaryPage.getTotalRecords() : 0;
      test.skip(!total, `Human action required: no transaction today on ${ENV_NAME}, so Export to CSV is not shown (QA Lead 22 Nov: export is today only)`);

      const csv = await test.step("1. List today's transactions -> Export to CSV", async () => transactionSummaryPage.exportCsv());
      const lines = csv.text.split(/\r?\n/).filter((l) => l.trim());
      const split = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').trim());
      const header = split(lines[0]);
      const rows = lines.slice(1).map(split);
      await transactionSummaryPage.captureScreen(`Export to CSV: ${csv.file}, ${rows.length} rows, Total Records ${total}`);

      await test.step('2. CSV has all rows for today', async () => {
        expect(rows.length, `rows in ${csv.file} = Total Records`).toBe(total);
      });

      // Follows the portal (Kai Wen 18 Dec 2026, TC-APH-BP-TXN-011): the APH CSV has "Is Settled" but NO settlement date
      // column. Then every "Is Settled" must be Yes / No and the missing column is a finding; when a settlement date
      // column is there, IsSettled = Yes only with a settlement date (the sheet's rule) is still checked.
      await test.step('3. IsSettled = Yes only for settled sales with a settlement date', async () => {
        const settled = header.findIndex((h) => /is\s*settled/i.test(h));
        const date = header.findIndex((h) => /settle\w*\s*date/i.test(h));
        const txnId = header.findIndex((h) => /transaction id/i.test(h));
        expect(settled >= 0, `the CSV has an "Is Settled" column (header: ${header.join(' | ')})`).toBe(true);
        if (date < 0) {
          const bad = rows.filter((r) => !/^(y(es)?|no?)$/i.test(r[settled] ?? ''))
            .map((r) => `row ${r[txnId] ?? '?'}: Is Settled "${r[settled] ?? ''}"`);
          const yes = rows.filter((r) => /^y(es)?$/i.test(r[settled] ?? '')).length;
          test.info().annotations.push({ type: 'finding', description: `The CSV has no Settlement Date column, so "IsSettled = Yes only with a settlement date" cannot be checked; Is Settled checked as Yes / No only (${yes} Yes, ${rows.length - yes} No)` });
          expect(bad, 'rows whose Is Settled is not Yes / No').toEqual([]);
          return;
        }
        const bad = rows.filter((r) => /^y(es)?$/i.test(r[settled] ?? '') !== !!(r[date] ?? '').trim())
          .map((r) => `row ${r[txnId] ?? '?'}: IsSettled "${r[settled]}", settlement date "${r[date]}"`);
        expect(bad, 'rows whose IsSettled does not match the settlement date').toEqual([]);
      });
    }
  );

  test(
    'Void Payment page shows Review & Confirm for the sale',
    testCase({ id: 'TC-TRX-011', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const reg = fieldRegistry('SCR-TXN-S05');
      test.skip(!reg, `No Field Registry SCR-TXN-S05 for ${ENV_NAME} (workbook not on this PC)`);
      const t = await test.step('Open an approved sale -> View Details', async () => transactionSummaryPage.openNewestDetails());
      test.skip(t.result === 'none', NO_SALE);
      test.skip(t.result === 'archive', ARCHIVED);
      test.skip(!(await transactionDetailsPage.voidPageHref()),
        `Human action required: transaction ${t.trxId} (${t.row['Status'] ?? '?'}) has no "Void Payment Now" (sheet TD-16: an approved card sale)`);
      // every Details label (Field Registry SCR-TXN-S04), so each value stops at the next label
      const detailLabels = (fieldRegistry('SCR-TXN-S04')?.rows ?? []).map((r) => r.label).concat('QR Type');
      const details = await transactionDetailsPage.values(detailLabels);
      test.info().annotations.push({ type: 'test data', description: `Transaction ${t.trxId} (${t.day}, ${details['Payment Status']})` });
      // the report keeps ONE finding per test: all remarks go in one annotation at the end
      const findings: string[] = [];

      await test.step('1. Void Payment Now -> Void Payment, Review & Confirm (Submit NOT pressed)', async () => {
        await transactionDetailsPage.openVoidReview();
        await transactionDetailsPage.captureScreen(`Void Payment - Review & Confirm of ${t.trxId} (not submitted)`);
      });

      await test.step('2. Steps, sale details and Submit (Field Registry SCR-TXN-S05)', async () => {
        // A "Message" row such as "Void Payment (Review & Confirm)" names the screen state, not one text: the page shows
        // the heading "Void Payment" and the current step "Review & Confirm" apart (APH 8 Dec 2026) -> both checked
        const states = reg!.rows.filter((r) => /message/i.test(r.type) && /^(.+?)\s*\((.+)\)$/.test(r.label));
        for (const r of states) {
          const [, heading, step] = r.label.match(/^(.+?)\s*\((.+)\)$/)!;
          await expect(transactionDetailsPage.voidPage.getByText(heading, { exact: true }).first(), `${r.fieldId}: "${heading}"`).toBeVisible();
          await expect(transactionDetailsPage.voidPage.getByText(step, { exact: true }).first(), `${r.fieldId}: step "${step}"`).toBeVisible();
          findings.push(`${r.fieldId} "${r.label}": shown as heading "${heading}" + step "${step}" (not one text)`);
        }
        const bad = await checkFormAgainstRegistry(transactionDetailsPage.voidPage, reg!, reg!.rows.filter((r) => !states.includes(r)));
        expect(bad.map((b) => `${b.fieldId} ${b.label}: ${b.what} - sheet "${b.expected}", portal "${b.actual}"`),
          'Field Registry rows that differ from the page').toEqual([]);
      });

      await test.step('3. The sale details are those of the transaction', async () => {
        const labels = reg!.rows.filter((r) => /label/i.test(r.type)).map((r) => r.label);
        const page = await transactionDetailsPage.values([...labels, 'Submit'], transactionDetailsPage.voidPage);
        const num = (s = '') => s.replace(/[^\d.]/g, '');
        expect(page['Transaction ID'], 'Transaction ID').toBe(t.trxId);
        expect(page['Approval Code'], 'Approval Code').toBe(details['Approval Code']);
        expect(page['Batch No.'], 'Batch No.').toBe(details['Batch No.']);
        expect(Number(num(page['Amount'])), 'Amount').toBe(Number(num(details['Amount'])));
        expect(Number(num(page['Invoice No.'])), 'Invoice No.').toBe(Number(num(details['Invoice No.'])));
        // same values, other format than Transaction Details: remarks
        const notes: string[] = [];
        if (page['Invoice No.'] !== details['Invoice No.']) notes.push(`Invoice No. "${page['Invoice No.']}" (details "${details['Invoice No.']}")`);
        if (page['Amount'] !== details['Amount']) notes.push(`Amount "${page['Amount']}" (details "${details['Amount']}")`);
        notes.push(`Transaction Date / Time "${page['Transaction Date / Time']}" (list "${t.row['Date/ Time'] ?? ''}")`);
        findings.push(`Void Payment page of ${t.trxId} (not submitted): ${notes.join('; ')}`);
      });
      test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
    }
  );

  // ===================== Void (sheet TXN-013 / 014 / 015, 8 Dec 2026) =====================
  // A void CANNOT be undone: only a sale named in .env (common/testdata/voidTransactions.ts) is ever voided, and only
  // with ADM_ALLOW_UAT_CHANGES=true. The read-only checks (who is offered "Void Payment Now", the direct void URL)
  // run on today's and yesterday's sales.

  test(
    'Void a transaction with status Approved',
    testCase({ id: 'TC-TRX-012', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      requireUatChanges('voids an Approved sale named in .env; a void cannot be undone');
      const trxId = voidTransactions.card;
      test.skip(!trxId, `Human action required: make an Approved card sale for this test (sheet TD-16a) and name it in .env ${voidTransactions.envNames.card}`);
      test.info().annotations.push({ type: 'test data', description: `Sale to void: ${trxId} (${voidTransactions.envNames.card})` });
      const voided = await voidSale(transactionSummaryPage, transactionDetailsPage, trxId, false);

      await test.step('Void receipt available', async () => {
        const { file, pdf } = await transactionDetailsPage.downloadReceipt('Merchant');
        expect(pdfTexts(pdf).join(' '), `${file}: a VOID receipt`).toMatch(/VOID/i);
      });
      await test.step('Audit entry written (Administrator > Audit Trail)', async () => {
        await transactionDetailsPage.page.goto('/admin/auditTrail');
        await transactionDetailsPage.page.waitForLoadState('load');
        const text = (await transactionDetailsPage.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        await transactionDetailsPage.captureScreen(`Audit Trail after the void of ${trxId}`);
        expect.soft(text.includes(trxId) || text.includes(voided.itemId), `Audit Trail lists the void of ${trxId}`).toBe(true);
      });
    }
  );

  test(
    'Void not offered or refused for any status other than Approved; no double void',
    testCase({ id: 'TC-TRX-013', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const findings: string[] = [];
      const notRun: string[] = [];
      const nonApproved: { trxId: string; status: string; itemId: string }[] = [];

      await test.step("1. Each status of today's / yesterday's sales: Void Payment Now only for Approved", async () => {
        const rows = await transactionSummaryPage.rowsOfTodayAndYesterday();
        // one sale per status; a refunded sale counts as "Refunded" (APH column Refunded = Y)
        const byStatus = new Map<string, TransactionRow>();
        for (const r of rows) {
          const status = /^y/i.test(r['Refunded'] ?? '') ? 'Refunded' : (r['Status'] ?? '');
          if (status && !byStatus.has(status)) byStatus.set(status, r);
        }
        const bad: string[] = [];
        for (const [status, r] of byStatus) {
          const trxId = trxIdOf(r);
          const opened = await transactionSummaryPage.openDetailsOf(trxId);
          if (opened !== 'details') { findings.push(`${status} ${trxId}: details not opened (${opened})`); continue; }
          const offered = !!(await transactionDetailsPage.voidPageHref());
          await transactionDetailsPage.captureScreen(`${status} sale ${trxId}: Void Payment Now ${offered ? 'shown' : 'not shown'}`);
          findings.push(`${status} ${trxId}: Void Payment Now ${offered ? 'shown' : 'not shown'}`);
          if (offered !== (status === 'Approved')) bad.push(`${status} ${trxId}: Void Payment Now ${offered ? 'shown' : 'NOT shown'}`);
          if (status !== 'Approved') nonApproved.push({ trxId, status, itemId: transactionDetailsPage.itemId() });
        }
        const missing = ['Approved', 'Settled', 'Voided', 'Declined', 'Refunded'].filter((s) => !byStatus.has(s));
        if (missing.length) notRun.push(`no ${missing.join(' / ')} sale today or yesterday (sheet TD-16b)`);
        expect(bad, 'Void Payment Now shown for a status other than Approved, or missing on Approved').toEqual([]);
      });

      await test.step('2. Void URL opened directly for a sale that is not Approved: refused (Submit NOT pressed)', async () => {
        const target = nonApproved.find((s) => s.itemId);
        if (!target) { notRun.push('step 2: no sale other than Approved to open the void URL for'); return; }
        const res = await transactionDetailsPage.openVoidUrl(target.itemId);
        await transactionDetailsPage.captureScreen(`Void URL of ${target.status} sale ${target.trxId}: ${res.result}`);
        findings.push(`Step 2 (${target.status} ${target.trxId}): ${res.result} "${res.text.slice(0, 120)}"`);
        expect(res.result, `void URL of the ${target.status} sale ${target.trxId} is refused`).toBe('refused');
      });

      await test.step('3. Submit clicked twice quickly on an Approved sale: one void only', async () => {
        const trxId = voidTransactions.doubleClick;
        if (!UAT_CHANGES_ALLOWED || !trxId) {
          notRun.push(`step 3: voids a sale (needs ADM_ALLOW_UAT_CHANGES=true and an Approved sale named in .env ${voidTransactions.envNames.doubleClick})`);
          return;
        }
        await voidSale(transactionSummaryPage, transactionDetailsPage, trxId, true);
        await transactionDetailsPage.page.goto('/admin/auditTrail');
        const text = (await transactionDetailsPage.page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        const count = text.split(trxId).length - 1;
        await transactionDetailsPage.captureScreen(`Audit Trail: ${trxId} listed ${count} time(s)`);
        expect.soft(count, `Audit Trail entries of ${trxId} (one void only)`).toBeLessThanOrEqual(1);
      });

      if (findings.length) test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
      test.skip(notRun.length > 0, `Human action required: ${notRun.join('; ')}`);
    }
  );

  test(
    'Void a QR wallet sale; non-voidable wallet types are refused',
    testCase({ id: 'TC-TRX-014', module: MODULE, priority: 'Medium' }),
    async ({ transactionSummaryPage, transactionDetailsPage }) => {
      const findings: string[] = [];
      const notRun: string[] = [];

      await test.step('1. Void an Approved DuitNow / Fasspay QR sale', async () => {
        const trxId = voidTransactions.qr;
        if (!UAT_CHANGES_ALLOWED || !trxId) {
          notRun.push(`step 1: voids a QR sale (needs ADM_ALLOW_UAT_CHANGES=true and a DuitNow / Fasspay QR sale named in .env ${voidTransactions.envNames.qr}, sheet TD-16c)`);
          return;
        }
        await voidSale(transactionSummaryPage, transactionDetailsPage, trxId, false);
      });

      await test.step('2. Non-voidable wallet sales (Maybank QR, WeChat Pay CN, ShopeePay): no void offered', async () => {
        const rows = (await transactionSummaryPage.rowsOfTodayAndYesterday())
          .filter((r) => /qr/i.test(r['Verification Method'] ?? '') && r['Status'] === 'Approved');
        const labels = (fieldRegistry('SCR-TXN-S04')?.rows ?? []).map((x) => x.label).concat('QR Type');
        const seen: string[] = [];
        for (const r of rows.slice(0, 10)) {
          const trxId = trxIdOf(r);
          if ((await transactionSummaryPage.openDetailsOf(trxId)) !== 'details') continue;
          const v = await transactionDetailsPage.values(labels);
          const wallet = `${v['Issuer / Card Application'] ?? ''} ${v['QR Type'] ?? ''}`.trim();
          seen.push(`${trxId} ${wallet || '?'}`);
          if (!/maybank|wechat|shopee/i.test(wallet)) continue;
          const offered = !!(await transactionDetailsPage.voidPageHref());
          await transactionDetailsPage.captureScreen(`${wallet} sale ${trxId}: Void Payment Now ${offered ? 'shown' : 'not shown'}`);
          // shown: the refusal could still come at Submit, which is NOT pressed (it voids when not refused)
          findings.push(offered ? `${wallet} ${trxId}: Void Payment Now SHOWN (refusal at Submit not tried: it would void if not refused)`
            : `${wallet} ${trxId}: no Void Payment Now`);
        }
        findings.push(`QR sales today / yesterday: ${seen.join(', ') || 'none'}`);
        if (!seen.some((s) => /maybank|wechat|shopee/i.test(s))) notRun.push('step 2: no Maybank QR / WeChat Pay CN / ShopeePay sale today or yesterday');
      });

      if (findings.length) test.info().annotations.push({ type: 'finding', description: findings.join('; ') });
      test.skip(notRun.length > 0, `Human action required: ${notRun.join('; ')}`);
    }
  );

  // Sheet TXN-020 (Tier F, HAR): a void that the host declines or times out leaves the sale unchanged. Needs the TD-17
  // host simulator set to decline: a tester's job (listed as Human action, 8 Dec 2026)
  test(
    'Void with host decline or timeout leaves the sale unchanged',
    testCase({ id: 'TC-TRX-017', module: MODULE, priority: 'Medium' }),
    async () => { humanAction('void while the TD-17 host simulator declines / times out: failure message, sale not Voided (sheet TXN-020: HAR, N/A in the sheet)'); }
  );

  // Fassbayar sheet TXN-016 (Tier R, HAR, Feature 016; Kai Wen 10 Dec 2026: keep N/A in the sheet, listed as Human action
  // in the report): voiding a sale that earned AEON360 / Superks points withdraws the points once; checked in the partner
  // log / points balance, which this framework cannot see. Needs an AEON360 sale with points (device) and a void (UAT changes).
  test(
    'Portal void withdraws AEON360 points',
    testCase({ id: 'TC-TRX-020', module: MODULE, priority: 'Medium' }),
    async () => {
      inThisSheet('TC-TRX-020');
      humanAction('AEON360 sale that earned Superks points (device), void it from the portal, then check the partner log / points balance: points withdrawn once; a failed withdrawal does not block the void (sheet TXN-016: HAR, N/A in the sheet)');
    }
  );

  // Fassbayar sheet TXN-017 (Tier F, HAR, SCR-CMP-S18 pop-ups; Kai Wen 10 Dec 2026: keep N/A, listed as Human action):
  // the company's Bypass Confirm Void / Bypass Void settings change the void steps on the merchant side (device / Merchant
  // Portal), and switching them changes a company's settings: a tester's job.
  test(
    'Bypass Confirm Void / Bypass Void settings change the void steps',
    testCase({ id: 'TC-TRX-021', module: MODULE, priority: 'Low' }),
    async () => {
      inThisSheet('TC-TRX-021');
      humanAction('void with Bypass Confirm Void / Bypass Void off, then on (company settings): the extra confirmation / login step shows only when bypass is off; merchant-side void flow (sheet TXN-017: HAR, N/A in the sheet)');
    }
  );
});

// Transaction ID of a listed row ("Transaction ID" on APH, "Transaction ID (Business Name)" on Fassbayar)
function trxIdOf(r: TransactionRow): string {
  return (r[Object.keys(r).find((h) => h.startsWith('Transaction ID')) ?? ''] ?? '').split(/\s+/)[0];
}

// Void ONE named sale (TXN-013 / 014 / 015): details -> must be Approved -> Void Payment Now -> Review & Confirm ->
// Submit (submitVoid() refuses without ADM_ALLOW_UAT_CHANGES=true) -> Transaction Details shows Voided.
async function voidSale(list: TransactionSummaryPage, details: TransactionDetailsPage, trxId: string, twice: boolean): Promise<{ itemId: string }> {
  return test.step(`Void ${trxId}${twice ? ' (Submit clicked twice quickly)' : ''}`, async () => {
    expect(await list.openDetailsOf(trxId), `details of ${trxId} open (not archived)`).toBe('details');
    const detailsUrl = details.page.url();
    const itemId = details.itemId();
    const status = (await details.values(['Payment Status', 'Amount']))['Payment Status'];
    test.skip(status !== 'Approved', `Human action required: ${trxId} is "${status}", not Approved: name a new Approved sale in .env`);
    await details.openVoidReview();
    await details.captureScreen(`Void Payment - Review & Confirm of ${trxId}`);
    await stopBeforeSaving(details, `Void Submit of ${trxId} (a void cannot be undone)`);
    const after = await details.submitVoid(twice);
    await details.captureScreen(`After Submit: ${after.slice(0, 80)}`);
    await details.page.goto(detailsUrl);
    await details.page.waitForLoadState('load');
    expect((await details.values(['Payment Status', 'Amount']))['Payment Status'], `${trxId} status after the void`).toMatch(/Void/i);
    await details.captureScreen(`${trxId} after the void`);
    return { itemId };
  });
}
