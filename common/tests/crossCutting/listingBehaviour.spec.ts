import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { PORTAL_PROFILE } from '../../../portals.config';
import type { AdministratorPage } from '../../pages/AdministratorPage';
import type { HomePage } from '../../pages/HomePage';

// Cross-cutting (sheet module XCUT, area 12.1 Listing behaviour) - SHARED by APH and Fassbayar. Not one menu module,
// so its own folder common/tests/crossCutting/ (Kai Wen, 1 Dec 2026). XCUT-002 (no-record state) is TC-CS-006.
// READ ONLY: only GET links are opened (top menu, left panels, Home Quicklinks, page numbers); nothing is submitted.
// Explored first with explore/scan/crossCutting.scan.ts (1 Dec 2026, both portals).
// Portal differences (which listings, URL-only screens, Home Quicklinks): portals.config.ts crossCutting / home.
// Run:  $env:ENV_NAME='UAT-APH'; npx playwright test --grep "@cross-cutting"

const MODULE = 'Cross-cutting';
const PAGE_SIZE = 15;
const NEVER = /logout|suspend|activate|void|settleCredit|delete|reset|revoke|retry|export|download/i;
const titleOf = (t: string) => t.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

// Every screen a user can open from the UI: each top-menu tab, its left-panel links, and the Home Quicklinks
async function uiScreens(home: HomePage, adm: AdministratorPage): Promise<{ via: string; text: string; path: string }[]> {
  const out = new Map<string, { via: string; text: string; path: string }>();
  // Home Quicklinks as the page shows them (HOME-004 checks them against portals.config home.panels)
  await adm.page.goto('/console');
  for (const p of await home.panels()) {
    for (const l of p.links) {
      const path = new URL(l.href, adm.page.url()).pathname;
      if (l.text && !NEVER.test(path) && !out.has(path)) out.set(path, { via: `Home > ${p.title}`, text: l.text, path });
    }
  }
  const tabs = await home.topMenuLinks.evaluateAll((as) => as.map((a) => ({
    text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(), path: new URL((a as HTMLAnchorElement).href).pathname })));
  for (const tab of tabs.filter((t) => t.text && !NEVER.test(t.path))) {
    if (!out.has(tab.path)) out.set(tab.path, { via: 'top menu', text: tab.text, path: tab.path });
    await adm.page.goto(tab.path);
    for (const l of await adm.leftPanelLinks()) {
      if (!NEVER.test(l.path) && !out.has(l.path)) out.set(l.path, { via: `${tab.text} > left panel`, text: l.text, path: l.path });
    }
  }
  return [...out.values()];
}

test.describe('Cross-cutting: listing behaviour, page titles, navigation', { tag: '@cross-cutting' }, () => {

  // Baseline XCUT-001 (both sheets), Tier R (Regression), UI. Listings that show rows without a search.
  test(
    'Pagination on every listing',
    testCase({ id: 'TC-XCUT-001', module: MODULE, priority: 'Medium', gaps: [{
      description: 'The pager has numbered links only ("1 2 3 4 5 ... N"), no Next / Previous / Last buttons: page 2, back to page 1 and the last number stand for next / previous / last. Transactions and Credit Settlements (rows only after a search) are not in this check.',
      impact: 'Paging of Transactions / Credit Settlements search results is not covered here.'
    }] }),
    async ({ loginPage, consolePage, administratorPage: adm }) => {
      await loginAs({ loginPage, consolePage });
      for (const l of PORTAL_PROFILE.crossCutting.listings) {
        await test.step(`${l.name} (${l.path}): ${PAGE_SIZE} rows a page, "Page x of y" = Total Records, page 2, page 1, last page`, async () => {
          await adm.page.goto(l.path);
          await expect.soft(adm.errorPage, `${l.name}: no error page`).toHaveCount(0);
          const total = await adm.recordCount();
          const first = await adm.pageOf();
          const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
          expect.soft(total, `${l.name}: Total Records shown`).toBeGreaterThanOrEqual(0);
          expect.soft(first, `${l.name}: first page`).toEqual({ page: 1, pages });
          // grouped listings (Card Brand Settings: one brand = several records) have fewer table rows than records
          const countRows = !l.grouped;
          if (countRows) expect.soft(await adm.rows.count(), `${l.name}: rows on page 1`).toBe(Math.min(PAGE_SIZE, total));
          await adm.captureStep(`${l.name}: Total Records ${total}, Page 1 of ${first.pages}`);
          if (pages < 2) return;
          await adm.goToPage(2);
          expect.soft(await adm.pageOf(), `${l.name}: page 2`).toEqual({ page: 2, pages });
          if (countRows) expect.soft(await adm.rows.count(), `${l.name}: rows on page 2`).toBe(Math.min(PAGE_SIZE, total - PAGE_SIZE));
          await adm.goToPage(1);
          expect.soft((await adm.pageOf()).page, `${l.name}: back to page 1`).toBe(1);
          if (pages > 2) {
            await adm.goToPage(pages);
            expect.soft(await adm.pageOf(), `${l.name}: last page`).toEqual({ page: pages, pages });
            if (countRows) expect.soft(await adm.rows.count(), `${l.name}: rows on the last page`).toBe(total - PAGE_SIZE * (pages - 1));
          }
          expect.soft(await adm.recordCount(), `${l.name}: Total Records unchanged while paging`).toBe(total);
        });
      }
    }
  );

  // Baseline XCUT-003 (both sheets), Tier R (Regression), UI. Title = "{screen title on the page} | Soft Space".
  test(
    'Browser page titles match the screen',
    testCase({ id: 'TC-XCUT-003', module: MODULE, priority: 'Low', gaps: [{
      description: 'Screens opened from the UI (top menu, left panels, Home Quicklinks) and the URL-only screens; detail pages and pop-ups (opened from a row or a details button) are not walked.',
      impact: 'Titles of detail pages and pop-ups ("N/A", OQ-APH-06) are not checked here.'
    }] }),
    async ({ loginPage, consolePage, homePage, administratorPage: adm }) => {
      await loginAs({ loginPage, consolePage });
      const screens = await uiScreens(homePage, adm);
      for (const path of PORTAL_PROFILE.crossCutting.urlOnly) if (!screens.some((s) => s.path === path)) screens.push({ via: 'URL only', text: path, path });
      for (const s of screens) {
        await test.step(`${s.text} (${s.path}, ${s.via}): title = "<screen title> | Soft Space"`, async () => {
          await adm.page.goto(s.path);
          const heading = (await adm.title.innerText({ timeout: 3_000 }).catch(() => '')).replace(/\s+/g, ' ').trim();
          const title = titleOf(await adm.page.title());
          if (!heading) {
            expect.soft(title, `${s.path}: title ends with "| Soft Space" (the page shows no screen title)`).toMatch(/\| Soft Space$/);
            return;
          }
          expect.soft(title, `${s.path}: browser title`).toBe(`${heading} | Soft Space`);
        });
      }
    }
  );

  // Baseline XCUT-004 (both sheets), Tier F (Full), UI. Every menu / left panel / Home Quicklink opens a screen.
  test(
    'Left panel and Quicklinks reach every screen',
    testCase({ id: 'TC-XCUT-004', module: MODULE, priority: 'Low', gaps: [{
      description: 'Checks every screen linked from the top menu, the left panels and Home opens (no error page, screen title shown); screens behind a row Quicklink or a details button are covered by each module\'s own tests. URL-only screens (OQ-APH-09) are listed as findings.',
      impact: 'A Screen Index screen with no link at all is only found when it is listed in portals.config crossCutting.urlOnly.'
    }] }),
    async ({ loginPage, consolePage, homePage, administratorPage: adm }) => {
      await loginAs({ loginPage, consolePage });
      const screens = await uiScreens(homePage, adm);
      for (const s of screens) {
        await test.step(`${s.via} > "${s.text}" (${s.path}) opens a screen`, async () => {
          await adm.page.goto(s.path);
          const title = titleOf(await adm.page.title());
          expect.soft(adm.page.url(), `${s.text}: not sent to an error page`).not.toMatch(/\/issue\//);
          expect.soft(title, `${s.text}: not "Internal Error"`).not.toMatch(/^(Internal Error|Access Denied|Page Not Found)/i);
          await expect.soft(adm.errorPage, `${s.text}: no error message`).toHaveCount(0);
        });
      }
      const reached = new Set(screens.map((s) => s.path));
      await test.info().attach('screens reached from the UI', { body: screens.map((s) => `${s.path}  <-  ${s.via} > ${s.text}`).join('\n'), contentType: 'text/plain' });
      for (const path of PORTAL_PROFILE.crossCutting.urlOnly) {
        if (!reached.has(path)) test.info().annotations.push({ type: 'finding', description: `${path} is reachable by URL only (no menu / left panel / Home link; OQ-APH-09)` });
      }
      await adm.captureStep(`${screens.length} screens opened from the UI`);
    }
  );
});
