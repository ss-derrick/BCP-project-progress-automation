import { test, expect } from '../../common/fixtures/base';
import type { LoginPage } from '../../common/pages/LoginPage';
import type { ConsolePage } from '../../common/pages/ConsolePage';
import type { HomePage } from '../../common/pages/HomePage';
import type { Page } from '@playwright/test';
import { portalToday } from '../../common/utils/portalDate';
import { MP_LEVELS, type MerchantLevel } from '../../portals.config';
import { loginAsLevel } from './levelLogin';
import { submitEmpty } from './listing';
import { auditRows, ensureActive, historyRows, isSuspended, reinstateRecord, runRemark, suspendRecord, type RecordKind } from './statusChange';
import { mpStep } from './mpStep';

// Test bodies shared by the Merchant Portal suspend / reinstate cases (mobile users, readers, web users).
type Fx = { page: Page; loginPage: LoginPage; consolePage: ConsolePage; homePage: HomePage };
export interface Rec { id: string; itemid: string; td: string }

// MU-032..034, RDR-023..025, ADM-038..040: suspend -> result + details + Status History -> reinstate -> again + Audit Trail
export async function suspendAndReinstate(fx: Fx, caseId: string, level: MerchantLevel, kind: RecordKind, rec: Rec, opts: { emptyFirst?: string } = {}): Promise<void> {
  const { page, homePage } = fx;
  const user = MP_LEVELS[level].user;
  await loginAsLevel(fx, level);
  try {
    await mpStep(`${rec.td} ${rec.id} is Active before the run (restored if it was left suspended)`, async () => {
      await ensureActive(page, kind, rec.itemid, caseId);
      expect(await isSuspended(page, kind, rec.itemid), `${rec.id} Active`).toBe(false);
    });
    if (opts.emptyFirst) {
      await mpStep(`Suspend with the description empty -> "${opts.emptyFirst}"`, async () => {
        await page.goto(`${kind.suspend}?itemid=${rec.itemid}`);
        // the form's request is aborted (submitEmpty): an empty description can never suspend the record
        const r = await submitEmpty(page, 'suspendForm');
        await homePage.captureStep(`${level}: empty description`);
        expect.soft(r.attempted, 'the empty form was not sent').toBe(false);
        const msgs = r.messages;
        expect.soft(msgs.join(' | '), 'message').toContain(opts.emptyFirst);
      });
    }
    const sRemark = runRemark(caseId, 'suspend');
    await mpStep(`Suspend ${rec.id} (Reason ${kind.suspendReason}): "Your request is successful" with the ${kind.label}, Effective Date, Reason, description`, async () => {
      const t = await suspendRecord(page, kind, rec.itemid, sRemark);
      await homePage.captureStep(`${level}: Suspend result`);
      expect.soft(t, 'result').toContain('Your request is successful');
      expect.soft(t, `${kind.label} named`).toContain(rec.id);
      expect.soft(t, 'Effective Date').toContain(portalToday());
      expect.soft(t, 'Reason').toContain(kind.suspendReason);
      expect.soft(t, 'description').toContain(sRemark);
    });
    await mpStep(`Details: Suspended, Reinstate offered; Status History row with actor ${user}`, async () => {
      expect.soft(await isSuspended(page, kind, rec.itemid), 'Reinstate offered (Suspended)').toBe(true);
      await homePage.captureStep(`${level}: details after suspend`);
      const rows = await historyRows(page);
      await homePage.captureStep(`${level}: Status History after suspend`);
      expect.soft(rows.some((r) => r.includes(sRemark) && r.includes(user)), `Status History row "${sRemark}" by ${user} (rows: ${rows.slice(0, 3).join(' || ')})`).toBe(true);
    });
    const rRemark = runRemark(caseId, 'reinstate');
    await mpStep(`Reinstate ${rec.id}: "Your request is successful"; Active again; Reinstate row`, async () => {
      const t = await reinstateRecord(page, kind, rec.itemid, rRemark);
      await homePage.captureStep(`${level}: Reinstate result`);
      expect.soft(t, 'result').toContain('Your request is successful');
      expect.soft(await isSuspended(page, kind, rec.itemid), 'Active again').toBe(false);
      const rows = await historyRows(page);
      expect.soft(rows.some((r) => r.includes(rRemark) && r.includes(user)), `Status History row "${rRemark}" by ${user}`).toBe(true);
    });
    await mpStep(`Audit Trail: "${kind.audit[0]}" and "${kind.audit[1]}" by ${user}`, async () => {
      for (const a of kind.audit) {
        const rows = await auditRows(page, a, user);
        expect.soft(rows.length, `Audit Trail "${a}" rows by ${user}`).toBeGreaterThan(0);
      }
      await homePage.captureStep(`${level}: Audit Trail`);
    });
  } finally {
    await ensureActive(page, kind, rec.itemid, caseId);
  }
}

// MU-036..038, RDR-030..032: suspended by one level, reinstated by another within its scope (Cherlynn 18 Dec)
export async function crossLevelReinstate(fx: Fx, caseId: string, by: MerchantLevel, level: MerchantLevel, kind: RecordKind, rec: Rec): Promise<void> {
  const { page, homePage, consolePage } = fx;
  try {
    await loginAsLevel(fx, by);
    await ensureActive(page, kind, rec.itemid, caseId);
    const sRemark = runRemark(caseId, `suspend by ${by}`);
    await mpStep(`${by} suspends ${rec.td} ${rec.id}`, async () => {
      const t = await suspendRecord(page, kind, rec.itemid, sRemark);
      await homePage.captureStep(`${by}: Suspend result`);
      expect(t, 'suspended').toContain('Your request is successful');
    });
    await consolePage.logout();
    await loginAsLevel(fx, level);
    const rRemark = runRemark(caseId, `reinstate by ${level}`);
    await mpStep(`${level} reinstates it: succeeds; Status History shows both actors (${MP_LEVELS[by].user}, ${MP_LEVELS[level].user})`, async () => {
      expect.soft(await isSuspended(page, kind, rec.itemid), `${level} sees it Suspended with Reinstate offered`).toBe(true);
      const t = await reinstateRecord(page, kind, rec.itemid, rRemark);
      await homePage.captureStep(`${level}: Reinstate result`);
      expect.soft(t, 'result').toContain('Your request is successful');
      expect.soft(await isSuspended(page, kind, rec.itemid), 'Active again').toBe(false);
      const rows = await historyRows(page);
      await homePage.captureStep(`${level}: Status History`);
      expect.soft(rows.some((r) => r.includes(sRemark) && r.includes(MP_LEVELS[by].user)), `row "${sRemark}" by ${MP_LEVELS[by].user}`).toBe(true);
      expect.soft(rows.some((r) => r.includes(rRemark) && r.includes(MP_LEVELS[level].user)), `row "${rRemark}" by ${MP_LEVELS[level].user}`).toBe(true);
    });
  } finally {
    await ensureActive(page, kind, rec.itemid, caseId);
  }
}

// MU-035, RDR-026, ADM-041: the Reinstate form of a suspended record (suspended for the check, then reinstated)
export async function reinstateForm(fx: Fx, caseId: string, level: MerchantLevel, kind: RecordKind, rec: Rec, check: (text: string) => Promise<void>): Promise<void> {
  const { page, homePage } = fx;
  await loginAsLevel(fx, level);
  try {
    await ensureActive(page, kind, rec.itemid, caseId);
    await suspendRecord(page, kind, rec.itemid, runRemark(caseId, 'suspend for the form check'));
    await page.goto(`${kind.unsuspend}?itemid=${rec.itemid}`);
    await page.waitForLoadState('load');
    await homePage.captureStep(`${level}: Reinstate form`);
    await check(await page.locator('#rightMainContent').innerText());
  } finally {
    await ensureActive(page, kind, rec.itemid, caseId);
  }
}
