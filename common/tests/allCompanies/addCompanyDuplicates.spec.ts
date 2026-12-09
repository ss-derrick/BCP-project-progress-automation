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

// SHARED: Add a Company > MID Settings, duplicates in ONE form (baseline TC-APH-BP-CMP-026 / TC-FB-BP-CMP-026,
// area 3.3 Add a Company - MID & host). Each run fills a complete, valid company with two MID rows, so only the
// duplicate can stop it, and clicks Submit. Submit only validates; Confirm is NEVER clicked: nothing is created.
//   Run 1: two rows, same MID, same service provider (Hong Leong: Retail + Pre Auth, a host that takes two MIDs)
//   Run 2: two Retail rows on a host that takes one MID (UOB, sheet FB test data HM-UOB-01), different MIDs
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
          name: 'Run 2: two Retail MID rows with the same service provider where the host allows only one (UOB)',
          expected: 'Duplicate service provider in form',
          // two DIFFERENT schemes, the first two UOB offers on this portal (one per row), so only the provider repeats.
          // (Typing "UOB VISA" in row 1 right after choosing UOB failed on APH twice, 8 Dec: "No results match UOB VI".)
          data: async () => {
            const [a, b] = await offeredSchemes(form, UOB);
            return withExtraMid({ ...createCompanyForHost(UOB), cardSchemes: [a], paymentTypes: ['retail'] }, { cardSchemes: [b], paymentTypes: ['retail'] });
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
      const HSP_DUP = 'Duplicate Host Swing Priority in form';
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
});
