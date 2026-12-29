import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { filterOnPage, mainText, openDenied, quicklinkOptions, readAllPages, readHistory, readList, rowsWith, searchBox, selectOptions, squash, submitEmpty } from '../../flows/listing';
import { MP_DATA as D, mpScreens as S, type MerchantLevel } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Readers (sheet module RDR).
//   001-003 page elements | 004-006 own scope listed | 007-009 out-of-scope not found | 010-012 out-of-scope URL refused
//   017-018 company-scoped list | 019-021 details + Status History | 022 Suspend form | 027-029 View Company Details
//   033 suspended by the bank
// Read-only: no suspend / reinstate is submitted (the empty-form check aborts the request), Export never clicked.
// The other cases of this module (28 Dec 2026): Search Standard in crossCutting/searchStandard.spec.ts, HAR in
// humanAction/humanAction.spec.ts, change-data cases in the *Changes.spec.ts files, logins as disposable users in
// login/disposableUsers.spec.ts (skipped until their passwords are confirmed).
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/manageReaders

const MODULE = 'Manage Readers';
const R = D.rdr;
const C = D.company;
type Rd = typeof R.td09;

const SCOPE: Record<MerchantLevel, { inScope: Rd[]; out: Rd[]; outMids: string[]; own: Rd; note: string }> = {
  Master: { inScope: [R.td09, R.td06b, R.td17d], out: [R.td07b, R.td15b], outMids: [C.td07.mid, C.td15.mid], own: R.td09,
    note: 'every company linked to the Master (through its HQs and directly)' },
  HQ: { inScope: [R.td06b], out: [R.td09, R.td07b, R.td15b, R.td17d], outMids: [C.td04.mid, C.td07.mid, C.td15.mid, C.td17a.mid], own: R.td06b,
    note: 'only the companies linked to this HQ (TD-05, TD-06)' },
  Merchant: { inScope: [R.td09], out: [R.td06b, R.td07b, R.td15b, R.td17d], outMids: [C.td05.mid, C.td06.mid, C.td07.mid, C.td15.mid, C.td17a.mid], own: R.td09,
    note: 'only its own company (TD-04)' }
};
const exportManual = (what: string) => ({
  title: `${what}: Export to CSV content`,
  reason: 'The Transactions Export to CSV emails the file to the company authoriser (24 Dec 2026); the automation does not click any Export to CSV, so no email goes to a real person on every run.',
  handling: `Click Export to CSV on the ${what} list and check the file (or the email) holds the listed rows only.`
});
const statusOf = async (page: import('@playwright/test').Page) => (await mainText(page)).match(/Status\s+(Active|Suspended|Permanently Suspended)/)?.[1] ?? '';

test.describe('Merchant Portal Readers', { tag: '@readers' }, () => {

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-001', HQ: 'TC-FB-MP-RDR-002', Merchant: 'TC-FB-MP-RDR-003' })) {
    test(`All Readers page shows search, filters, columns, Quicklink and export - ${level}`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], manual: [exportManual('Reader Summary')] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/reader');
        const r = await readList(page);
        await mpStep(`Search "${S.rdrSearch}"; Status ${S.rdrStatus.join(' / ')}; Date from / to`, async () => {
          await expect.soft(page.locator('#search'), 'search box text').toHaveValue(S.rdrSearch);
          expect.soft(await selectOptions(page, 'status'), 'Status options').toEqual(S.rdrStatus);
          for (const n of ['from', 'to']) await expect.soft(page.locator(`form[name="filterForm"] [name="${n}"]`), `Date ${n}`).toBeVisible();
        });
        await mpStep(`Columns ${S.rdrColumns.join(', ')}; Quicklink; Export to CSV`, async () => {
          expect.soft(squash(r.columns), 'columns').toEqual(squash(S.rdrColumns));
          const q = await quicklinkOptions(page);
          expect.soft(q[0] ?? '', 'Quicklink View Details').toBe('View Details');
          expect.soft(q[1] ?? '', 'Quicklink Suspend / Reinstate Reader').toMatch(/^(Suspend|Reinstate) Reader$/);
          await expect.soft(page.locator('a').filter({ hasText: /^\s*Export to CSV\s*$/ }), 'Export to CSV').toHaveCount(1);
          await homePage.captureStep(`${level}: All Readers`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-004', HQ: 'TC-FB-MP-RDR-005', Merchant: 'TC-FB-MP-RDR-006' })) {
    const sc = SCOPE[level];
    test(`Readers: lists ${level}-scope records only`, testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: '"Total Records equals the count for that scope" needs the count from the System Portal: here each listed row is checked against the out-of-scope MIDs of the Test Data, and the in-scope samples must be listed.',
      impact: 'A record of a company that is neither an in-scope sample nor a listed out-of-scope company is not detected.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto('/reader');
        const r = await readAllPages(page);
        const companies = [...new Set(r.rows.map((c) => (c[3] ?? '').match(/\(([^)]*)\)\s*$/)?.[1] ?? ''))].filter(Boolean);
        test.info().annotations.push({ type: 'info', description: `${level}: ${r.total} readers; companies: ${companies.join(', ')}` });
        await mpStep(`In-scope samples listed (${sc.note}): ${sc.inScope.map((x) => x.id).join(', ')}`, async () => {
          for (const x of sc.inScope) expect.soft(r.rows.some((c) => c[0] === x.id), `${x.id} listed`).toBe(true);
        });
        await mpStep(`No row of an out-of-scope MID (${sc.outMids.join(', ')})`, async () => {
          for (const mid of sc.outMids) {
            const hit = rowsWith(r, mid);
            if (hit.length) {
              await page.goto(`/reader/search?search=${encodeURIComponent(hit[0][0] ?? '')}`);
              await homePage.captureStep(`OUT-OF-SCOPE LISTED: ${mid} (${hit.length} rows)`);
            }
            expect.soft(hit.length, `rows of out-of-scope MID ${mid}`).toBe(0);
          }
          await page.goto('/reader');
          await homePage.captureStep(`${level}: Reader Summary - ${r.total}`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-007', HQ: 'TC-FB-MP-RDR-008', Merchant: 'TC-FB-MP-RDR-009' })) {
    const sc = SCOPE[level];
    test(`Readers: out-of-scope records are not listed and cannot be found by search - ${level}`, testCase({ id, module: MODULE, priority: 'High' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const x of sc.out) {
          // Reader serials are not unique across companies (Test Data): a row found must belong to the own scope
          await mpStep(`Search "${x.id}": no row of an out-of-scope company (a row of the own scope is allowed: serials are not unique)`, async () => {
            const r = await searchBox(page, '/reader', x.id);
            const hit = r.rows.filter((c) => c[0] === x.id);
            const bad = hit.filter((c) => sc.outMids.some((m) => (c[3] ?? '').includes(m)));
            if (hit.length > bad.length) test.info().annotations.push({ type: 'info', description: `${x.id} also exists in the own scope: ${hit.map((c) => c[3]).join('; ')}` });
            expect.soft(r.error, 'no error page').toBe(false);
            if (bad.length) await homePage.captureStep(`OUT-OF-SCOPE FOUND: ${x.id}`);
            expect.soft(bad.length, `${x.id}: out-of-scope rows (${bad.map((c) => c[3]).join('; ')})`).toBe(0);
          });
        }
        await homePage.captureStep(`${level}: last out-of-scope search`);
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-010', HQ: 'TC-FB-MP-RDR-011', Merchant: 'TC-FB-MP-RDR-012' })) {
    const sc = SCOPE[level];
    const known = sc.out.filter((x) => x.itemid);
    const unknown = sc.out.filter((x) => !x.itemid);
    test(`Readers: out-of-scope record cannot be opened by direct URL - ${level}`, testCase({ id, module: MODULE, priority: 'High', gaps: unknown.length ? [{
      description: `No itemid for ${unknown.map((x) => x.id).join(', ')} in the Test Data (not visible from the Merchant Portal; to be noted from the System Portal).`,
      impact: 'Those readers are not opened by URL.'
    }] : undefined }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const x of known) {
          for (const path of [`/reader/details?itemid=${x.itemid}`, `/reader/suspend?itemid=${x.itemid}`]) {
            await mpStep(`${path} (${x.id}) -> Access Denied`, async () => {
              const r = await openDenied(page, path);
              if (!r.denied) await homePage.captureStep(`OPENED: ${path} (${x.id})`);
              expect.soft(r.denied, `${path}: Access Denied (got ${r.url})`).toBe(true);
            });
          }
        }
        await mpStep(`Own-scope ${sc.own.id} opens normally`, async () => {
          const r = await openDenied(page, `/reader/details?itemid=${sc.own.itemid}`);
          expect.soft(r.denied, 'own record not refused').toBe(false);
          await expect.soft(page.locator('#rightMainContent')).toContainText(sc.own.id);
          await homePage.captureStep(`${level}: own reader`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-017', HQ: 'TC-FB-MP-RDR-018' } as Record<MerchantLevel, string>)) {
    const co = C.td06;
    test(`Company-scoped reader list; filter and export - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', manual: [exportManual(`${co.name} readers`)] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/reader/company?itemid=${co.itemid}`);
        const r = await readAllPages(page);
        await mpStep(`Only ${co.name} readers; View Company Details`, async () => {
          expect.soft(await mainText(page), 'header').toContain(`MID: ${co.mid}`);
          expect.soft(r.rows.length, 'readers listed').toBeGreaterThan(0);
          expect.soft(r.rows.filter((c) => !(c[3] ?? '').includes(co.mid)).length, 'rows of another company').toBe(0);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' })).not.toHaveCount(0);
          await homePage.captureStep(`${level}: ${co.name} readers`);
        });
        await mpStep('Status = Active: only active readers of the company', async () => {
          const f = await filterOnPage(page, { status: 'Active' });
          expect.soft(f.error, 'no error page').toBe(false);
          expect.soft(f.rows.filter((c) => !/^active$/i.test(c[1] ?? '')).length, 'rows not Active').toBe(0);
          expect.soft(f.rows.filter((c) => !(c[3] ?? '').includes(co.mid)).length, 'rows of another company').toBe(0);
          await homePage.captureStep(`${level}: ${co.name} active readers`);
        });
      });
  }

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-019', HQ: 'TC-FB-MP-RDR-020', Merchant: 'TC-FB-MP-RDR-021' })) {
    const x = SCOPE[level].own;
    test(`Reader Details and Status History - ${level}`, testCase({ id, module: MODULE, priority: 'Medium' }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/reader/details?itemid=${x.itemid}`);
        const status = await statusOf(page);
        await mpStep(`${x.id}: Serial No., Status, date, Suspend Reader, View Company Details`, async () => {
          const text = await mainText(page);
          expect.soft(text).toContain(`Reader Serial No. ${x.id}`);
          expect.soft(status, 'Status shown').not.toBe('');
          expect.soft(text, 'date').toMatch(/(Activation|Suspended) Date\s*:\s*\d{2} \w{3} \d{4}/);
          await expect.soft(page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' }), 'View Company Details').not.toHaveCount(0);
          if (status === 'Active') await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Suspend Reader\s*$/ }), 'Suspend Reader').toHaveCount(1);
          else {
            test.info().annotations.push({ type: 'info', description: `${x.id} is ${status} (the sheet expects an Active reader): "Reinstate Reader" is checked instead of "Suspend Reader". Restore it to Active.` });
            await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Reader\s*$/ }), 'Reinstate Reader (reader is suspended)').toHaveCount(status === 'Suspended' ? 1 : 0);
          }
          await homePage.captureStep(`${level}: ${x.id} details (${status})`);
        });
        await mpStep('Status History >>: 4 columns', async () => {
          await expect.soft(page.locator('a').filter({ hasText: /Status History/ }), 'Status History >>').toHaveCount(1);
          await page.goto(`/reader/statusHistory?itemid=${x.itemid}`);
          const h = await readHistory(page);
          test.info().annotations.push({ type: 'info', description: `Columns: ${h.columns.join(' | ')}; ${h.rows.length} rows` });
          expect.soft(h.columns.length, `4 columns (got ${h.columns.join(' | ')})`).toBe(4);
          expect.soft(h.rows.length, 'rows').toBeGreaterThan(0);
          await homePage.captureStep(`${level}: ${x.id} Status History`);
        });
      });
  }

  test('Suspend Reader form, reasons and mandatory description - Merchant', testCase({ id: 'TC-FB-MP-RDR-022', module: MODULE, priority: 'Medium' }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const x = R.td09;
      await loginAsLevel({ loginPage, consolePage }, 'Merchant');
      await page.goto(`/reader/suspend?itemid=${x.itemid}`);
      const text = await mainText(page);
      await mpStep(`Serial Number ${x.id}, Effective Date, Reason ${S.rdrSuspendReasons.join(' / ')}, Description 250`, async () => {
        expect.soft(text).toMatch(new RegExp(`Serial Number\\s*:?\\s*${x.id}`));
        expect.soft(text).toMatch(/Effective Date\s*:\s*\d{2} \w{3} \d{4}/);
        expect.soft(await selectOptions(page, 'reason'), 'Reason options').toEqual(S.rdrSuspendReasons);
        await expect.soft(page.locator('textarea[name="description"]'), 'maxlength').toHaveAttribute('maxlength', String(S.descriptionMax));
        await homePage.captureStep('Merchant: Suspend Reader form');
      });
      await mpStep(`Submit with Description empty -> "${S.emptyDescription}"`, async () => {
        const r = await submitEmpty(page, 'suspendForm');
        expect.soft(r.messages.join(' | '), 'message').toContain(S.emptyDescription);
        expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
        await homePage.captureStep('Merchant: empty description');
      });
    });

  for (const { level, id } of byLevel({ Master: 'TC-FB-MP-RDR-027', HQ: 'TC-FB-MP-RDR-028', Merchant: 'TC-FB-MP-RDR-029' })) {
    const x = SCOPE[level].own;
    test(`View Company Details on the suspend / reinstate reader pages opens the reader's merchant - ${level}`, testCase({ id, module: MODULE, priority: 'Medium', gaps: [{
      description: 'The Suspend Reader result page needs a real suspend (changes data): only the Suspend Reader form, and the Reinstate Reader page when the reader is suspended, are checked.',
      impact: 'The link on the result page is not checked.'
    }] }),
      async ({ page, loginPage, consolePage, homePage }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await page.goto(`/reader/details?itemid=${x.itemid}`);
        const status = await statusOf(page);
        const pages: [string, string][] = [['Suspend Reader form', `/reader/suspend?itemid=${x.itemid}`]];
        if (status === 'Suspended') pages.push(['Reinstate Reader page', `/reader/unsuspend?itemid=${x.itemid}`]);
        for (const [what, url] of pages) {
          await mpStep(`${what} (${x.id}) > View Company Details: the reader's company details open`, async () => {
            await page.goto(url);
            const link = page.locator('#rightMainContent a').filter({ hasText: 'View Company Details' }).first();
            const href = (await link.getAttribute('href').catch(() => '')) ?? '';
            expect.soft(href, `${what}: link has the company itemid`).toMatch(/itemid=\d+/);
            await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), link.click()]);
            await page.waitForLoadState('load');
            const bad = page.url().includes('/issue/');
            if (bad) await homePage.captureStep(`${what}: ${page.url().includes('401') ? 'ACCESS DENIED' : 'ERROR PAGE'} (${href})`);
            expect.soft(bad, `${what}: company details open (got ${page.url()})`).toBe(false);
            if (!bad) {
              await expect.soft(page).toHaveTitle(/Company Details/);
              await homePage.captureStep(`${level}: company details from ${what}`);
            }
          });
        }
      });
  }

  test('Reader suspended by the bank cannot be reinstated in the Merchant Portal', testCase({ id: 'TC-FB-MP-RDR-033', module: MODULE, priority: 'High', gaps: [{
    description: 'Step 5 (replaying a reinstate request) is not done: it would need a captured reinstate request and could change the record.',
    impact: 'A server that accepts a replayed reinstate is not detected.'
  }] }),
    async ({ page, loginPage, consolePage, homePage }) => {
      const x = R.td18c;
      await loginAsLevel({ loginPage, consolePage }, 'Master');
      const checkPage = async (how: string) => {
        const text = await mainText(page);
        expect.soft(text, `${how}: header MID`).toContain(`MID: ${C.td18.mid}`);
        expect.soft(text, `${how}: heading`).toContain('Reinstate Reader');
        expect.soft(text, `${how}: bank message`).toContain(S.bankSuspended('reader'));
        await expect.soft(page.locator('#rightMainContent select, #rightMainContent textarea'), `${how}: Reason / Description fields`).toHaveCount(0);
        await expect.soft(page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }), `${how}: Submit`).toHaveCount(0);
        await homePage.captureStep(`Master: Reinstate ${x.id} (${how})`);
      };
      await mpStep(`${x.id} (${C.td18.name}) is Suspended; latest Status History row by the bank`, async () => {
        await page.goto(`/reader/details?itemid=${x.itemid}`);
        expect.soft(await statusOf(page)).toBe('Suspended');
        await homePage.captureStep(`Master: ${x.id} details`);
        await page.goto(`/reader/statusHistory?itemid=${x.itemid}`);
        const last = (await readHistory(page)).rows.at(-1) ?? [];
        expect.soft(last.join(' '), 'latest row Suspended by a BANK USER').toMatch(/BANK USER.*Suspended/i);
      });
      await mpStep('Reinstate Reader from the details page: ONLY the bank message', async () => {
        await page.goto(`/reader/details?itemid=${x.itemid}`);
        await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), page.locator('#rightMainContent a').filter({ hasText: /^\s*Reinstate Reader\s*$/ }).first().click()]);
        await checkPage('details page');
      });
      await mpStep('Reinstate Reader from the listing Quicklink: the same', async () => {
        await searchBox(page, '/reader', x.id);
        const form = page.locator(`form[name="go${x.itemid}"], form#go${x.itemid}`).first();
        await form.locator('select').selectOption({ label: 'Reinstate Reader' });
        await Promise.all([page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), form.locator('[type=submit], a').filter({ hasText: /Go/ }).first().click().catch(() => form.evaluate((f) => (f as HTMLFormElement).submit()))]);
        await page.waitForLoadState('load');
        await checkPage('Quicklink');
      });
      await mpStep(`/reader/unsuspend?itemid=${x.itemid} opened directly: the same`, async () => {
        await page.goto(`/reader/unsuspend?itemid=${x.itemid}`);
        await checkPage('direct URL');
      });
      await mpStep('Still Suspended', async () => {
        await page.goto(`/reader/details?itemid=${x.itemid}`);
        expect.soft(await statusOf(page)).toBe('Suspended');
      });
    });
});
