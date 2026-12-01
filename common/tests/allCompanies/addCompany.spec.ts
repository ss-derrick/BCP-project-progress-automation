import { test } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, withExtraMid, tenDigitMid, QR_SCHEMES, type NewHostCompany, type QrSchemeKey } from '../../creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../../hosts';
import type { HostProfile } from '../../hosts';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import type { EditCompanyPage } from '../../pages/EditCompanyPage';

// SHARED: runs on every portal (APH + Fassbayar) from this one file.
// The portal (ENV_NAME) decides the host profile, the form rules and the
// page version (common/fixtures/portal.ts).
// !! Confirm CREATES a real company. Run with $env:DEMO='false'.
// Dry run without Confirm: explore/scan/addCompanyGp.scan.ts

const HOST_CODE = 'GP';   // Global Payment = the sample host
const ACS_CODE = 'ACS';   // Aeon Credit (TC-COMP-009)
const MBB_CODE = 'MBB';   // Maybank (TC-COMP-014)
const FP_CODE = 'FP';     // Fasspay QR Host (TC-COMP-015)
const AMB_CODE = 'AMB';   // AmBank (TC-COMP-043)
const HLB_CODE = 'HLB';   // Hong Leong Bank (TC-COMP-044)

// Baseline CMP-013 step 1: Maybank Retail MID card schemes, as the case lists them (the form offers all four)
const MBB_RETAIL_SCHEMES = ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'];
// CMP-013 step 2: the AMEX MID's card scheme ("MBB AMEX" in the steps; the Host Matrix writes "AMEX")
const MBB_AMEX_SCHEME = 'MBB AMEX';
// CMP-019 "tick 4 QR schemes": the sheet does not name them; Host Matrix HM-FP-01 says "DuitNow, TnG, Boost, etc."
// -> those three + GrabPay (Kai Wen to confirm). The form offers 11 (QR_SCHEMES).
const FP_QR_SCHEMES: QrSchemeKey[] = ['duitNow', 'tng', 'boost', 'grabpay'];
const otherHosts = hostsFor().filter((h) => h.code !== HOST_CODE).map((h) => h.name);

// The CMP-009 / 013 / 019 flow for a company already built (row 0 + extraMids): fill, review, CONFIRM (creates
// it), listed Active with every MID, Company Details (service provider, payment types), then Edit Company Details
// read only (card schemes, Host Swing Priority / DBA, QR schemes): Company Details does not show those.
async function createAndCheckMids(
  data: NewHostCompany, host: HostProfile,
  p: { addCompanyFormPage: AddCompanyFormPage; companyDetailsPage: CompanyDetailsPage; editCompanyPage: EditCompanyPage }
): Promise<void> {
  const mids = [data, ...(data.extraMids ?? [])];
  const describe = (m: { mid: string; paymentTypes: string[]; cardSchemes: string[]; qrSchemes?: string[] }) =>
    `${m.mid}: ${m.paymentTypes.join(' + ')}${m.cardSchemes.length ? `, ${m.cardSchemes.join(' / ')}` : ''}` +
    `${m.qrSchemes?.length ? `, QR ${m.qrSchemes.map((q) => QR_SCHEMES[q as QrSchemeKey] ?? q).join(' / ')}` : ''}`;
  await test.step(`MID 1 ${describe(data)} (${host.name})`, async () => {
    await p.addCompanyFormPage.fillCompany(data);
  });
  if (data.extraMids?.length) {
    await test.step(`Add another MID: ${data.extraMids.map(describe).join('; ')}`, async () => {
      await p.addCompanyFormPage.fillExtraMids(data);
    });
  }
  await test.step('Submit -> Review & Confirm shows every MID', async () => {
    await p.addCompanyFormPage.submit();
    await p.addCompanyFormPage.verifyReview(data);
    await p.addCompanyFormPage.verifyReviewExtraMids(data);
  });
  await test.step('Confirm (creates the company)', async () => {
    await p.addCompanyFormPage.confirm();
  });
  await test.step('All Companies lists it Active with every MID', async () => {
    await p.addCompanyFormPage.verifyListedActiveWithAllMids(data);
  });
  await test.step('Company Details > MID Settings: service provider and payment types of every MID', async () => {
    await p.companyDetailsPage.openFor(data.mid);
    for (const m of mids) await p.companyDetailsPage.verifyMid(host, m);
  });
  await test.step(`Edit Company Details (read only): card schemes, ${PORTAL_PROFILE.form.midRowExtraFields.join(' / ')}, QR schemes`, async () => {
    await p.companyDetailsPage.openEdit();
    for (const m of mids) await p.editCompanyPage.verifyMidRow(m, PORTAL_PROFILE.form.midRowExtraFields);
  });
}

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

  // Baseline TC-APH-BP-CMP-013 (Tier S, area 3.3). Host Matrix HM-MBB-01 (Retail, 15 digits) + HM-MBB-02 (AMEX on its own
  // MID, exactly 10 digits: regex_mid_mbb_amex). On one row the form allows Retail OR AMEX, not both. !! CREATES a company.
  // "AMEX MID stored with 10 digits": the AMEX MID is found as entered (10 digits) on the list, Company Details and Edit.
  // Fassbayar's CMP-013 adds a 3rd IPP MID (plan code + tenure not given yet): not linked to the Fassbayar sheet.
  test(
    'Add a Maybank company: Retail MID (15 digits) and AMEX MID (10 digits)',
    testCase({
      id: 'TC-COMP-014', module: 'Add a Company', priority: 'High', suite: ['smoke'],
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [{
        description: 'Fassbayar CMP-013 also adds an IPP MID (HM-MBB-03, plan code + tenure); not added until the plan code / tenure are given.',
        impact: 'On Fassbayar the IPP MID of a Maybank company is not covered.'
      }]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === MBB_CODE);
      test.skip(!host, `${MBB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const retail: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: MBB_RETAIL_SCHEMES, paymentTypes: ['retail'] };
      const data = withExtraMid(retail,
        { mid: tenDigitMid(retail), midPattern: MAYBANK_AMEX_MID, cardSchemes: [MBB_AMEX_SCHEME], paymentTypes: ['amex'] });

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-019 (Tier S, area 3.3). Host Matrix HM-FP-01: Fasspay Wallet + chosen QR schemes, no card
  // scheme. QR schemes are not shown on Company Details: checked on Edit Company Details. !! CREATES a company.
  // Fassbayar's CMP-019 adds DuitNow Static QR: not linked to the Fassbayar sheet yet.
  test(
    'Add a Fasspay QR Host company: Fasspay Wallet with 4 QR schemes',
    testCase({
      id: 'TC-COMP-015', module: 'Add a Company', priority: 'High', suite: ['smoke'],
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [{
        description: `The sheet does not name the 4 QR schemes; the test ticks ${FP_QR_SCHEMES.join(', ')} (Host Matrix HM-FP-01 "DuitNow, TnG, Boost, etc." + GrabPay). The other 7 QR schemes are not ticked.`,
        impact: 'A defect on the other QR schemes would not be caught.'
      }]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === FP_CODE);
      test.skip(!host, `${FP_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: FP_QR_SCHEMES };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-011 / TC-FB-BP-CMP-011 (Tier R (Regression), area 3.3). Host Matrix HM-AMB-01: Retail + MyDebit
  // together on one MID (ticking Retail also ticks MyDebit), AmBank VISA / AmBank Mastercard. Dry run 1 Dec 2026
  // (explore/scan/addCompanyAmbHlb.scan.ts): both portals reach Review with "Retail & MyDebit". !! CREATES a company.
  test(
    'Add an AmBank company: Retail + MyDebit together on one MID',
    testCase({ id: 'TC-COMP-043', module: 'Add a Company', priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === AMB_CODE);
      test.skip(!host, `${AMB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: host!.cardSchemes, paymentTypes: ['retail', 'myDebit'] };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-012 / TC-FB-BP-CMP-012 (Tier R (Regression), area 3.3). Kai Wen 1 Dec 2026: FOLLOW THE PORTAL.
  // On a Hong Leong MID, Retail, MyDebit and Pre Auth exclude each other (dry run 1 Dec, both portals), so the APH
  // sheet's "second HLB MID with MyDebit + Pre Auth" is entered as two MIDs, as the Fassbayar Host Matrix has it:
  // HM-HLB-01 Retail (HLB VISA / HLB MASTERCARD), MyDebit on its own MID (HLB MyDebit), Pre Auth on its own MID
  // (HLB VISA / HLB MASTERCARD, Fassbayar HM-HLB-04). !! CREATES a company.
  test(
    'Add a Hong Leong Bank company: Retail, MyDebit and Pre Auth MIDs',
    testCase({ id: 'TC-COMP-044', module: 'Add a Company', priority: 'Medium', screenshots: 'final', gaps: [{
      description: 'The APH sheet asks for MyDebit + Pre Auth on one MID; the form allows only one of Retail / MyDebit / Pre Auth per Hong Leong MID, so they are two MIDs (Kai Wen 1 Dec 2026: follow the portal). Fassbayar HM-HLB-02 (IPP + plan code) is not added.',
      impact: 'MyDebit + Pre Auth on the same MID cannot be tested (the form does not allow it).'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === HLB_CODE);
      test.skip(!host, `${HLB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      test.info().annotations.push({ type: 'finding', description: 'Sheet: "a second HLB MID with MyDebit + Pre Auth"; the form allows one of Retail / MyDebit / Pre Auth per Hong Leong MID, so MyDebit and Pre Auth are separate MIDs (Kai Wen 1 Dec 2026: portal correct)' });
      const retail: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] };   // HM-HLB-01
      const data = withExtraMid(
        withExtraMid(retail, { cardSchemes: ['HLB MyDebit'], paymentTypes: ['myDebit'] }),               // MyDebit on its own MID
        { cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['preAuth'] }                      // Pre Auth on its own MID
      );

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );
});
