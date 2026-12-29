import { test as base, expect as playwrightExpect } from '@playwright/test';
import { trackFailTargets, resetFailTargets, takeFailTargets, takeFailFallback } from '../utils/failTargets';
// expect that remembers the element of a failed check, so the failure card circles it (common/utils/failTargets.ts)
const expect = trackFailTargets(playwrightExpect);
import { BLOCKED_PAGE_TEXT, FIREWALL_BLOCK_TEXT, ENV_NAME, PORTAL_PROFILE, type PortalProfile } from '../../portals.config';

// Shared page objects (same screens on every portal)
import { LoginPage } from '../pages/LoginPage';
import { ConsolePage } from '../pages/ConsolePage';
import { HomePage } from '../pages/HomePage';
import { CompanySummaryPage } from '../pages/CompanySummaryPage';
import { TransactionSummaryPage } from '../pages/TransactionSummaryPage';
import { BillingReportPage } from '../pages/BillingReportPage';
import { TransactionDetailsPage } from '../pages/TransactionDetailsPage';
import { CreditSettlementPage } from '../pages/CreditSettlementPage';
import { AdministratorPage } from '../pages/AdministratorPage';
import { ReadersPage } from '../pages/ReadersPage';
import { CompanyDetailsPage } from '../pages/CompanyDetailsPage';
import { EditCompanyPage } from '../pages/EditCompanyPage';
import { ParentCompanySummaryPage } from '../pages/ParentCompanySummaryPage';
import { AddParentCompanyFormPage } from '../pages/AddParentCompanyFormPage';
import { EditParentCompanyPage } from '../pages/EditParentCompanyPage';
import { LinkCompaniesPage } from '../pages/LinkCompaniesPage';
import { MobileUsersPage } from '../pages/MobileUsersPage';
import { TerminalsPage } from '../pages/TerminalsPage';
import { FasstapPage } from '../pages/FasstapPage';
import { TerminalRegisterPage } from '../pages/TerminalRegisterPage';
import { ReinstateFormPage } from '../pages/ReinstateFormPage';
import { MobileAppSettingsPage } from '../pages/MobileAppSettingsPage';
import { cssMarks, failureCardShot } from '../utils/screenMarks';
import * as nodeFs from 'node:fs';
import * as nodePath from 'node:path';

// Sheet cases of a test (red "FAILED" card), from common/utils/sheetExpected.ts. That file reads the workbook and is
// local only (not in the repo since 2 Dec 2026): without it the card shows no sheet case.
type SheetCasesFn = (automationId: string) => { sheetId: string; row: number; title: string; steps: string; expected: string }[];
const sheetCasesFile = nodePath.join(__dirname, '..', 'utils', 'sheetExpected.ts');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sheetCases: SheetCasesFn = nodeFs.existsSync(sheetCasesFile) ? require('../utils/sheetExpected').sheetCases : () => [];
import { explainMessages, failureParts } from '../utils/explainFailure';
import { finalScreenshotOnly } from '../utils/testCase';

// BASE TEST for every portal.
//   common/tests/<module>/*  import { test } from '../../fixtures/base'
//   aph/tests/<module>/*     import { test } from '../../fixtures/pages'  (= this + APH pages)
//   fassbayar/tests/<module>/* import { test } from '../../fixtures/pages'  (= this + Fassbayar pages)
// When a screen's two versions are merged into common/pages, its fixture
// moves here and returns the portal override when one exists, e.g.
//   addCompanyPage: async ({ page }, use) => use(PORTAL === 'fassbayar'
//     ? new FassbayarAddCompanyPage(page) : new AddCompanyPage(page))

type SharedPages = {
  loginPage: LoginPage;
  consolePage: ConsolePage;
  homePage: HomePage;
  companySummaryPage: CompanySummaryPage;
  transactionSummaryPage: TransactionSummaryPage;
  billingReportPage: BillingReportPage;               // Manage Transactions > Reporting (Kai Wen 10 Dec 2026)
  transactionDetailsPage: TransactionDetailsPage;
  creditSettlementPage: CreditSettlementPage;
  administratorPage: AdministratorPage;
  readersPage: ReadersPage;
  companyDetailsPage: CompanyDetailsPage;
  editCompanyPage: EditCompanyPage;
  parentCompanySummaryPage: ParentCompanySummaryPage;
  addParentCompanyFormPage: AddParentCompanyFormPage;
  editParentCompanyPage: EditParentCompanyPage;
  linkCompaniesPage: LinkCompaniesPage;
  mobileUsersPage: MobileUsersPage;
  terminalsPage: TerminalsPage;
  fasstapPage: FasstapPage;
  terminalRegisterPage: TerminalRegisterPage;
  reinstateFormPage: ReinstateFormPage;
  mobileAppSettingsPage: MobileAppSettingsPage;
};

type AutoFixtures = {
  skipListedTests: void;
  detectBlockedEnvironment: void;
  screenEveryPage: void;
  finalScreen: void;
  failureScreen: void;
};

// captureFailuresHere(): take the red failure card of any check that just failed NOW, on the screen shown now (Derrick
// 28 Dec 2026: the failure screenshot must show where it failed). The 200 ms timer below can be too late when the test moves
// to another page right after a soft check; a test or step helper calls this before it moves on. Does nothing when no check
// failed, or outside a test.
let flushFailures: (() => Promise<void>) | null = null;
// the page of the running test (for helpers that mark the failing component, e.g. merchantPortal/flows/mpStep.ts)
let activePage: import('@playwright/test').Page | null = null;
export function currentTestPage(): import('@playwright/test').Page | null { return activePage; }
// While a step helper will take the card itself at the end of its step (mpStep), the 200 ms timer waits, so the card is
// made once, on the step's screen, with its component outlined
let deferShots = 0;
export function deferFailureShots(on: boolean): void { deferShots = Math.max(0, deferShots + (on ? 1 : -1)); }
export async function captureFailuresHere(): Promise<void> {
  if (flushFailures) await flushFailures();
}

export const test = base.extend<SharedPages & AutoFixtures>({
  // Leave chosen tests out of ONE run by their test ID (Derrick 17 Dec 2026: the session-timeout tests TC-AUTH-010 /
  // 011 wait 15+ minutes each):  $env:SKIP_TESTS='TC-AUTH-010,TC-AUTH-011'. The test is skipped before it starts
  // (no browser needed) and the report says why. Clear it for a full run: Remove-Item Env:SKIP_TESTS
  skipListedTests: [
    async ({}, use, testInfo) => {
      const skip = (process.env.SKIP_TESTS ?? '').split(/[\s,;]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
      const id = testInfo.annotations.find((a) => a.type === 'id')?.description ?? '';
      if (id && skip.includes(id.toUpperCase())) testInfo.skip(true, `Not run this time: left out of this run with SKIP_TESTS (${id})`);
      await use();
    },
    { auto: true }
  ],


  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  consolePage: async ({ page }, use) => { await use(new ConsolePage(page)); },
  homePage: async ({ page }, use) => { await use(new HomePage(page)); },
  companySummaryPage: async ({ page }, use) => { await use(new CompanySummaryPage(page)); },
  transactionSummaryPage: async ({ page }, use) => { await use(new TransactionSummaryPage(page)); },
  billingReportPage: async ({ page }, use) => { await use(new BillingReportPage(page)); },
  transactionDetailsPage: async ({ page }, use) => { await use(new TransactionDetailsPage(page)); },
  creditSettlementPage: async ({ page }, use) => { await use(new CreditSettlementPage(page)); },
  administratorPage: async ({ page }, use) => { await use(new AdministratorPage(page)); },
  readersPage: async ({ page }, use) => { await use(new ReadersPage(page)); },
  companyDetailsPage: async ({ page }, use) => { await use(new CompanyDetailsPage(page)); },
  editCompanyPage: async ({ page }, use) => { await use(new EditCompanyPage(page)); },
  parentCompanySummaryPage: async ({ page }, use) => { await use(new ParentCompanySummaryPage(page)); },
  addParentCompanyFormPage: async ({ page }, use) => { await use(new AddParentCompanyFormPage(page)); },
  editParentCompanyPage: async ({ page }, use) => { await use(new EditParentCompanyPage(page)); },
  linkCompaniesPage: async ({ page }, use) => { await use(new LinkCompaniesPage(page)); },
  mobileUsersPage: async ({ page }, use) => { await use(new MobileUsersPage(page)); },
  terminalsPage: async ({ page }, use) => { await use(new TerminalsPage(page)); },
  fasstapPage: async ({ page }, use) => { await use(new FasstapPage(page)); },
  terminalRegisterPage: async ({ page }, use) => { await use(new TerminalRegisterPage(page)); },
  reinstateFormPage: async ({ page }, use) => { await use(new ReinstateFormPage(page)); },
  mobileAppSettingsPage: async ({ page }, use) => { await use(new MobileAppSettingsPage(page)); },

  // A step screenshot of EVERY page the test lands on (report: one per screen, in order), so a failure
  // can be traced screen by screen. Pages whose page objects already shoot every screen are left out:
  // Administrator (/admin), Manage Readers (/reader, /company views opened from there are shot too) and login.
  // Off for one run: $env:STEP_SCREENSHOTS='false'
  screenEveryPage: [
    async ({ page }, use, testInfo) => {
      if (process.env.STEP_SCREENSHOTS === 'false' || finalScreenshotOnly(testInfo.annotations)) return use();
      let busy = Promise.resolve();
      const onNavigate = (frame: import('@playwright/test').Frame) => {
        if (frame !== page.mainFrame()) return;
        busy = busy.then(async () => {
          try {
            await page.waitForLoadState('load', { timeout: 15_000 });
            const path = new URL(page.url()).pathname;
            if (/^\/(admin|reader|mobileUser|auth|login|console)(\/|$)/.test(path) || path === '/') return;   // shot by their page objects / login flow
            const title = (await page.locator('.barPaddTitle, .title24Black').first().innerText({ timeout: 1_000 }).catch(() => '')).trim();
            // caption + red boxes via screenshot-only CSS (the test may be clicking meanwhile)
            const body = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 70, style: cssMarks(`Screen: ${title || path}`) });
            await testInfo.attach(`screen: ${title || path}`, { body, contentType: 'image/jpeg' });
          } catch { /* page closed or test finished */ }
        });
      };
      page.on('framenavigated', onNavigate);
      await use();
      page.off('framenavigated', onNavigate);
      await busy;
    },
    { auto: true }
  ],

  // testCase({ screenshots: 'final' }) (area 3.3 Add a Company - MID & host, Kai Wen 25 Nov 2026): no step / page
  // screenshots during the test (captureScreen, captureStep, screenEveryPage skip it), ONE "Final result"
  // screenshot when it ends without a failure. A failed test gets the failure screens below instead.
  finalScreen: [
    async ({ page }, use, testInfo) => {
      await use();
      if (!finalScreenshotOnly(testInfo.annotations) || testInfo.errors.length) return;
      try {
        const body = await page.screenshot({ fullPage: true, type: 'png', style: cssMarks('Final result') });
        await testInfo.attach('screen: Final result', { body, contentType: 'image/png' });
      } catch { /* page closed */ }
    },
    { auto: true }
  ],

  // Failed checks marked ON the screen where they happened:
  //  - while the test runs: as soon as a check fails (soft checks too), a screenshot of that very screen
  //    with a red "FAILED HERE" banner naming the check (screenshot-only CSS: the test is not disturbed);
  //  - when the test stops on a failure: a screenshot of where it stopped with the remaining failures and
  //    the error messages boxed in red. The report shows these instead of Playwright's plain final screenshot.
  failureScreen: [
    async ({ page }, use, testInfo) => {
      // failure card (common/utils/screenMarks.ts): the Excel sheet's Expected Result of this test's case
      // (green) next to each failed check "should be ... / portal shows ..." (red), the screen under it
      const automationId = testInfo.annotations.find((a) => a.type === 'id')?.description ?? '';
      const sheet = automationId ? sheetCases(automationId) : [];
      resetFailTargets();
      const where = () => { try { return new URL(page.url()).pathname; } catch { return ''; } };
      // Derrick 15 Dec 2026 (merged 16 Dec): the last step screenshot before the failure (not an earlier failure card): shown first on the card
      const lastShot = () => {
        const a = [...testInfo.attachments].reverse()
          .find((x) => /^image\//.test(x.contentType) && x.name.startsWith('screen') && !x.name.startsWith('screen: FAILED'));
        if (!a) return undefined;
        try {
          const body = a.body ?? (a.path ? nodeFs.readFileSync(a.path) : undefined);
          return body ? { caption: a.name.replace(/^screen:\s*/, ''), body, contentType: a.contentType } : undefined;
        } catch { return undefined; }
      };
      const card = async (errors: typeof testInfo.errors, stopped: boolean) => {
        const lines = explainMessages(errors.map((e) => e.message ?? String(e.value ?? '')));
        const checks = (lines.length ? lines : ['see the report Notes']).map(failureParts);
        const body = await failureCardShot(page, {
          testTitle: `${testInfo.title}${stopped ? (testInfo.status === 'timedOut' ? ' (timed out here)' : ' (test stopped here)') : ''}`,
          automationId, where: where(), checks, sheet, before: lastShot(),
          targets: takeFailTargets(),                              // elements of the failed checks: circled in red
          fallback: takeFailFallback()                             // else: the component of this failure type (mpStep)
        });
        if (body) await testInfo.attach(`screen: FAILED - ${(lines[0] ?? '').slice(0, 80)}`, { body, contentType: 'image/jpeg' }).catch(() => {});
      };
      let seen = 0;
      let busy: Promise<void> = Promise.resolve();
      const shootNew = () => {
        if (testInfo.errors.length <= seen || page.isClosed()) return;
        const fresh = testInfo.errors.slice(seen);
        seen = testInfo.errors.length;
        busy = busy.then(() => card(fresh, false)).catch(() => {});
      };
      const timer = setInterval(() => { if (!deferShots) shootNew(); }, 200);
      flushFailures = async () => { shootNew(); await busy; };
      activePage = page;
      await use();
      clearInterval(timer);
      flushFailures = null;
      activePage = null;
      deferShots = 0;
      await busy;
      if (testInfo.status === testInfo.expectedStatus || testInfo.status === 'skipped' || page.isClosed()) return;
      if (testInfo.errors.length <= seen) return;                  // every failure already shot where it happened
      await card(testInfo.errors.slice(seen), true);
    },
    { auto: true }
  ],

  // If a test fails while a firewall "blocked" page is on screen, tag it
  // blocked-env so the report doesn't count it as a product defect.
  detectBlockedEnvironment: [
    async ({ page }, use, testInfo) => {
      await use();
      if (!BLOCKED_PAGE_TEXT || testInfo.status === testInfo.expectedStatus) return;
      // also the office FortiGate firewall's "Intrusion Prevention Triggered" page (24 Dec 2026: it blocks SQL / script
      // text typed into a form, Merchant Portal TC-FB-MP-AUTH-020) - the request never reached the portal
      const blockText = new RegExp(`${BLOCKED_PAGE_TEXT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|${FIREWALL_BLOCK_TEXT}`);
      const blocked = await page.getByText(blockText).first().isVisible().catch(() => false);
      if (blocked) {
        testInfo.annotations.push({
          type: 'blocked-env',
          description: `Environment returned "${(await page.getByText(blockText).first().innerText().catch(() => BLOCKED_PAGE_TEXT)).trim()}" (a firewall page, not the portal)`
        });
        console.log('Environment issue detected: page blocked');
      }
    },
    { auto: true }
  ]
});

// A shared scenario that needs a screen only some portals have:
//   requireFeature('logoUpload');   at the start of the test
// -> skipped on portals without it, with the reason in the report.
export function requireFeature(feature: keyof PortalProfile['features']): void {
  test.skip(
    !PORTAL_PROFILE.features[feature],
    `${PORTAL_PROFILE.name} (${ENV_NAME}) has no "${feature}" (portals.config.ts)`
  );
}

export { expect };
