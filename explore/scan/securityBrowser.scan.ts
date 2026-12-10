// READ-ONLY exploration (9 Dec 2026) for baseline XCUT-005 … 008 (both sheets, areas 12.2 Security / 12.3 Browser):
//   005 protected pages redirect to login when not authenticated (every Screen Index URL, NO login),
//   006 CSRF / GET toggles (sheet: manual by choice): only LOOKS for CSRF tokens and how toggles are sent; sends nothing,
//   007 upload screens reject malicious files: only reads each upload screen's file input (accept, onchange, form);
//       no file is chosen, nothing is uploaded,
//   008 supported browsers: opens Login + Home on Chrome and on Edge (the suite runs on Edge).
// Never clicks Submit / Confirm / a toggle. Action URLs are only opened WITHOUT a session (005), where the portal must
// refuse them anyway.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts securityBrowser
//   Fassbayar sheet's logo upload too: $env:XCUT007_EXTRA_UPLOADS='/company/uploadCompanyLogo'
// Output: explore/scan/results/securityBrowser-<env>.json (git-ignored), screenshots test-results/securityBrowser-<env>/
import { test, chromium, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { BASE_URL, Credentials, ENV_NAME, HEADLESS_USER_AGENT, IGNORE_HTTPS_ERRORS, PORTAL_PROFILE } from '../../portals.config';
import { screenIndexUrls } from '../../common/testdata/screenIndexUrls';

const env = ENV_NAME.toLowerCase();
const SHOTS = `test-results/securityBrowser-${env}`;
const OUT = `explore/scan/results/securityBrowser-${env}.json`;
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();
const firstLine = (e: unknown) => String(e).split(/\r?\n/)[0];

// Screen Index URLs of THIS environment's sheet (common/testdata/screenIndexUrls.ts, as TC-XCUT-005 uses; was the
// APH list hard-coded, 9 Dec 4:05 PM for the Fassbayar dry run). Public pages (/auth/login, /issue/*) are not in it.
const SCREEN_URLS = screenIndexUrls().map((s) => s.path);

// Upload screens of XCUT-007: portals.config.ts crossCutting.uploadScreens (as TC-XCUT-007), plus any extra paths in
// XCUT007_EXTRA_UPLOADS (comma-separated), e.g. the FassBayar sheet's SCR-CMP-S09 Upload Company Logo
// /company/uploadCompanyLogo, which the test leaves to TC-COMP-087
const UPLOAD_URLS = [
  ...PORTAL_PROFILE.crossCutting.uploadScreens.map((u) => u.path),
  ...(process.env.XCUT007_EXTRA_UPLOADS ?? '').split(',').map((u) => u.trim()).filter(Boolean)
];

// Each check has its own time limit and is logged, so one frozen page does not stop the scan (first run 9 Dec 2:01 PM
// froze on Company Details); results are saved after every section.
async function step<T>(name: string, fn: () => Promise<T>, ms = 120_000): Promise<T | string> {
  console.log(`[scan] ${new Date().toISOString().slice(11, 19)} ${name}`);
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<string>((resolve) => { timer = setTimeout(() => resolve(`timeout after ${ms / 1000}s`), ms); });
  try { return await Promise.race([fn(), limit]); }
  catch (e) { return `error: ${firstLine(e)}`; }
  finally { clearTimeout(timer); }
}

async function login(page: Page) {
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
}

async function csrfOf(page: Page) {
  return page.evaluate(() => {
    const hidden = Array.from(document.querySelectorAll('input[type=hidden]')).map((i) => (i as HTMLInputElement).name)
      .filter((n) => /csrf|token|xsrf/i.test(n));
    const meta = Array.from(document.querySelectorAll('meta')).map((m) => m.getAttribute('name') ?? '').filter((n) => /csrf|xsrf/i.test(n));
    const forms = Array.from(document.querySelectorAll('form')).map((f) => ({ id: f.id, action: f.getAttribute('action'), method: (f.getAttribute('method') ?? 'get').toLowerCase() }));
    return { hidden, meta, forms };
  });
}

test('XCUT-005 … 008 (read-only)', async ({ browser, page }) => {
  test.setTimeout(1_200_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync('explore/scan/results', { recursive: true });
  const out: Record<string, unknown> = { env: ENV_NAME, at: new Date().toISOString() };
  const save = () => fs.writeFileSync(OUT, JSON.stringify(out, null, 2));

  // ---------- 005: no session. Fresh context, no cookies; record where each URL lands ----------
  const anon = await browser.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL });
  const ap = await anon.newPage();
  ap.on('dialog', (d) => d.dismiss().catch(() => undefined));
  const r005: unknown[] = [];
  for (const url of SCREEN_URLS) {
    r005.push(await step(`005 ${url}`, async () => {
      let status: number | null = null;
      let error: string | null = null;
      try { status = (await ap.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 }))?.status() ?? null; }
      catch (e) { error = firstLine(e); }
      const finalUrl = ap.url().replace(/^https?:\/\/[^/]+/, '');
      const loginForm = (await ap.locator('#t_username').count().catch(() => 0)) > 0;
      const text = sp(await ap.locator('body').innerText({ timeout: 10_000 }).catch(() => ''));
      const looksLikeData = /LOGOUT|Total Records|Quicklink|Good Day,/i.test(text);
      if (!loginForm) await ap.screenshot({ path: `${SHOTS}/005-${url.replace(/\W+/g, '_')}.png` }).catch(() => undefined);
      return { url, status, finalUrl, loginForm, looksLikeData, title: await ap.title().catch(() => ''), text: text.slice(0, 120), error };
    }, 60_000));
  }
  out.loginCookies = await step('005 login page cookies', async () => {
    await ap.goto('/auth/login');
    return (await anon.cookies()).map((c) => ({ name: c.name, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite }));
  }, 30_000);
  out.xcut005 = r005;
  save();
  await anon.close().catch(() => undefined);

  // ---------- 006 / 007: logged in, LOOK only ----------
  page.on('dialog', (d) => d.dismiss().catch(() => undefined));
  out.login = await step('login', () => login(page).then(() => 'ok'), 90_000);
  const r006: Record<string, unknown> = {};
  for (const url of ['/company', '/company/register', '/admin/register', '/admin/getIppRegister']) {
    r006[url] = await step(`006 ${url}`, async () => { await page.goto(url, { waitUntil: 'domcontentloaded' }); return csrfOf(page); });
  }
  r006.cookies = await step('006 cookies', async () => (await page.context().cookies())
    .map((c) => ({ name: c.name, httpOnly: c.httpOnly, secure: c.secure, sameSite: c.sameSite })), 20_000);
  // Company Details of the first listed company: how are the setting toggles sent (link GET / form POST / JS)?
  // Own page, so a freeze here cannot block the rest.
  const dp = await page.context().newPage();
  dp.on('dialog', (d) => d.dismiss().catch(() => undefined));
  r006.companyDetails = await step('006 Company Details toggles', async () => {
    await dp.goto('/company', { waitUntil: 'domcontentloaded' });
    const detailsHref = await dp.locator('a[href*="viewDetails"]').first().getAttribute('href', { timeout: 10_000 }).catch(() => null);
    if (!detailsHref) return 'no View Details link (Quicklink is a form / select): checked by hand later';
    await dp.goto(detailsHref, { waitUntil: 'domcontentloaded' });
    return {
      url: detailsHref.replace(/itemid=[^&]+/i, 'itemid=…'),
      ...(await csrfOf(dp)),
      toggles: await dp.evaluate(() => Array.from(document.querySelectorAll('a, button, input[type=checkbox], [onclick]'))
        .map((e) => ({ tag: e.tagName.toLowerCase(), text: (e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
          href: e.getAttribute('href'), onclick: e.getAttribute('onclick') }))
        .filter((e) => /Enable|Disable|toggle/i.test(`${e.href} ${e.onclick}`)).slice(0, 25))
    };
  });
  await dp.close().catch(() => undefined);
  out.xcut006 = r006;
  save();

  const r007: Record<string, unknown> = {};
  for (const url of UPLOAD_URLS) {
    r007[url] = await step(`007 ${url}`, async () => {
      const resp = await page.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => null);
      await page.screenshot({ path: `${SHOTS}/007-${url.replace(/\W+/g, '_')}.png`, fullPage: true }).catch(() => undefined);
      return {
        status: resp?.status() ?? null, finalUrl: page.url().replace(/^https?:\/\/[^/]+/, ''), title: await page.title(),
        inputs: await page.evaluate(() => Array.from(document.querySelectorAll('input[type=file]')).map((i) => {
          const f = (i as HTMLInputElement).form;
          return { name: i.getAttribute('name'), id: i.id, accept: i.getAttribute('accept'), onchange: i.getAttribute('onchange'),
            form: f ? { action: f.getAttribute('action'), method: f.getAttribute('method'), enctype: f.getAttribute('enctype') } : null };
        })),
        hints: (await page.locator('body').innerText({ timeout: 10_000 }).catch(() => ''))
          .split('\n').map(sp).filter((l) => /csv|xlsx|file|format|size|MB|upload|template/i.test(l)).slice(0, 15)
      };
    });
  }
  out.xcut007 = r007;
  save();

  // ---------- 008: Chrome and Edge, Login + Home render (one login each, one after the other) ----------
  const r008: Record<string, unknown> = {};
  for (const channel of ['chrome', 'msedge']) {
    const res: Record<string, unknown> = {};
    res.result = await step(`008 ${channel}`, async () => {
      const b = await chromium.launch({ channel, headless: true });
      res.version = b.version();
      try {
        const ctx = await b.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL, viewport: { width: 1400, height: 900 } });
        const p = await ctx.newPage();
        p.on('dialog', (d) => d.dismiss().catch(() => undefined));
        await p.goto('/auth/login');
        res.loginTitle = await p.title();
        res.loginFormVisible = await p.locator('#t_username').isVisible();
        res.footer = sp(await p.locator('body').innerText()).match(/Supported browsers:[^\n]*/i)?.[0] ?? null;
        await p.screenshot({ path: `${SHOTS}/008-${channel}-login.png` });
        await login(p);
        res.homeTitle = await p.title();
        res.topMenu = (await p.locator('#topNavi a').allInnerTexts()).map(sp).filter(Boolean);
        await p.screenshot({ path: `${SHOTS}/008-${channel}-home.png` });
        await p.goto('/company', { waitUntil: 'domcontentloaded' });
        res.companyTotal = sp(await p.locator('body').innerText()).match(/Total Records?\s*:?\s*[\d,]+/i)?.[0] ?? null;
        return 'done';
      } finally { await b.close().catch(() => undefined); }
    }, 180_000);
    r008[channel] = res;
  }
  out.xcut008 = r008;
  save();
});
