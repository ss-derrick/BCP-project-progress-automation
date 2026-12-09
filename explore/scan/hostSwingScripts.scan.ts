// READ ONLY (9 Dec 2026, APH CMP-122 / CMP-123): saves the live page scripts of Add a Company, Add a Parent Company and
// TD-07 Edit Company Details, and lists TD-07's MID rows (provider, payment types, Host Swing Priority) on Edit.
// Nothing is submitted or saved.
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts hostSwingScripts
// Output: explore/scan/results/hostSwingScripts-<env>* (git-ignored)
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import type { Page } from '@playwright/test';
import { loginAs } from '../../common/flows/loginFlow';
import { ENV_NAME } from '../../portals.config';
import { workingCompanyFor } from '../../common/testdata/knownCompanies';

const OUT = `explore/scan/results/hostSwingScripts-${ENV_NAME.toLowerCase()}`;

async function saveScripts(page: Page, tag: string): Promise<string[]> {
  const srcs = await page.locator('script[src]').evaluateAll((s) => s.map((x) => (x as HTMLScriptElement).src));
  const kept: string[] = [];
  for (const src of srcs) {
    if (/jquery|bootstrap|chosen|moment|select2|datatables/i.test(src)) continue;
    const body = await (await page.request.get(src)).text().catch(() => '');
    if (!/swing/i.test(body)) continue;
    const name = src.split('/').pop()!.split('?')[0];
    fs.writeFileSync(`${OUT}-${tag}-${name}`, body);
    kept.push(name);
  }
  const inline = await page.locator('script:not([src])').evaluateAll((s) => s.map((x) => x.textContent ?? '').filter((t) => /swing/i.test(t)));
  if (inline.length) { fs.writeFileSync(`${OUT}-${tag}-inline.js`, inline.join('\n\n/* ---- */\n\n')); kept.push('inline'); }
  return kept;
}

test(`Host Swing Priority scripts and TD-07 MID rows (${ENV_NAME})`, async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
  test.setTimeout(10 * 60_000);
  const page = cd.page;
  const out: Record<string, unknown> = { env: ENV_NAME };
  await loginAs({ loginPage, consolePage });
  await homePage.openAllCompanies();

  await page.goto('/company/register', { waitUntil: 'load' });
  out.addCompanyScripts = await saveScripts(page, 'add');
  await page.goto('/company/registerMasterMerchant', { waitUntil: 'load' });
  out.addParentScripts = await saveScripts(page, 'parent');
  out.parentHasHostSwing = await page.locator('[name^="hostSwingPriority"]').count();

  const td07 = workingCompanyFor(ENV_NAME)!;
  await homePage.openAllCompanies();
  await cd.openFor(td07.mid);
  out.detailsUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  await page.screenshot({ path: `${OUT}-details.png`, fullPage: true });
  await cd.openEdit();
  out.editUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
  out.editScripts = await saveScripts(page, 'edit');
  out.editRows = await page.locator('#step1 [id^="paymentOption"], #step1 [id^="existingMid"], #step1 .midRow').evaluateAll((els) => els.map((el) => {
    const sel = el.querySelector('select[name^="serviceProvider"]') as HTMLSelectElement | null;
    const hsp = el.querySelector('input[name^="hostSwingPriority"]') as HTMLInputElement | null;
    const ticked = Array.from(el.querySelectorAll('input[type=checkbox]:checked')).map((c) => (c as HTMLInputElement).name);
    return { id: el.id, mid: (el.querySelector('input[name^="mid"]') as HTMLInputElement | null)?.value ?? '', text: (el as HTMLElement).innerText.replace(/\s+/g, ' ').slice(0, 160),
      host: sel?.selectedOptions[0]?.text ?? '', ticked, hsp: hsp ? { name: hsp.name, id: hsp.id, value: hsp.value, shown: (hsp as HTMLElement).offsetWidth > 0 } : null };
  }));
  out.allHspInputs = await page.locator('#step1 input[name^="hostSwingPriority"]').evaluateAll((es) => es.map((e) => {
    const i = e as HTMLInputElement; return { name: i.name, id: i.id, value: i.value, shown: i.offsetWidth > 0, parent: i.closest('[id]')?.parentElement?.closest('[id]')?.id };
  }));
  out.addMidButton = await page.locator('#step1').getByText(/Add another MID|Add MID/i).allInnerTexts().catch(() => []);
  await page.screenshot({ path: `${OUT}-edit.png`, fullPage: true });
  fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2).slice(0, 6000));
  await page.goto(page.url().replace(/\/company\/.*/, '/company/search'));   // leave without saving
});
