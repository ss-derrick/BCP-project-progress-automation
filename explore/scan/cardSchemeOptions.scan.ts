// READ ONLY (4 Dec 2026): the card schemes each host offers on Add a Company (MID row 0). Opens the form, picks every
// host's Service Provider and reads the real <select> options. Nothing is filled or submitted.
//   $env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts cardSchemeOptions
// Output: explore/scan/results/cardSchemeOptions-<env>.json (git-ignored)
import { test } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';
import { Credentials, ENV_NAME, PORTAL, hostsFor } from '../../portals.config';

const OUT = `explore/scan/results/cardSchemeOptions-${ENV_NAME.toLowerCase()}.json`;

test(`card scheme options per host on ${ENV_NAME} (read only)`, async ({ page }) => {
  test.setTimeout(600_000);
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await form.open();
  const out: Record<string, string[]> = {};
  for (const host of hostsFor()) {
    try {
      await form.chooseHost(host, 0);
      out[`${host.code} (${host.name})`] = await form.cardSchemeOptions(0);
    } catch (e) {
      out[`${host.code} (${host.name})`] = [`ERROR: ${String(e).split('\n')[0]}`];
    }
    console.log(host.code, '=>', out[`${host.code} (${host.name})`].join(' | '));
  }
  fs.mkdirSync('explore/scan/results', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
});
