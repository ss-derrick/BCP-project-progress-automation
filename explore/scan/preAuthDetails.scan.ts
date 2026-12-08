// READ ONLY (8 Dec 2026): where Company Details shows a MID's Pre-auth Type (baseline FB CMP-029). For the MIDs given
// in PREAUTH_MIDS: the MID block, the MID's "›" detail, and the Edit Company Details form (opened, never submitted).
//   $env:ENV_NAME='UAT-Fassbayar'; $env:PREAUTH_MIDS='261208134743742,261208134932364'; npx playwright test --config explore/scan/scan.config.ts preAuthDetails
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';

const OUT = `explore/scan/results/preAuthDetails-${ENV_NAME.toLowerCase()}`;

test(`Pre-auth Type on Company Details / Edit on ${ENV_NAME} (read only)`, async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
  test.setTimeout(6 * 60_000);
  const page = cd.page;
  const out: Record<string, unknown> = {};
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();
  for (const mid of (process.env.PREAUTH_MIDS ?? '').split(',').filter(Boolean)) {
    const r: Record<string, unknown> = {};
    out[mid] = r;
    await cd.openFor(mid);
    r.block = await cd.midBlock(mid);
    const arrow = page.locator('#rightMainContent a, #rightMainContent img, #rightMainContent [onclick]').filter({ has: page.locator('xpath=.') })
      .and(page.locator('[class*="arrow"], [src*="arrow"], .floatR a, a.expand, a[href*="Mid"], a[href*="mid"]')).first();
    r.arrowFound = await arrow.count();
    if (r.arrowFound) {
      const [popup] = await Promise.all([page.waitForEvent('popup', { timeout: 5000 }).catch(() => null), arrow.click().catch(() => {})]);
      await page.waitForTimeout(2500);
      const p = popup ?? page;
      r.afterArrowUrl = p.url();
      r.afterArrowText = (await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/.{0,200}Pre-?auth.{0,200}/i)?.[0] ?? '(no "Pre-auth" text)';
      await p.screenshot({ path: `${OUT}-${mid}-arrow.png`, fullPage: true });
      if (popup) await popup.close();
    }
    await cd.openFor(mid);
    await cd.openEdit();
    r.editRadios = await page.locator('input[name^="preAuthType"]').evaluateAll((es) => es.map((e) => `${(e as HTMLInputElement).id}=${(e as HTMLInputElement).value}${(e as HTMLInputElement).checked ? ' CHECKED' : ''}${(e as HTMLElement).offsetWidth > 0 ? '' : ' (hidden)'}`));
    fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  }
});
