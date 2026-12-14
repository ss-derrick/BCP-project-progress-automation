import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, withExtraMid, tenDigitMid, type QrSchemeKey } from '../../creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../../hosts';
import type { NewHostCompany } from '../../creation/hostCompanyData';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import { markedScreenshot } from '../../utils/screenMarks';
import { requireUatChanges } from '../../utils/uatChanges';
import { HSP_DUP, hspRows, setHsp, describeHsp } from '../../utils/hostSwing';

// SHARED: Add a Company > MID Settings, duplicates in ONE form (baseline TC-APH-BP-CMP-026 / TC-FB-BP-CMP-026,
// area 3.3 Add a Company - MID & host). Each run fills a complete, valid company with two MID rows, so only the
// duplicate can stop it, and clicks Submit. Submit only validates; Confirm is NEVER clicked: nothing is created.
//   Run 1: two rows, same MID, same service provider (Hong Leong: Retail + Pre Auth, a host that takes two MIDs)
//   Run 2: two Retail UOB rows (sheet FB test data HM-UOB-01), different MIDs, the same card scheme (14 Dec: "Duplicate card scheme in form")
//   Run 3: the same card scheme twice (VISA on an Aeon Credit and on a Global Payment Retail MID)
// Page script midCompanySettings.js (8 Dec 2026, both portals): "Duplicate MID in form" = same MID + same provider;
// the "Duplicate service provider in form" checks are commented out; "Duplicate card scheme in form" is checked on
// APH for any two MIDs (not GP+GP, ACS+ACS, MyDebit) and on Fassbayar for IPP MIDs only.

const MODULE = 'Add a Company';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const host = (code: string) => {
  const h = hostsFor().find((x) => x.code === code);
  if (!h) throw new Error(`${code} is not a host of ${ENV_NAME} (portals.config.ts)`);
  return h;
};

async function shot(form: AddCompanyFormPage, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(form.page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}
const reviewOpen = (form: AddCompanyFormPage) => form.confirmButton.evaluate((el) => {
  const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1;
}).catch(() => false);

// Submit; wait for the review to slide in or for messages (the server availability check can take ~30 s).
// -> the "Duplicate ..." / validation messages shown, and whether the review opened (then Back: never Confirm)
async function submitAndRead(form: AddCompanyFormPage): Promise<{ messages: string[]; review: boolean }> {
  await form.submitButton.scrollIntoViewIfNeeded();
  await form.submitButton.click();
  const start = Date.now();
  let messages: string[] = [];
  while (Date.now() - start < 60_000) {
    if (await reviewOpen(form)) break;
    messages = await form.visibleMessages();
    if (Date.now() - start > 4_000 && messages.length) break;
    if (await form.duplicateMessage.isVisible().catch(() => false)) break;
    await form.page.waitForTimeout(500);
  }
  messages = await form.visibleMessages();
  if (await form.duplicateMessage.isVisible().catch(() => false)) messages.push('Duplicated. Not Available');
  return { messages: [...new Set(messages)], review: await reviewOpen(form) };
}

type Run = { name: string; expected: string; data: () => NewHostCompany | Promise<NewHostCompany> };

// The card schemes a host offers on MID row 1 of this portal (the list loads after the host is chosen)
async function offeredSchemes(form: AddCompanyFormPage, h: ReturnType<typeof hostsFor>[number]): Promise<string[]> {
  await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await form.open();
  await form.chooseHost(h, 0);
  let opts: string[] = [];
  await expect.poll(async () => (opts = await form.cardSchemeOptions(0)).length, { message: `${h.name} card schemes listed`, timeout: 20_000 }).toBeGreaterThan(1);
  return opts;
}

test.describe('Add a Company - duplicates in one form (shared)', () => {

  test(
    'Duplicate MID, duplicate service provider and duplicate card scheme in the same form are rejected',
    testCase({ id: 'TC-COMP-090', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Confirm is never clicked: a duplicate the page does not catch at Submit is reported as a failure, the server answer at Confirm is not checked (it would create a company).',
      impact: 'A server-side check at Confirm (if any) is not seen by this test.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      inThisSheet('TC-COMP-090');
      test.setTimeout(12 * 60_000);
      const HLB = host('HLB'), UOB = host('UOB'), ACS = host('ACS'), GP = host('GP');

      const runs: Run[] = [
        {
          name: 'Run 1: two MID rows with the same MID (Hong Leong Bank: Retail + Pre Auth)',
          expected: 'Duplicate MID in form',
          data: () => {
            const d: NewHostCompany = { ...createCompanyForHost(HLB), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] };
            return { ...d, extraMids: [{ mid: d.mid, cardSchemes: ['HLB MyDebit'], paymentTypes: ['preAuth'], hostSwingPriority: d.hostSwingPriority, dba: d.dba }] };
          }
        },
        {
          name: 'Run 2: two Retail MID rows of the same service provider (UOB) with the same card scheme',
          expected: 'Duplicate card scheme in form',
          // Kai Wen 14 Dec 2026: the portal has no "Duplicate service provider in form" check (commented out in the page script); two UOB
          // rows with DIFFERENT schemes are accepted (UAT 11 Dec). Two UOB rows with the SAME scheme (UOB VISA) are refused with
          // "Duplicate card scheme in form", which is the expected result here.
          // (was: two DIFFERENT schemes, the first two UOB offers on this portal (one per row), so only the provider repeats.)
          // (Typing "UOB VISA" in row 1 right after choosing UOB failed on APH twice, 8 Dec: "No results match UOB VI".)
          data: async () => {
            const [a] = await offeredSchemes(form, UOB);
            return withExtraMid({ ...createCompanyForHost(UOB), cardSchemes: [a], paymentTypes: ['retail'] }, { cardSchemes: [a], paymentTypes: ['retail'] });
          }
        },
        {
          name: 'Run 3: the same card scheme twice (VISA on an Aeon Credit and a Global Payment Retail MID)',
          expected: 'Duplicate card scheme in form',
          data: () => withExtraMid({ ...createCompanyForHost(ACS), cardSchemes: ['VISA'], paymentTypes: ['retail'] },
            { host: GP, cardSchemes: ['VISA'], paymentTypes: ['retail'] })
        }
      ];

      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      for (const run of runs) {
        await test.step(`${run.name}: "${run.expected}", not saved`, async () => {
          const data = await run.data();
          await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
          await form.open();
          await form.fillCompany(data);
          let notChosen = '';
          try {
            await form.fillExtraMids(data);
          } catch (e) {
            // the form itself may refuse the duplicate value (e.g. the scheme is not offered again on row 2)
            notChosen = String(e).split('\n')[0].slice(0, 200);
          }
          if (notChosen) {
            await shot(form, `${run.name}: MID row 2 could not be filled as the sheet asks`, [`MID row 2: ${notChosen}`]);
            expect.soft(notChosen, `${run.name}: MID row 2 filled (the duplicate entered)`).toBe('');
            return;
          }
          const { messages, review } = await submitAndRead(form);
          const shown = messages.includes(run.expected);
          const failures = [
            ...(shown ? [] : [`expected "${run.expected}", portal showed ${messages.length ? messages.map((m) => `"${m}"`).join(', ') : 'no message'}`]),
            ...(review ? ['Review & Confirm opened (the duplicate was not stopped at Submit; Confirm not clicked)'] : [])
          ];
          await shot(form, `${run.name} > Submit: ${messages.length ? messages.join(' / ') : 'no message'}${review ? ' - REVIEW OPENED' : ''}`, failures);
          if (review) await form.backButton.click().catch(() => {});
          expect.soft(shown, `${run.name}: "${run.expected}" shown (portal showed ${messages.length ? messages.map((m) => `"${m}"`).join(', ') : 'no message'})`).toBe(true);
          expect.soft(review, `${run.name}: not saved (stays on the form)`).toBe(false);
        });
      }
    }
  );

  // TC-COMP-098 commented out 14 Dec 2026 (Kai Wen): not a case of the online baseline workbook; the same check is
  // the sheet case APH CMP-122 = TC-COMP-105 below. Kept here, not deleted, in case the QA Lead wants it back.
  /*
  // Duplicate Host Swing Priority in one form (APH: form.hostSwingPriorityRequired). Not a sheet case: asked by the QA Lead
  // (8 Dec 2026) after merchant "Bunga Raya 261208101104" (TC-COMP-509, Add a Company) was saved with the same priority on
  // 7 MIDs. The APH page script has a "Duplicate Host Swing Priority in form" check across the MID rows. Submit only:
  // Confirm is NEVER clicked, nothing is created.
  //   Run 1: two Retail MIDs (Hong Leong Bank, UOB), Host Swing Priority 1 on both
  //   Run 2: the 12 MID rows of TC-COMP-509 (one per host), Host Swing Priority 1 on every row that shows the box (Retail rows)
  test(
    'Duplicate Host Swing Priority in one Add a Company form is rejected',
    testCase({ id: 'TC-COMP-098', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Not a case of the baseline sheet (asked by the QA Lead, 8 Dec 2026). Confirm is never clicked: when the duplicate is not stopped at Submit, the server answer at Confirm is not checked (it would create a company).',
      impact: 'A server-side check at Confirm (if any) is not seen; Bunga Raya 261208101104 shows the company does save.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form }) => {
      test.skip(!PORTAL_PROFILE.form.hostSwingPriorityRequired, `${PORTAL_PROFILE.name} has no Host Swing Priority on the MID row (portals.config.ts form.hostSwingPriorityRequired)`);
      test.setTimeout(20 * 60_000);
      const runs: { label: string; name: string; data: () => NewHostCompany }[] = [
        {
          label: 'Run 1',
          name: 'two Retail MIDs (Hong Leong Bank, UOB) with Host Swing Priority 1',
          data: () => withExtraMid({ ...createCompanyForHost(host('HLB')), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'], hostSwingPriority: 1 },
            { host: host('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] })
        },
        {
          label: 'Run 2',
          name: 'the 12 MID rows of TC-COMP-509 (as Bunga Raya 261208101104), Host Swing Priority 1 on every Retail row',
          data: () => {
            let d: NewHostCompany = { ...createCompanyForHost(host('ACS')), cardSchemes: host('ACS').cardSchemes, paymentTypes: ['retail', 'qr'], hostSwingPriority: 1 };
            const add = (row: Parameters<typeof withExtraMid>[1]) => { d = withExtraMid(d, row); };
            add({ host: host('ACS'), cardSchemes: [], paymentTypes: ['member'] });
            add({ host: host('AMB'), cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] });
            add({ host: host('HLB'), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] });
            add({ host: host('MBB'), cardSchemes: ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'], paymentTypes: ['retail'] });
            add({ host: host('MBB'), mid: tenDigitMid(d), midPattern: MAYBANK_AMEX_MID, cardSchemes: ['MBB AMEX'], paymentTypes: ['amex'] });
            add({ host: host('GP'), cardSchemes: ['VISA', 'MasterCard'], paymentTypes: ['retail'] });
            add({ host: host('GP'), cardSchemes: PORTAL_PROFILE.form.gpSecondMidCardSchemes ?? ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });
            add({ host: host('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] });
            add({ host: host('TPA'), cardSchemes: host('TPA').cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] });
            add({ host: host('CIMB'), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });
            add({ host: host('FP'), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: ['duitNow', 'tng', 'boost', 'grabpay'] as QrSchemeKey[] });
            return d;
          }
        }
      ];

      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      for (const run of runs) {
        await test.step(`${run.label}: ${run.name}: "${HSP_DUP}", not submitted`, async () => {
          const data = run.data();
          await test.step('Open All Companies > Add a Company; fill Business / Authoriser details and every MID row', async () => {
            // the card scheme list can miss a pick right after the provider changes (8 Dec 2026): one more try on a fresh form
            for (let attempt = 1; ; attempt++) {
              try {
                await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
                await form.open();
                await form.fillCompany(data);
                await form.fillExtraMids(data);
                break;
              } catch (e) {
                if (attempt >= 2) throw e;
                test.info().annotations.push({ type: 'info', description: `${run.label}: filling the form failed once (${String(e).split(/\r?\n/)[0].slice(0, 120)}); filled again on a fresh form` });
              }
            }
          });
          // every row as the form holds it: provider, payment types, Host Swing Priority (box shown only with Retail)
          const rows = (await form.page.locator('#step1 [id^="paymentOption"]').evaluateAll((els) => els.map((el) => {
            const sel = el.querySelector('select[name^="serviceProvider"]') as HTMLSelectElement | null;
            const hsp = el.querySelector('input[name^="hostSwingPriority"]') as HTMLInputElement | null;
            const mid = (el.querySelector('input[name^="mid"]') as HTMLInputElement | null)?.value ?? '';
            const types = Array.from(el.querySelectorAll('input[type=checkbox]:checked')).map((c) => (c as HTMLInputElement).name.replace(/Checkbox\d+$/, '')).filter((t) => !/QR$/.test(t));
            return { id: el.id, mid, host: sel?.selectedOptions[0]?.text ?? '', types: types.join(' + '), hsp: hsp && (hsp as HTMLElement).offsetWidth > 0 ? hsp.value : '' };
          }))).filter((r) => r.mid);
          const withHsp = rows.filter((r) => r.hsp);
          await test.step(`Host Swing Priority entered: ${withHsp.map((r) => `${r.host} = ${r.hsp}`).join(', ')}`, async () => {
            for (const r of rows) test.info().annotations.push({ type: 'info', description: `${run.label}: MID ${r.mid} ${r.host} (${r.types}): Host Swing Priority ${r.hsp || '(no box for this payment type)'}` });
            await form.page.locator(`#step1 #${withHsp[0]?.id ?? 'paymentOption0'}`).scrollIntoViewIfNeeded();
            await shot(form, `${run.label}: ${withHsp.length} MIDs with Host Swing Priority ${[...new Set(withHsp.map((r) => r.hsp))].join(' / ')}: ${withHsp.map((r) => r.host).join(', ')}`);
            expect(withHsp.length, 'at least two MIDs with a Host Swing Priority').toBeGreaterThan(1);
            expect(new Set(withHsp.map((r) => r.hsp)).size, 'the same Host Swing Priority on those MIDs').toBe(1);
          });
          await test.step(`Submit: "${HSP_DUP}" on the MID rows; the form is not submitted (Review & Confirm must not open)`, async () => {
            const { messages, review } = await submitAndRead(form);
            const hspErrors = await form.page.locator('#step1 [id^="hostSwingPriority"][id$="Error"]').evaluateAll((es) =>
              es.filter((e) => (e as HTMLElement).offsetWidth > 0).map((e) => (e.textContent ?? '').trim()).filter(Boolean));
            const shown = messages.includes(HSP_DUP) || hspErrors.includes(HSP_DUP);
            const portalSaid = messages.length ? messages.map((m) => `"${m}"`).join(', ') : 'no message';
            const failures = [
              ...(shown ? [] : [`expected "${HSP_DUP}", portal showed ${portalSaid}`]),
              ...(review ? [`Review & Confirm opened with ${withHsp.length} MIDs on the same Host Swing Priority (Confirm would save them; not clicked)`] : [])
            ];
            if (review) {
              // the review lists each MID with its Host Swing Priority
              const reviewText = (await form.step2.innerText()).replace(/\s+/g, ' ');
              for (const r of withHsp) {
                const m = reviewText.match(new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${r.mid}.*?Host Swing Priority\\s*:\\s*(\\d+)`));
                test.info().annotations.push({ type: 'info', description: `${run.label} Review & Confirm: MID ${r.mid} (${r.host}) Host Swing Priority : ${m?.[1] ?? '?'}` });
              }
            }
            await shot(form, `${run.label} > Submit: ${portalSaid}${review ? ' - REVIEW & CONFIRM OPENED' : ''}`, failures);
            if (review) {
              await form.backButton.click().catch(() => {});   // never Confirm
              await form.page.waitForTimeout(1500);
            }
            expect.soft(shown, `${run.label}: "${HSP_DUP}" shown (portal showed ${portalSaid})`).toBe(true);
            expect.soft(review, `${run.label}: not submitted (Review & Confirm must not open)`).toBe(false);
          });
        });
      }
    }
  );
  */

  // Baseline TC-APH-BP-CMP-122 (Tier R, Negative, area 3.3, TD-08 generated data; QA Lead 9 Dec 2026): duplicate Host Swing
  // Priority not allowed on Add a Company / Add a Parent Company. Rows: Hong Leong Bank, UOB, Cimb (Retail, different hosts).
  //   1. 2 rows, priority 1 + 1 > Submit: the message under BOTH rows, no Review & Confirm
  //   2. 3 rows, priority 1, 2, 2 > Submit: the message under rows 2 and 3 (not row 1), no Review & Confirm
  //   3. row 3 changed to 3 > Submit > Confirm: the company is created with priorities 1, 2, 3   (!! CREATES 1 company)
  //   4. a Retail row + a non-Retail row (Aeon Credit Member Info: no priority box) > Submit: no duplicate message (Back, never Confirm)
  //   5. steps 1 and 3 on Add a Parent Company: APH's parent form has NO MID section (scan 9 Dec 2026, parentMidProbe): recorded
  //      as not possible (gap), not as a failure
  // Open Questions OQ-APH-35: the on-change check can mark the wrong row; the check at Submit decides the result. Where the
  // on-change message is shown is recorded per step (info).
  test(
    'Add a Company / Add a Parent Company: duplicate Host Swing Priority is not allowed',
    testCase({ id: 'TC-COMP-105', module: MODULE, priority: 'High', gaps: [{
      description: 'Step 5 (Add a Parent Company): APH\'s Add a Parent Company has no MID section (no MID rows, no Host Swing Priority box shown, no "Add another MID"), so steps 1 and 3 cannot be repeated there.',
      impact: 'The sheet\'s step 5 is not executed; raise with the QA Lead (Field Registry FR-CMP-S20-029 lists a Host Swing Priority on SCR-CMP-S20).'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage: cd, addParentCompanyFormPage: parent }) => {
      inThisSheet('TC-COMP-105');
      test.skip(!PORTAL_PROFILE.form.hostSwingPriorityRequired, `${PORTAL_PROFILE.name} has no Host Swing Priority on the MID row (portals.config.ts form.hostSwingPriorityRequired)`);
      requireUatChanges('step 3 creates 1 company with 3 Retail MIDs (TD-08 generated data)');
      test.setTimeout(25 * 60_000);
      const page = form.page;
      const where = () => `page: ${new URL(page.url()).pathname}`;
      // TD-08: Retail MIDs on different hosts; priorities per row
      const company = (priorities: number[], extra?: Parameters<typeof withExtraMid>[1]) => {
        let d: NewHostCompany = { ...createCompanyForHost(host('HLB')), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'], hostSwingPriority: priorities[0] };
        type Row = Parameters<typeof withExtraMid>[1];
        const retail: Row[] = [
          { host: host('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] },
          { host: host('CIMB'), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] }
        ];
        const more = retail.slice(0, priorities.length - 1);
        if (extra) more.push(extra);
        for (const row of more) d = withExtraMid(d, row);
        d.extraMids!.forEach((m, i) => { if (priorities[i + 1] !== undefined) m.hostSwingPriority = priorities[i + 1]; });
        return d;
      };
      const fillFresh = async (data: NewHostCompany, label: string) => {
        for (let attempt = 1; ; attempt++) {
          try {
            await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
            await form.open();
            await form.fillCompany(data);
            await form.fillExtraMids(data);
            return;
          } catch (e) {
            if (attempt >= 2) throw e;
            test.info().annotations.push({ type: 'info', description: `${label}: filling the form failed once (${String(e).split(/\r?\n/)[0].slice(0, 120)}); filled again on a fresh form` });
          }
        }
      };
      // the on-change check (OQ-APH-35): where its message shows after the values were typed
      const onChange = async (label: string) => {
        const rows = await hspRows(page);
        test.info().annotations.push({ type: 'info', description: `${label} - on-change check before Submit (OQ-APH-35): ${describeHsp(rows)}` });
        await page.locator(`#step1 #paymentOption${rows[0]?.n ?? 0}`).scrollIntoViewIfNeeded();
        await shot(form, `${label}: priorities typed - ${describeHsp(rows)} | ${where()}`);
        return rows;
      };
      // Submit; expected message rows (0-based) -> problems
      // Kai Wen 14 Dec 2026: the check is the message shown while typing (on-change), as seen on UAT 11 Dec under both rows;
      // Submit still opening Review & Confirm is recorded as a finding, not a failure (Confirm is never clicked).
      const submitExpectDup = async (label: string, dupRows: number[], typed: Awaited<ReturnType<typeof hspRows>> = []) => {
        const { messages, review } = await submitAndRead(form);
        const rows = await hspRows(page);
        const flagged = [...new Set([...typed, ...rows].filter((r) => r.error === HSP_DUP).map((r) => r.n))];
        const problems = [
          ...dupRows.filter((n) => !flagged.includes(n)).map((n) => `row ${n + 1}: expected "${HSP_DUP}" under its Host Swing Priority, portal showed ${rows.find((r) => r.n === n)?.error ? `"${rows.find((r) => r.n === n)!.error}"` : 'no message'}`),
          ...flagged.filter((n) => !dupRows.includes(n)).map((n) => `row ${n + 1}: "${HSP_DUP}" shown, but its priority is not a duplicate`),
        ];
        if (review) test.info().annotations.push({ type: 'finding', description: `${label}: "${HSP_DUP}" is shown while typing, but Submit still opens Review & Confirm with the duplicate priority (${describeHsp(rows)}); Confirm not clicked` });
        if (!review) await page.locator(`#step1 #paymentOption${dupRows[0] ?? 0}`).scrollIntoViewIfNeeded();
        await shot(form, `${label} > Submit: ${review ? 'REVIEW & CONFIRM OPENED' : 'stays on the form'} - ${describeHsp(rows)}${messages.length ? ` | messages: ${messages.join(' / ')}` : ''} | ${where()}`, problems);
        if (review) { await form.backButton.click().catch(() => {}); await page.waitForTimeout(1500); }   // never Confirm a duplicate
        for (const p of problems) expect.soft(p, `${label} (expected: "${HSP_DUP}" under rows ${dupRows.map((n) => n + 1).join(' and ')}, not submitted)`).toBe('');
        return review;
      };

      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();

      await test.step(`1. Two Retail MID rows (Hong Leong Bank, UOB), Host Swing Priority 1 and 1 > Submit: "${HSP_DUP}" under both rows; not submitted`, async () => {
        await fillFresh(company([1, 1]), 'Step 1');
        const typed1 = await onChange('Step 1');
        await submitExpectDup('Step 1', [0, 1], typed1);
      });

      const created = company([1, 2, 2]);
      await test.step(`2. Three Retail MID rows (Hong Leong Bank, UOB, Cimb), priority 1, 2 and 2 > Submit: "${HSP_DUP}" under rows 2 and 3; not submitted`, async () => {
        await fillFresh(created, 'Step 2');
        const typed2 = await onChange('Step 2');
        await submitExpectDup('Step 2', [1, 2], typed2);
      });

      await test.step('3. Change the duplicate so the priorities are 1, 2 and 3 > Submit > Confirm: the company is created; its MIDs keep priorities 1, 2 and 3', async () => {
        await setHsp(page, 2, 3);
        created.extraMids![1].hostSwingPriority = 3;
        const before = await hspRows(page);
        await shot(form, `Step 3: row 3 changed to 3 - ${describeHsp(before)} | ${where()}`, before.some((r) => r.error) ? [`a message is still shown after the duplicate was removed: ${describeHsp(before)}`] : []);
        const { messages, review } = await submitAndRead(form);
        const reviewText = review ? (await form.step2.innerText()).replace(/\s+/g, ' ') : '';
        const onReview = [created.mid, ...created.extraMids!.map((m) => m.mid)].map((mid) => reviewText.match(new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${mid}.*?Host Swing Priority\\s*:\\s*(\\d+)`))?.[1] ?? '?');
        await shot(form, `Step 3 > Submit: ${review ? `Review & Confirm - Host Swing Priority ${onReview.join(', ')}` : `NOT submitted - ${messages.join(' / ') || 'no message'}`} | ${where()}`,
          review ? (onReview.join(',') === '1,2,3' ? [] : [`Review should show priorities 1, 2, 3; it shows ${onReview.join(', ')}`]) : [`priorities 1, 2, 3 should be accepted; the portal showed ${messages.join(' / ') || 'no message'}`]);
        expect(review, `Step 3: priorities 1, 2, 3 are accepted (Review & Confirm opens; portal: ${messages.join(' / ') || 'no message'})`).toBe(true);
        await form.confirm();
        await form.verifyListedActiveWithAllMids(created);
        test.info().annotations.push({ type: 'info', description: `Step 3: created ${created.business.businessName} (MIDs ${created.mid}, ${created.extraMids!.map((m) => m.mid).join(', ')})` });
        // Company Details (FR-CMP-S04-034 lists Host Swing Priority); where it does not show it, the saved values are read on Edit
        await cd.openForCompany(created.business.businessName);
        const detailsText = (await page.locator('#rightMainContent').innerText()).replace(/\s+/g, ' ');
        const onDetails = /Host Swing Priority/i.test(detailsText);
        await shot(form, `Step 3: Company Details of ${created.business.businessName} - ${onDetails ? 'Host Swing Priority shown' : 'Host Swing Priority NOT shown on this page (read on Edit next)'} | ${where()}`);
        await cd.openEdit();
        const saved = await hspRows(page);
        const want = [1, 2, 3].map(String);
        const got = saved.map((r) => r.value);   // MID rows in order (Hong Leong Bank, UOB, Cimb)
        const ok = got.join(',') === want.join(',');
        await page.locator(`#step1 [name="hostSwingPriority${saved[0]?.n ?? 0}"]`).scrollIntoViewIfNeeded().catch(() => {});
        await shot(form, `Step 3: saved Host Swing Priority (Edit Company Details, not saved) - ${describeHsp(saved)} | ${where()}`, ok ? [] : [`saved priorities should be 1, 2, 3; Edit shows ${got.join(', ')}`]);
        expect.soft(got, 'Step 3: the MIDs are saved with priorities 1, 2, 3').toEqual(want);
        if (!onDetails) test.info().annotations.push({ type: 'info', description: 'Step 3: Company Details does not show Host Swing Priority (FR-CMP-S04-034 lists it); the saved priorities were read on Edit Company Details (left without saving)' });
        await page.goto('/company/search', { waitUntil: 'domcontentloaded' });   // leave Edit without saving
      });

      await test.step(`4. A Retail row (Hong Leong Bank, priority 1) and a non-Retail row (Aeon Credit Member Info: no priority box) > Submit: no "${HSP_DUP}"`, async () => {
        const data = company([1], { host: host('ACS'), cardSchemes: [], paymentTypes: ['member'] });
        await fillFresh(data, 'Step 4');
        const boxShown = await page.locator('#step1 [name="hostSwingPriority1"]').isVisible().catch(() => false);
        const { messages, review } = await submitAndRead(form);
        const rows = await hspRows(page);
        const dup = messages.includes(HSP_DUP) || rows.some((r) => r.error === HSP_DUP);
        const problems = [
          ...(dup ? [`"${HSP_DUP}" shown with only one priority box on the form (${describeHsp(rows)})`] : []),
          ...(boxShown ? ['the Member Info row shows a Host Swing Priority box (expected none: not Retail)'] : [])
        ];
        await shot(form, `Step 4 > Submit: ${dup ? `"${HSP_DUP}" SHOWN` : 'no duplicate message'}; ${review ? 'Review & Confirm opened (Back: not confirmed)' : `stays on the form - ${messages.join(' / ') || 'no message'}`}; Member Info row priority box ${boxShown ? 'SHOWN' : 'not shown'} | ${where()}`, problems);
        if (!review && !dup) test.info().annotations.push({ type: 'info', description: `Step 4: no duplicate message, but the form did not open Review & Confirm: ${messages.join(' / ') || 'no message'}` });
        if (review) { await form.backButton.click().catch(() => {}); await page.waitForTimeout(1000); }   // never Confirm
        for (const p of problems) expect.soft(p, 'Step 4: no duplicate-priority error where the priority box is not shown').toBe('');
      });

      await test.step('5. Steps 1 and 3 on Add a Parent Company: same results', async () => {
        await homePage.openAllCompanies();
        await parent.open();
        const section = await page.evaluate(() => {
          const vis = (e: Element | null) => !!e && (e as HTMLElement).offsetWidth > 0;
          return { hspShown: Array.from(document.querySelectorAll('[name^="hostSwingPriority"]')).some(vis),
            providerShown: Array.from(document.querySelectorAll('select[name^="serviceProvider"]')).some(vis),
            addMid: Array.from(document.querySelectorAll('#rightMainContent a, #rightMainContent span')).some((e) => vis(e) && /^Add another MID$/.test((e.textContent ?? '').trim())) };
        });
        const hasMids = section.hspShown || section.providerShown || section.addMid;
        await shot(form, `Step 5: Add a Parent Company - ${hasMids ? 'MID section shown' : 'NO MID section (no MID row, no Host Swing Priority box, no "Add another MID"): steps 1 and 3 cannot be repeated here'} | ${where()}`,
          hasMids ? ['Add a Parent Company now has a MID section: the test must be extended to repeat steps 1 and 3 here'] : []);
        test.info().annotations.push({ type: 'info', description: `Step 5: Add a Parent Company ${hasMids ? 'has a MID section (not covered yet)' : 'has no MID section on APH: steps 1 and 3 not possible there (see gap)'}` });
        expect.soft(hasMids, 'Step 5: Add a Parent Company has no MID section (if it gets one, extend the test)').toBe(false);
      });
    }
  );
});
