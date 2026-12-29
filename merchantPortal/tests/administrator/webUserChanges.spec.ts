import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { requireUatChanges } from '../../../common/utils/uatChanges';
import { portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel } from '../../flows/levelLogin';
import { reinstateForm, suspendAndReinstate, type Rec } from '../../flows/changeCases';
import { KINDS, auditRows } from '../../flows/statusChange';
import { mainText, selectOptions, submitEmpty } from '../../flows/listing';
import { MP_DATA as D, MP_LEVELS, merchantPortal as MP, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import type { Page } from '@playwright/test';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Web users: edit (ADM-031 - 034), suspend / reinstate (ADM-038 - 041), Audit Trail of this run's actions
// (ADM-052 - 054), Reset Password of an out-of-scope user by direct URL (ADM-058 - 060).
// CHANGES UAT data: only the disposable web users TD-02 wei002, TD-03a hqcompany009, TD-10 48800001853662013; every edit is
// put back and every suspension reinstated. Runs with ADM_ALLOW_UAT_CHANGES=true. Reset Password is NEVER confirmed:
// every non-GET request is aborted in the reset cases (TD-10's email is a public throwaway mailbox).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test merchantPortal/tests/administrator/webUserChanges.spec.ts

const MODULE = 'Administrator';
const W = D.webUsers;
const TD02: Rec = { id: W.td02.id, itemid: W.td02.itemid, td: 'TD-02' };
const TD03A: Rec = { id: W.td03a, itemid: W.td03aItem, td: 'TD-03a' };
const TD10: Rec = { id: W.td10.id, itemid: W.td10.itemid, td: 'TD-10' };
const OWN: Record<MerchantLevel, Rec> = { Master: TD02, HQ: TD03A, Merchant: TD10 };
const K = KINDS.web;
const fxOf = <T>(o: T) => o;

const click = async (page: Page, text: RegExp) => Promise.all([
  page.waitForNavigation({ timeout: 60_000 }).catch(() => {}),
  page.locator('#rightMainContent a').filter({ hasText: text }).first().click()
]);
async function openEdit(page: Page, rec: Rec) {
  await page.goto(`/admin/details?itemid=${rec.itemid}`);
  await click(page, /^\s*Edit Web User Details\s*$/);
  await page.waitForLoadState('load');
}
const values = async (page: Page) => ({
  salutation: await page.locator('#salutation').inputValue(), name: await page.locator('#name').inputValue(),
  prefix: await page.locator('#contact_prefix').inputValue(), body: await page.locator('#contact_body').inputValue()
});
// Submit (client-side Review) -> whether Review & Confirm is shown, and the messages
async function submitEdit(page: Page): Promise<{ review: boolean; messages: string[] }> {
  const messages: string[] = [];
  const onDialog = (d: import('@playwright/test').Dialog) => { messages.push(d.message()); d.dismiss().catch(() => {}); };
  page.on('dialog', onDialog);
  await page.locator('a#\\31').click();          // a#1 = Submit
  await page.waitForTimeout(1200);
  page.off('dialog', onDialog);
  messages.push(...(await page.locator('.error:visible, label.error:visible, [id$="Error"]:visible').allInnerTexts().catch(() => [])).map((t) => t.trim()).filter(Boolean));
  // Review & Confirm reached: no validation message and the step bar's current step (.info.on) is "Review & Confirm"
  // (the steps slide sideways in one page, so visibility does not tell)
  const step = (await page.locator('#rightMainContent .info.on').first().innerText().catch(() => '')).trim();
  const review = !messages.length && /Review/.test(step);
  return { review, messages };
}

test.describe('Merchant Portal web user changes', { tag: '@changeData' }, () => {

  for (const [level, id] of [['Master', 'TC-FB-MP-ADM-031'], ['HQ', 'TC-FB-MP-ADM-032'], ['Merchant', 'TC-FB-MP-ADM-033']] as [MerchantLevel, string][]) {
    const rec = OWN[level];
    test(`Edit an in-scope web user - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };

      requireUatChanges(`edits Salutation and Name of ${rec.td} ${rec.id}, then puts them back`);
      await loginAsLevel(fxOf(o), level);
      await openEdit(page, rec);
      const before = await values(page);
      let saved = false;
      try {
        await mpStep('Form: User ID and Email read-only (text), Role of this level, Name max 20, Contact editable', async () => {
          const t = await mainText(page);
          expect.soft(t, 'User ID shown').toContain(rec.id);
          await expect.soft(page.locator('#rightMainContent input[name="userId"], #rightMainContent input[name="email"]'), 'no User ID / Email inputs').toHaveCount(0);
          expect.soft((await selectOptions(page, 'role')).length, 'Role options').toBeGreaterThan(0);
          await expect.soft(page.locator('#name'), 'Name maxlength').toHaveAttribute('maxlength', '20');
          await expect.soft(page.locator('#contact_body'), 'Contact editable').toBeEditable();
          await homePage.captureStep(`${level}: Edit Web User form`);
        });
        const newSal = (await selectOptions(page, 'salutation')).find((s) => s !== before.salutation) ?? before.salutation;
        const newName = 'Automation Edit';
        // A saved contact that breaks the rule (01X + 7 or 8 digits) blocks Submit: TD-10 has 342 23541345.
        // Hazirah 29 Dec: enter a valid one in the edit step. It is kept afterwards (the old one cannot be saved again).
        const badContact = !/^01\d$/.test(before.prefix) || !/^\d{7,8}$/.test(before.body);
        await mpStep(`Salutation ${before.salutation} -> ${newSal}, Name "${before.name}" -> "${newName}"${badContact ? `, invalid saved contact ${before.prefix} ${before.body} -> 012 3456789` : ''} > Submit > Confirm`, async () => {
          await page.locator('#salutation').selectOption({ label: newSal });
          await page.locator('#name').fill(newName);
          if (badContact) {
            await page.locator('#contact_prefix').fill('012');
            await page.locator('#contact_body').fill('3456789');
          }
          const r = await submitEdit(page);
          await homePage.captureStep(`${level}: after Submit`);
          expect(r.review, `Review & Confirm shown (messages: ${r.messages.join(' | ') || 'none'}; stored contact +6 ${before.prefix} ${before.body})`).toBe(true);
          await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), page.locator('a#submitThis').click()]);
          await page.waitForLoadState('load');
          const t = await mainText(page);
          saved = t.includes('Your request is successful');     // only then is there something to put back
          await homePage.captureStep(`${level}: Complete`);
          expect.soft(t, 'result').toContain('Your request is successful');
          for (const v of [rec.id]) expect.soft(t, `Complete shows ${v} (known defect OQ-MP-14: blank)`).toContain(v);
          // Sheet: "a working View Web User Details link". Links carry no itemid by design (Hazirah 29 Dec, OQ-MP-14),
          // so check the link WORKS: it opens this user's details.
          if (saved) {
            // a button under the result box (not an <a> of #rightMainContent); its text wraps "View Web User / Details"
            const name = /View Web User\s*Details/;
            const link = page.getByRole('link', { name }).or(page.getByRole('button', { name })).first();
            await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), link.click({ timeout: 15_000 })]);
            await page.waitForLoadState('load');
            await homePage.captureStep(`${level}: View Web User Details`);
            expect.soft(await mainText(page), `View Web User Details opens ${rec.id}`).toContain(rec.id);
          }
        });
        await mpStep('Details show the new values; Audit Trail "Edit Web User details"', async () => {
          await page.goto(`/admin/details?itemid=${rec.itemid}`);
          expect.soft(await mainText(page), 'new Name saved').toContain(newName);
          const rows = await auditRows(page, 'Edit Web User details', MP_LEVELS[level].user);
          expect.soft(rows.length, 'Audit Trail "Edit Web User details"').toBeGreaterThan(0);
        });
      } finally {
        if (saved) {
          await mpStep(`Put back Salutation ${before.salutation} and Name "${before.name}"`, async () => {
            await openEdit(page, rec);
            await page.locator('#salutation').selectOption({ label: before.salutation });
            await page.locator('#name').fill(before.name);
            if ((await submitEdit(page)).review) {
              await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), page.locator('a#submitThis').click()]);
            }
            await page.goto(`/admin/details?itemid=${rec.itemid}`);
            expect.soft(await mainText(page), 'original Name back').toContain(before.name);
          });
        }
      }
    });
  }

  test('Edit Web User: field rules (Name 20, contact 8 digits) - Merchant', testCase({ id: 'TC-FB-MP-ADM-034', module: MODULE, priority: 'Low' }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };
    await loginAsLevel(fxOf(o), 'Merchant');
    // never saved: Confirm is never pressed, and every non-GET request is aborted
    await page.route('**/*', (r) => (r.request().method() === 'GET' || /\/admin\/updateDetails$/.test(new URL(r.request().url()).pathname) ? r.continue() : r.abort()));
    await openEdit(page, TD10);
    const stored = await values(page);
    await mpStep('Name: 21 characters typed -> 20 kept', async () => {
      await page.locator('#name').fill('');
      await page.locator('#name').pressSequentially('a'.repeat(21), { delay: 0 });
      expect.soft((await page.locator('#name').inputValue()).length).toBe(20);
      await page.locator('#name').fill(stored.name);
    });
    await mpStep('Contact: 9 digits typed -> 8 kept', async () => {
      await page.locator('#contact_body').fill('');
      await page.locator('#contact_body').pressSequentially('123456789', { delay: 0 });
      expect.soft((await page.locator('#contact_body').inputValue()).length).toBe(8);
    });
    for (const [digits, ok] of [['1234567', false], ['12345678', true]] as [string, boolean][]) {
      await mpStep(`Contact ${digits.length} digits > Submit -> ${ok ? 'accepted (Review & Confirm)' : 'refused'}`, async () => {
        await page.locator('#contact_prefix').fill('012');     // a valid 01X prefix (TD-10 has 342 stored): only the digits are checked
        await page.locator('#contact_body').fill(digits);
        const r = await submitEdit(page);
        await homePage.captureStep(`Merchant: contact ${digits.length} digits`);
        expect.soft(r.review, `${digits.length} digits ${ok ? 'accepted' : 'refused'} (messages: ${r.messages.join(' | ') || 'none'})`).toBe(ok);
        if (r.review) await openEdit(page, TD10);     // back to the Details step (nothing saved)
      });
    }
    await mpStep(`Stored contact unchanged (+6 ${stored.prefix} ${stored.body}) > Submit -> refused when it is not 01X + 8 digits (OQ-MP-13)`, async () => {
      await page.locator('#contact_body').fill(stored.body);
      const r = await submitEdit(page);
      await homePage.captureStep('Merchant: stored contact submitted');
      if (stored.body.length !== 8 || !/^01\d$/.test(stored.prefix)) expect.soft(r.review, `stored ${stored.body.length}-digit contact refused (messages: ${r.messages.join(' | ') || 'none'})`).toBe(false);
      else test.info().annotations.push({ type: 'info', description: `TD-10 stored contact has 8 digits (${stored.body.length}): step 3 needs a stored 9-digit number` });
      if (r.review) await openEdit(page, TD10);
    });
  });

  for (const [level, id] of [['Master', 'TC-FB-MP-ADM-038'], ['HQ', 'TC-FB-MP-ADM-039'], ['Merchant', 'TC-FB-MP-ADM-040']] as [MerchantLevel, string][]) {
    const rec = OWN[level];
    test(`Suspend and reinstate an in-scope web user - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };
      requireUatChanges(`suspends and reinstates ${rec.td} ${rec.id} (left Active, Test Data rule)`);
      await suspendAndReinstate(fxOf(o), id, level, K, rec, { emptyFirst: S.emptyDescription });
    });
  }

  test('Reinstate Web User Access form - Merchant', testCase({ id: 'TC-FB-MP-ADM-041', module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };
    requireUatChanges(`suspends ${TD10.td} ${TD10.id} to see the Reinstate form, then reinstates it`);
    await reinstateForm(fxOf(o), 'TC-FB-MP-ADM-041', 'Merchant', K, TD10, async (text) => {
      await mpStep(`"User ID : ${TD10.id}" + Suspended; Effective Date; Reason "Reinstate"; Description with counter`, async () => {
        const t = text.replace(/\s+/g, ' ');
        expect.soft(t).toMatch(new RegExp(`User ID\\s*:\\s*${TD10.id}`));
        expect.soft(t, 'Suspended badge').toContain('Suspended');
        expect.soft(t).toContain(`Effective Date : ${portalToday()}`);
        expect.soft(await selectOptions(o.page, 'reason'), 'Reason options').toEqual(['Reinstate']);
        await expect.soft(o.page.locator('#rightMainContent textarea').first(), 'maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
        await expect.soft(o.page.locator('[name="countdown"]'), 'counter').toHaveValue(String(S.descriptionMax));
      });
    });
  });

  // ADM-052 - 054: after this level's actions (login, mobile user / reader / web user suspend + reinstate, edit), each is
  // in the Audit Trail with the user's ID
  const ACTIONS: Record<MerchantLevel, string[]> = {
    Master: ['Login to System', 'Suspend Mobile User', 'Reinstate Mobile User', 'Suspend Web User', 'Reinstate Web User', 'Edit Web User details'],
    HQ: ['Login to System', 'Suspend Mobile User', 'Reinstate Mobile User', 'Suspend Reader', 'Reinstate Reader', 'Suspend Web User', 'Reinstate Web User', 'Edit Web User details'],
    Merchant: ['Login to System', 'Suspend Mobile User', 'Reinstate Mobile User', 'Suspend Web User', 'Reinstate Web User', 'Edit Web User details']
  };
  for (const [level, id] of [['Master', 'TC-FB-MP-ADM-052'], ['HQ', 'TC-FB-MP-ADM-053'], ['Merchant', 'TC-FB-MP-ADM-054']] as [MerchantLevel, string][]) {
    test(`Portal actions are written to the Audit Trail with user and role - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };
      const user = MP_LEVELS[level].user;
      await loginAsLevel(fxOf(o), level);
      for (const a of ACTIONS[level]) {
        await mpStep(`"${a}" by ${user}`, async () => {
          const rows = await auditRows(o.page, a, user);
          await o.homePage.captureStep(`${level}: Audit Trail "${a}"`);
          expect.soft(rows.length, `Audit Trail "${a}" rows by ${user} (run the change cases of this level first)`).toBeGreaterThan(0);
          if (rows[0]) test.info().annotations.push({ type: 'info', description: `${a}: ${rows[0]}` });
        });
      }
    });
  }

  // ADM-058 - 060: /admin/resetPassword?itemid= of an out-of-scope web user -> Access Denied; in scope -> the pop-up (never continued)
  const RESET: Record<MerchantLevel, { out: Rec[]; inScope: Rec; note?: string }> = {
    Master: { out: [], inScope: TD02, note: 'TD-07e (qsc261210120926001) itemid is not known: it is out of every level\'s scope, so it cannot be read in the Merchant Portal (to be noted from the System Portal, sheet precondition)' },
    HQ: { out: [TD10], inScope: TD03A, note: 'TD-07e itemid not known (sheet: TD-10, TD-07e)' },
    Merchant: { out: [TD03A, TD02], inScope: TD10, note: 'sheet: TD-05a, TD-07e (itemids not known): TD-03a and TD-02 (other levels, out of scope) used instead' }
  };
  for (const [level, id] of [['Master', 'TC-FB-MP-ADM-058'], ['HQ', 'TC-FB-MP-ADM-059'], ['Merchant', 'TC-FB-MP-ADM-060']] as [MerchantLevel, string][]) {
    const c = RESET[level];
    test(`Reset Password on an out-of-scope web user by direct URL is refused - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ page, loginPage, consolePage, homePage }) => {
      const o = { page, loginPage, consolePage, homePage };

      if (!c.out.length) test.skip(true, `Precondition not met: ${c.note}`);
      if (c.note) test.info().annotations.push({ type: 'info', description: c.note });
      await loginAsLevel(fxOf(o), level);
      // nothing can be sent: every non-GET request is aborted, and Continue is never pressed
      await page.route('**/*', (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));
      for (const rec of c.out) {
        await mpStep(`/admin/resetPassword?itemid=${rec.itemid} (${rec.td} ${rec.id}, out of scope) -> Access Denied, no pop-up`, async () => {
          await page.goto(`/admin/resetPassword?itemid=${rec.itemid}`);
          await page.waitForLoadState('load');
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          await homePage.captureStep(`${level}: reset URL of ${rec.td}`);
          expect.soft(page.url(), `${rec.td}: Access Denied (${MP.accessDenied.path})`).toContain(MP.accessDenied.path);
          expect.soft(/reset password\?|Email has been sent/i.test(body), `${rec.td}: no reset pop-up / "Email has been sent"`).toBe(false);
        });
      }
      await mpStep(`In scope (${c.inScope.td} ${c.inScope.id}): the reset pop-up opens (not continued)`, async () => {
        await page.goto(`/admin/resetPassword?itemid=${c.inScope.itemid}`);
        await page.waitForLoadState('load');
        await homePage.captureStep(`${level}: reset pop-up of ${c.inScope.td} (not continued)`);
        expect.soft((await page.locator('body').innerText()).replace(/\s+/g, ' '), 'reset pop-up').toMatch(/reset password/i);
      });
    });
  }
});
