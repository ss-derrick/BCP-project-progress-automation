import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { referenceCompanyFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import {
  DETAILS_LABELS, DETAILS_MID_LABELS, DETAILS_BUTTONS, DETAILS_HOURS
} from '../../pages/CompanyDetailsPage';

// All Companies > Company Details - SHARED: runs on APH and Fassbayar.
// Read-only: opens the reference company TD-06 and reads it. No button is clicked, no toggle changed.
// What only one portal shows: portals.config.ts companyScreens (labels, MID labels, toggles, dropdowns, buttons).

const MODULE = 'All Companies';

test.describe('All Companies > Company Details', { tag: '@company-details' }, () => {

  // Baseline TC-APH-BP-CMP-045 (SCR-CMP-S04) / TC-FB-BP-CMP-045 (SCR-CMP-S12), Tier S, Test Data TD-06 (read only).
  // Soft checks: every difference from the Field Registry is listed, then the test fails.
  test(
    'Company Details shows every section, label, button and toggle',
    testCase({ id: 'TC-COMP-010', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd }) => {
      const ref = referenceCompanyFor(ENV_NAME);
      test.skip(!ref, `No reference company (TD-06) for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!ref) return;
      const rules = PORTAL_PROFILE.companyScreens;

      await loginAs({ loginPage, consolePage });
      await test.step(`Open TD-06 ${ref.businessName} (MID ${ref.mid}) > View Details`, async () => {
        await homePage.openAllCompanies();
        await cd.openFor(ref.mid);
      });

      let text = '';
      await test.step('Header: MID, activation date, business name', async () => {
        text = await cd.text();
        expect.soft(text, 'header "MID: {mid}"').toContain(`MID: ${ref.mid}`);
        expect.soft(text, 'Activation / Suspended Date: DD Mon YYYY').toMatch(/(Activation|Suspended) Date: \d{2} [A-Za-z]{3} \d{4}/);
        expect.soft((await cd.valueOf('Business Name')).toLowerCase(), 'Business Name').toBe(ref.businessName.toLowerCase());
      });

      const labels = [...DETAILS_LABELS, ...rules.detailsLabels];
      await test.step(`Sections and labels (${labels.length})`, async () => {
        expect.soft(labels.filter((l) => !text.includes(l)), 'labels missing from Company Details').toEqual([]);
        for (const label of ['Maximum Charged Amount per Transaction', 'Maximum Charged Amount per Day', 'Maximum Charged Amount per Month']) {
          expect.soft(await cd.valueOf(label), `${label}: "${rules.limitCurrency} <amount>"`).toMatch(new RegExp(`^${rules.limitCurrency}\\s*[\\d,.]+$`));
        }
        await cd.captureScreen('Company Details - sections and labels');
      });

      await test.step(`MID Settings: each MID block shows ${[...DETAILS_MID_LABELS, ...rules.detailsMidLabels].join(' ')}`, async () => {
        const block = await cd.midBlock(ref.mid);
        expect.soft(block, `MID block of ${ref.mid}`).not.toBe('');
        const midLabels = [...DETAILS_MID_LABELS, ...rules.detailsMidLabels];
        expect.soft(midLabels.filter((l) => !block.includes(l)), `labels missing from MID block "${block}"`).toEqual([]);
        await cd.main.getByText('MID Settings').first().scrollIntoViewIfNeeded();
        await cd.captureScreen('Company Details - MID Settings');
      });

      await test.step(`Settings: ${rules.detailsToggles.length} toggles, Unattended Schedule Time, ${Object.keys(rules.detailsSelects).join(', ')}`, async () => {
        const missing: string[] = [];
        for (const id of rules.detailsToggles) if (!(await cd.main.locator(`input[type=checkbox]#${id}`).count())) missing.push(id);
        expect.soft(missing, 'toggles (checkbox ids) missing').toEqual([]);
        const options = async (id: string) => (await cd.main.locator(`select#${id} option`).allInnerTexts()).map((o) => o.trim());
        expect.soft(await options('setUnattendedScheduleTime'), 'Unattended Schedule Time options 00:00 .. 23:00').toEqual(DETAILS_HOURS);
        for (const [id, expected] of Object.entries(rules.detailsSelects)) {
          expect.soft(await options(id), `${id} options`).toEqual(expected);
        }
        await cd.captureScreen('Company Details - settings');
      });

      const buttons = [...DETAILS_BUTTONS, ...rules.detailsButtons];
      await test.step(`Buttons (${buttons.length}), never clicked`, async () => {
        for (const name of buttons) await cd.expectButton(name);
        await cd.captureScreen('Company Details - buttons');
      });
    }
  );
});
