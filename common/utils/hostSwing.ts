import type { Page } from '@playwright/test';

// APH Host Swing Priority on the MID rows of Add a Company / Edit Company Details (baseline CMP-122 / CMP-123, 9 Dec 2026).
// Box name="hostSwingPriority<n>" (shown only on a Retail row), message element #hostSwingPriority<n>Error.
// Page script midCompanySettings.js: "Duplicate Host Swing Priority in form" on change of a box and at Submit.

export const HSP_DUP = 'Duplicate Host Swing Priority in form';

export interface HspRow { n: number; mid: string; host: string; value: string; shown: boolean; error: string }

// Every MID row that has a Host Swing Priority box: row number, MID, provider, value, shown, message under it
export async function hspRows(page: Page): Promise<HspRow[]> {
  return page.locator('#step1 input[name^="hostSwingPriority"]').evaluateAll((boxes) => boxes.map((b) => {
    const box = b as HTMLInputElement;
    const n = Number(box.name.replace(/\D/g, ''));
    const vis = (e: Element | null) => !!e && (e as HTMLElement).offsetWidth > 0;
    const midBox = document.querySelector(`#step1 [name="mid${n}"]`) as HTMLInputElement | null;
    const sel = document.querySelector(`#step1 select[name="serviceProvider${n}"]`) as HTMLSelectElement | null;
    const err = document.querySelector(`#step1 #hostSwingPriority${n}Error`);
    return { n, mid: midBox?.value ?? '', host: sel?.selectedOptions[0]?.text ?? '', value: box.value, shown: vis(box),
      error: vis(err) ? (err!.textContent ?? '').replace(/\s+/g, ' ').trim() : '' };
  })).then((rows) => rows.filter((r) => r.shown));
}

// Type a priority like a user (click, clear, type, Tab: the on-change check runs)
export async function setHsp(page: Page, n: number, value: number | string): Promise<void> {
  const box = page.locator(`#step1 [name="hostSwingPriority${n}"]`);
  await box.scrollIntoViewIfNeeded();
  await box.click();
  await box.fill('');
  await box.pressSequentially(String(value));
  await box.press('Tab');
  await page.waitForTimeout(300);
}

// "row 1 (Hong Leong Bank) = 1 [Duplicate ...]" for captions / notes
export const describeHsp = (rows: HspRow[]): string =>
  rows.map((r) => `row ${r.n + 1}${r.host ? ` (${r.host})` : ''} = ${r.value || '(empty)'}${r.error ? ` ["${r.error}"]` : ''}`).join(', ');
