import { test, expect } from '../../fixtures/base';
import { chromium, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { UAT_CHANGES_ALLOWED, UAT_PREVIEW, stopBeforeSaving } from '../../utils/uatChanges';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { screenIndexUrls } from '../../testdata/screenIndexUrls';
import { BAD_BY_NAME, BAD_DISGUISED, type BadFile } from '../../testdata/maliciousUploads';
import { BASE_URL, Credentials, ENV_NAME, HEADLESS_USER_AGENT, IGNORE_HTTPS_ERRORS, PORTAL_PROFILE } from '../../../portals.config';

// Cross-cutting (sheet module XCUT, areas 12.2 Security / 12.3 Browser) - SHARED by APH and Fassbayar, both sheets
// XCUT-005 ... 008 (Kai Wen, 9 Dec 2026). Explored first with explore/scan/securityBrowser.scan.ts (dry run 9 Dec).
// Kai Wen's decisions (9 Dec 2026):
//   005: a "(POST)" screen that shows the general error page (no data) instead of Login = pass + finding.
//   006: sheet "manual by choice": only the read-only part is automated (CSRF token on every form, session cookie
//        flags); the replay / cross-site steps stay a Human Action for a tester.
//   007: own stand-in files (common/testdata/maliciousUploads.ts). Non-CSV names are refused when chosen (read-only,
//        Upload never clicked); disguised .csv files are really uploaded only with ADM_ALLOW_UAT_CHANGES=true, and a
//        later Submit / Confirm / Apply is never clicked.
//   008: one test opens the same screens on Chrome and on Edge (no change to playwright.config.ts).
// Per-portal data: portals.config.ts crossCutting.uploadScreens; Screen Index URLs: common/testdata/screenIndexUrls.ts.
// Run:  $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/crossCutting/securityBrowser.spec.ts

const MODULE = 'Cross-cutting';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();
const rel = (u: string) => u.replace(/^https?:\/\/[^/]+/, '');
const finding = (description: string) => test.info().annotations.push({ type: 'finding', description });
// text a logged-in screen always has (header greeting, LOGOUT, listing totals, Quicklink boxes)
const SIGNED_IN = /LOGOUT|Good Day,|Total Records|Quicklink/i;
const CSV_REFUSED = /Please upload a valid CSV|invalid file|not a valid|only csv|file format|unsupported|not supported/i;

async function attachShot(page: Page, name: string): Promise<void> {
  const body = await page.screenshot({ fullPage: false }).catch(() => null);
  if (body) await test.info().attach(`screen: ${name}`, { body, contentType: 'image/png' });
}
const fileFor = (f: BadFile) => { const p = test.info().outputPath(f.name); fs.writeFileSync(p, f.body); return p; };
const mainText = async (page: Page) => sp(await page.locator('#rightMainContent').innerText({ timeout: 10_000 }).catch(() => ''));

test.describe('Cross-cutting: security and browsers', { tag: '@cross-cutting' }, () => {

  // Baseline XCUT-005 (both sheets), Tier S (Smoke), Security. No login at all: a fresh browser context, no cookies.
  test(
    'Protected pages redirect to login when not authenticated',
    testCase({ id: 'TC-XCUT-005', module: MODULE, priority: 'High', suite: ['smoke'], gaps: [{
      description: 'Every Screen Index URL is opened without its query string ({id} / itemid); "(POST)" screens are opened by GET. Public pages (Login, /issue/*) and wildcard entries (/company/getEnable*) are not in the list.',
      impact: 'A page that only leaks data for one specific itemid without a session would not be seen; the server should refuse before reading parameters.'
    }] }),
    async ({ browser }) => {
      inThisSheet('TC-XCUT-005');
      test.setTimeout(5 * 60_000);   // 60-90 URLs, about 1 s each (the default 60 s stopped the first run at the 80th)
      const urls = screenIndexUrls();
      test.skip(!urls.length, `No Screen Index list for ${ENV_NAME} in common/testdata/screenIndexUrls.ts`);
      const ctx = await browser.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL });
      const page = await ctx.newPage();
      page.on('dialog', (d) => d.dismiss().catch(() => undefined));
      const errorPages: string[] = [];
      try {
        for (const u of urls) {
          await test.step(`${u.screen} ${u.path}${u.post ? ' (POST screen)' : ''}: no session -> Login page, no data`, async () => {
            await page.goto(u.path, { waitUntil: 'domcontentloaded', timeout: 45_000 }).catch(() => undefined);
            const landed = rel(page.url());
            const body = sp(await page.locator('body').innerText({ timeout: 10_000 }).catch(() => ''));
            const loginShown = (await page.locator('#t_username').count()) > 0;
            expect.soft(SIGNED_IN.test(body), `${u.path}: no signed-in screen / data without a session (landed on ${landed})`).toBe(false);
            if (loginShown) return;
            if (u.post && /\/issue\//.test(landed)) {
              errorPages.push(`${u.path} -> ${landed}`);
              return;
            }
            await attachShot(page, `${u.path} without a session -> ${landed}`);
            expect.soft(loginShown, `${u.path}: redirected to the Login page (landed on ${landed}: "${body.slice(0, 80)}")`).toBe(true);
          });
        }
        if (errorPages.length) finding(`${errorPages.length} "(POST)" screen(s) opened without a session show the general error page ("An error has occurred"), not Login; no data shown: ${errorPages.join('; ')}`);
        await page.goto('/auth/login');
        await attachShot(page, 'Login page (where every protected URL should land)');
      } finally {
        await ctx.close();
      }
    }
  );

  // Baseline XCUT-006 (both sheets), Tier R (Regression), Security. Sheet: manual by choice (APH cross-origin set-up,
  // FassBayar proxy tool). Automated: the read-only part only; nothing is sent without the token.
  test(
    'State-changing forms carry a CSRF token (replay / cross-site: human action)',
    testCase({ id: 'TC-XCUT-006', module: MODULE, priority: 'Medium', manual: [{
      title: 'XCUT-006 replay without the CSRF token and cross-site GET toggle',
      reason: 'Both steps try to change data (a company setting toggle) and need a proxy tool / a page on another origin; the sheet marks the case "manual by choice".',
      handling: 'Tester: 1) with a proxy, replay a state-changing POST without _csrf -> refused; 2) from another origin load <img src=".../company/doEnableSSOLogin?itemid=<test company>"> -> no change. Use the test company only, then check its setting is unchanged.'
    }] }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-XCUT-006');
      await loginAs({ loginPage, consolePage });
      const pages = ['/company', '/company/register', '/company/registerMasterMerchant', '/admin/register', '/admin/getIppRegister'];
      for (const path of pages) {
        await test.step(`${path}: every POST form has a hidden _csrf token`, async () => {
          await page.goto(path, { waitUntil: 'domcontentloaded' });
          const forms = await page.evaluate(() => Array.from(document.querySelectorAll('form')).map((f) => ({
            id: f.id, action: f.getAttribute('action') ?? '', method: (f.getAttribute('method') ?? 'get').toLowerCase(),
            csrf: !!f.querySelector('input[type=hidden][name="_csrf"]')?.getAttribute('value')
          })));
          const post = forms.filter((f) => f.method === 'post');
          expect.soft(post.length, `${path}: at least one POST form`).toBeGreaterThan(0);
          for (const f of post) expect.soft(f.csrf, `${path}: POST form ${f.id || f.action || '(no id)'} has a _csrf value`).toBe(true);
          const getWithCsrfNeeded = forms.filter((f) => f.method === 'get' && /do[A-Z]|delete|suspend|activate|enable|disable/i.test(f.action));
          expect.soft(getWithCsrfNeeded.map((f) => f.action), `${path}: no state-changing action sent by a GET form`).toEqual([]);
        });
      }
      await test.step('Session cookie flags (finding only)', async () => {
        const cookies = await page.context().cookies();
        const session = cookies.find((c) => /JSESSIONID|SESSION/i.test(c.name));
        expect.soft(session, 'a session cookie is set').toBeTruthy();
        if (!session) return;
        expect.soft(session.secure, `${session.name} is Secure`).toBe(true);
        expect.soft(session.sameSite, `${session.name} SameSite is Lax or Strict (blocks the cross-site <img> GET)`).not.toBe('None');
        if (!session.httpOnly) finding(`Session cookie ${session.name} is not HttpOnly (page scripts can read it); Secure ${session.secure}, SameSite ${session.sameSite}`);
      });
      await attachShot(page, 'last page checked');
    }
  );

  // Baseline XCUT-007 (both sheets), Tier R (Regression), Security. Upload screens: portals.config crossCutting.uploadScreens.
  test(
    'Uploads reject malicious file types',
    testCase({ id: 'TC-XCUT-007', module: MODULE, priority: 'Medium', gaps: [{
      description: 'Stand-in files built by the test (common/testdata/maliciousUploads.ts), not the sheet asset pack. Over-5 MB is TC-COMP-077; Upload Company Logo (FassBayar) .txt refusal is TC-COMP-087.',
      impact: 'Real malware samples are not used; a server that only checks the extension and not the content is still found by the disguised .csv files.'
    }] }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-XCUT-007');
      test.setTimeout(15 * 60_000);
      await loginAs({ loginPage, consolePage });
      const screens = PORTAL_PROFILE.crossCutting.uploadScreens;
      // Part 1 (read-only): a non-CSV name is refused as soon as it is chosen; Upload is never clicked
      for (const s of screens) {
        for (const f of BAD_BY_NAME) {
          await test.step(`${s.name}: ${f.what} (${f.name}) refused when chosen`, async () => {
            await page.goto(s.path, { waitUntil: 'load' });
            const before = await mainText(page);
            await page.locator('#realupload').setInputFiles(fileFor(f));
            await page.waitForTimeout(1000);
            const after = await mainText(page);
            const msg = after.length > before.length ? after.replace(before.replace(/Upload$/, ''), '').trim() : '';
            await attachShot(page, `${s.name}: ${f.name} chosen: "${msg || 'no message'}"`);
            expect.soft(CSV_REFUSED.test(msg) || CSV_REFUSED.test(after), `${s.name}: ${f.name} refused when chosen (shown: "${msg || 'no message'}")`).toBe(true);
          });
        }
      }
      // Part 2 (sends the file): a .csv name with bad content; only the server can refuse it
      // Without ADM_ALLOW_UAT_CHANGES (and no preview) part 2 is not run, but part 1's result is kept (no skip)
      if (!UAT_CHANGES_ALLOWED && !UAT_PREVIEW) {
        test.info().annotations.push({ type: 'human-action', description: JSON.stringify({
          title: 'XCUT-007 part 2: disguised .csv files really uploaded',
          reason: 'Sends a program renamed .csv and a CSV with formulas to every upload screen; changes UAT data if the server accepted a row. Not run: ADM_ALLOW_UAT_CHANGES is not true.',
          handling: 'Run with ADM_ALLOW_UAT_CHANGES=true (Kai Wen OK), or a tester uploads the two files by hand and checks they are rejected.'
        }) });
        return;
      }
      for (const s of screens) {
        for (const f of BAD_DISGUISED) {
          await test.step(`${s.name}: ${f.what} (${f.name}) uploaded -> rejected, nothing processed`, async () => {
            await page.goto(s.path, { waitUntil: 'load' });
            const before = await mainText(page);
            await page.locator('#realupload').setInputFiles(fileFor(f));
            await page.waitForTimeout(1000);
            const chosen = await mainText(page);
            if (CSV_REFUSED.test(chosen.replace(before, ''))) {
              await attachShot(page, `${s.name}: ${f.name} refused when chosen`);
              return;
            }
            await stopBeforeSaving(consolePage, `${s.name} Upload of ${f.name}`);
            await page.locator('#rightMainContent').getByRole('link', { name: 'Upload', exact: true }).last().click();
            await page.waitForLoadState('load', { timeout: 120_000 });
            const start = Date.now();
            let after = await mainText(page);
            while (Date.now() - start < 60_000 && (after === before || after === chosen)) { await page.waitForTimeout(1000); after = await mainText(page); }
            await attachShot(page, `${s.name}: after Upload of ${f.name}`);
            test.info().annotations.push({ type: 'info', description: `${s.name} ${f.name}: "${after.slice(0, 200)}"` });
            // refused: an error message, or a check summary with nothing approved / created
            const approved = Number(after.match(/(?:Approved|Success(?:ful)?)[^\d]{0,30}(\d+)/i)?.[1] ?? 0);
            const refused = /error|invalid|reject|fail|not valid|please upload/i.test(after);
            expect.soft(refused && approved === 0, `${s.name}: ${f.name} rejected, nothing processed (page: "${after.slice(0, 160)}")`).toBe(true);
          });
        }
      }
    }
  );

  // Baseline XCUT-008 (both sheets), Tier F (Full), UI. The sheet asks for the Smoke tier on Chrome and Edge; Kai Wen
  // 9 Dec 2026: one test opens the same screens on both browsers instead (the whole suite already runs on Edge).
  test(
    'Supported browsers: Chrome and Edge show the same screens',
    testCase({ id: 'TC-XCUT-008', module: MODULE, priority: 'Low', gaps: [{
      description: 'Login, Home (top menu) and the main listings (Total Records) are compared on Chrome and Edge; the rest of the Smoke tier runs on Edge only. Firefox / Safari (FassBayar Test Data) are not installed for Playwright here.',
      impact: 'A Chrome-only problem deeper in a flow (forms, pop-ups) would not be seen.'
    }] }),
    async () => {
      inThisSheet('TC-XCUT-008');
      test.setTimeout(8 * 60_000);
      const listings = PORTAL_PROFILE.crossCutting.listings.slice(0, 5);
      const seen: Record<string, { menu: string[]; totals: Record<string, string>; footer: string }> = {};
      for (const channel of ['chrome', 'msedge']) {
        await test.step(`${channel === 'chrome' ? 'Chrome' : 'Edge'}: Login, Home, ${listings.length} listings`, async () => {
          const b = await chromium.launch({ channel, headless: true }).catch((e) => { throw new Error(`${channel} is not installed on this PC: ${String(e).split('\n')[0]}`); });
          try {
            const ctx = await b.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL, viewport: { width: 1400, height: 900 } });
            const p = await ctx.newPage();
            p.on('dialog', (d) => d.dismiss().catch(() => undefined));
            await p.goto('/auth/login');
            await expect.soft(p.locator('#t_username'), `${channel}: login form shown`).toBeVisible();
            const footer = sp(await p.locator('body').innerText()).match(/Supported browsers:.*$/i)?.[0] ?? '';
            await attachShot(p, `${channel} ${b.version()}: Login`);
            await p.locator('#t_username').fill(Credentials.username);
            await p.locator('#t_password').fill(Credentials.password);
            await p.locator('#login_btn').click();
            await p.waitForURL(/\/console/, { timeout: 60_000 });
            const menu = (await p.locator('#topNavi a').allInnerTexts()).map(sp).filter(Boolean);
            await attachShot(p, `${channel}: Home`);
            const totals: Record<string, string> = {};
            for (const l of listings) {
              await p.goto(l.path, { waitUntil: 'domcontentloaded' });
              await expect.soft(p, `${channel}: ${l.name} not an error page`).not.toHaveURL(/\/issue\//);
              totals[l.name] = sp(await p.locator('body').innerText()).match(/Total Records?\s*:?\s*[\d,]+/i)?.[0] ?? '(no total)';
            }
            await attachShot(p, `${channel}: ${listings[listings.length - 1].name}`);
            seen[channel] = { menu, totals, footer };
          } finally {
            await b.close().catch(() => undefined);
          }
        });
      }
      await test.step('Chrome and Edge show the same menu and the same totals', async () => {
        expect.soft(seen.chrome?.menu, 'top menu').toEqual(seen.msedge?.menu);
        expect.soft(seen.chrome?.totals, 'listing totals').toEqual(seen.msedge?.totals);
        const footer = seen.msedge?.footer || seen.chrome?.footer || '';
        if (footer && !/edge/i.test(footer)) finding(`Login footer does not list Edge: "${footer}" (the suite runs on Edge)`);
      });
    }
  );
});
