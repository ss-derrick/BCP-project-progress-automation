// DRY RUN (3 Dec 2026) for baseline CMP-111 / 112 (Edit Parent Company Details: mandatory fields, format and length,
// SCR-CMP-S23) and CMP-115 / 116 (parent Suspend / Reinstate Company Access forms, S26 / S27).
// NOTHING is saved: Edit -> Submit -> Back (never Confirm); the Suspend form is only OPENED and inspected (no Submit:
// on company forms a blank Suspend Submit reaches the server, 30 Nov 2026).
//   $env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts parentEditStatusForms
// Output: explore/scan/results/parentEditStatusForms-<env>.json (git-ignored)
import { test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { LoginPage } from '../../common/pages/LoginPage';
import { Credentials, ENV_NAME } from '../../portals.config';
import { fieldRegistry, checkFormAgainstRegistry, formRows, ruleFor } from '../../common/utils/fieldRegistry';
import { parentTestDataFor } from '../../common/testdata/knownCompanies';

const env = ENV_NAME.toLowerCase();
const OUT = `explore/scan/results/parentEditStatusForms-${env}.json`;
const EDIT = 'SCR-CMP-S23', SUSPEND = 'SCR-CMP-S26', REINSTATE = 'SCR-CMP-S27';

const errors = (page: Page) => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('#rightMainContent [id$="Error"]'))
  .filter((e) => (e as HTMLElement).offsetWidth || (e as HTMLElement).offsetHeight)
  .map((e) => [e.id, (e.textContent ?? '').replace(/\s+/g, ' ').trim()]).filter(([, t]) => t)));
const reviewOpen = (page: Page) => page.locator('#submitThis').evaluate((b) => { const x = b.getBoundingClientRect(); return (b as HTMLElement).offsetWidth > 0 && x.left >= 0 && x.right <= window.innerWidth; }).catch(() => false);

async function openParent(page: Page, name: string, action: string) {
  await page.goto('/company/parentCompanyListing', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  const box = page.locator('#search'); await box.fill(''); await box.pressSequentially(name, { delay: 10 });
  await page.getByRole('link', { name: 'Search', exact: true }).first().click();
  await page.waitForURL(/searchParent/, { timeout: 90_000 });
  const row = page.locator('#dataRow tr.dataListMid').filter({ hasText: name }).first();
  await row.locator('select.selectInTable').selectOption({ label: action });
  const before = page.url();
  await row.locator('#buttonGo, a').filter({ hasText: /^\s*Go\s*$/ }).first().click();
  await page.waitForURL((u) => u.href !== before, { timeout: 60_000 });
  await page.waitForLoadState('load'); await page.waitForTimeout(1500);
}

test(`dry run parent edit / status form validation on ${ENV_NAME} (nothing saved)`, async ({ page }) => {
  test.setTimeout(900_000);
  const out: Record<string, any> = { env: ENV_NAME, at: new Date().toISOString() };
  const save = () => { fs.mkdirSync('explore/scan/results', { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 2)); };
  const data = parentTestDataFor(ENV_NAME);
  if (!data) { out.error = 'no parentTestData'; save(); return; }
  const login = new LoginPage(page);
  await login.goto(); await login.login(Credentials.username, Credentials.password); await login.verifyLoggedIn();
  const setField = async (id: string, v: string) => { const b = page.locator(`#${id}`); await b.fill(''); if (v) await b.pressSequentially(v, { delay: 5 }); await b.press('Tab'); return b.inputValue(); };

  // ---------- CMP-111 / 112: Edit Parent Company Details ----------
  try {
    const reg = fieldRegistry(EDIT);
    const rows = reg ? formRows(reg.rows).filter((r) => /input/i.test(r.type) && (r.id || r.name)) : [];
    out.editRegistry = rows.map((r) => `${r.fieldId} ${r.label} [${r.id || r.name}] ml=${r.maxlength} def=${r.default} opt=${r.options} err=${r.error} notes=${r.notes.slice(0, 50)}`);
    await openParent(page, data.editParent, 'View Details');
    await page.locator('#rightMainContent a:visible').filter({ hasText: /^\s*Edit Company Details\s*$/ }).first().click();
    await page.waitForURL(/editParentCompany/, { timeout: 90_000 }); await page.locator('#city').waitFor();
    const visible = [] as typeof rows;
    for (const r of rows) if (await page.locator(`#${r.id || r.name}:visible`).count()) visible.push(r);
    out.editHidden = rows.filter((r) => !visible.includes(r)).map((r) => r.fieldId);
    const prefilled = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, (document.getElementById(id) as HTMLInputElement | null)?.value ?? ''])), visible.map((r) => r.id || r.name));
    out.editPrefilled = prefilled;
    if (reg) out.editMismatches = await checkFormAgainstRegistry(page.locator('#rightMainContent'), reg, visible.map((r) => /pre-filled/i.test(r.default) ? { ...r, default: '' } : r));
    // CMP-111: every text field blank -> Submit
    for (const r of visible) if (/^\d+$/.test(r.maxlength)) await setField(r.id || r.name, '');
    await page.locator('#rightMainContent [id="1"]:visible').first().click(); await page.waitForTimeout(3500);
    out.editBlank = { review: await reviewOpen(page), errors: await errors(page) };
    if (out.editBlank.review) await page.locator('#rightMainContent [id="2"]:visible').first().click().catch(() => undefined);
    out.editFill = [];
    for (const r of visible.filter((x) => /^\d+$/.test(x.maxlength))) {
      const id = r.id || r.name; await setField(id, prefilled[id] ?? '');
      out.editFill.push({ id, errorsNow: Object.keys(await errors(page)) });
    }
    // CMP-112: rule probes on each text field
    out.editRules = [];
    for (const r of visible.filter((x) => /^\d+$/.test(x.maxlength))) {
      const id = r.id || r.name; const rule = reg ? ruleFor(reg, id, EDIT) : null; const box = Number(r.maxlength);
      const ch = rule && /\\d/.test(rule.rule.regex) && !/A-Z/.test(rule.rule.regex) ? '1' : 'A';
      const lens = [...new Set([rule?.min ? rule.min - 1 : 0, rule?.min ?? 0, rule?.max ?? 0, rule?.max ? rule.max + 1 : 0, box, box + 1])].filter((n) => n >= 1 && !(rule && rule.rule.regex.includes('@')));
      const res = [] as string[];
      if (id === 'contact_body') await setField('contact_prefix', '012');
      for (const p of [...lens.map((n) => ch.repeat(n)), 'KL#', 'AB 12']) {
        const kept = await setField(id, p); const e = (await errors(page)) as Record<string, string>;
        const shown = Object.entries(e).filter(([k]) => k.startsWith(id) || (id.startsWith('contact') && k === 'contactError') || (id.startsWith('address') && k === 'addressError')).map(([, v]) => v).join(' / ');
        res.push(`${p.length > 10 ? `${p.length}x${p[0]}` : p}${kept !== p ? `(kept ${kept.length})` : ''} -> ${shown || 'ok'}${rule ? ` [rule says ${rule.re.test(kept) ? 'ok' : 'bad'}]` : ''}`);
      }
      await setField(id, prefilled[id] ?? '');
      out.editRules.push({ field: r.fieldId, id, box, rule: rule ? `${rule.rule.rule} ${rule.min}-${rule.max}` : 'none', results: res });
    }
    await page.locator('#rightMainContent [id="1"]:visible').first().click(); await page.waitForTimeout(3500);
    out.editFinal = { review: await reviewOpen(page), errors: await errors(page) };
    if (out.editFinal.review) await page.locator('#rightMainContent [id="2"]:visible').first().click().catch(() => undefined);   // never Confirm
  } catch (e) { out.editError = String(e).split('\n')[0].slice(0, 300); }
  save();

  // ---------- CMP-115: Suspend Company Access form of a parent (opened only) ----------
  try {
    const reg = fieldRegistry(SUSPEND);
    out.suspendRegistry = reg ? reg.rows.map((r) => `${r.fieldId} ${r.label} [${r.id || r.name}] ${r.type} ml=${r.maxlength} def=${r.default} opt=${r.options} err=${r.error} notes=${r.notes.slice(0, 50)}`) : 'NO REGISTRY';
    const reg27 = fieldRegistry(REINSTATE);
    out.reinstateRegistry = reg27 ? reg27.rows.map((r) => `${r.fieldId} ${r.label} [${r.id || r.name}] ${r.type} ml=${r.maxlength} def=${r.default} opt=${r.options} err=${r.error}`) : 'NO REGISTRY';
    await openParent(page, data.suspendParent, 'Suspend Company Access');
    out.suspendUrl = page.url().replace(/^https?:\/\/[^/]+/, '');
    if (reg) out.suspendMismatches = await checkFormAgainstRegistry(page.locator('#rightMainContent'), reg, reg.rows.filter((r) => /input/i.test(r.type) && (r.id || r.name)));
    out.suspendFields = await page.locator('#rightMainContent input:visible, #rightMainContent select:visible, #rightMainContent textarea:visible').evaluateAll((es) => es.map((e) => {
      const i = e as HTMLInputElement; return `${e.tagName.toLowerCase()} ${i.name}#${i.id} ml=${e.getAttribute('maxlength')} value="${i.value}" ro=${i.readOnly} ${e.tagName === 'SELECT' ? Array.from((e as HTMLSelectElement).options).map((o) => o.text.trim()).join('/') : ''} onkeyup=${(e.getAttribute('onkeyup') ?? '').slice(0, 60)}`; }));
    // how Submit validates (read the handlers; nothing is clicked)
    out.suspendSubmit = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll('#rightMainContent a, #rightMainContent button')).find((b) => /^\s*Submit\s*$/.test(b.textContent ?? '')) as HTMLElement | undefined;
      const w = window as unknown as Record<string, unknown>;
      return { id: s?.id, href: s?.getAttribute('href'), onclick: s?.getAttribute('onclick'), hasValidateInput1: typeof w.validateInput1 === 'function',
        jqueryClick: typeof (w.jQuery as any)?._data === 'function' && s ? Object.keys(((w.jQuery as any)._data(s, 'events') ?? {})) : [],
        scripts: Array.from(document.scripts).map((x) => x.textContent ?? '').filter((t) => /submitForm|remarks/.test(t)).map((t) => t.replace(/\s+/g, ' ').slice(0, 600)) };
    });
    // counter + 251 characters (typed only, not submitted)
    const remarks = page.locator('#remarks');
    await remarks.fill(''); await remarks.pressSequentially('x'.repeat(10));
    out.counterAfter10 = await page.locator('#countdown').inputValue().catch(() => '');
    await remarks.fill('r'.repeat(251)); await remarks.press('Space');
    out.remarks251 = { kept: (await remarks.inputValue()).length, counter: await page.locator('#countdown').inputValue().catch(() => '') };
    await page.screenshot({ path: `test-results/parentEditStatusForms-${env}-suspend.png`, fullPage: true });
  } catch (e) { out.suspendError = String(e).split('\n')[0].slice(0, 300); }
  save();
  console.log(`written ${OUT}`);
});
