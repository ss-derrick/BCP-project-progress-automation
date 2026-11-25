import { test } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, withExtraMid } from '../../creation/hostCompanyData';

// SHARED: runs on every portal (APH + Fassbayar) from this one file.
// The portal (ENV_NAME) decides the host profile, the form rules and the
// page version (common/fixtures/portal.ts).
// !! Confirm CREATES a real company. Run with $env:DEMO='false'.
// Dry run without Confirm: explore/scan/addCompanyGp.scan.ts

const HOST_CODE = 'GP';   // Global Payment = the sample host
const ACS_CODE = 'ACS';   // Aeon Credit (TC-COMP-009)
const otherHosts = hostsFor().filter((h) => h.code !== HOST_CODE).map((h) => h.name);

test.describe('Add a Company (shared)', () => {

  test(
    'Add a company with Global Payment as Service Provider',
    testCase({
      id: 'TC-COMP-001', module: 'Add a Company', priority: 'High', suite: ['smoke'],   // baseline CMP-008 = Tier S
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [
        {
          description: `A company is created for Global Payment only. Not created by automation on ${PORTAL_PROFILE.name}: ${otherHosts.join(', ')}.`,
          impact: 'A defect when adding a company for another Service Provider (MID rule, card schemes, payment types, auto-ticked types) would not be caught.'
        },
        {
          description: 'One MID row only: "Add another MID" (several MIDs / hosts in one company) is not tested.',
          impact: 'A defect with multi-MID companies would not be caught.'
        },
        {
          description: 'Settings below MID Settings (Contactless, MCCS, Bill Payment, SSO, schedule time, application identifier, QR type, merchant / API settings) keep their defaults.',
          impact: 'Changing those settings at creation is not verified.'
        },
        {
          description: "After Confirm only the company list row is checked; Company Details, editing the company and the authoriser's activation e-mail are not verified.",
          impact: 'A defect in what was saved (beyond name and MID) or in the welcome e-mail would not be caught.'
        }
      ]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage }) => {

      const host = hostsFor().find((h) => h.code === HOST_CODE);
      test.skip(!host, `${HOST_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data = createCompanyForHost(host!);

      await loginAs({ loginPage, consolePage });

      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });

      await test.step(`Fill company with ${host!.name} (MID ${data.mid})`, async () => {
        await addCompanyFormPage.fillCompany(data);
      });

      await test.step('Submit -> Review & Confirm', async () => {
        await addCompanyFormPage.submit();
        await addCompanyFormPage.verifyReview(data);
      });

      // Baseline TC-APH-BP-CMP-008 / TC-FB-BP-CMP-008 (Tier S): labels on the review, Back keeps the values
      await test.step('Review labels: "Maximum Charged Amount per Transaction / Day / Month", "Partner Prefix"', async () => {
        await addCompanyFormPage.verifyReviewLabels(data);
      });

      await test.step('Back returns to the form with the values kept; Submit again', async () => {
        await addCompanyFormPage.backKeepsValues(data);
        await addCompanyFormPage.submit();
        await addCompanyFormPage.verifyReview(data);
      });

      await test.step('Confirm (creates the company)', async () => {
        await addCompanyFormPage.confirm();
      });

      await test.step(`Company list shows ${data.mid}${host!.midSuffix}`, async () => {
        await addCompanyFormPage.verifyListed(data);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-009 / TC-FB-BP-CMP-009 (Tier S). Host Matrix HM-ACS-01 (Retail + QR on one MID,
  // card schemes Aeon VISA / Aeon Mastercard) and HM-ACS-02 (Member Info on its own MID, card scheme "—").
  // Fassbayar follows the APH ACS set-up (QA Lead 22 Nov). !! Confirm CREATES a real company.
  test(
    'Add an Aeon Credit company: Retail + QR on one MID, Member Info on its own MID',
    testCase({
      id: 'TC-COMP-009', module: 'Add a Company', priority: 'High', suite: ['smoke'],   // baseline CMP-009 = Tier S
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [
        {
          description: 'HM-ACS-03 (IPP on its own MID, with plan code and tenure) is not added; only HM-ACS-01 and HM-ACS-02.',
          impact: 'A defect when adding an Aeon Credit IPP MID would not be caught by this test.'
        },
        {
          description: 'Only MID Settings is checked after creation: service provider and payment types on Company Details, card schemes and Host Swing Priority / DBA on Edit Company Details (Company Details does not show them); the other sections are not compared.',
          impact: 'A defect in the saved business / authoriser details would not be caught here.'
        }
      ]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {

      const host = hostsFor().find((h) => h.code === ACS_CODE);
      test.skip(!host, `${ACS_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data = withExtraMid(
        { ...createCompanyForHost(host!), cardSchemes: host!.cardSchemes, paymentTypes: ['retail', 'qr'] },   // HM-ACS-01
        { cardSchemes: [], paymentTypes: ['member'] }                                                       // HM-ACS-02
      );
      const mids = [data, ...data.extraMids!];

      await loginAs({ loginPage, consolePage });

      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });

      await test.step(`MID 1 ${data.mid}: ${host!.name}, Retail + QR, ${host!.cardSchemes.join(' / ')}`, async () => {
        await addCompanyFormPage.fillCompany(data);
      });

      await test.step(`Add another MID: ${data.extraMids![0].mid}, ${host!.name}, Member Info`, async () => {
        await addCompanyFormPage.fillExtraMids(data);
      });

      await test.step('Submit -> Review & Confirm shows both MIDs', async () => {
        await addCompanyFormPage.submit();
        await addCompanyFormPage.verifyReview(data);
        await addCompanyFormPage.verifyReviewExtraMids(data);
      });

      await test.step('Confirm (creates the company)', async () => {
        await addCompanyFormPage.confirm();
      });

      await test.step('All Companies lists it Active with both MIDs', async () => {
        await addCompanyFormPage.verifyListedActiveWithAllMids(data);
      });

      // Expected result: "MID Settings show the service provider, payment types and card schemes as entered (plus
      // DBA / Host Swing Priority where the form has them)". Company Details shows only the first two, so the
      // rest is read on Edit Company Details (Kai Wen 25 Nov 2026, option A). The edit form is never submitted.
      await test.step('Company Details > MID Settings: service provider and payment types of both MIDs', async () => {
        await companyDetailsPage.openFor(data.mid);
        for (const m of mids) await companyDetailsPage.verifyMid(host!, m);
      });

      await test.step(`Edit Company Details (read only): card schemes and ${PORTAL_PROFILE.form.midRowExtraFields.join(' / ')} of both MIDs`, async () => {
        await companyDetailsPage.openEdit();
        for (const m of mids) await editCompanyPage.verifyMidRow(m, PORTAL_PROFILE.form.midRowExtraFields);
      });
    }
  );
});
