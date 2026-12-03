// DRY RUN (2 Dec 2026) for baseline CMP-027 (same MID number under a different service provider is accepted) and
// CMP-028 (MID status Disable saves a disabled MID), both sheets. Same page objects / data helpers as the Add a Company
// tests. Submit runs the server's availability check (POST /company/checkItemsAvailability, the duplicate check); the
// scan reads the answer and Review & Confirm, then BACK. Confirm is NEVER clicked: nothing is created.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyMidStatus
// Output: explore/scan/results/addCompanyMidStatus-<env>.json (git-ignored)
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { createCompanyForHost, withExtraMid, type NewHostCompany } from '../../common/creation/hostCompanyData';
import { existingMidFor } from '../../common/testdata/existingMids';

const OUT = `explore/scan/results/addCompanyMidStatus-${ENV_NAME.toLowerCase()}.json`;
const formOf = (page: Page) => PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);

async function submitAndRead(page: Page, before?: (p: Page) => Promise<unknown>) {
  const form = formOf(page);
  const r: Record<string, unknown> = {};
  if (before) r.before = await before(page);
  const answer = page.waitForResponse((x) => x.url().includes('/company/checkItemsAvailability'), { timeout: 30_000 })
    .then(async (x) => `${x.status()} ${(await x.text()).slice(0, 200)}`).catch(() => '(no availability call)');
  await form.submitButton.scrollIntoViewIfNeeded();
  await form.submitButton.click();
  r.availability = await answer;
  await page.waitForTimeout(2500);
  r.duplicateShown = await form.duplicateMessage.isVisible().catch(() => false);
  r.formMessages = await form.visibleMessages();
  r.reviewOpened = await form.confirmButton.evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);
  const review = (await form.step2.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const at = review.indexOf('MID Settings');
  r.reviewMidSettings = at >= 0 ? review.slice(at, at + 520) : '';
  if (r.reviewOpened) await form.backButton.click({ timeout: 5_000 }).catch(() => undefined);   // never Confirm
  return r;
}

async function fresh(page: Page, data: NewHostCompany) {
  const form = formOf(page);
  await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await form.open();
  await form.fillCompany(data);
  if (data.extraMids?.length) await form.fillExtraMids(data);
}

test(`dry run CMP-027 / CMP-028 on ${ENV_NAME} (no Confirm)`, async ({ page }) => {
  test.setTimeout(600_000);
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  const existing = existingMidFor(ENV_NAME);
  const uob = hostsFor().find((h) => h.code === 'UOB')!;
  const cimb = hostsFor().find((h) => h.code === 'CIMB')!;
  const own = hostsFor().find((h) => h.code === existing?.hostCode);

  if (existing && own) {
    // CMP-027: the existing MID number under ANOTHER provider (UOB) -> expected accepted
    await fresh(page, { ...createCompanyForHost(uob), mid: existing.mid, cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] });
    out['027 same MID, other provider (UOB)'] = { mid: existing.mid, registeredWith: existing.hostCode, ...(await submitAndRead(page)) };
    // control: the same MID under ITS OWN provider -> expected "Duplicated. Not Available" (TC-COMP-003)
    await fresh(page, { ...createCompanyForHost(own), mid: existing.mid });
    out['027 control: same MID, same provider'] = await submitAndRead(page);
  } else out['027'] = `no existing MID for ${ENV_NAME}`;

  // CMP-028: second MID (CIMB, Retail) set to Disable. Read the Status radios of both rows, tick Disable on row 2.
  const d = withExtraMid({ ...createCompanyForHost(uob), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] },
    { cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });
  d.extraMids![0] = { ...d.extraMids![0] };
  // the extra MID is UOB's host by default: build row 2 as CIMB through a second company's data
  await fresh(page, { ...d, extraMids: [] });
  const form = formOf(page);
  out['028 status radios (row 1)'] = await form.midRow(0).locator('input[type=radio]').evaluateAll((rs) => rs.map((r) => `${(r as HTMLInputElement).name}#${r.id}=${(r as HTMLInputElement).value}${(r as HTMLInputElement).checked ? '[x]' : ''}`));
  out['028 second MID'] = await submitAndRead(page, async (p) => {
    // add a second row: Add another MID, then CIMB Retail via the page object's row filler
    const cimbData = withExtraMid({ ...createCompanyForHost(cimb), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] },
      { cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });
    try { await form.fillExtraMids({ ...cimbData, extraMids: cimbData.extraMids }); } catch (e) { return `fillExtraMids: ${String(e).split('\n')[0].slice(0, 160)}`; }
    const radios = await form.midRow(1).locator('input[type=radio]').evaluateAll((rs) => rs.map((r) => `${(r as HTMLInputElement).name}#${r.id}=${(r as HTMLInputElement).value}${(r as HTMLInputElement).checked ? '[x]' : ''}`));
    const disable = form.midRow(1).locator('input[type=radio][id^="midStatusDisable"], input[type=radio][value="false"][name^="midStatus"]').first();
    const found = await disable.count();
    if (found) { await disable.check(); await p.waitForTimeout(300); }
    return { radiosRow2: radios, disableTicked: found ? await disable.isChecked() : 'no Disable radio found' };
  });

  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
});
