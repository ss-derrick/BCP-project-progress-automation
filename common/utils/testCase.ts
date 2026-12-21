import type { TestDetails } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ENV_NAME } from '../../portals.config';

const sheetTypes: Record<string, Record<string, string[]>> = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'testdata', 'sheetTypes.json'), 'utf8')); } catch { return {}; }
})();

// Categories taken from the "Type" column of this portal's baseline sheet (21 Dec 2026, Derrick: run only the
// Security cases and show "Security" as a report category, like Smoke). common/testdata/sheetTypes.json is made from
// the workbooks by  npm run sheet:types. Run them:  npm run test:fassbayar:security  (= --grep "@security").
const TYPE_TAGS: Record<string, string> = { Security: '@security' };
function sheetTypeTags(id: string): string[] {
  const types = sheetTypes[ENV_NAME.toUpperCase()]?.[id] ?? [];
  return types.map((t) => TYPE_TAGS[t]).filter(Boolean);
}

// Test categories (since 20 Nov 2026). A test can be in more than one.
// Every test is always in "Full" (a run with no --grep), so Full is not a tag.
//   suite: ['smoke']  ->  Playwright tag @smoke  ->  npx playwright test --grep "@smoke"
// The report shows them in its "Category" column (common/reporters/executionReport.ts).
export const SUITES = ['smoke'] as const;  // next: 'regression'
export type SuiteName = typeof SUITES[number];

// Test case metadata shown in the Test Execution Report
export interface TestCaseMeta {
  id: string;                              // e.g. 'TC-APH-001'
  module: string;                          // groups rows in "Coverage by module"
  priority: 'High' | 'Medium' | 'Low';
  suite?: SuiteName[];                     // test categories, e.g. ['smoke']; none = Full only
  // What this test deliberately does NOT cover -> "Open Gaps / Limitations"
  gaps?: { description: string; impact: string }[];
  // What must be tested by hand instead -> "Human Action Required"
  manual?: { title: string; reason: string; handling: string }[];
  // Screenshots in the report. Not set / 'all' = every step and screen (default). 'final' = only ONE
  // "Final result" screenshot at the end; if the test fails, the red failure screens are still shown.
  // Used by the baseline area "3.3 Add a Company - MID & host" (Kai Wen, 25 Nov 2026).
  screenshots?: 'all' | 'final';
}

// true when the running test asked for the final screenshot only (testCase screenshots: 'final')
export const finalScreenshotOnly = (annotations: { type: string; description?: string }[]): boolean =>
  annotations.some((a) => a.type === 'screenshots' && a.description === 'final');

// Attach report metadata to a test:
//   test('Title', testCase({ id, module, priority }), async (...) => { ... })
// The report builds its Human Action / Gaps tables from gaps + manual and
// from what happens in the run (common/reporters/reportNotes.ts).
export function testCase(meta: TestCaseMeta): TestDetails {
  return {
    tag: [...new Set([...(meta.suite ?? []).map((s) => `@${s}`), ...sheetTypeTags(meta.id)])],
    annotation: [
      { type: 'id', description: meta.id },
      { type: 'module', description: meta.module },
      { type: 'priority', description: meta.priority },
      ...(meta.gaps ?? []).map((g) => ({ type: 'gap', description: JSON.stringify(g) })),
      ...(meta.manual ?? []).map((m) => ({ type: 'human-action', description: JSON.stringify(m) })),
      ...(meta.screenshots === 'final' ? [{ type: 'screenshots', description: 'final' }] : [])
    ]
  };
}
