import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, withExtraMid } from '../../creation/hostCompanyData';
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
});
