import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import {
  editableFields, filterOnPage, mainText, openDenied, portalTime, quicklinkOptions, readAllPages, readHistory, readList,
  rowsWith, searchBox, selectOptions, squash, submitEmpty
} from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - All Companies (sheet module CMP). Master and HQ only; Merchant has no company pages.
//   001-002 page elements | 003-004 own scope listed | 005-006 out-of-scope not found | 007-009 URL refused
//   010-011 filters | 015-016 Quicklinks | 017 order / paging | 018-019 details read-only | 020-021 Status History
//   022-023 Switch Company | 024 merchant's own details | 025-026 Suspend Authoriser form | 029-030 Reinstate form
//   031-032 suspended by the bank | 033-038 parent companies | 040 parent URL refused | 043 parent filter
// Read-only: no suspend / reinstate is ever submitted (empty-form checks abort the request), Export to CSV is never clicked.
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/allCompanies

const MODULE = 'All Companies';
type Co = typeof D.company.td04;
const C = D.company;
type Lvl = Exclude<MerchantLevel, 'Merchant'>;

const SCOPE: Record<Lvl, { inScope: Co[]; out: Co[]; own: Co; note: string; parentsIn: string[]; parentsOut: string[] }> = {
  Master: { inScope: [C.td04, C.td05, C.td06, C.td17a], out: [C.td07, C.td15], own: C.td05,
    note: 'every company linked to the Master (through its HQs and directly)', parentsIn: [D.parents.td01.name, D.parents.td03.name, D.parents.td17.name], parentsOut: [] },
  HQ: { inScope: [C.td05, C.td06], out: [C.td04, C.td07, C.td15, C.td17a], own: C.td06,
    note: 'only the companies linked to this HQ (TD-05, TD-06)', parentsIn: [D.parents.td03.name], parentsOut: [D.parents.td01.name, D.parents.td17.name] }
};
const levels2 = (ids: Record<Lvl, string>) => byLevel(ids as Record<MerchantLevel, string>);
const midOf = (row: string[]) => row[0] ?? '';
const exportManual = (what: string) => ({
  title: `${what}: Export to CSV content`,
  reason: 'The Transactions Export to CSV emails the file to the company authoriser (24 Dec 2026); the automation does not click any Export to CSV, so no email goes to a real person on every run.',
  handling: `Click Export to CSV on the ${what} list and check the file (or the email) holds the listed rows only.`
});

test.describe('Merchant Portal All Companies', { tag: '@companies' }, () => {

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-001', HQ: 'TC-FB-MP-CMP-002' })) {
    test(`All Companies page shows search, filters, columns, Quicklink and export - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], manual: [exportManual('Company Summary')] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/company');
        const r = await readList(page);
        await mpStep(`Search "${S.cmpSearch}"; Status ${S.cmpStatus.join(' / ')}; Date from / to`, async () => {
          await expect.soft(page.locator('#search'), 'search box text').toHaveValue(S.cmpSearch);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.cmpStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
        });
        await mpStep(`Columns ${S.cmpColumns.join(', ')}; Quicklink ${S.cmpQuicklinks.join(', ')}; Export to CSV`, async () => {
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.cmpColumns));
          expect.soft(await quicklinkOptions(page), 'Quicklink options').toEqual(S.cmpQuicklinks);
          await expect.soft(page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }), 'Export to CSV').toHaveCount(1);
        });
        await mpStep(`No ${S.cmpNotOffered.join(' / ')}`, async () => {
          const text = await mainText(page);
          for (const a of S.cmpNotOffered) expect.soft(text.includes(a), `"${a}" offered`).toBe(false);
          await homePage.captureStep(`${level}: All Companies`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-003', HQ: 'TC-FB-MP-CMP-004' })) {
    const sc = SCOPE[level as Lvl];
    test(`Company Summary: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: 'The sheet gives the count of 18 Dec (Master 5, HQ 4). Companies get linked over time, so the count is reported, and each listed MID is checked against the out-of-scope companies of the Test Data.',
      impact: 'A company that is neither an in-scope sample nor a listed out-of-scope company is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/company');
        const r = await readAllPages(page);
        test.info().annotations.push({ type: 'info', description: `${level}: Total Records ${r.total}: ${r.rows.map((c) => midOf(c).replace(/^.*\(/, '(')).join(', ')}` });
        await mpStep(`In-scope companies listed (${sc.note}): ${sc.inScope.map((c) => c.name).join(', ')}`, async () => {
          for (const c of sc.inScope) expect.soft(rowsWith(r, c.mid).length > 0, `${c.name} (${c.mid}) listed`).toBe(true);
        });
        await mpStep(`Out-of-scope companies NOT listed: ${sc.out.map((c) => `${c.name} ${c.mid}`).join(', ')}`, async () => {
          for (const c of sc.out) {
            const hit = rowsWith(r, c.mid).length > 0;
            if (hit) await homePage.captureStep(`OUT-OF-SCOPE LISTED: ${c.name} (${c.mid})`);
            expect.soft(hit, `${c.name} (${c.mid}) must not be listed`).toBe(false);
          }
          await homePage.captureStep(`${level}: Company Summary - ${r.total} companies`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-005', HQ: 'TC-FB-MP-CMP-006' })) {
    const sc = SCOPE[level as Lvl];
    test(`Company Summary: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const c of sc.out) {
          for (const v of [c.mid, c.authoriser]) {
            await mpStep(`Search "${v}" (${c.name}) -> no row of ${c.mid}`, async () => {
              const r = await searchBox(page, '/company', v);
              const hit = rowsWith(r, c.mid).length > 0;
              expect.soft(r.error, 'no error page').toBe(false);
              if (hit) await homePage.captureStep(`OUT-OF-SCOPE FOUND by "${v}"`);
              expect.soft(hit, `search "${v}" must not return ${c.name} (${c.mid})`).toBe(false);
            });
          }
        }
        await homePage.captureStep(`${level}: last out-of-scope search`);
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-007', HQ: 'TC-FB-MP-CMP-008' })) {
    const sc = SCOPE[level as Lvl];
    const ids = sc.out.filter((c) => c.itemid);
    test(`Company Summary: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: sc.out.some((c) => !c.itemid) ? [{
      description: `No itemid for ${sc.out.filter((c) => !c.itemid).map((c) => c.name).join(', ')} in the Test Data (not visible from this level; to be noted from the System Portal).`,
      impact: 'Those companies are not opened by URL.'
    }] : undefined }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const c of ids) {
          await mpStep(`/company/viewDetails?itemid=${c.itemid} (${c.name}) -> Access Denied`, async () => {
            const r = await openDenied(page, `/company/viewDetails?itemid=${c.itemid}`);
            if (!r.denied) await homePage.captureStep(`OPENED: ${c.name} details`);
            expect.soft(r.denied, `${c.name}: Access Denied (got ${r.url})`).toBe(true);
          });
        }
        await mpStep(`Own-scope ${sc.own.name} opens normally`, async () => {
          const r = await openDenied(page, `/company/viewDetails?itemid=${sc.own.itemid}`);
          expect.soft(r.denied, 'own company not refused').toBe(false);
          await expect.soft(page.locator('#rightMainContent')).toContainText(`MID: ${sc.own.mid}`);
          await homePage.captureStep(`${level}: own company details`);
        });
      });
  }

  test('Merchant level has no company or parent company listings - Merchant', testCase({ id: 'TC-FB-MP-CMP-009', module: MODULE, priority: 'High' }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await mpStep('No All Companies menu', async () => {
        await expect.soft(page.locator('#topNavi a[href="/company"]'), 'All Companies menu').toHaveCount(0);
      });
      for (const p of ['/company', '/company/parentCompanyListing', '/company/searchCompany']) {
        await mpStep(`${p} -> Access Denied`, async () => {
          const r = await openDenied(page, p);
          expect.soft(r.denied, `${p}: Access Denied (got ${r.url})`).toBe(true);
          await homePage.captureStep(`Merchant: ${p}`);
        });
      }
    });

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-010', HQ: 'TC-FB-MP-CMP-011' })) {
    const sc = SCOPE[level as Lvl];
    test(`Filter companies by Status and Created Date range - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await mpStep('Status = Suspended: only suspended companies of the scope (or "No record found")', async () => {
          await page.goto('/company');
          const r = await filterOnPage(page, { status: 'Suspended' });
          expect.soft(r.error, 'no error page').toBe(false);
          expect.soft(r.rows.filter((c) => !/suspended/i.test(c[2] ?? '')).length, 'rows not Suspended').toBe(0);
          for (const c of sc.out) expect.soft(rowsWith(r, c.mid).length > 0, `out-of-scope ${c.name} listed`).toBe(false);
          test.info().annotations.push({ type: 'info', description: `${level} Suspended: ${r.rows.map((c) => midOf(c)).join(' || ') || '(none)'}` });
          await homePage.captureStep(`${level}: Status Suspended - ${r.total}`);
        });
        const k = C.td05;
        await mpStep(`Status = Active, Created Date 01 Sep 2025 - 30 Sep 2025 (covers ${k.name}, created 09 Sep 2025)`, async () => {
          await page.goto('/company');
          const r = await filterOnPage(page, { status: 'Active', from: '01 Sep 2025', to: '30 Sep 2025' });
          expect.soft(rowsWith(r, k.mid).length, `${k.name} listed`).toBe(1);
          expect.soft(r.rows.filter((c) => !/active/i.test(c[2] ?? '')).length, 'rows not Active').toBe(0);
          const lo = portalTime('01 Sep 2025'), hi = portalTime('30 Sep 2025');
          expect.soft(r.rows.filter((c) => { const t = portalTime(c[3] ?? ''); return !(t >= lo && t <= hi); }).length, 'rows created outside the range').toBe(0);
          await homePage.captureStep(`${level}: Active, Sep 2025 - ${r.total}`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-015', HQ: 'TC-FB-MP-CMP-016' })) {
    const co = C.td06;
    test(`Quicklinks open the company-scoped mobile users, readers, transactions and settlements - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const option of S.cmpQuicklinks) {
          await mpStep(`${co.name}: Quicklink "${option}" > Go`, async () => {
            await page.goto('/company');
            const form = page.locator(`form[name="go${co.itemid}"], form#go${co.itemid}`).first();
            await form.locator('select').selectOption({ label: option });
            await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), form.locator('[type=submit], a').filter({ hasText: /Go/ }).first().click().catch(() => form.evaluate((f) => (f as HTMLFormElement).submit()))]);
            await page.waitForLoadState('load');
            const text = await mainText(page);
            expect.soft(page.url().includes('/issue/'), `${option}: no error / Access Denied page (got ${page.url()})`).toBe(false);
            // header: "MID: 202245" (details, mobile users, readers) or "Company: Adaptis UAT Account" (transactions)
            expect.soft(text.includes(`MID: ${co.mid}`) || text.includes(`Company: ${co.name}`), `${option}: header shows ${co.name} (MID ${co.mid})`).toBe(true);
            if (option === 'View Details') expect.soft(await page.title(), 'Company Details').toMatch(/Company Details/);
            else {
              await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' }), `${option}: "View Company Details"`).not.toHaveCount(0);
              const r = await readList(page);
              const others = r.rows.filter((c) => c.join(' ').match(/\d{6,15}-[A-Z]+|\(\D/) && !c.join(' ').includes(co.mid) && !c.join(' ').includes(co.name));
              expect.soft(others.length, `${option}: rows of another company`).toBe(0);
            }
            await homePage.captureStep(`${level}: ${co.name} - ${option}`);
          });
        }
      });
  }

  test('Company list order, paging and export - Master', testCase({ id: 'TC-FB-MP-CMP-017', module: MODULE, priority: 'Low', manual: [exportManual('Company Summary')] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      await page.goto('/company');
      const first = await readList(page);
      const all = await readAllPages(page);
      await mpStep(`Newest first (Created Date); at most ${S.pageSize} rows a page`, async () => {
        const t = all.rows.map((c) => portalTime(c[3] ?? ''));
        const bad = t.findIndex((v, i) => i > 0 && v > t[i - 1]);
        expect.soft(bad, bad < 0 ? 'order' : `row ${bad + 1} (${all.rows[bad]?.[3]}) is newer than the row above (${all.rows[bad - 1]?.[3]})`).toBe(-1);
        expect.soft(first.rows.length, `rows on page 1 (Total ${first.total})`).toBeLessThanOrEqual(S.pageSize);
        if (first.total > S.pageSize) expect.soft(first.rows.length, 'a full first page').toBe(S.pageSize);
        test.info().annotations.push({ type: 'info', description: `Total ${all.total}, ${all.pages} page(s): ${all.rows.map((c) => c[3]).join(', ')}` });
        await homePage.captureStep('Master: Company Summary order');
      });
    });

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-018', HQ: 'TC-FB-MP-CMP-019' })) {
    const co = C.td05;
    test(`Company Details shows all sections read-only - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: [{
      description: 'The sheet compares each value with the System Portal: here every section is checked to be shown, and nothing is editable.',
      impact: 'A value that differs from the System Portal is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        const text = await mainText(page);
        await mpStep(`${co.name}: ${S.cmpSections.length} sections`, async () => {
          expect.soft(text, 'header').toContain(`MID: ${co.mid}`);
          for (const s of S.cmpSections) expect.soft(text.includes(s), `section "${s}"`).toBe(true);
        });
        await mpStep('Nothing editable; no Edit action', async () => {
          expect.soft(await editableFields(page), 'editable fields').toBe(0);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Edit/ }), 'Edit link').toHaveCount(0);
          await homePage.captureStep(`${level}: ${co.name} Company Details`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-020', HQ: 'TC-FB-MP-CMP-021' })) {
    const co = C.td05;
    test(`Company Status History pop-up - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        await expect.soft(page.locator('a').filter({ hasText: /Status History/ }), 'Status History >>').toHaveCount(1);
        await page.goto(`/company/statusHistory?itemid=${co.itemid}`);
        const h = await readHistory(page);
        await mpStep('Date / Time, acting user, Status, Reason, Description; oldest first', async () => {
          for (const c of S.historyColumns) expect.soft(h.columns.some((x) => x.startsWith(c)), `column "${c}" (got ${h.columns.join(' | ')})`).toBe(true);
          const t = h.rows.map((r) => portalTime(r[0] ?? ''));
          const bad = t.findIndex((v, i) => i > 0 && v < t[i - 1]);
          expect.soft(bad, bad < 0 ? 'oldest first' : `row ${bad + 1} (${h.rows[bad]?.[0]}) is older than the row above`).toBe(-1);
          expect.soft(h.rows.filter((r) => !(r[1] ?? '').trim()).length, 'rows without the acting user').toBe(0);
          const roles = [...new Set(h.rows.map((r) => (r[1] ?? '').match(/\(([^)]+)\)/)?.[1] ?? ''))];
          test.info().annotations.push({ type: 'info', description: `${h.rows.length} rows; roles: ${roles.join(', ')}` });
          await homePage.captureStep(`${level}: ${co.name} Status History`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-022', HQ: 'TC-FB-MP-CMP-023' })) {
    const sc = SCOPE[level as Lvl];
    test(`Switch Company finds only ${level}-scope companies`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        // Switch Company opens /company/searchCompany in a pop-up (fancybox iframe): the pop-up page is opened directly here
        const search = async (v: string) => {
          await page.goto('/company/searchCompany');
          const box = page.locator('form[name="searchForMerchant"] [name="search"]');
          await box.fill(v);
          await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), box.press('Enter')]);
          return readList(page);
        };
        await mpStep('Company Details > Switch Company: pop-up "Switch Company" with "Search for a Company"', async () => {
          await page.goto(`/company/viewDetails?itemid=${sc.own.itemid}`);
          await expect.soft(page.locator('a').filter({ hasText: /^\s*Switch Company\s*$/ }).first(), 'Switch Company opens /company/searchCompany').toHaveAttribute('href', '/company/searchCompany');
          await page.goto('/company/searchCompany');
          await expect.soft(page.locator('body')).toContainText('Switch Company');
          await expect.soft(page.locator('form[name="searchForMerchant"] [name="search"]'), 'search box').toBeVisible();
          await homePage.captureStep(`${level}: Switch Company`);
        });
        for (const c of sc.inScope) {
          await mpStep(`${c.name} (${c.mid}) found`, async () => {
            const r = await search(c.mid);
            expect.soft(rowsWith(r, c.mid).length > 0, `${c.name} found`).toBe(true);
          });
        }
        for (const c of sc.out) {
          await mpStep(`${c.name} (${c.mid}) NOT found`, async () => {
            const r = await search(c.mid);
            const hit = rowsWith(r, c.mid).length > 0;
            if (hit) await homePage.captureStep(`OUT-OF-SCOPE FOUND: ${c.name}`);
            expect.soft(hit, `${c.name} must not be found`).toBe(false);
          });
        }
        const pick = sc.inScope.find((c) => c !== sc.own) ?? sc.own;
        await mpStep(`Select ${pick.name}: its details open`, async () => {
          await search(pick.mid);
          const form = page.locator(`form[name="go${pick.itemid}"], form#go${pick.itemid}`).first();
          await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), form.locator('[type=submit], a').filter({ hasText: /Go/ }).first().click().catch(() => form.evaluate((f) => (f as HTMLFormElement).submit()))]);
          await expect.soft(page.locator('#rightMainContent')).toContainText(`MID: ${pick.mid}`);
          await homePage.captureStep(`${level}: switched to ${pick.name}`);
        });
      });
  }

  test('Merchant can open its own company details from View Company Details - Merchant', testCase({ id: 'TC-FB-MP-CMP-024', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      for (const [what, url] of [['Mobile User Details', `/mobileUser/details?itemid=${D.mu.td08.itemid}`], ['Reader Details', `/reader/details?itemid=${D.rdr.td09.itemid}`]] as const) {
        await mpStep(`${what} > View Company Details: own Company Details (${C.td04.name}) opens read-only`, async () => {
          await page.goto(url);
          const link = page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' }).first();
          const href = (await link.getAttribute('href').catch(() => '')) ?? '';
          const visible = await link.isVisible().catch(() => false);
          if (!visible) await homePage.captureStep(`${what}: View Company Details HIDDEN (link to ${href || 'nothing'})`);
          expect.soft(visible, `${what}: View Company Details shown (the link is there but hidden: display:none)`).toBe(true);
          if (visible) await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), link.click()]);
          else if (href) await page.goto(href);    // the hidden link's own URL
          await page.waitForLoadState('load');
          const denied = page.url().includes('/issue/401');
          if (denied) await homePage.captureStep(`ACCESS DENIED from ${what}`);
          expect.soft(denied, `own company details from ${what}: not Access Denied (got ${page.url()})`).toBe(false);
          if (!denied) {
            await expect.soft(page.locator('#rightMainContent')).toContainText(C.td04.name);
            await homePage.captureStep(`Merchant: own Company Details from ${what}`);
          }
        });
      }
    });

  // Suspend / Reinstate Authoriser forms of TD-05a: only the form is checked; the empty Submit never reaches the portal
  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-025', HQ: 'TC-FB-MP-CMP-026' })) {
    const co = C.td05;
    test(`Suspend Authoriser form and mandatory remarks - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        const suspendLink = page.locator('#rightMainContent a').filter({ hasText: /^\s*Suspend Authoriser\s*$/ });
        if (!(await suspendLink.count())) {
          await homePage.captureStep(`${level}: ${co.name} authoriser not Active`);
          test.skip(true, `Precondition not met: TD-05a (${D.webUsers.td05a}) is not Active (the details page offers no Suspend Authoriser). Restore it to Active (Test Data rule) and re-run.`);
        }
        await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), suspendLink.first().click()]);
        const text = await mainText(page);
        await mpStep(`Header "MID: ${co.mid}" + View Company Details; Details > Complete; Effective Date today; Reason Resigned / Others; Remarks 250 + counter`, async () => {
          expect.soft(text).toContain(co.mid);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' })).not.toHaveCount(0);
          expect.soft(text).toMatch(/Details\s*Complete/);
          expect.soft(text).toMatch(/Effective Date\s*:?\s*\d{2} \w{3} \d{4}/);
          expect.soft(await selectOptions(page, 'reason'), 'Reason options').toEqual(S.muSuspendReasons);
          await expect.soft(page.locator('textarea').first(), 'Remarks maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
          await homePage.captureStep(`${level}: Suspend Authoriser form`);
        });
        await mpStep(`Submit with Remarks empty -> "${S.emptyDescription}"`, async () => {
          const formName = await page.locator('#rightMainContent form').filter({ has: page.locator('textarea') }).first().getAttribute('name') ?? '';
          const r = await submitEmpty(page, formName);
          expect.soft(r.messages.join(' | '), 'message').toContain(S.emptyDescription);
          expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
          await homePage.captureStep(`${level}: empty remarks`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-029', HQ: 'TC-FB-MP-CMP-030' })) {
    const co = C.td05;
    test(`Reinstate Authoriser form shows Reason "Reinstate" and requires remarks - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        const link = page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Authoriser\s*$/ });
        if (!(await link.count())) test.skip(true, `Precondition not met: TD-05a (${D.webUsers.td05a}) is not suspended (no Reinstate Authoriser on ${co.name}).`);
        await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), link.first().click()]);
        await page.waitForLoadState('load');
        const text = await mainText(page);
        await mpStep('Reason "Reinstate"; Remarks 250 with counter', async () => {
          expect.soft(text, 'page heading').toContain('Reinstate Authoriser');
          const opts = await selectOptions(page, 'reason').catch(() => [] as string[]);
          expect.soft(opts, 'Reason options').toEqual(['Reinstate']);
          await expect.soft(page.locator('textarea').first(), 'Remarks maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
          await homePage.captureStep(`${level}: Reinstate Authoriser form`);
        });
        await mpStep(`Submit with Remarks empty -> "${S.emptyDescription}"`, async () => {
          const formName = await page.locator('#rightMainContent form').filter({ has: page.locator('textarea') }).first().getAttribute('name') ?? '';
          const r = await submitEmpty(page, formName);
          expect.soft(r.messages.join(' | '), 'message').toContain(S.emptyDescription);
          expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
          await homePage.captureStep(`${level}: empty remarks`);
        });
      });
  }

  test('Authoriser suspended by the bank cannot be reinstated in the Merchant Portal', testCase({ id: 'TC-FB-MP-CMP-031', module: MODULE, priority: 'High', gaps: [{
    description: 'Step 5 (replaying a reinstate request) is not done: it would need a captured reinstate request and could change the record.',
    impact: 'A server that accepts a replayed reinstate is not detected.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const co = C.td18;
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
      await mpStep(`${co.name}: authoriser "${co.authoriser}" Suspended`, async () => {
        expect.soft(await mainText(page)).toMatch(/Authoriser Details\s*Suspended/);
        await homePage.captureStep(`Master: ${co.name} details`);
      });
      await mpStep(`Reinstate Authoriser: header "MID: ${co.mid}", heading, ONLY the bank message; no Effective Date / Reason / Remarks / Submit`, async () => {
        const link = page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Authoriser\s*$/ });
        expect.soft(await link.count(), 'Reinstate Authoriser shown').toBeGreaterThan(0);
        if (await link.count()) {
          await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), link.first().click()]);
          await page.waitForLoadState('load');
        }
        const text = await mainText(page);
        expect.soft(text).toContain(`MID: ${co.mid}`);
        expect.soft(text).toContain('Reinstate Authoriser');
        expect.soft(text, 'bank message').toContain(S.bankSuspended('authoriser'));
        await expect.soft(page.locator('#rightMainContent select, #rightMainContent textarea'), 'Reason / Remarks fields').toHaveCount(0);
        await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }), 'Submit').toHaveCount(0);
        await homePage.captureStep('Master: Reinstate Authoriser (suspended by the bank)');
      });
      await mpStep('Still Suspended after opening the page', async () => {
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        expect.soft(await mainText(page)).toMatch(/Authoriser Details\s*Suspended/);
      });
    });

  test('Company access suspended by the bank: shown as Suspended, no reinstate in the Merchant Portal', testCase({ id: 'TC-FB-MP-CMP-032', module: MODULE, priority: 'High', manual: [{
    title: 'Login of a user of a company whose access the bank suspended',
    reason: `Step 4 logs in as the authoriser / a web user of ${C.td18.name}; the Test Data holds no credentials for them.`,
    handling: `Log in to the Merchant Portal as a web user of ${C.td18.name} (MID ${C.td18.mid}): the login must be refused; note the message shown.`
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const co = C.td18;
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      await mpStep(`Status = Suspended lists ${co.name} as Suspended`, async () => {
        await page.goto('/company');
        const r = await filterOnPage(page, { status: 'Suspended' });
        const row = rowsWith(r, co.mid)[0] ?? [];
        expect.soft(row.length > 0, `${co.name} listed`).toBe(true);
        expect.soft(row[2] ?? '', 'Status').toMatch(/suspended/i);
        expect.soft(await quicklinkOptions(page), 'Quicklink: no company access action').toEqual(S.cmpQuicklinks);
        await homePage.captureStep(`Master: Suspended companies`);
      });
      await mpStep('Details read-only; Status History shows the bank suspension; no suspend / reinstate company access action', async () => {
        await page.goto(`/company/viewDetails?itemid=${co.itemid}`);
        const text = await mainText(page);
        expect.soft(await editableFields(page), 'editable fields').toBe(0);
        expect.soft(/(Suspend|Reinstate) Company Access/i.test(text), 'company access action').toBe(false);
        await homePage.captureStep(`Master: ${co.name} details`);
        await page.goto(`/company/statusHistory?itemid=${co.itemid}`);
        const h = await readHistory(page);
        const last = h.rows[h.rows.length - 1] ?? [];
        test.info().annotations.push({ type: 'info', description: `Last history row: ${last.join(' | ')}` });
        expect.soft(last.join(' '), 'latest row: Suspended by a BANK USER').toMatch(/BANK USER.*Suspended/i);
        await homePage.captureStep(`Master: ${co.name} Status History`);
      });
    });

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-033', HQ: 'TC-FB-MP-CMP-034' })) {
    test(`All Parent Companies page shows filters, columns and Quicklink - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', manual: [exportManual('Parent Company Summary')] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/company/parentCompanyListing');
        const r = await readList(page);
        await mpStep('Heading "All Parent Companies"; no search box; Status, Date; columns; Quicklink View Details; Export to CSV', async () => {
          await expect.soft(page.locator('.barPaddTitle').first()).toHaveText(/All Parent Companies/);
          await expect.soft(page.locator('#search'), 'no search box').toHaveCount(0);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.cmpStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.parentColumns));
          expect.soft(await quicklinkOptions(page), 'Quicklink').toEqual(['View Details']);
          await expect.soft(page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }), 'Export to CSV').toHaveCount(1);
          await homePage.captureStep(`${level}: All Parent Companies`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-035', HQ: 'TC-FB-MP-CMP-036' })) {
    const sc = SCOPE[level as Lvl];
    test(`Parent Company Summary lists ${level}-scope parents only`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/company/parentCompanyListing');
        const r = await readAllPages(page);
        const names = r.rows.map((c) => c[0] ?? '');
        test.info().annotations.push({ type: 'info', description: `${level}: ${names.join(', ')}` });
        await mpStep(`Listed: ${sc.parentsIn.join(', ')}${sc.parentsOut.length ? `; not listed: ${sc.parentsOut.join(', ')}` : ''}; nothing else`, async () => {
          for (const n of sc.parentsIn) expect.soft(names.includes(n), `${n} listed`).toBe(true);
          for (const n of sc.parentsOut) expect.soft(names.includes(n), `${n} must not be listed`).toBe(false);
          expect.soft(names.filter((n) => !sc.parentsIn.includes(n)), 'parents outside the scope').toEqual([]);
          await homePage.captureStep(`${level}: Parent Company Summary`);
        });
      });
  }

  for (const { level, id } of levels2({ Master: 'TC-FB-MP-CMP-037', HQ: 'TC-FB-MP-CMP-038' })) {
    const parents = level === 'Master' ? [D.parents.td03, D.parents.td01] : [D.parents.td03];
    test(`Parent Company Details shows business, authoriser and merchant type - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const p of parents) {
          await mpStep(`${p.name}: ${S.parentSections.join(', ')}; Status History; no edit / link / suspend`, async () => {
            await page.goto(`/company/viewParentCompanyDetails?itemid=${p.itemid}`);
            const text = await mainText(page);
            expect.soft(text, 'business name').toContain(p.name);
            for (const s of S.parentSections) expect.soft(text.includes(s), `"${s}"`).toBe(true);
            await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /Status History/ }), 'Status History').toHaveCount(1);
            await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /Edit|Link|Unlink|Suspend|Reinstate/ }), 'edit / link / suspend actions').toHaveCount(0);
            expect.soft(await editableFields(page), 'editable fields').toBe(0);
            await homePage.captureStep(`${level}: ${p.name} Parent Company Details`);
          });
        }
      });
  }

  test('Out-of-scope parent company cannot be opened by direct URL - HQ', testCase({ id: 'TC-FB-MP-CMP-040', module: MODULE, priority: 'High', gaps: [{
    description: 'The TD-07 parent has no itemid in the Test Data: only its own Master (TD-01) and the sibling HQ (TD-17) are opened.',
    impact: 'The unrelated hierarchy\'s parent is not opened by URL.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'HQ');
      for (const p of [D.parents.td01, D.parents.td17]) {
        await mpStep(`/company/viewParentCompanyDetails?itemid=${p.itemid} (${p.name}) -> Access Denied`, async () => {
          const r = await openDenied(page, `/company/viewParentCompanyDetails?itemid=${p.itemid}`);
          if (!r.denied) await homePage.captureStep(`OPENED: ${p.name}`);
          expect.soft(r.denied, `${p.name}: Access Denied (got ${r.url})`).toBe(true);
          await homePage.captureStep(`HQ: ${p.name} by URL`);
        });
      }
    });

  test('Parent company Status filter and export - Master', testCase({ id: 'TC-FB-MP-CMP-043', module: MODULE, priority: 'Low', manual: [exportManual('Parent Company Summary')] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      await page.goto('/company/parentCompanyListing');
      const r = await filterOnPage(page, { status: 'Active' });
      await mpStep('Status = Active: only active parents of the scope', async () => {
        expect.soft(r.rows.length, 'parents listed').toBeGreaterThan(0);
        expect.soft(r.rows.filter((c) => !/active/i.test(c[2] ?? '')).length, 'rows not Active').toBe(0);
        expect.soft(r.rows.filter((c) => !SCOPE.Master.parentsIn.includes(c[0] ?? '')).length, 'parents outside the scope').toBe(0);
        await homePage.captureStep('Master: Active parents');
      });
    });
});
