import { defineConfig, devices } from '@playwright/test';
import * as fs from 'node:fs';
import {
  BASE_URL,
  DEMO_MODE,
  ENV_NAME,
  Demo,
  HEADLESS_USER_AGENT,
  MOBILE_DEVICE,
  MOBILE_MODE,
  PROJECT_NAME,
  REPORT_TIMEZONE,
  REPORT_TIMEZONE_SHORT,
  IGNORE_HTTPS_ERRORS,
  SYSTEM_LABEL,
  Timeouts,
  PORTAL,
  APP,
  BROWSER
} from './portals.config';

// Run modes (see portals.config.ts):
//   Local default = DEMO (headed, slow, watchable)
//   CI default    = FAST (headless, no artificial waits)
//   Fast locally:  $env:DEMO='false'; npx playwright test
//   Phone screen:  $env:MOBILE='true'; npx playwright test

// Phone settings (screen size, touch, mobile user agent) - MOBILE mode only
const phone = MOBILE_MODE ? devices[MOBILE_DEVICE] : undefined;

// Per-environment folders, e.g. UAT-APH -> uat-aph, UAT-Fassbayar -> uat-fassbayar
const folderOf = (env: string) => env.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const envFolder = folderOf(ENV_NAME);
const reportFolderOf = (env: string) =>
  MOBILE_MODE ? `execution-report-mobile-${folderOf(env)}` : `execution-report-${folderOf(env)}`;
const reportDir = process.env.REPORT_DIR ?? reportFolderOf(ENV_NAME);

// Browser (portals.config environments: APH = Edge, FassBayar = Firefox; BROWSER=<name> wins)
//   edge / chrome = the installed browser (bundled Chromium on CI); chromium / firefox / webkit = Playwright's own
const isChromium = ['edge', 'chrome', 'chromium'].includes(BROWSER);
const browserName = isChromium ? 'chromium' : (BROWSER as 'firefox' | 'webkit');
const channel = process.env.CI ? undefined : BROWSER === 'edge' ? 'msedge' : BROWSER === 'chrome' ? 'chrome' : undefined;

// Own results folders per environment, so APH and FassBayar can run AT THE SAME TIME
// (one shared test-results/ folder was wiped by whichever run started second)
const resultsDir = process.env.RESULTS_DIR ?? `test-results-${envFolder}`;

// Which portals test_summary.html shows:
//   default                      -> only the environment of THIS run
//   SUMMARY_ENVS=UAT-APH,UAT-FASSBAYAR -> those (npm run test:all sets it on its last run)
//   SUMMARY_ENVS=all             -> every execution-report-* folder
const summaryEnvs = process.env.SUMMARY_ENVS?.trim();
const summaryFolders = summaryEnvs === 'all'
  ? undefined
  : summaryEnvs
    ? summaryEnvs.split(',').map((e) => reportFolderOf(e.trim())).filter(Boolean)
    : [reportDir];

// Report notes (gaps / human action cards) per environment if that folder
// exists, e.g. report-notes/uat-fassbayar/; otherwise report-notes/
const notesDir = fs.existsSync(`report-notes/${envFolder}`)
  ? `report-notes/${envFolder}`
  : 'report-notes';

if (MOBILE_MODE && !phone) {
  throw new Error(
    `Unknown MOBILE_DEVICE "${MOBILE_DEVICE}". Examples: 'Pixel 7', ` +
    `'Galaxy S9+', 'iPhone 14'`
  );
}

export default defineConfig({
  // Which tests run: the shared ones + the current portal's own.
  //   ENV_NAME=UAT-APH        -> common/tests + aph/tests
  //   ENV_NAME=UAT-Fassbayar  -> common/tests + fassbayar/tests
  testDir: '.',
  //   ENV_NAME=UAT-FASSBAYAR-MP -> merchantPortal/tests only (the Merchant Portal, 24 Dec 2026; System Portal tests never run there)
  testMatch: APP === 'merchant' ? ['merchantPortal/tests/**/*.spec.ts'] : ['common/tests/**/*.spec.ts', `${PORTAL}/tests/**/*.spec.ts`],
  // the other portal's results / report folders change while a parallel run is scanning for tests: never look in them
  testIgnore: ['explore/**', 'node_modules/**', 'test-results*/**', 'playwright-report*/**', 'execution-report*/**'],
  // scripts/run-ids.js: run ONLY these test titles (JSON list), so tests sharing a file:line (loops) are not re-run too.
  // Passed by environment, not --grep: Windows' shell breaks titles with | & " ( ).
  ...(process.env.RUN_ONLY_TITLES
    ? { grep: new RegExp((JSON.parse(process.env.RUN_ONLY_TITLES) as string[]).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')) }
    : {}),

  timeout: Timeouts.test,

  expect: {
    timeout: Timeouts.expect
  },

  // The portal allows ONE session per user: a second login (another worker)
  // logs the first one out. All tests share one account -> run serially.
  workers: 1,
  fullyParallel: false,

  // Screenshots / attachments of this run (per environment, see resultsDir)
  outputDir: resultsDir,

  // Retry once on CI to absorb environment flakiness
  retries: process.env.CI ? 1 : 0,

  use: {
    baseURL: BASE_URL,

    // Both portals use a self-signed certificate (see config/testConfig.ts)
    ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS,

    // From portals.config (APH Edge, FassBayar Firefox); Edge / Chrome -> bundled Chromium on CI
    browserName,
    channel,

    headless: !DEMO_MODE,

    actionTimeout: Timeouts.action,
    navigationTimeout: Timeouts.pageLoad,

    // Headless: send a normal desktop user agent (some firewalls block
    // "HeadlessChrome"). MOBILE mode: use the phone's own user agent.
    userAgent: phone
      ? phone.userAgent
      : DEMO_MODE || !isChromium ? undefined : HEADLESS_USER_AGENT,   // the Edge user agent only on Chromium

    // MOBILE mode only: phone screen size, touch screen, mobile layout
    ...(phone && {
      viewport: phone.viewport,
      deviceScaleFactor: phone.deviceScaleFactor,
      isMobile: phone.isMobile,
      hasTouch: phone.hasTouch
    }),

    launchOptions: {
      slowMo: Demo.slowMo
    },

    // Screenshot at the end of every test = evidence in the execution report
    screenshot: { mode: 'on', fullPage: true },

    // Traces are OFF by default: a trace records every typed value,
    // including the login password, so a shared report would leak it.
    // Turn on for one debugging run:  $env:TRACE='on'; npx playwright test ...
    // (never share a report made with TRACE on)
    trace: process.env.TRACE === 'on' ? 'retain-on-failure' : 'off'
  },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: `playwright-report-${envFolder}` }],

    // Test Execution Report, one folder per environment so a run on one
    // portal never overwrites the other:
    //   execution-report-uat-aph/   execution-report-uat-fassbayar/
    //   (mobile: execution-report-mobile-uat-aph/ ...)
    // REPORT_DIR overrides the folder:  $env:REPORT_DIR='execution-report-sit'
    // The Test Execution Report, Test Summary and workbook sync are local only (not in the repo since 2 Dec 2026):
    // used when common/reporters/*.ts exist on this PC; otherwise only the list + html reporters run.
    ...(fs.existsSync(`${__dirname}/common/reporters/executionReport.ts`) ? [['./common/reporters/executionReport.ts', {
      outputDir: reportDir,
      notesDir,
      projectName: PROJECT_NAME,
      systemLabel: MOBILE_MODE
        ? `${SYSTEM_LABEL} - Mobile web: ${MOBILE_DEVICE}`
        : `${SYSTEM_LABEL} - ${BROWSER === 'edge' ? 'Edge' : BROWSER[0].toUpperCase() + BROWSER.slice(1)}`,
      runContext: 'after the last Playwright run',
      timezone: REPORT_TIMEZONE,
      timezoneShort: REPORT_TIMEZONE_SHORT,
      // Builds test_execution_report.html (needs Python 3 + jinja2: pip install jinja2).
      // Kept in the project so it works on every PC. REPORT_GENERATOR overrides it.
      generatorPath: process.env.REPORT_GENERATOR ?? `${__dirname}/tools/report-generator/generate_report.py`,
      // Results also written into the test case workbook after every real run. Which file: the reporter asks
      // tools/workbook-results/workbook.js (<ENV>_WORKBOOK in .env when it exists on this PC, else the synced
      // workbook found in this user's OneDrive folders). Off: WORKBOOK_SYNC=false or <ENV>_WORKBOOK=off.
      envName: ENV_NAME,
      buildLabel: process.env.BUILD_LABEL
    }] as [string, unknown]] : []),

    // Test Summary -> test_summary.html: one card per environment, built
    // from every execution-report-<env>/ folder. Must stay AFTER the
    // Test Execution Report above (it reads what that one writes).
    ...(fs.existsSync(`${__dirname}/common/reporters/summaryReport.ts`) ? [['./common/reporters/summaryReport.ts', {
      title: `${PROJECT_NAME}: Summary`,
      folders: summaryFolders,
      timezone: REPORT_TIMEZONE,
      timezoneShort: REPORT_TIMEZONE_SHORT
    }] as [string, unknown]] : [])
  ]
});
