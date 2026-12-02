import { expect } from '@playwright/test';
import { AddParentCompanyFormPage } from './AddParentCompanyFormPage';
import { Timeouts } from '../../portals.config';

// System Portal - Parent Company Details > "Edit Company Details" (/company/editParentCompany, APH SCR-CMP-S23).
// SHARED (dry run 2 Dec 2026, both portals): same field ids, Submit (a#1), Back (a#2) and Confirm (#submitThis) as
// Add a Parent Company; Submit asks POST /company/checkItemsAvailabilityEdit. No Merchant Type on the form.
// The contact box allows 12 characters here (Add: 8). /company/editParentCompany is a POSTed page: reloading it crashed
// the browser in the dry run, so every run opens it again from Parent Company Details.
// The tests here press Submit only (and Back): Confirm would SAVE, it is never clicked.

export class EditParentCompanyPage extends AddParentCompanyFormPage {

  readonly editLink = this.page.locator('#rightMainContent a:visible').filter({ hasText: /^\s*Edit Company Details\s*$/ }).first();

  // From Parent Company Details (/company/viewParentCompanyDetails)
  async openFromDetails(): Promise<void> {
    await this.editLink.click();
    await this.page.waitForURL(/\/company\/editParentCompany/, { timeout: Timeouts.pageLoad });
    await expect(this.page.locator('#city')).toBeVisible();
    await this.page.waitForLoadState('load');
  }

  // Confirm on Review & Confirm = SAVES the edit (CMP-082 only, on a parent the tests created)
  async confirmEdit(): Promise<void> {
    await this.confirmButton.click();
    await this.page.waitForLoadState('load', { timeout: Timeouts.pageLoad });
    await this.page.waitForTimeout(1_500);
    await this.captureScreen('Edit Parent Company - after Confirm');
  }

  async maxLength(id: string): Promise<string> {
    return (await this.page.locator(`#${id}`).getAttribute('maxlength')) ?? '';
  }
}
