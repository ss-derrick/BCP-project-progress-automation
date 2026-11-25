import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { editViewCompanyFor } from '../../testdata/knownCompanies';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { EDIT_FIELDS, EDIT_SELECTS, EDIT_SAVED_LABELS, EDIT_LIMITS } from '../../pages/EditCompanyPage';

// All Companies > Company Details > Edit Company Details - SHARED: runs on APH and Fassbayar.
// Read-only: the edit form is opened and read, NEVER submitted (Submit / Confirm not clicked), nothing changes.
// Fields only one portal has: portals.config.ts companyScreens.editFields.

const MODULE = 'All Companies';

test.describe('All Companies > Edit Company Details', { tag: '@edit-company' }, () => {

  // Baseline TC-APH-BP-CMP-060 (SCR-CMP-S05, TD-07) / TC-FB-BP-CMP-060 (SCR-CMP-S15, TD-06), Tier S.
  // Saved values are read from Company Details first, then compared with the pre-filled form. Soft checks.
  test(
    'Edit Company Details form is pre-filled with the saved values',
    testCase({ id: 'TC-COMP-011', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, editCompanyPage: edit }) => {
      const company = editViewCompanyFor(ENV_NAME);
      test.skip(!company, `No edit company for ${ENV_NAME} in common/testdata/knownCompanies.ts`);
      if (!company) return;
      const rules = PORTAL_PROFILE.companyScreens;
      const fields: Record<string, number> = { ...EDIT_FIELDS, ...rules.editFields };

      await loginAs({ loginPage, consolePage });
      await test.step(`Open ${company.testData} ${company.businessName} (MID ${company.mid}) > View Details`, async () => {
        await homePage.openAllCompanies();
        await cd.openFor(company.mid);
      });

      // Saved values = what Company Details shows
      const saved: Record<string, string> = {};
      await test.step('Read the saved values on Company Details', async () => {
        const names = [...Object.keys(fields), ...EDIT_SELECTS, 'businessBankName', 'merchantCategoryCode'];
        for (const name of names) {
          if (EDIT_SAVED_LABELS[name]) saved[name] = await cd.valueOf(EDIT_SAVED_LABELS[name]);
        }
        saved.address = await cd.address();
        saved.contact = await cd.valueOf('Contact No.');
        for (const name of EDIT_LIMITS) {
          const label = { maxAmountPerTransac: 'per Transaction', maxAmountPerDay: 'per Day', maxAmountPerMonth: 'per Month' }[name];
          saved[name] = (await cd.valueOf(`Maximum Charged Amount ${label}`)).replace(/^[A-Z]+\s*/, '');
        }
        console.log(`${ENV_NAME} | saved on Company Details: ${JSON.stringify(saved)}`);
      });

      await test.step('Edit Company Details (form only)', async () => {
        await cd.openEdit();
        await edit.captureScreen('Edit Company Details - pre-filled');
      });

      await test.step(`Fields (${Object.keys(fields).length}) exist with their max length`, async () => {
        for (const [name, max] of Object.entries(fields)) {
          await expect.soft(edit.field(name), `field ${name}`).toBeVisible();
          await expect.soft(edit.field(name), `field ${name}: maxlength ${max}`).toHaveAttribute('maxlength', String(max));
        }
        for (const name of EDIT_SELECTS) await expect.soft(edit.field(name), `dropdown ${name}`).toBeVisible();
      });

      await test.step('Pre-filled values = the saved values', async () => {
        for (const [name, value] of Object.entries(saved)) {
          if (['address', 'contact'].includes(name) || !(await edit.field(name).count())) continue;
          expect.soft(await edit.value(name), `${name} pre-filled with "${value}"`).toBe(value);
        }
        const address = [await edit.value('address1'), await edit.value('address2')].filter(Boolean).join(' ');
        expect.soft(address, 'Business Registration Address (line 1 + line 2)').toBe(saved.address);
        const contact = `+6 ${await edit.value('contact_prefix')}-${await edit.value('contact_body')}`;
        expect.soft(contact, 'Contact No. (+6 prefix-number)').toBe(saved.contact);
      });

      await test.step(`Existing MID ${company.mid}: number read-only; status and card scheme editable`, async () => {
        expect.soft(await edit.midText(0), 'MID shown on the first MID row').toBe(company.mid);
        await edit.expectExistingMidRow(0);
        await edit.captureScreen('Edit Company Details - MID Settings');
      });
      // Submit / Confirm never clicked: nothing is saved
    }
  );
});
