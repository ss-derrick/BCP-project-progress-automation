import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { merchantPortal as MP } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Navigation (sheet module XCUT, area 0.1 Navigation and 0.3 Page titles).
//   TC-FB-MP-XCUT-001 / 002 / 003  main menu, Quicklinks and header - Master / HQ / Merchant
//   TC-FB-MP-XCUT-007 / 008 / 009  page headings and browser titles match the Screen Index - Master / HQ / Merchant
// Expected values: portals.config.ts merchantPortal (Field Registry SCR-MP-XCUT-S01, Screen Index). Read-only.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/crossCutting

const MODULE = 'Cross-cutting';
const sp = (t: string) => t.replace(/\s+/g, ' ').trim();
const CLOCK = /(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+\d{2}\s\w{3}\s\d{4},\s+\d{2}:\d{2}:\d{2}/;
const LAST_LOGIN = /Your\s+last\s+log\s+in\s+was\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+\d{2}\s\w{3}\s\d{4}\s+\d{2}:\d{2}/;
const RAW_TEMPLATE = /\$\{|\{\{|\}\}|<%|%>|\[\[|\bnull\b|\bundefined\b/;

test.describe('Merchant Portal navigation', { tag: '@navigation' }, () => {

  for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-XCUT-001', HQ: 'TC-FB-MP-XCUT-002', Merchant: 'TC-FB-MP-XCUT-003' })) {
    test(
      `Main menu, Quicklinks and header - ${level}`,
      testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ loginPage, consolePage, homePage: home }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        const menu = MP.menu.filter((m) => profile.allCompanies || !m.masterHqOnly);

        await mpStep(`Header: "Good Day, ${profile.user}", today's date / time, "Your last log in was ..."`, async () => {
          const header = sp(await home.header.innerText());
          expect.soft(header, 'greeting').toContain(`Good Day, ${profile.user}`);
          expect.soft(header, 'date / time').toMatch(CLOCK);
          expect.soft(header, 'last login').toMatch(LAST_LOGIN);
          await expect.soft(consolePage.logoutButton, 'LOGOUT button').toBeVisible();
        });

        await mpStep(`Main menu: ${menu.map((m) => m.text).join(', ')}${profile.allCompanies ? '' : ' (NO All Companies)'}`, async () => {
          // innerText: a two-line item ("All<br>Companies") reads "All Companies" (textContent would give "AllCompanies")
          const shown = await home.topMenuLinks.evaluateAll((as) => as.map((a) => ({
            text: (a as HTMLElement).innerText.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') ?? '' })));
          expect.soft(shown.map((m) => m.text), 'menu items, in order').toEqual(menu.map((m) => m.text));
          expect.soft(shown.map((m) => m.href), 'menu links').toEqual(menu.map((m) => m.href));
          await home.captureStep(`${level}: header and main menu`);
        });

        await mpStep(`No System Portal-only links: ${MP.notInMenu.join(', ')}`, async () => {
          for (const text of MP.notInMenu) {
            await expect.soft(home.page.getByRole('link', { name: text, exact: true }), `"${text}" not shown`).toHaveCount(0);
          }
        });

        await mpStep('Quicklinks as in the Field Registry', async () => {
          const expected = MP.panels.filter((p) => profile.allCompanies || !p.masterHqOnly).flatMap((p) => p.links);
          const shown = (await home.panels()).flatMap((p) => p.links);
          expect.soft(shown, 'Quicklinks (text and link), in order').toEqual(expected.map((l) => ({ text: l.text, href: l.href })));
        });

        for (const m of menu.filter((x) => x.href !== '/')) {
          await mpStep(`Menu "${m.text}" opens its page (not Access Denied / an error)`, async () => {
            await home.page.locator(`#topNavi a[href="${m.href}"]`).first().click();
            await home.page.waitForLoadState('domcontentloaded');
            await home.failIfLoggedOut();
            expect.soft(home.page.url(), `${m.text}: not Access Denied`).not.toContain(MP.accessDenied.path);
            await expect.soft(home.page.locator('.barPaddTitle').first(), `${m.text}: page heading shown`).toBeVisible();
            await expect.soft(home.page.getByText(/An error has occurred/), `${m.text}: no error`).toHaveCount(0);
            await home.captureStep(`${level}: menu ${m.text}`);
          });
        }
      }
    );
  }

  for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-XCUT-007', HQ: 'TC-FB-MP-XCUT-008', Merchant: 'TC-FB-MP-XCUT-009' })) {
    test(
      `Page headings and browser titles match the Screen Index - ${level}`,
      testCase({ id, module: MODULE, priority: 'Low', gaps: [{
        description: 'Screens reached from the main menu and the Home Quicklinks. Detail pages and pop-ups (opened from a row) are checked in each module\'s own cases.',
        impact: 'Headings / titles of detail pages and pop-ups are not checked here.'
      }] }),
      async ({ loginPage, consolePage, homePage: home }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        for (const s of MP.screens.filter((x) => profile.allCompanies || !x.masterHqOnly)) {
          await mpStep(`${s.path} (${s.screenId}): heading "${s.heading || '(none)'}", title "${s.title}"`, async () => {
            await home.page.goto(s.path);
            await home.page.waitForLoadState('domcontentloaded');
            await home.failIfLoggedOut();
            const title = sp(await home.page.title());   // the portal's title holds a non-breaking space
            const heading = sp(await home.page.locator('.barPaddTitle').first().innerText({ timeout: 3_000 }).catch(() => ''));
            if (s.heading) expect.soft(heading, `${s.path}: page heading`).toBe(s.heading);
            expect.soft(title, `${s.path}: browser title`).toBe(s.title);
            expect.soft(`${title} ${heading}`, `${s.path}: no raw template name`).not.toMatch(RAW_TEMPLATE);
          });
        }
        await home.captureStep(`${level}: last screen checked`);
      }
    );
  }
});
