import type { Locator } from '@playwright/test';
import { AddCompanyFormPage } from '../../common/pages/AddCompanyFormPage';
import type { NewHostCompany } from '../../common/creation/hostCompanyData';

// APH version of "Add a Company": only what APH has on top of the shared form.
//   MID row: "Host Swing Priority" (required on APH, 1-2 digits). The box is shown only when Retail is
//   ticked on that row (scan 25 Nov 2026, explore/scan/addCompanyMidRow2.scan.ts): a Member Info / QR-only
//   MID has none, so it is filled only when shown.
export class AphAddCompanyFormPage extends AddCompanyFormPage {
  protected override async fillPortalMidFields(row: Locator, n: number, data: NewHostCompany): Promise<void> {
    const box = row.locator(`[name="hostSwingPriority${n}"]`);
    if (!(await box.isVisible())) return;
    await this.typeInto(box, String(data.hostSwingPriority), { pressTab: true });
  }
}
