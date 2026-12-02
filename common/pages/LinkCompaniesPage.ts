import { expect } from '@playwright/test';
import { AddParentCompanyFormPage } from './AddParentCompanyFormPage';
import { Timeouts } from '../../portals.config';

// System Portal - Parent Company Summary > Quicklink "Link Companies" (/company/linkCompanies?itemid=) and
// "Unlink Companies" (/company/unlinkCompanies?itemid=). SHARED (dry run 2 Dec 2026, APH:
// explore/scan/parentDetailsActions.scan.ts). Steps Details > Review & Confirm > Complete.
// Two-sided picker (jQuery multiselect2side): left select#selectedSnms2side__sx "Available" (Link: every company,
// "Name (MID)", ~980 on APH), right select#selectedSnms2side__dx "Selected"; p.AddOne "Add Selected" moves the chosen
// ones across. Submit (a#1) -> Review lists them; Back (a#2); Confirm (#submitThis) LINKS them.
// The Link page lists ~1000 companies: keep the number of times it is opened low (the browser crashed on long scans).

export class LinkCompaniesPage extends AddParentCompanyFormPage {

  readonly available = this.page.locator('select#selectedSnms2side__sx');
  readonly selected = this.page.locator('select#selectedSnms2side__dx');
  readonly addSelected = this.page.locator('.ms2side__options p.AddOne');

  async expectOpened(kind: 'Link Companies' | 'Unlink Companies'): Promise<void> {
    await expect(this.page).toHaveURL(kind === 'Link Companies' ? /\/company\/linkCompanies/ : /\/company\/unlinkCompanies/, { timeout: Timeouts.pageLoad });
    await expect(this.available).toBeAttached();
  }

  // Companies in the left list ("Available"; on Unlink Companies: the companies linked now)
  async availableNames(): Promise<string[]> {
    return this.available.evaluate((s) => Array.from((s as HTMLSelectElement).options).map((o) => o.text.trim()));
  }

  // Move the companies whose "Name (MID)" contains each name to "Selected"
  async choose(names: string[]): Promise<void> {
    const values = await this.available.evaluate((s, ns) => ns.map((n) =>
      Array.from((s as HTMLSelectElement).options).find((o) => o.text.includes(n))?.value ?? ''), names);
    expect(values.filter((v) => !v), `offered in the list: ${names.join(', ')}`).toEqual([]);
    await this.available.selectOption(values);
    await this.addSelected.click();
    await expect.poll(async () => (await this.selected.locator('option').allInnerTexts()).join(' | '),
      { message: 'chosen companies under "Selected"' }).toContain(names[names.length - 1]);
    await this.captureScreen(`Link Companies - selected ${names.join(', ')}`);
  }

  // Submit -> Review & Confirm lists them -> Confirm (LINKS them)
  async submitAndConfirm(names: string[]): Promise<void> {
    await this.parentSubmit.click();
    await expect.poll(() => this.reviewOpened(), { message: 'Review & Confirm', timeout: 30_000 }).toBe(true);
    const review = await this.reviewText();
    for (const n of names) expect.soft(review, `Review lists ${n}`).toContain(n);
    await this.confirmButton.click();
    await this.page.waitForLoadState('load', { timeout: Timeouts.pageLoad });
    await this.page.waitForTimeout(1_500);
    await this.captureScreen(`Link Companies - Complete (${names.join(', ')})`);
  }
}
