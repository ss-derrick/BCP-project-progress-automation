import type { Page } from '@playwright/test';
import { mainText, readHistory, readList } from './listing';

// Merchant Portal suspend / reinstate of a mobile user, reader or web user (sheet MU-032.., RDR-023.., ADM-038..), and
// the authoriser of a company (CMP-027 / 028). Each form: Reason <select name=reason>, a description / remarks textarea,
// a#submit -> result page "Your request is successful". These CHANGE UAT data: the tests restore what they change
// (ensureActive in a finally) and only run with ADM_ALLOW_UAT_CHANGES=true (common/utils/uatChanges.ts).

export interface RecordKind {
  label: string; details: string; suspend: string; unsuspend: string;
  reinstateLink: RegExp; suspendReason: string; audit: [string, string];
}
export const KINDS = {
  mu: { label: 'mobile user', details: '/mobileUser/details', suspend: '/mobileUser/suspend', unsuspend: '/mobileUser/unsuspend',
    reinstateLink: /^\s*Reinstate Mobile User Access\s*$/, suspendReason: 'Resigned', audit: ['Suspend Mobile User', 'Reinstate Mobile User'] },
  rdr: { label: 'reader', details: '/reader/details', suspend: '/reader/suspend', unsuspend: '/reader/unsuspend',
    reinstateLink: /^\s*Reinstate Reader\s*$/, suspendReason: 'Lost', audit: ['Suspend Reader', 'Reinstate Reader'] },
  web: { label: 'web user', details: '/admin/details', suspend: '/admin/suspend', unsuspend: '/admin/unsuspend',
    reinstateLink: /^\s*Reinstate Web User Access\s*$/, suspendReason: 'Others', audit: ['Suspend Web User', 'Reinstate Web User'] }
} satisfies Record<string, RecordKind>;

// Remarks that make this run's Status History rows recognisable
export const runRemark = (id: string, what: string) => `Automation ${id} ${what} ${new Date().toISOString().slice(0, 16)}`;

// Fill Reason (when given) + the textarea, press Submit; returns the result page text
export async function submitStatusForm(page: Page, text: string, reason?: string): Promise<string> {
  if (reason) await page.locator('#rightMainContent select[name="reason"]').first().selectOption({ label: reason });
  await page.locator('#rightMainContent textarea').first().fill(text);
  await Promise.all([
    page.waitForNavigation({ timeout: 60_000 }).catch(() => {}),
    page.locator('#rightMainContent a').filter({ hasText: /^\s*Submit\s*$/ }).first().click()
  ]);
  await page.waitForLoadState('load');
  return mainText(page);
}

export async function isSuspended(page: Page, kind: RecordKind, itemid: string): Promise<boolean> {
  await page.goto(`${kind.details}?itemid=${itemid}`);
  return (await page.locator('#rightMainContent a').filter({ hasText: kind.reinstateLink }).count()) > 0;
}

export async function suspendRecord(page: Page, kind: RecordKind, itemid: string, remark: string): Promise<string> {
  await page.goto(`${kind.suspend}?itemid=${itemid}`);
  return submitStatusForm(page, remark, kind.suspendReason);
}

export async function reinstateRecord(page: Page, kind: RecordKind, itemid: string, remark: string): Promise<string> {
  await page.goto(`${kind.unsuspend}?itemid=${itemid}`);
  return submitStatusForm(page, remark);
}

// Restore: reinstate when the record is still suspended (Test Data rule "Return to Active after each run")
export async function ensureActive(page: Page, kind: RecordKind, itemid: string, id: string): Promise<void> {
  if (await isSuspended(page, kind, itemid).catch(() => false)) await reinstateRecord(page, kind, itemid, runRemark(id, 'restore')).catch(() => {});
}

// Status History of the details page now open (link "Status History >>", a fancybox page): its rows
export async function historyRows(page: Page): Promise<string[]> {
  const href = await page.locator('#rightMainContent a').filter({ hasText: /Status History/ }).first().getAttribute('href').catch(() => null);
  if (!href) return [];
  await page.goto(new URL(href, page.url()).href);
  return (await readHistory(page)).rows.map((r) => r.join(' | '));
}

// Audit Trail rows of one action (filter "Action") that name the user
export async function auditRows(page: Page, action: string, user: string): Promise<string[]> {
  await page.goto('/admin/auditTrail');
  await page.locator('form[name="filterForm"] select[name="action"]').selectOption({ label: action });
  await Promise.all([
    page.waitForNavigation({ timeout: 60_000 }).catch(() => {}),
    page.locator('form[name="filterForm"] a').filter({ hasText: /^\s*Search\s*$/ }).first().click()
  ]);
  return (await readList(page)).rows.map((r) => r.join(' | ')).filter((r) => r.includes(user));
}
