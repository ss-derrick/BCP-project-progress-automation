import { test, expect } from '../../fixtures/portal';
import { requireFeature } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { logoCompaniesFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { requireUatChanges, humanAction } from '../../utils/uatChanges';
import { markedScreenshot } from '../../utils/screenMarks';
import * as fs from 'node:fs';
import * as zlib from 'node:zlib';
import type { Page } from '@playwright/test';

// All Companies > Upload Company Logo (SCR-CMP-S09) / Remove Company Logo (SCR-CMP-S10): baseline FB CMP-088, 089, 090
// (Fassbayar only: features.logoUpload). Plus the HAR case CMP-100 (parent re-activated: linked company payments).
// Scan 8 Dec 2026 (explore/scan/companyLogo.scan.ts):
//   Upload: step 1 Browse (#realupload) - choosing a file posts it at once (doUploadImage) and fills #uploadedLogoFile;
//   Next (#1) > step 2 two-list company picker (#snList, "Please select a merchant" when none) > Next (#2) > step 3
//   review > Confirm (#submitThis, doUploadCompanyLogo) > Complete.
//   Remove: the list holds only companies WITH a logo > Submit (#1) > review > Confirm (doRemoveCompanyLogo).
// Data: logoCompaniesFor() = TD-07 + TEST COMPANY AUTOMATION 2 (no logo before); every logo uploaded is removed again.

const MODULE = 'All Companies';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);

// ---------- test files (made per run; the sheet's TD-15 / TD-14 name no files) ----------
// Solid-colour PNG of w x h (400 x 180 = the size the page recommends)
function png(w: number, h: number): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, Buffer.from([0x1f, 0x6f, 0xb4]))]);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function testFile(name: string, body: Buffer | string): string {
  const file = test.info().outputPath(name);
  fs.writeFileSync(file, body);
  return file;
}

// ---------- helpers ----------
async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const body = await markedScreenshot(page, { caption, failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`, { body, contentType: 'image/jpeg' });
}
const text = (page: Page) => page.locator('#rightMainContent').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
// The step whose buttons are in view (the form is a slider: off-screen steps stay in the DOM)
// In view = inside the window AND inside every clipping box around it: the steps are panes of one sliding strip, and
// the next pane can sit inside the window while its clipping box hides it (16 Dec 2026, TC-COMP-087: the Review
// pane's Submit counted as "in view" while the page still showed the Company step)
const inView = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1)) return false;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowX;
    if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') {
      const c = p.getBoundingClientRect();
      if (r.left < c.left - 1 || r.right > c.right + 1) return false;
    }
  }
  return true;
}).catch(() => false);
const merchantError = (page: Page) => page.locator('#selectMerchantError').innerText().then((t) => t.trim()).catch(() => '');
const uploadedFile = (page: Page) => page.locator('#uploadedLogoFile').inputValue().catch(() => '');
const loaderText = (page: Page) => page.locator('#loader').innerText().then((t) => t.replace(/\s+/g, ' ').trim()).catch(() => '');

async function openQuicklink(page: Page, label: 'Upload Company Logo' | 'Remove Company Logo'): Promise<void> {
  await page.locator('#leftPanel a').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first().click();
  await page.waitForLoadState('load');
  await expect(page.locator('#rightMainContent'), `${label} page`).toContainText(label);
}
// Companies on the Remove Company Logo list (= companies that have a logo)
async function companiesWithLogo(page: Page): Promise<string[]> {
  await page.goto('/company/removeCompanyLogo'); await page.waitForLoadState('load');
  return page.locator('#snList option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).text.trim()));
}
// Pick companies in the two-list picker (jQuery multiselect2side, as LinkCompaniesPage.choose): choose them in the
// left list (#selectedSnms2side__sx), "Add Selected" (p.AddOne) moves them to the right list (#selectedSnms2side__dx)
async function pickCompanies(page: Page, names: string[]): Promise<void> {
  const left = page.locator('#selectedSnms2side__sx');
  const values = await left.evaluate((s, ns) => ns.map((n) =>
    Array.from((s as HTMLSelectElement).options).find((o) => o.text.trim() === n)?.value ?? ''), names);
  expect(names.filter((_, i) => !values[i]), `offered in the company list: ${names.join(', ')}`).toEqual([]);
  await left.selectOption(values);
  await page.locator('.ms2side__options p.AddOne').first().click();
  await expect.poll(async () => (await page.locator('#selectedSnms2side__dx option').allInnerTexts()).map((t) => t.trim()).sort(),
    { message: 'companies moved to "Selected"', timeout: 10_000 }).toEqual([...names].sort());
}
// Choose a file in step 1; the page posts it at once. -> the uploaded file name, or '' (rejected / nothing).
// An image: wait for #uploadedLogoFile; anything else: give the page 20 s to answer. Then let the page settle: a Next
// clicked while the upload is still finishing marks every Next "disabled", and from then on its click handler stops on
// a script error (e.preventDefault() with no e) - the button stays dead (page script, 8 Dec 2026).
async function chooseFile(page: Page, file: string, image = true): Promise<string> {
  await page.locator('#realupload').setInputFiles(file);
  await expect.poll(async () => image ? uploadedFile(page) : ((await uploadedFile(page)) || (await loaderText(page))),
    { timeout: image ? 60_000 : 20_000, intervals: [1000] }).not.toBe('').catch(() => {});
  await page.waitForTimeout(2_000);
  return uploadedFile(page);
}
// Click a slider "Next" / "Submit" and wait for the next step; one more click if the first one was not taken
async function goTo(page: Page, button: string, nextStep: string, message: string): Promise<void> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    await page.locator(button).click();
    try { await expect.poll(() => inView(page, nextStep), { message, timeout: attempt === 1 ? 10_000 : 15_000 }).toBe(true); return; } catch (e) {
      if (attempt === 2) throw e;
      await page.waitForTimeout(2_000);
    }
  }
}
// Upload `logo` to `companies` and confirm (SAVES). Returns the Complete step text.
async function uploadLogo(page: Page, logo: string, companies: string[], screens = true): Promise<string> {
  await openQuicklink(page, 'Upload Company Logo');
  const saved = await chooseFile(page, logo);
  if (screens) await shot(page, `1. Upload Company Logo: PNG 400x180 chosen (${saved ? 'uploaded' : 'NOT uploaded'})`, saved ? [] : ['the PNG was not uploaded']);
  expect(saved, 'PNG accepted by the upload').not.toBe('');
  await goTo(page, 'a[id="1"].next', 'a[id="2"].next', 'Next: company step');
  await pickCompanies(page, companies);
  if (screens) await shot(page, `2. Companies selected: ${companies.join(', ')}`);
  await goTo(page, 'a[id="2"].next', '#submitThis', 'Next: Review & Confirm');
  const review = await page.locator('#selectMerchantPass').innerText().catch(() => '');
  if (screens) await shot(page, `3. Review & Confirm lists: ${review.replace(/\s+/g, ', ')}`, companies.filter((c) => !review.includes(c)).map((c) => `${c} not on the review`));
  for (const c of companies) expect.soft(review, `Review lists ${c}`).toContain(c);
  await page.locator('#submitThis').click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(2000);
  return text(page);
}
// Remove the logo of `companies` through the Remove Company Logo screen (SAVES)
async function removeLogo(page: Page, companies: string[], screens = true): Promise<{ review: string; complete: string; title: string }> {
  await openQuicklink(page, 'Remove Company Logo');
  const title = await page.title();
  await pickCompanies(page, companies);
  if (screens) await shot(page, `Remove Company Logo: ${companies.join(', ')} selected (browser title "${title}")`);
  await goTo(page, 'a[id="1"].next', '#submitThis', 'Submit: Review & Confirm');
  const review = await page.locator('#selectMerchantPass').innerText().catch(() => '');
  if (screens) await shot(page, `Review & Confirm lists: ${review.replace(/\s+/g, ', ')}`);
  await page.locator('#submitThis').click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(2000);
  return { review, complete: await text(page), title };
}
// Never overwrite a logo the test did not put there
async function requireNoLogoYet(page: Page, companies: string[]): Promise<void> {
  const had = (await companiesWithLogo(page)).filter((c) => companies.includes(c));
  test.skip(had.length > 0, `Test data: ${had.join(', ')} already has a logo (not put there by the test); uploading would replace it`);
}

test.describe('All Companies > Company Logo (Fassbayar)', () => {

  // Baseline TC-FB-BP-CMP-088: upload a PNG logo to two companies; both then appear on Remove Company Logo
  test(
    'Upload a company logo to selected companies',
    testCase({ id: 'TC-COMP-086', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage }) => {
      inThisSheet('TC-COMP-086');
      requireFeature('logoUpload');
      requireUatChanges('uploads a logo to TD-07 and TEST COMPANY AUTOMATION 2, then removes it again');
      test.setTimeout(10 * 60_000);
      const page = homePage.page;
      const companies = logoCompaniesFor(ENV_NAME);
      await loginAs({ loginPage, consolePage });
      await requireNoLogoYet(page, companies);
      const logo = testFile('company-logo-400x180.png', png(400, 180));
      let uploaded = false;
      try {
        await homePage.openAllCompanies();
        const complete = await uploadLogo(page, logo, companies);
        uploaded = true;
        await shot(page, `4. Confirm: ${complete.slice(0, 120)}`);
        await test.step('Remove Company Logo lists both companies (= logo saved)', async () => {
          const withLogo = await companiesWithLogo(page);
          const missing = companies.filter((c) => !withLogo.includes(c));
          await shot(page, `5. Remove Company Logo list: ${missing.length ? `MISSING ${missing.join(', ')}` : `${companies.join(', ')} listed`}`, missing.map((c) => `${c} not on the Remove Company Logo list`));
          expect(missing, 'both companies appear in the Remove Company Logo list').toEqual([]);
        });
      } finally {
        // put the data back: remove the logos this test uploaded
        if (uploaded) {
          await test.step('Clean-up: remove the uploaded logos again', async () => {
            const withLogo = (await companiesWithLogo(page)).filter((c) => companies.includes(c));
            if (withLogo.length) await removeLogo(page, withLogo, false);
          });
        }
      }
    }
  );

  // Baseline TC-FB-BP-CMP-089: Run 1 Next with no company selected; Run 2 a .txt file. Nothing is saved.
  test(
    'Upload logo without selecting a company / with a non-image file',
    testCase({ id: 'TC-COMP-087', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage }) => {
      inThisSheet('TC-COMP-087');
      requireFeature('logoUpload');
      test.setTimeout(8 * 60_000);
      const page = homePage.page;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();

      await test.step('Run 1: PNG chosen > Next > Next with no company: "Please select a merchant"', async () => {
        await openQuicklink(page, 'Upload Company Logo');
        const saved = await chooseFile(page, testFile('company-logo-400x180.png', png(400, 180)));
        expect(saved, 'PNG accepted (needed to reach the company step)').not.toBe('');
        await goTo(page, 'a[id="1"].next', 'a[id="2"].next', 'Next: company step');
        await page.locator('a[id="2"].next').click();
        await page.waitForTimeout(1500);
        const msg = await merchantError(page);
        const stayed = !(await inView(page, '#submitThis'));
        await shot(page, `Run 1: Next with no company > "${msg || '(no message)'}"${stayed ? '' : ' - REVIEW OPENED'}`,
          [...(msg === 'Please select a merchant' ? [] : [`expected "Please select a merchant", portal showed "${msg || '(nothing)'}"`]), ...(stayed ? [] : ['the review opened with no company'])]);
        expect.soft(msg, 'Run 1: message').toBe('Please select a merchant');
        expect.soft(stayed, 'Run 1: stays on the company step').toBe(true);
      });

      await test.step('Run 2: a .txt file is rejected (not uploaded; Next does not move on)', async () => {
        await page.goto('/company/uploadCompanyLogo'); await page.waitForLoadState('load');
        const saved = await chooseFile(page, testFile('not-an-image.txt', 'This is a text file, not an image.'), false);
        const shown = await loaderText(page);
        await page.locator('a[id="1"].next').click();
        await page.waitForTimeout(1500);
        const movedOn = await inView(page, 'a[id="2"].next');
        const afterNext = await loaderText(page);
        const rejected = !saved && !movedOn;
        await shot(page, `Run 2: .txt chosen > ${rejected ? 'rejected' : 'ACCEPTED'}; message "${shown || afterNext || '(none)'}"`,
          rejected ? [] : [`the .txt file was ${saved ? `uploaded (${saved})` : 'not uploaded'} and Next ${movedOn ? 'moved on to the company step' : 'stayed'}`]);
        if (rejected && !(shown || afterNext)) {
          test.info().annotations.push({ type: 'finding', description: 'Upload Company Logo: a .txt file is rejected but the page shows no message (its message fields smInvalidImageType / smSelectImage are empty, scan 8 Dec 2026)' });
        }
        expect(saved, 'Run 2: the .txt file is not uploaded').toBe('');
        expect(movedOn, 'Run 2: Next does not move on without an image').toBe(false);
      });
    }
  );

  // Baseline TC-FB-BP-CMP-090: remove a company logo; the company is no longer listed
  test(
    'Remove company logo',
    testCase({ id: 'TC-COMP-088', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage }) => {
      inThisSheet('TC-COMP-088');
      requireFeature('logoUpload');
      requireUatChanges('uploads a logo to TEST COMPANY AUTOMATION 2 (precondition), then removes it through the screen under test');
      test.setTimeout(10 * 60_000);
      const page = homePage.page;
      const company = logoCompaniesFor(ENV_NAME).slice(-1);
      await loginAs({ loginPage, consolePage });
      await requireNoLogoYet(page, company);
      await homePage.openAllCompanies();
      await test.step(`Precondition: ${company[0]} gets a logo (Upload Company Logo)`, async () => {
        await uploadLogo(page, testFile('company-logo-400x180.png', png(400, 180)), company, false);
        expect(await companiesWithLogo(page), `${company[0]} has a logo`).toContain(company[0]);
      });
      let removed = false;
      try {
        const r = await removeLogo(page, company);
        removed = true;
        await shot(page, `Confirm: ${r.complete.slice(0, 120)}`);
        if (r.title.trim().toUpperCase().startsWith('N/A')) {
          test.info().annotations.push({ type: 'finding', description: `Remove Company Logo: browser title is "${r.title}" (OQ-FB-08, page titles are checked in the cross-cutting case)` });
        }
        expect.soft(r.review, 'Review & Confirm lists the company').toContain(company[0]);
        await test.step(`${company[0]} is no longer on the Remove Company Logo list`, async () => {
          const withLogo = await companiesWithLogo(page);
          const still = withLogo.includes(company[0]);
          await shot(page, `Remove Company Logo list after Confirm: ${company[0]} ${still ? 'STILL LISTED' : 'not listed'}`, still ? [`${company[0]} is still listed (logo not removed)`] : []);
          expect(still, 'company no longer listed').toBe(false);
        });
      } finally {
        if (!removed) {
          const left = (await companiesWithLogo(page)).filter((c) => company.includes(c));
          if (left.length) await removeLogo(page, left, false).catch(() => {});
        }
      }
    }
  );

  // Baseline TC-FB-BP-CMP-100 (sheet: HAR, TD-09 linked company + TD-19 device)
  test(
    "Re-activated parent company: linked companies' payments succeed again",
    testCase({ id: 'TC-COMP-089', module: MODULE, priority: 'Medium' }),
    async () => {
      inThisSheet('TC-COMP-089');
      humanAction('card sale and QR sale on a company linked to a re-activated parent, on the TD-19 device (sheet: HAR)');
    }
  );
});
