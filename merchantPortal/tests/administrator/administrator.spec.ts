import * as fs from 'node:fs';
import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { filterOnPage, openDenied, readList, rowItemId, rowsWith, searchBox, selectOptions, squash } from '../../flows/listing';
import { MP_DATA as D, MP_LEVELS, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Administrator (sheet module ADM). Read-only: Manage Web Users list, Add a Web User form (Submit only,
// never Confirm: nothing is saved), Web User Details, Status History, User Activities (Audit Trail).
//   001-003 page | 004-006 own scope | 007-009 out-of-scope search | 010-012 out-of-scope URL | 016-018 filters, export
//   019 field validation | 020-022 Add form | 026 mandatory | 027 format / length | 028-030 details | 042-044 status history
//   045-047 Audit Trail page | 048-050 Audit Trail scope | 051 Action filter options
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/administrator

const MODULE = 'Administrator';
const U = D.webUsers;
const SCOPE: Record<MerchantLevel, { inScope: string[]; outScope: string[]; outItemIds: string[]; details: { id: string; itemid?: string } }> = {
  Master:   { inScope: [U.td01, U.td02.id, U.td03, U.td03a, U.td10.id, U.td05a], outScope: [U.td07e], outItemIds: [], details: U.td02 },
  HQ:       { inScope: [U.td03, U.td03a, U.td05a], outScope: [U.td10.id, U.td04, U.td07e], outItemIds: [U.td10.itemid], details: { id: U.td03a } },
  Merchant: { inScope: [U.td04, U.td10.id], outScope: [U.td05a, U.td07e], outItemIds: [], details: U.td10 }
};
// Role filter option -> roles shown in the list (Master / HQ users show "Master ..." / "HQ ..." role names)
const ROLE_MATCH: Record<string, RegExp> = { 'Merchant Admin': /(^|\s)(Merchant|Master|HQ)?\s*Admin$/, 'Merchant Sub Admin': /Sub Admin/, Viewer: /Viewer/ };

// All rows of the web user list (default: the page's own 10-year range), every page
async function allUsers(page: import('@playwright/test').Page): Promise<string[]> {
  await page.goto('/admin');
  const ids: string[] = [];
  for (let p = 1; p <= 10; p++) {
    const r = await readList(page);
    ids.push(...r.rows.map((c) => c[0]));
    const next = page.locator('#pagination a').filter({ hasText: new RegExp(`^\\s*${p + 1}\\s*$`) }).first();
    if (!(await next.count())) break;
    await next.click();
  }
  return ids;
}

test.describe('Merchant Portal Administrator', { tag: '@administrator' }, () => {

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-001', HQ: 'TC-FB-MP-ADM-002', Merchant: 'TC-FB-MP-ADM-003' })) {
    test(`All Users page shows search, filters, columns, Quicklink and export - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/admin');
        const r = await readList(page);
        await mpStep('Search "User ID"; Role, Status, Date', async () => {
          await expect.soft(page.locator('#search')).toHaveValue('User ID');
          expect.soft(await selectOptions(page, 'role'), 'Role options (the same at every level)').toEqual(S.webUserRoles);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.webUserStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
        });
        await mpStep('Columns User ID, Role, Status, Created Date, Quicklink; Quicklink View Details + Go; Export to CSV', async () => {
          expect.soft(squash(r.columns)).toEqual(squash(S.webUserColumns));
          const q = page.locator('#dataRow tr.dataListMid').first().locator('select');
          if (await q.count()) expect.soft((await q.locator('option').allInnerTexts()).map((t) => t.trim()), 'Quicklink').toContain('View Details');
          await expect.soft(page.getByText('Export to CSV', { exact: true })).toBeVisible();
          await homePage.captureStep(`${level}: All Users - ${r.total} users`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-004', HQ: 'TC-FB-MP-ADM-005', Merchant: 'TC-FB-MP-ADM-006' })) {
    const sc = SCOPE[level];
    test(`Web users: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        const ids = await allUsers(page);
        test.info().annotations.push({ type: 'info', description: `${level} lists ${ids.length} web users: ${ids.join(', ')}` });
        // booleans, not toContain(list): the failure screenshot circles texts quoted as "portal showed", and the listed
        // users are not the problem (24 Dec 2026, Derrick: the correct rows were circled as THIS FAILED)
        const missing = sc.inScope.filter((u) => !ids.includes(u));
        const extra = sc.outScope.filter((u) => ids.includes(u));
        await homePage.captureStep(`${level}: ${ids.length} web users listed` +
          (missing.length ? ` | EXPECTED BUT NOT LISTED: ${missing.join(', ')}` : '') + (extra.length ? ` | OUT OF SCOPE BUT LISTED: ${extra.join(', ')}` : ''));
        for (const u of sc.inScope) await mpStep(`In scope: ${u} listed`, async () => {
          expect.soft(ids.includes(u), `${u} (in scope) is in the list of ${ids.length} users`).toBe(true);
        });
        for (const u of sc.outScope) await mpStep(`Out of scope: ${u} not listed`, async () => {
          expect.soft(ids.includes(u), `${u} (out of scope) is NOT in the list`).toBe(false);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-007', HQ: 'TC-FB-MP-ADM-008', Merchant: 'TC-FB-MP-ADM-009' })) {
    test(`Web users: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const u of SCOPE[level].outScope) {
          await mpStep(`Search "${u}" -> "No record found"`, async () => {
            const r = await searchBox(page, '/admin', u);
            expect.soft(rowsWith(r, u).length, `${u} not found`).toBe(0);
            expect.soft(r.noRecord, '"No record found"').toBe(true);
            expect.soft(r.error, 'no error page').toBe(false);
            await homePage.captureStep(`${level}: search ${u}`);
          });
        }
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-010', HQ: 'TC-FB-MP-ADM-011', Merchant: 'TC-FB-MP-ADM-012' })) {
    const sc = SCOPE[level];
    test(`Web users: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        test.skip(!sc.outItemIds.length, `No itemid of an out-of-scope web user for the ${level} level in the Test Data (itemids of TD-05a / TD-07e to be noted from the System Portal)`);
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const itemid of sc.outItemIds) {
          await mpStep(`/admin/details?itemid=${itemid} -> Access Denied`, async () => {
            const r = await openDenied(page, `/admin/details?itemid=${itemid}`);
            expect.soft(r.denied, `Access Denied (got ${r.url})`).toBe(true);
            await homePage.captureStep(`${level}: /admin/details?itemid=${itemid}`);
          });
        }
        await mpStep(`Own user ${MP_LEVELS[level].user} opens normally`, async () => {
          await page.goto('/admin');
          const own = await rowItemId(page, MP_LEVELS[level].user);
          const r = await openDenied(page, `/admin/details?itemid=${own}`);
          expect.soft(r.denied, 'own user not refused').toBe(false);
          await homePage.captureStep(`${level}: own user details`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-016', HQ: 'TC-FB-MP-ADM-017', Merchant: 'TC-FB-MP-ADM-018' })) {
    test(`Web users: filter by Role, Status and Date; export - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const role of S.webUserRoles.slice(1)) {
          await mpStep(`Role = ${role}: every row has that role`, async () => {
            await page.goto('/admin');
            const r = await filterOnPage(page, { role });
            expect.soft(r.error, 'no error page').toBe(false);
            expect.soft(r.rows.filter((c) => !ROLE_MATCH[role].test(c[1] ?? '')).map((c) => `${c[0]} (${c[1]})`), `rows not "${role}"`).toEqual([]);
            await homePage.captureStep(`${level}: Role ${role} - ${r.total}`);
          });
        }
        for (const status of S.webUserStatus.slice(1)) {
          await mpStep(`Status = ${status}: every row has that status`, async () => {
            await page.goto('/admin');
            const r = await filterOnPage(page, { status });
            expect.soft(r.rows.filter((c) => (c[2] ?? '') !== status).map((c) => `${c[0]} (${c[2]})`), `rows not ${status}`).toEqual([]);
          });
        }
        await mpStep('Date = the Created Date of the first user: only users created that day', async () => {
          await page.goto('/admin');
          const all = await readList(page);
          const day = all.rows[0]?.[3] ?? '';
          const r = await filterOnPage(page, { from: day, to: day });
          expect.soft(r.rows.filter((c) => c[3] !== day).map((c) => `${c[0]} (${c[3]})`), `rows not created ${day}`).toEqual([]);
          expect.soft(rowsWith(r, all.rows[0]?.[0] ?? '-').length, `${all.rows[0]?.[0]} listed`).toBe(1);
        });
        await mpStep('Export to CSV = the listed users', async () => {
          await page.goto('/admin');
          const r = await readList(page);
          const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), page.getByText('Export to CSV', { exact: true }).click()]);
          const file = test.info().outputPath(`export-${dl.suggestedFilename()}`);
          await dl.saveAs(file);
          const csv = fs.readFileSync(file, 'utf8');
          await test.info().attach('exported CSV', { path: file, contentType: 'text/csv' });
          expect.soft(csv.split(/\r?\n/).filter((l) => l.trim()).length - 1, 'CSV rows = Total Records').toBe(r.total);
          for (const c of r.rows) expect.soft(csv, `${c[0]} in the CSV`).toContain(c[0]);
          await homePage.captureStep(`${level}: export ${r.total} users`);
        });
      });
  }

  test('Web users: search and filter field validation - Merchant', testCase({ id: 'TC-FB-MP-ADM-019', module: MODULE, priority: 'Low', gaps: [{
    description: 'The Field Registry gives no Max Length for the search box (the page sets none). % as a wildcard (SR-06) waits for the Search Standard rule to be confirmed.',
    impact: 'Length limit and the % wildcard are not checked here.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      for (const v of [`'`, `"`, '<script>', `<>`]) {
        await mpStep(`Search ${v}: plain text, no error page`, async () => {
          const r = await searchBox(page, '/admin', v);
          expect.soft(r.error, 'no error page').toBe(false);
          expect.soft(r.rows.filter((c) => !c[0].includes(v)).length, 'no unrelated rows').toBe(0);
        });
      }
      await mpStep('Role / Status options as the Field Registry; dates read-only (picker)', async () => {
        await page.goto('/admin');
        expect.soft(await selectOptions(page, 'role')).toEqual(S.webUserRoles);
        expect.soft(await selectOptions(page, 'status')).toEqual(S.webUserStatus);
        for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `${n} read-only`).toHaveAttribute('readonly', /.*/);
        await homePage.captureStep('Merchant: field validation');
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-020', HQ: 'TC-FB-MP-ADM-021', Merchant: 'TC-FB-MP-ADM-022' })) {
    test(`Add a Web User form with the ${level} role options`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/admin/register');
        await mpStep(`Email (max 50), Role ${S.addUserRoles[level].join(' / ')}, Salutation, Name (max 20), Contact +6 prefix (3) + number (8), Submit`, async () => {
          await expect.soft(page.locator('#email'), 'Email max 50').toHaveAttribute('maxlength', '50');
          expect.soft(await selectOptions(page, 'role'), 'Role options of this level').toEqual(S.addUserRoles[level]);
          expect.soft(await selectOptions(page, 'salutation'), 'Salutation').toEqual(S.salutations);
          await expect.soft(page.locator('#name'), 'Name max 20 (sheet; OQ-MP-12)').toHaveAttribute('maxlength', '20');
          await expect.soft(page.locator('#contact_prefix'), 'prefix max 3').toHaveAttribute('maxlength', '3');
          await expect.soft(page.locator('#contact_body'), 'number max 8').toHaveAttribute('maxlength', '8');
          await expect.soft(page.locator('#rightMainContent'), '+6 before the contact').toContainText('+6');
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }).first(), 'Submit').toBeVisible();
          await homePage.captureStep(`${level}: Add a Web User`);
        });
      });
  }

  test('Add a Web User: mandatory fields - Merchant', testCase({ id: 'TC-FB-MP-ADM-026', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, administratorPage: adm }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await page.goto('/admin/register');
      for (const n of ['email', 'name', 'contact_prefix', 'contact_body']) { await page.locator(`#${n}`).click(); await page.locator(`#${n}`).fill(''); }
      await adm.submit();
      await mpStep('Each mandatory field shows its error; Review & Confirm not reached (nothing saved)', async () => {
        const errors = await adm.visibleErrors();
        test.info().annotations.push({ type: 'info', description: `Errors: ${JSON.stringify(errors)}` });
        for (const e of ['emailError', 'nameError', 'contactError']) expect.soft(Object.keys(errors), `${e} shown`).toContain(e);
        expect.soft(await adm.reviewShown(), 'Review & Confirm not shown').toBe(false);
      });
    });

  test('Add a Web User: field format and length - Merchant', testCase({ id: 'TC-FB-MP-ADM-027', module: MODULE, priority: 'Low' }),
    async ({ page, loginPage, consolePage, administratorPage: adm }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      const valid = { email: 'mp.auto.check@example.com', name: 'Auto Check', contact_prefix: '012', contact_body: '3456789' };
      const cases: [string, Partial<typeof valid>, string][] = [
        ['Email not an address', { email: 'not-an-email' }, 'emailError'],
        ['Name 1 character', { name: 'A' }, 'nameError'],
        ['Name 21 characters', { name: 'A'.repeat(21) }, 'nameError'],
        ['Prefix 2 digits', { contact_prefix: '01' }, 'contactError'],
        ['Number 6 digits', { contact_body: '123456' }, 'contactError']
      ];
      for (const [name, bad, errorId] of cases) {
        // Name 21: since 25 Dec the field takes at most 20 characters (Hazirah 29 Dec), so the 21st cannot be typed.
        // The sheet only says "invalid values refused": a field that stops at 20 refuses it, no message needed.
        if (bad.name?.length === 21) {
          await mpStep(`${name}: the field stops at 20 characters (21st refused)`, async () => {
            await page.goto('/admin/register');
            await page.locator('#name').click();
            await page.locator('#name').pressSequentially(bad.name!, { delay: 0 });
            const kept = await page.locator('#name').inputValue();
            await adm.captureStep(`${name}: field kept ${kept.length} characters`);
            expect.soft(kept.length, `${name}: characters kept in the Name field`).toBe(20);
          });
          continue;
        }
        await mpStep(`${name}: refused with ${errorId}, Review not reached`, async () => {
          await page.goto('/admin/register');
          for (const [k, v] of Object.entries({ ...valid, ...bad })) { await page.locator(`#${k}`).click(); await page.locator(`#${k}`).fill(v); }
          await adm.submit();
          const reached = await adm.reviewShown();
          const errors = await adm.visibleErrors();
          await adm.captureStep(`${name}: ${reached ? 'WENT TO REVIEW & CONFIRM (should be refused)' : `refused - ${Object.values(errors).join(' / ') || 'no message'}`}`);
          expect.soft(reached, `${name}: refused (Review & Confirm not reached)`).toBe(false);
          expect.soft(errorId in errors, `${name}: error message ${errorId} shown`).toBe(true);
          if (reached) await adm.backFromReview();     // never Confirm
        });
      }
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-028', HQ: 'TC-FB-MP-ADM-029', Merchant: 'TC-FB-MP-ADM-030' })) {
    const who = SCOPE[level].details;
    test(`Web User Details shows the user and its actions - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        let itemid = who.itemid ?? '';
        if (!itemid) { await page.goto('/admin'); itemid = await rowItemId(page, who.id); }
        expect(itemid, `itemid of ${who.id}`).not.toBe('');
        await page.goto(`/admin/details?itemid=${itemid}`);
        const main = page.locator('#rightMainContent');
        const text = (await main.innerText()).replace(/\s+/g, ' ');
        const suspended = /\bSuspended\b/.test(text);
        await mpStep(`${who.id}: User ID, Email Address, Role, Name, Contact No.`, async () => {
          for (const l of ['User ID', 'Email Address', 'Role', 'Name', 'Contact No.']) expect.soft(text, l).toContain(l);
          expect.soft(text, 'its User ID').toContain(who.id);
        });
        await mpStep(suspended ? 'Suspended: Edit, Status History, Reinstate only' : 'Active: Edit, Status History, Reset Password, Suspend', async () => {
          const want = suspended ? ['Edit Web User Details', 'Status History', 'Reinstate Web User Access'] : ['Edit Web User Details', 'Status History', 'Reset Password', 'Suspend Web User Access'];
          const not = suspended ? ['Reset Password', 'Suspend Web User Access'] : ['Reinstate Web User Access'];
          for (const a of want) await expect.soft(main.getByText(a).first(), `"${a}" shown`).toBeVisible();
          for (const a of not) await expect.soft(main.getByText(a, { exact: true }), `"${a}" not shown`).toHaveCount(0);
          test.info().annotations.push({ type: 'info', description: `${who.id} is ${suspended ? 'Suspended' : 'Active'}` });
          await homePage.captureStep(`${level}: Web User Details ${who.id}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-042', HQ: 'TC-FB-MP-ADM-043', Merchant: 'TC-FB-MP-ADM-044' })) {
    const who = SCOPE[level].details;
    test(`Web user Status History - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, administratorPage: adm }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        let itemid = who.itemid ?? '';
        if (!itemid) { await page.goto('/admin'); itemid = await rowItemId(page, who.id); }
        await page.goto(`/admin/details?itemid=${itemid}`);
        const h = await adm.statusHistory();
        await mpStep(`${who.id}: 4 columns; the registration row first; each row with the acting user`, async () => {
          test.info().annotations.push({ type: 'info', description: `Columns: ${h.columns.join(' | ')}; rows: ${h.rows.map((r) => Object.values(r).join(' / ')).join(' || ')}` });
          expect.soft(h.columns.length, '4 columns').toBe(4);
          expect.soft(h.rows.length, 'at least the registration row').toBeGreaterThan(0);
          expect.soft(Object.values(h.rows[0] ?? {}).join(' '), 'first row = registration').toMatch(/regist|activat|creat|new/i);
          const userCol = h.columns.find((c) => /User/i.test(c)) ?? '';
          expect.soft(h.rows.filter((r) => !(r[userCol] ?? '').trim()).length, 'rows without the acting user').toBe(0);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-045', HQ: 'TC-FB-MP-ADM-046', Merchant: 'TC-FB-MP-ADM-047' })) {
    test(`User Activities page shows search, action filter, columns and export - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/admin/auditTrail');
        const r = await readList(page);
        await mpStep('Search "User ID"; Action; Date; columns; paging; Export to CSV', async () => {
          await expect.soft(page.locator('#search')).toHaveValue('User ID');
          expect.soft((await selectOptions(page, 'action'))[0], 'Action filter').toBe('Select One');
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
          expect.soft(squash(r.columns)).toEqual(squash(S.auditColumns));
          await expect.soft(page.locator('#pageInfo').first(), 'paging "Page x of y"').toContainText(/Page\s+\d+\s+of\s+\d+/);
          await expect.soft(page.getByText('Export to CSV', { exact: true })).toBeVisible();
          await homePage.captureStep(`${level}: User Activities - ${r.total}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-ADM-048', HQ: 'TC-FB-MP-ADM-049', Merchant: 'TC-FB-MP-ADM-050' })) {
    // users whose logins of this run must / must not be seen (the 3 levels all log in during the run)
    const sees: Record<MerchantLevel, string[]> = { Master: [U.td01, U.td03, U.td04], HQ: [U.td03], Merchant: [U.td04] };
    const notSees: Record<MerchantLevel, string[]> = { Master: [U.td07e], HQ: [U.td01, U.td04, U.td07e], Merchant: [U.td01, U.td03, U.td07e] };
    test(`Audit Trail lists ${level}-scope activities only`, testCase({ id, module: MODULE, priority: 'High', gaps: [{
      description: 'Activities of this run are the logins of the three main users (TD-01, TD-03, TD-04); TD-07 users are not in the Test Data yet, so TD-07 is only checked by its web user ID.',
      impact: 'Activities of the HQ\'s branches (TD-05, TD-06) and of TD-07 users are not generated by this run.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const u of sees[level]) {
          await mpStep(`Search ${u}: its activities are listed`, async () => {
            const r = await searchBox(page, '/admin/auditTrail', u);
            expect.soft(rowsWith(r, u).length, `${u} activities listed`).toBeGreaterThan(0);
            await homePage.captureStep(`${level}: audit ${u} - ${r.total}`);
          });
        }
        for (const u of notSees[level]) {
          await mpStep(`Search ${u}: nothing (out of scope)`, async () => {
            const r = await searchBox(page, '/admin/auditTrail', u);
            expect.soft(rowsWith(r, u).length, `${u} activities not listed`).toBe(0);
            await homePage.captureStep(`${level}: audit ${u} - ${r.total}`);
          });
        }
      });
  }

  test('Action filter lists only supported actions, each once - Merchant', testCase({ id: 'TC-FB-MP-ADM-051', module: MODULE, priority: 'Low' }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await page.goto('/admin/auditTrail');
      const opts = await selectOptions(page, 'action');
      test.info().annotations.push({ type: 'info', description: `${opts.length} actions: ${opts.join(' | ')}` });
      await mpStep('Each action once', async () => {
        const twice = [...new Set(opts.filter((o, i) => opts.indexOf(o) !== i))];
        expect.soft(twice, 'actions listed more than once').toEqual([]);
      });
      await mpStep(`Not offered: ${S.auditNotSupported.join(', ')}`, async () => {
        expect.soft(opts.filter((o) => S.auditNotSupported.includes(o)), 'unsupported actions offered').toEqual([]);
        await homePage.captureStep('Merchant: Action filter');
      });
    });
});
