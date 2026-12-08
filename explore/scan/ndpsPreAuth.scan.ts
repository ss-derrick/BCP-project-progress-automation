// READ ONLY (8 Dec 2026): Add a Company MID row 1 for baseline FB CMP-029 (Pre-auth Type) and CMP-030 (NDPS Wallet).
// Chooses a Service Provider (UOB, NDPS, Hong Leong) and ticks boxes to read what the row shows; NEVER submits.
//   $env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts ndpsPreAuth
// Output: explore/scan/results/ndpsPreAuth-<env>.json + screenshots (git-ignored)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME, PORTAL, hostsFor } from '../../portals.config';
import { AphAddCompanyFormPage } from '../../aph/pages/AphAddCompanyFormPage';
import { FassbayarAddCompanyFormPage } from '../../fassbayar/pages/FassbayarAddCompanyFormPage';

const OUT = `explore/scan/results/ndpsPreAuth-${ENV_NAME.toLowerCase()}`;

test(`NDPS / Pre-auth Type scan on ${ENV_NAME} (read only)`, async ({ loginPage, consolePage, page }) => {
  test.setTimeout(8 * 60_000);
  const out: Record<string, unknown> = { env: ENV_NAME };
  const save = () => fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  await loginAs({ loginPage, consolePage });
  const form = PORTAL === 'fassbayar' ? new FassbayarAddCompanyFormPage(page) : new AphAddCompanyFormPage(page);
  const row = page.locator('#step1 #paymentOption0');
  const controls = () => row.evaluate((r) => Array.from(r.querySelectorAll('input, select')).map((e) => {
    const i = e as HTMLInputElement;
    const label = (i.closest('label')?.textContent ?? i.parentElement?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${i.type}:${i.name}#${i.id}${i.disabled ? ' DISABLED' : ''}${i.checked ? ' CHECKED' : ''}${(i as HTMLElement).offsetWidth > 0 ? '' : ' (hidden)'} "${label}"`;
  }));
  const fresh = async () => { await page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 }); await form.open(); };

  for (const code of ['UOB', 'NDPS', 'HLB']) {
    const host = hostsFor().find((h) => h.code === code);
    if (!host) { out[code] = 'not a host of this portal'; continue; }
    await fresh();
    await form.chooseHost(host, 0);
    await page.waitForTimeout(2000);
    const r: Record<string, unknown> = { controls: await controls(), schemes: await form.cardSchemeOptions(0) };
    out[code] = r;
    if (code === 'NDPS') {
      const ndps = row.locator('[name^="isNdpsQr"], [id^="ndpsQrCheckbox"]').first();
      if (await ndps.count() && await ndps.isEnabled()) {
        await ndps.check();
        await page.waitForTimeout(1500);
        r.afterNdpsWallet = await controls();
      }
    }
    if (code === 'HLB') {
      const pre = row.locator('[name^="preAuthCheckbox"], [name^="isPreAuth"], [id^="preAuthCheckbox"]').first();
      if (await pre.count() && await pre.isEnabled()) {
        await pre.check();
        await page.waitForTimeout(1500);
        r.afterPreAuth = await controls();
        r.rowText = (await row.innerText()).replace(/\s+/g, ' ').slice(0, 800);
      }
    }
    await row.screenshot({ path: `${OUT}-${code}.png` }).catch(() => {});
    save();
  }
});
