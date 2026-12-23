import { test, expect, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ENV_NAME, PORTAL_PROFILE } from '../../portals.config';
import { TerminalRegisterPage, terminalCsv, type TerminalCsvRow, type UploadResult } from '../pages/TerminalRegisterPage';
import type { TerminalsPage, TerminalRow } from '../pages/TerminalsPage';
import type { MobileUsersPage } from '../pages/MobileUsersPage';
import type { AddCompanyFormPage } from '../pages/AddCompanyFormPage';
import { midOf, hostCodeOf, type MidRole } from '../testdata/terminalCompanies';
import { markedScreenshot } from './screenMarks';

// Register New Terminal checks (TRM-004 .. 035): a CSV of rows, each expected "approved" or rejected with this sheet's
// message; Upload, judge every row on the result list, and only where the sheet registers the terminals, save them and
// find each TID on Terminal Summary (Available, under its MID).

export type Expect = 'ok' | RegExp;
export interface Row { tid: string; role?: MidRole; mid?: string; host?: string; type: string; tenure?: string; muid?: string; expect: Expect; what?: string; optional?: boolean }

const used = new Set<string>();
// a TID not used in this run: 8 digits, first digit `lead` (AMB pairs build their own)
export function newTid(lead = '6'): string {
  for (;;) {
    const t = `${lead}${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`;
    if (!used.has(t)) { used.add(t); return t; }
  }
}
export const T = (k: string): string => PORTAL_PROFILE.terminals.register.types[k] ?? k;
export const E = (k: string): RegExp => PORTAL_PROFILE.terminals.register.expect[k] ?? /./;

export async function shot(page: Page, caption: string, failures: string[] = []): Promise<void> {
  const where = `page: ${(await page.title()).replace(/\s*\|.*$/, '')} (${page.url().replace(/^https?:\/\/[^/]+/, '')})`;
  const body = await markedScreenshot(page, { caption: `${caption} | ${where}`.slice(0, 600), failures });
  if (body) await test.info().attach(`screen: ${failures.length ? 'FAILED - ' : ''}${caption}`.slice(0, 200), { body, contentType: 'image/jpeg' });
}

const describe = (r: Row) => `${r.what ? `${r.what}: ` : ''}${r.tid} ${r.host}/${r.type}${r.tenure ? ` TENURE ${r.tenure}` : ''}${r.muid ? ` MUID ${r.muid}` : ''} on ${r.mid}`;

// Upload the rows and judge each one. register: save the approved terminals and find them on Terminal Summary.
export async function uploadAndCheck(
  fx: { reg: TerminalRegisterPage; form: AddCompanyFormPage; terminals?: TerminalsPage },
  label: string, rows: Row[], opts: { register?: boolean; fileRejectCounts?: boolean } = {}
): Promise<{ result: UploadResult; problems: string[] }> {
  for (const r of [...rows]) {
    try {
      if (r.role && !r.mid) r.mid = await midOf(r.role, fx.form);
    } catch (e) {
      if (!r.optional) throw e;
      // an optional row whose set-up company could not be made: left out, noted
      rows.splice(rows.indexOf(r), 1);
      test.info().annotations.push({ type: 'finding', description: `${label}: row ${r.role} ${r.type} left out - ${String(e).split(/\r?\n/)[0].slice(0, 220)}` });
      continue;
    }
    if (r.role && !r.host) r.host = hostCodeOf(r.role);
  }
  const csv = terminalCsv(rows.map((r) => ({ TID: r.tid, MID: r.mid!, HOST: r.host!, TIDTYPE: r.type, TENURE: r.tenure, MUID: r.muid }) as TerminalCsvRow));
  const res = await fx.reg.upload(`${label.replace(/[^\w-]+/g, '_').slice(0, 60)}.csv`, csv);
  const problems: string[] = [];
  // fileRejectCounts: the whole file refused ("Invalid CSV format.") counts as "rejected" for rows that should be rejected -
  // one bad row fails the whole file (Hazirah 23 Dec 2026); a row that should be approved still fails
  if (Number.isNaN(res.found) && opts.fileRejectCounts) {
    const why = (res.fileError || res.text.slice(-80)).trim();
    for (const r of rows) {
      if (r.expect === 'ok') problems.push(`${describe(r)}: expected approved, the whole file was rejected ("${why}")`);
      test.info().annotations.push({ type: 'info', description: `${label} - ${describe(r)}: whole file rejected ("${why}")` });
    }
    await shot(fx.reg.page, `${label}: whole file rejected ("${why}")`, problems);
    for (const p of problems) expect.soft(p, `${label} (as the sheet expects)`).toBe('');
    return { result: res, problems };
  }
  if (Number.isNaN(res.found)) problems.push(`the upload shows no result list${res.fileError ? ` ("${res.fileError}")` : ''}`);
  for (const r of rows) {
    const hits = res.rejectedRows.filter((x) => x.tid === r.tid && x.mid.replace(/\D.*$/, '') === r.mid);
    const reasons = hits.map((h) => h.reason).join(' / ');
    if (r.expect === 'ok') {
      if (hits.length) problems.push(`${describe(r)}: expected approved, rejected "${reasons}"`);
    } else if (!hits.some((h) => (r.expect as RegExp).test(h.reason))) {
      problems.push(`${describe(r)}: expected rejected ${r.expect}, ${hits.length ? `portal: "${reasons}"` : 'portal: approved'}`);
    }
    test.info().annotations.push({ type: 'info', description: `${label} - ${describe(r)}: ${hits.length ? `rejected "${reasons}"` : 'approved'}` });
  }
  await shot(fx.reg.page, `${label}: found ${res.found}, approved ${res.approved}, rejected ${res.rejected}${res.rejectedRows.length ? ` - ${res.rejectedRows.map((x) => `${x.tid}: ${x.reason}`).join('; ').slice(0, 300)}` : ''}`, problems);
  for (const p of problems) expect.soft(p, `${label} (as the sheet expects)`).toBe('');

  if (opts.register && !problems.length) {
    await test.step(`${label}: register the approved terminals, then find each on Terminal Summary (Available, under its MID)`, async () => {
      const after = await fx.reg.register(label);
      test.info().annotations.push({ type: 'info', description: `${label} - after registering: "${after.slice(0, 200)}"` });
      if (fx.terminals) {
        for (const r of rows.filter((x) => x.expect === 'ok')) {
          const row = await findTerminal(fx.terminals, r.tid, r.mid!);
          const ok = !!row && /Available/i.test(row.status);
          await shot(fx.reg.page, `Terminal Summary: TID ${r.tid} under ${r.mid} - ${row ? `${row.status}, MID ${row.mid} (${row.business})` : 'NOT LISTED'}`, ok ? [] : [`TID ${r.tid} should be listed Available under MID ${r.mid}; portal: ${row ? row.status : 'not listed'}`]);
          expect.soft(ok, `TID ${r.tid} listed Available under ${r.mid}`).toBe(true);
        }
      }
    });
  }
  return { result: res, problems };
}

// Terminal Summary row of a TID under a MID: the filter form's list by MID (/terminal/list?mid=...), every page. The search
// box is not used: FassBayar's Terminal Summary menu page and TID search open a General Error page (10 Dec 2026)
export async function findTerminal(t: TerminalsPage, tid: string, mid: string): Promise<TerminalRow | undefined> {
  await t.page.goto(`/terminal/list?mid=${mid}&muid=&status=`, { waitUntil: 'load', timeout: 120_000 });
  for (let p = 1; p <= 10; p++) {
    const hit = (await t.readRows()).find((r) => r.tid === tid && r.mid === mid);
    if (hit) { await t.captureStep(`Terminal Summary: MID ${mid}, TID ${tid} ${hit.status}`); return hit; }
    const next = t.page.locator(`a[href*="page=${p + 1}"]`).first();
    if (!(await next.count())) break;
    await next.click(); await t.page.waitForLoadState('load');
  }
  await t.captureStep(`Terminal Summary: MID ${mid}, TID ${tid} not listed`);
  return undefined;
}

// A newly registered Available TID on a role's MID (Upload + register)
export async function registerAvailable(fx: { reg: TerminalRegisterPage; form: AddCompanyFormPage; terminals: TerminalsPage }, role: MidRole, type = T('retail'), extra: Partial<Row> = {}): Promise<{ tid: string; mid: string }> {
  const tid = newTid();
  const { problems } = await uploadAndCheck(fx, `Set-up: register Available TID ${tid} (${role} ${type})`, [{ tid, role, type, expect: 'ok', ...extra }], { register: true });
  expect(problems, `set-up TID ${tid} registered`).toEqual([]);
  return { tid, mid: await midOf(role, fx.form) };
}

// Add a Mobile User on a company with a given Available TID (Submit > Confirm) -> the new Mobile User ID
export async function newMobileUser(mu: MobileUsersPage, company: string, tid: string): Promise<string> {
  const muid = `qatrm${String(Date.now()).slice(-6)}`;
  await test.step(`Add a Mobile User ${muid} on ${company} with TID ${tid}`, async () => {
    await mu.openRegister(company);
    await expect(mu.main, `${company} has Available TIDs (not "ran out of Terminal ID")`).not.toContainText(/ran out of Terminal ID/i);
    await mu.fillUser({ mobileUserId: muid, name: 'QA TRM User', prefix: '016', body: '12345678', email: `${muid}@example.com` });
    await mu.setFlags(PORTAL_PROFILE.mobileUsers.fasstap ? { enableLighthouseCheckBox: true } : {});   // FassBayar needs a reader
    await mu.midRows.first().check({ force: true });
    const select = mu.main.locator('select[id^="selectTID"]').first();
    const options = (await select.locator('option').allInnerTexts()).map((o) => o.trim());
    expect(options, `TID ${tid} offered on the form`).toContain(tid);
    await select.selectOption({ label: tid });
    await mu.captureStep(`Add a Mobile User ${muid}: TID ${tid} chosen`);
    expect(await mu.submitForm(`Register ${muid}`), 'no field errors').toEqual({});
    // the portal checks the user on the server first: Review & Confirm can take a few seconds (10 Dec 2026)
    await expect.poll(() => mu.reviewShown(), { message: 'Review & Confirm shown', timeout: 30_000 }).toBe(true);
    await mu.confirm();
    await mu.captureStep(`After Confirm: ${muid} registered with ${tid}`);
  });
  return muid;
}

// Small per-env JSON store for data made by one case and used by another (e.g. the Active TID of TRM-025 for TRM-023)
const STORE = path.join(__dirname, '..', '..', '.cache', `trm-data-${ENV_NAME.toLowerCase()}.json`);
export const stored = <V>(key: string): V | undefined => { try { return JSON.parse(fs.readFileSync(STORE, 'utf8'))[key]; } catch { return undefined; } };
export function store(key: string, v: unknown): void {
  let all: Record<string, unknown> = {};
  try { all = JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch { /* new */ }
  all[key] = v; fs.mkdirSync(path.dirname(STORE), { recursive: true }); fs.writeFileSync(STORE, JSON.stringify(all, null, 2));
}
