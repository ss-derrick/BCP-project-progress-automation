// READ-ONLY dry run (1 Dec 2026) for baseline CMP-007 (both sheets): the empty Add a Company form against the
// workbook's Field Registry (SCR-CMP-S02), with the same code the test uses (common/utils/fieldRegistry.ts).
// Opens /company/register and reads it; nothing is typed or submitted.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyRegistry
// Output: explore/scan/results/addCompanyRegistry-<env>.json (git-ignored)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { Credentials, ENV_NAME } from '../../portals.config';
import { checkFormAgainstRegistry, fieldRegistry, formRows } from '../../common/utils/fieldRegistry';

test('CMP-007 Add a Company form vs Field Registry (read-only)', async ({ page }) => {
  test.setTimeout(180_000);
  const reg = fieldRegistry('SCR-CMP-S02');
  if (!reg) throw new Error('No Field Registry for SCR-CMP-S02 (workbook not found on this PC?)');
  await page.goto('/auth/login');
  await page.locator('#t_username').fill(Credentials.username);
  await page.locator('#t_password').fill(Credentials.password);
  await page.locator('#login_btn').click();
  await page.waitForURL(/\/console/, { timeout: 60_000 });
  await page.goto('/company/register');
  await page.waitForLoadState('load');
  const rows = formRows(reg.rows);
  const bad = await checkFormAgainstRegistry(page.locator('#rightMainContent'), reg, rows);
  const out = { env: ENV_NAME, at: new Date().toISOString(), registryRows: reg.rows.length, formRows: rows.length, mismatches: bad };
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(`explore/scan/results/addCompanyRegistry-${ENV_NAME.toLowerCase()}.json`, JSON.stringify(out, null, 2));
  console.log(`registry ${reg.rows.length}, form rows ${rows.length}, mismatches ${bad.length}`);
  for (const b of bad) console.log(`  ${b.fieldId} ${b.label} | ${b.what} | expected ${b.expected} | actual ${b.actual}`);
});
