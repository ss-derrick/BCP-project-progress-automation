import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import {
  filterOnPage, mainText, openDenied, portalTime, quicklinkOptions, readAllPages, readHistory, readList, rowsWith, searchBox,
  selectOptions, squash, submitEmpty
} from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Manage Mobile Users (sheet module MU).
//   001-003 page elements | 004-006 own scope listed | 007-009 out-of-scope not found | 010-012 out-of-scope URL refused
//   017-019 filters | 020-021 company-scoped list | 022-024 details | 025-027 Status History | 031 Suspend form
//   039 suspended by the bank | 041-043 no register / edit
// Read-only: no suspend / reinstate / Reset User PIN is submitted (the empty-form check aborts the request), Export never clicked.
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/manageMobileUsers

const MODULE = 'Manage Mobile Users';
const M = D.mu;
const C = D.company;
type Mu = typeof M.td08;

const SCOPE: Record<MerchantLevel, { inScope: Mu[]; outUsers: Mu[]; outMids: string[]; own: Mu; note: string; activeRange: [string, string, Mu] }> = {
  Master: { inScope: [M.td08, M.td06a, M.td17c], outUsers: [M.td07a, M.td15a], outMids: [C.td07.mid, C.td15.mid], own: M.td08,
    note: 'every company linked to the Master (through its HQs and directly)', activeRange: ['01 Oct 2026', '31 Oct 2026', M.td06a] },
  HQ: { inScope: [M.td06a], outUsers: [M.td08, M.td07a, M.td15a, M.td17c], outMids: [C.td04.mid, C.td07.mid, C.td15.mid, C.td17a.mid], own: M.td06a,
    note: 'only the companies linked to this HQ (TD-05, TD-06)', activeRange: ['01 Oct 2026', '31 Oct 2026', M.td06a] },
  Merchant: { inScope: [M.td08], outUsers: [M.td06a, M.td07a, M.td15a, M.td17c], outMids: [C.td05.mid, C.td06.mid, C.td07.mid, C.td15.mid, C.td17a.mid], own: M.td08,
    note: 'only its own company (TD-04)', activeRange: ['01 Jan 2023', '31 Jan 2023', M.td08] }
};
const exportManual = (what: string) => ({
  title: `${what}: Export to CSV content`,
  reason: 'The Transactions Export to CSV emails the file to the company authoriser (24 Dec 2026); the automation does not click any Export to CSV, so no email goes to a real person on every run.',
  handling: `Click Export to CSV on the ${what} list and check the file (or the email) holds the listed rows only.`
});
const userCol = (r: { columns: string[] }) => r.columns.findIndex((c) => /Mobile User ID/i.test(c));

test.describe('Merchant Portal Mobile Users', { tag: '@mobileUsers' }, () => {

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-001', HQ: 'TC-FB-MP-MU-002', Merchant: 'TC-FB-MP-MU-003' })) {
    test(`All Mobile Users page shows search, filters, columns, Quicklink and export - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], manual: [exportManual('Mobile User Summary')] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/mobileUser');
        const r = await readList(page);
        await mpStep(`Search "${S.muSearch}"; Status ${S.muStatus.join(' / ')}; Date from / to`, async () => {
          await expect.soft(page.locator('#search'), 'search box text').toHaveValue(S.muSearch);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.muStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
        });
        await mpStep(`Columns ${S.muColumns.join(', ')}; Quicklink View Details / View Transactions / Suspend or Reinstate; Export; no Add Mobile User`, async () => {
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.muColumns));
          const q = await quicklinkOptions(page);
          expect.soft(q.length, `Quicklink options (${q.join(', ')})`).toBe(S.muQuicklinks.length);
          S.muQuicklinks.forEach((o, i) => expect.soft(q[i] ?? '', `Quicklink ${i + 1}`).toMatch(new RegExp(`^(${o})$`)));
          await expect.soft(page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }), 'Export to CSV').toHaveCount(1);
          expect.soft(/Add Mobile User|Register/i.test(await mainText(page)), 'Add Mobile User offered').toBe(false);
          await homePage.captureStep(`${level}: All Mobile Users`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-004', HQ: 'TC-FB-MP-MU-005', Merchant: 'TC-FB-MP-MU-006' })) {
    const sc = SCOPE[level];
    test(`Mobile users: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: '"Total Records equals the count for that scope" needs the count from the System Portal: here each listed row is checked against the out-of-scope MIDs of the Test Data, and the in-scope samples must be listed.',
      impact: 'A record of a company that is neither an in-scope sample nor a listed out-of-scope company is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/mobileUser');
        const r = await readAllPages(page);
        const companies = [...new Set(r.rows.map((c) => (c[0] ?? '').match(/\(([^)]*)\)\s*$/)?.[1] ?? ''))].filter(Boolean);
        test.info().annotations.push({ type: 'info', description: `${level}: ${r.total} mobile users; companies: ${companies.join(', ')}` });
        await mpStep(`In-scope samples listed (${sc.note}): ${sc.inScope.map((u) => u.id).join(', ')}`, async () => {
          const col = userCol(r);
          for (const u of sc.inScope) expect.soft(r.rows.some((c) => c[col] === u.id), `${u.id} listed`).toBe(true);
        });
        await mpStep(`No row of an out-of-scope MID (${sc.outMids.join(', ')})`, async () => {
          for (const mid of sc.outMids) {
            const hit = rowsWith(r, mid);
            if (hit.length) {
              await page.goto(`/mobileUser/search?search=${encodeURIComponent(hit[0][userCol(r)] ?? '')}`);
              await homePage.captureStep(`OUT-OF-SCOPE LISTED: ${mid} (${hit.length} rows)`);
            }
            expect.soft(hit.length, `rows of out-of-scope MID ${mid}`).toBe(0);
          }
          await page.goto('/mobileUser');
          await homePage.captureStep(`${level}: Mobile User Summary - ${r.total}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-007', HQ: 'TC-FB-MP-MU-008', Merchant: 'TC-FB-MP-MU-009' })) {
    const sc = SCOPE[level];
    test(`Mobile users: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const u of sc.outUsers) {
          await mpStep(`Search "${u.id}" -> "No record found"`, async () => {
            const r = await searchBox(page, '/mobileUser', u.id);
            const hit = r.rows.filter((c) => c[userCol(r)] === u.id);
            expect.soft(r.error, 'no error page').toBe(false);
            if (hit.length) await homePage.captureStep(`OUT-OF-SCOPE FOUND: ${u.id}`);
            expect.soft(hit.length, `${u.id} must not be found`).toBe(0);
          });
        }
        await homePage.captureStep(`${level}: last out-of-scope search`);
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-010', HQ: 'TC-FB-MP-MU-011', Merchant: 'TC-FB-MP-MU-012' })) {
    const sc = SCOPE[level];
    const known = sc.outUsers.filter((u) => u.itemid);
    const unknown = sc.outUsers.filter((u) => !u.itemid);
    test(`Mobile users: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: unknown.length ? [{
      description: `No itemid for ${unknown.map((u) => u.id).join(', ')} in the Test Data (not visible from the Merchant Portal; to be noted from the System Portal).`,
      impact: 'Those mobile users are not opened by URL.'
    }] : undefined }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const u of known) {
          for (const path of [`/mobileUser/details?itemid=${u.itemid}`, `/mobileUser/suspend?itemid=${u.itemid}`]) {
            await mpStep(`${path} (${u.id}) -> Access Denied`, async () => {
              const r = await openDenied(page, path);
              if (!r.denied) await homePage.captureStep(`OPENED: ${path} (${u.id})`);
              expect.soft(r.denied, `${path}: Access Denied (got ${r.url})`).toBe(true);
            });
          }
        }
        await mpStep(`Own-scope ${sc.own.id} opens normally`, async () => {
          const r = await openDenied(page, `/mobileUser/details?itemid=${sc.own.itemid}`);
          expect.soft(r.denied, 'own record not refused').toBe(false);
          await expect.soft(page.locator('#rightMainContent')).toContainText(sc.own.id);
          await homePage.captureStep(`${level}: own mobile user`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-017', HQ: 'TC-FB-MP-MU-018', Merchant: 'TC-FB-MP-MU-019' })) {
    const sc = SCOPE[level];
    const [from, to, sample] = sc.activeRange;
    test(`Filter by Status and Date; export - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', manual: [exportManual('Mobile User Summary')] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep(`Status = Active, ${from} - ${to} (covers ${sample.id}): only active users of the scope created in the range`, async () => {
          await page.goto('/mobileUser');
          const r = await filterOnPage(page, { status: 'Active', from, to });
          expect.soft(r.rows.some((c) => c[userCol(r)] === sample.id), `${sample.id} listed`).toBe(true);
          const st = r.columns.findIndex((c) => /^Status/i.test(c));
          const dt = r.columns.findIndex((c) => /Date/i.test(c));
          expect.soft(r.rows.filter((c) => !/active/i.test(c[st] ?? '')).length, 'rows not Active').toBe(0);
          const lo = portalTime(from), hi = portalTime(to);
          expect.soft(r.rows.filter((c) => { const t = portalTime((c[dt] ?? '').split('/')[0]); return !(t >= lo && t <= hi); }).length, 'rows outside the range').toBe(0);
          for (const mid of sc.outMids) expect.soft(rowsWith(r, mid).length, `rows of out-of-scope ${mid}`).toBe(0);
          await homePage.captureStep(`${level}: Active ${from} - ${to} (${r.total})`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-020', HQ: 'TC-FB-MP-MU-021' } as Record<MerchantLevel, string>)) {
    const co = C.td06;
    test(`Company-scoped mobile user list - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/mobileUser/company?itemid=${co.itemid}`);
        const r = await readAllPages(page);
        await mpStep(`Only ${co.name} users (${M.td06a.id}); View Company Details; no search box`, async () => {
          expect.soft(await mainText(page), 'header').toContain(`MID: ${co.mid}`);
          expect.soft(r.rows.some((c) => c[userCol(r)] === M.td06a.id), `${M.td06a.id} listed`).toBe(true);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' })).not.toHaveCount(0);
          await expect.soft(page.locator('#search'), 'no search box').toHaveCount(0);
          test.info().annotations.push({ type: 'info', description: `${co.name}: ${r.rows.map((c) => c[userCol(r)]).join(', ')}` });
          await homePage.captureStep(`${level}: ${co.name} mobile users`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-022', HQ: 'TC-FB-MP-MU-023', Merchant: 'TC-FB-MP-MU-024' })) {
    const u = SCOPE[level].own;
    test(`Mobile User Details shows company, user and MID details; no edit - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/mobileUser/details?itemid=${u.itemid}`);
        const text = await mainText(page);
        await mpStep(`${u.id}: ${S.muSections.join(', ')}`, async () => {
          expect.soft(text).toContain(u.id);
          for (const s of S.muSections) expect.soft(text.includes(s), `section "${s}"`).toBe(true);
        });
        await mpStep(`Actions ${S.muDetailActions.join(', ')}; no Edit`, async () => {
          const links = (await page.locator('#rightMainContent a').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
          for (const a of S.muDetailActions) expect.soft(links.some((l) => new RegExp(`^(${a})`).test(l)), `"${a}"`).toBe(true);
          expect.soft(links.filter((l) => /^Edit/i.test(l)), 'Edit link').toEqual([]);
          await homePage.captureStep(`${level}: ${u.id} details`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-025', HQ: 'TC-FB-MP-MU-026', Merchant: 'TC-FB-MP-MU-027' })) {
    const u = SCOPE[level].own;
    test(`Mobile user Status History pop-up - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/mobileUser/statusHistory?itemid=${u.itemid}`);
        const h = await readHistory(page);
        await mpStep(`${u.id}: Date / Time + user, Status, Reason, Description; oldest first`, async () => {
          for (const c of S.historyColumns) expect.soft(h.columns.some((x) => x.startsWith(c)), `column "${c}" (got ${h.columns.join(' | ')})`).toBe(true);
          const t = h.rows.map((r) => portalTime(r[0] ?? ''));
          const bad = t.findIndex((v, i) => i > 0 && v < t[i - 1]);
          expect.soft(bad, bad < 0 ? 'oldest first' : `row ${bad + 1} is older than the row above`).toBe(-1);
          expect.soft(h.rows.filter((r) => !(r[1] ?? '').trim()).length, 'rows without the acting user').toBe(0);
          test.info().annotations.push({ type: 'info', description: h.rows.map((r) => r.join(' / ')).join(' || ') });
          await homePage.captureStep(`${level}: ${u.id} Status History`);
        });
      });
  }

  test('Suspend Mobile User Access form and mandatory description - Merchant', testCase({ id: 'TC-FB-MP-MU-031', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const u = M.td08;
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await page.goto(`/mobileUser/suspend?itemid=${u.itemid}`);
      const text = await mainText(page);
      await mpStep(`Mobile User ID ${u.id}, Effective Date today, Reason ${S.muSuspendReasons.join(' / ')}, Description 250 + counter`, async () => {
        expect.soft(text).toMatch(new RegExp(`Mobile User ID\\s*:?\\s*${u.id}`));
        expect.soft(text).toContain(`Effective Date : ${portalToday()}`);
        expect.soft(await selectOptions(page, 'reason'), 'Reason options').toEqual(S.muSuspendReasons);
        await expect.soft(page.locator('textarea[name="description"]'), 'maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
        await expect.soft(page.locator('[name="countdown"]'), 'counter').toHaveValue(String(S.descriptionMax));
        await homePage.captureStep('Merchant: Suspend Mobile User Access form');
      });
      await mpStep(`Submit with Description empty -> "${S.emptyDescription}"`, async () => {
        const r = await submitEmpty(page, 'suspendForm');
        expect.soft(r.messages.join(' | '), 'message').toContain(S.emptyDescription);
        expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
        await homePage.captureStep('Merchant: empty description');
      });
      await mpStep('Type 251 characters: stops at 250', async () => {
        const box = page.locator('textarea[name="description"]');
        await box.fill('');
        await box.pressSequentially('a'.repeat(S.descriptionMax + 1), { delay: 0 });
        expect.soft((await box.inputValue()).length, 'characters kept').toBe(S.descriptionMax);
        await expect.soft(page.locator('[name="countdown"]'), 'counter at 0').toHaveValue('0');
        await homePage.captureStep('Merchant: 251 characters typed');
      });
    });

  test('Mobile user suspended by the bank cannot be reinstated in the Merchant Portal', testCase({ id: 'TC-FB-MP-MU-039', module: MODULE, priority: 'High', gaps: [{
    description: 'Step 5 (replaying a reinstate request) is not done: it would need a captured reinstate request and could change the record.',
    impact: 'A server that accepts a replayed reinstate is not detected.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const u = M.td18b;
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      const checkPage = async (how: string) => {
        const refused = page.url().includes('/issue/');
        if (refused) {
          await homePage.captureStep(`Master: Reinstate ${u.id} (${how}) - ${await page.title()}`);
          expect.soft(refused, `${how}: the "Reinstate Mobile User Access" page with the bank message opens (got ${page.url()}, "${await page.title()}")`).toBe(false);
          return;
        }
        const text = await mainText(page);
        // the mobile user page prints "MID : <mid>" (space before the colon), the sheet "MID: <mid>": same header
        expect.soft(text, `${how}: header MID`).toMatch(new RegExp(`MID\\s*:\\s*${C.td18.mid}`));
        expect.soft(text, `${how}: heading`).toContain('Reinstate Mobile User Access');
        expect.soft(text, `${how}: bank message`).toContain(S.bankSuspended('mobile user'));
        await expect.soft(page.locator('#rightMainContent select, #rightMainContent textarea'), `${how}: Reason / Description fields`).toHaveCount(0);
        await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }), `${how}: Submit`).toHaveCount(0);
        await homePage.captureStep(`Master: Reinstate ${u.id} (${how})`);
      };
      await mpStep(`${u.id} (${C.td18.name}) is Suspended; latest Status History row by the bank`, async () => {
        await page.goto(`/mobileUser/details?itemid=${u.itemid}`);
        expect.soft(await mainText(page)).toMatch(/Suspended/);
        await homePage.captureStep(`Master: ${u.id} details`);
        await page.goto(`/mobileUser/statusHistory?itemid=${u.itemid}`);
        const last = (await readHistory(page)).rows.at(-1) ?? [];
        expect.soft(last.join(' '), 'latest row Suspended by a BANK USER').toMatch(/BANK USER.*Suspended/i);
      });
      await mpStep('Reinstate Mobile User Access from the details page: ONLY the bank message', async () => {
        await page.goto(`/mobileUser/details?itemid=${u.itemid}`);
        await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Mobile User Access\s*$/ }).first().click()]);
        await checkPage('details page');
      });
      await mpStep(`/mobileUser/unsuspend?itemid=${u.itemid} opened directly: the same`, async () => {
        await page.goto(`/mobileUser/unsuspend?itemid=${u.itemid}`);
        await checkPage('direct URL');
      });
      await mpStep('Still Suspended', async () => {
        await page.goto(`/mobileUser/details?itemid=${u.itemid}`);
        expect.soft(await mainText(page)).toMatch(/Suspended/);
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-MU-041', HQ: 'TC-FB-MP-MU-042', Merchant: 'TC-FB-MP-MU-043' })) {
    const u = SCOPE[level].own;
    test(`No register, bulk upload or edit for mobile users - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep('No Add / Register / Bulk upload / Edit on the list and the details page', async () => {
          for (const p of ['/mobileUser', `/mobileUser/details?itemid=${u.itemid}`]) {
            await page.goto(p);
            const links = (await page.locator('#rightMainContent a, #leftContent a, .quicklinkBox a').allInnerTexts()).map((t) => t.trim());
            expect.soft(links.filter((l) => /^(Add|Register|Bulk|Edit)/i.test(l)), `${p}: actions`).toEqual([]);
          }
        });
        for (const p of ['/mobileUser/register', `/mobileUser/updateDetails?itemid=${u.itemid}`]) {
          await mpStep(`${p} -> Access Denied or an error page, never a working form`, async () => {
            await page.goto(p);
            await page.waitForLoadState('load');
            const refused = page.url().includes('/issue/');
            const form = await page.locator('#rightMainContent input[name="name"], #rightMainContent input[name="email"]').count();
            if (!refused) await homePage.captureStep(`WORKING FORM: ${p} - ${await page.title()}`);
            else await homePage.captureStep(`${level}: ${p}`);
            expect.soft(refused && !form, `${p}: refused (got ${page.url()}, "${await page.title()}", ${form} editable fields)`).toBe(true);
          });
        }
      });
  }
});
