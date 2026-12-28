import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { loginAs } from '../../flows/loginFlow';
import { hostsFor, ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { createCompanyForHost, withExtraMid, tenDigitMid, QR_SCHEMES, type NewHostCompany, type QrSchemeKey } from '../../creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../../hosts';
import type { HostProfile } from '../../hosts';
import type { AddCompanyFormPage } from '../../pages/AddCompanyFormPage';
import type { CompanyDetailsPage } from '../../pages/CompanyDetailsPage';
import type { EditCompanyPage } from '../../pages/EditCompanyPage';
import { existingMidFor, sameMidOtherProviders } from '../../testdata/existingMids';
import { markedScreenshot } from '../../utils/screenMarks';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { humanAction } from '../../utils/uatChanges';

// SHARED: runs on every portal (APH + Fassbayar) from this one file.
// The portal (ENV_NAME) decides the host profile, the form rules and the
// page version (common/fixtures/portal.ts).
// !! Confirm CREATES a real company. Run with $env:DEMO='false'.
// Dry run without Confirm: explore/scan/addCompanyGp.scan.ts

const HOST_CODE = 'GP';   // Global Payment = the sample host
// a case runs only on the portal whose sheet links it (Fassbayar-only cases added 9 Dec 2026)
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const ACS_CODE = 'ACS';   // Aeon Credit (TC-COMP-009)
const MBB_CODE = 'MBB';   // Maybank (TC-COMP-014)
const FP_CODE = 'FP';     // Fasspay QR Host (TC-COMP-015)
const AMB_CODE = 'AMB';   // AmBank (TC-COMP-500)
const HLB_CODE = 'HLB';   // Hong Leong Bank (TC-COMP-501)
const UOB_CODE = 'UOB';   // UOB (TC-COMP-502)
const TPA_CODE = 'TPA';   // TPA (TC-COMP-503)
// Review MID block: Fassbayar shows "DBA : <name>" between Service Provider and Status, APH does not (4 Dec 2026, TC-COMP-508)
const OPTIONAL_DBA = '(?:\\s*DBA\\s*:\\s*[^:]*?)?';
const CIMB_CODE = 'CIMB'; // CIMB (TC-COMP-504)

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
  p: { addCompanyFormPage: AddCompanyFormPage; companyDetailsPage: CompanyDetailsPage; editCompanyPage: EditCompanyPage },
  onReview?: () => Promise<void>   // extra checks while Review & Confirm is shown (e.g. MID status, TC-COMP-508)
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
    // a form message after Submit (e.g. "Duplicate card scheme in form", 1 Dec 2026) means Review is not filled
    expect(await p.addCompanyFormPage.visibleMessages(), 'form messages after Submit (step 1)').toEqual([]);
    await p.addCompanyFormPage.verifyReview(data);
    await p.addCompanyFormPage.verifyReviewExtraMids(data);
    if (onReview) await onReview();
  });
  await test.step('Confirm (creates the company)', async () => {
    await p.addCompanyFormPage.confirm();
  });
  await test.step('All Companies lists it Active with every MID', async () => {
    await p.addCompanyFormPage.verifyListedActiveWithAllMids(data);
  });
  await test.step('Company Details > MID Settings: service provider and payment types of every MID', async () => {
    await p.companyDetailsPage.openFor(data.mid);
    for (const m of mids) await p.companyDetailsPage.verifyMid(('host' in m && m.host) ? m.host : host, m);   // a row may have its own host (CMP-101)
    // Proof the company was really created (Kai Wen, 2 Dec 2026): Company Details with every MID, kept even when the
    // test has screenshots: 'final' (whose one final screenshot is the read-only Edit page, which looks unsubmitted)
    const body = await markedScreenshot(p.companyDetailsPage.page, { caption: `Company Details - ${data.business.businessName}: ${mids.length} MID(s) created` }, true);
    if (body) await test.info().attach(`screen: Company Details - ${data.business.businessName} (${mids.length} MIDs)`, { body, contentType: 'image/png' });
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
  // Fassbayar's CMP-013 adds a 3rd MID: Maybank IPP (HM-MBB-03, MBB VISA / MBB Mastercard), added when the portal's
  // Maybank profile offers IPP (Fassbayar, portals.config.ts; APH has no Maybank IPP) - linked to FB CMP-013 (9 Dec 2026).
  // The form has no plan code / tenure on the MID row (as Global Payment IPP in TC-COMP-509).
  test(
    'Add a Maybank company: Retail MID (15 digits) and AMEX MID (10 digits)',
    testCase({
      id: 'TC-COMP-014', module: 'Add a Company', priority: 'High', suite: ['smoke'],
      screenshots: 'final',   // area 3.3 Add a Company - MID & host: final result screenshot only
      gaps: [{
        description: 'The IPP MID (Fassbayar, HM-MBB-03) is added without a plan code / tenure: the Add a Company MID row has no such fields (plan codes are set up under Administrator).',
        impact: 'IPP plan set-up for the Maybank MID is not covered here.'
      }]
    }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === MBB_CODE);
      test.skip(!host, `${MBB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const retail: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: MBB_RETAIL_SCHEMES, paymentTypes: ['retail'] };
      let data = withExtraMid(retail,
        { mid: tenDigitMid(retail), midPattern: MAYBANK_AMEX_MID, cardSchemes: [MBB_AMEX_SCHEME], paymentTypes: ['amex'] });
      // Fassbayar CMP-013 row 3: Maybank IPP (HM-MBB-03) where the portal's Maybank offers IPP
      if (host!.paymentTypes.includes('ipp')) data = withExtraMid(data, { cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['ipp'] });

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
  // Fassbayar's CMP-019 adds DuitNow Static QR: ticked when the portal's Fasspay QR Host offers it (Fassbayar,
  // portals.config.ts) - linked to FB CMP-019 (9 Dec 2026).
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
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: [], qrSchemes: FP_QR_SCHEMES,
        paymentTypes: host!.paymentTypes.includes('duitNowQRStatic') ? ['fasspayWallet', 'duitNowQRStatic'] : ['fasspayWallet'] };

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
    testCase({ id: 'TC-COMP-500', module: 'Add a Company', priority: 'Medium', screenshots: 'final' }),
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

  // Baseline TC-APH-BP-CMP-012 / TC-FB-BP-CMP-012 (Tier R (Regression), area 3.3): 2 Hong Leong MIDs. Kai Wen 1 Dec 2026
  // (company 261201150000001 made by hand): the sheet's "second HLB MID with MyDebit + Pre Auth" = payment type Pre Auth
  // with card scheme HLB MyDebit (Host Matrix HM-HLB-02 card scheme "MyDebit"); Pre-auth Type stays the default (CNP).
  // MID 1 = HM-HLB-01 Retail, HLB VISA / HLB MASTERCARD. A card scheme may not repeat across MIDs ("Duplicate card
  // scheme in form"); Retail, MyDebit and Pre Auth exclude each other on one HLB MID. !! CREATES a company.
  test(
    'Add a Hong Leong Bank company: Retail MID and a Pre Auth MID with HLB MyDebit',
    testCase({ id: 'TC-COMP-501', module: 'Add a Company', priority: 'Medium', screenshots: 'final', gaps: [{
      description: 'Pre-auth Type is left at its default (CNP, Card Not Present Completion); CP is not tried. Fassbayar HM-HLB-02 (IPP + plan code) is not added.',
      impact: 'A defect with Pre-auth Type CP would not be caught here.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === HLB_CODE);
      test.skip(!host, `${HLB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data = withExtraMid(
        { ...createCompanyForHost(host!), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] },   // HM-HLB-01
        { cardSchemes: ['HLB MyDebit'], paymentTypes: ['preAuth'] }                                                 // HM-HLB-02
      );

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-015 / TC-FB-BP-CMP-015 (Tier R (Regression), area 3.3). Host Matrix HM-UOB-01: Retail, UOB VISA / UOB Mastercard; every other payment type disabled for UOB.
  // Dry run 1 Dec 2026 (explore/scan/addCompanyUobTpaCimb.scan.ts): reached Review with this data. !! CREATES a company.
  test(
    'Add a UOB company: Retail only',
    testCase({ id: 'TC-COMP-502', module: 'Add a Company', priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === UOB_CODE);
      test.skip(!host, `${UOB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-016 / TC-FB-BP-CMP-016 (Tier R (Regression), area 3.3). Host Matrix HM-TPA-01: TPA, Pre Auth, Cash Out on ONE MID (the form allows the three together;
  // the rest disabled). Card scheme TPA MyDebit (Kai Wen 1 Dec 2026; the Host Matrix / an older TPA company use "MyDebit, JCB").
  // A TPA MID has no Host Swing Priority (no Retail): Edit checks it is hidden.
  // Dry run 1 Dec 2026 (explore/scan/addCompanyUobTpaCimb.scan.ts): reached Review with this data. !! CREATES a company.
  test(
    'Add a TPA company: TPA, Pre Auth and Cash Out on one MID',
    testCase({ id: 'TC-COMP-503', module: 'Add a Company', priority: 'Medium', screenshots: 'final', gaps: [{
      description: 'Card scheme TPA MyDebit (Kai Wen 1 Dec 2026); the Host Matrix HM-TPA-01 lists "MyDebit, JCB", which is not tried. Pre-auth Type stays the default (CNP).',
      impact: 'A TPA MID with MyDebit / JCB card schemes, or Pre-auth Type CP, is not covered.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === TPA_CODE);
      test.skip(!host, `${TPA_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      // the portal's TPA scheme name (APH "TPA MyDebit", Fassbayar "TPA Test MyDebit": portals.config.ts)
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: host!.cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-018 / TC-FB-BP-CMP-018 (Tier R (Regression), area 3.3). Host Matrix HM-CIMB-01: Retail only, other types disabled on screen; card schemes CIMB VISA /
  // CIMB Mastercard (Kai Wen 1 Dec 2026). APH labels the provider "Cimb", Fassbayar "CIMB" (host profile).
  // Dry run 1 Dec 2026 (explore/scan/addCompanyUobTpaCimb.scan.ts): reached Review with this data. !! CREATES a company.
  test(
    'Add a CIMB company: Retail only (other payment types disabled)',
    testCase({ id: 'TC-COMP-504', module: 'Add a Company', priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === CIMB_CODE);
      test.skip(!host, `${CIMB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-APH-BP-CMP-027 / TC-FB-BP-CMP-027 (Tier F (Full), Positive): the same MID number under a different service
  // provider is accepted (uniqueness = MID + service provider). Kai Wen 2 Dec 2026: create once with the known MID
  // (existingMids.ts); each run uses the next provider the MID is not used with yet (sameMidOtherProviders).
  // Dry run 2 Dec (explore/scan/addCompanyMidStatus.scan.ts): under UOB the server answers "success" and Review opens;
  // under its own provider (Global Payment) "Duplicated. Not Available". !! CREATES a company.
  test(
    'Same MID number under a different service provider is accepted',
    testCase({ id: 'TC-COMP-507', module: 'Add a Company', priority: 'Low', screenshots: 'final', gaps: [{
      description: 'Each run uses up one provider for the known MID (UOB, CIMB, AmBank, Hong Leong, Maybank, in order); when all are used the test skips until a new known MID is set in existingMids.ts.',
      impact: 'After 5 runs the case is not re-tested without new test data.'
    }] }),
    async ({ loginPage, consolePage, addCompanyFormPage: form, companyDetailsPage, editCompanyPage }) => {
      const existing = existingMidFor(ENV_NAME);
      test.skip(!existing, `No existing MID recorded for ${ENV_NAME} in common/testdata/existingMids.ts`);
      test.setTimeout(600_000);
      await loginAs({ loginPage, consolePage });
      for (const p of sameMidOtherProviders.filter((x) => x.host !== existing!.hostCode)) {
        const host = hostsFor().find((h) => h.code === p.host);
        if (!host) continue;
        const data: NewHostCompany = { ...createCompanyForHost(host), mid: existing!.mid, cardSchemes: p.cardSchemes, paymentTypes: p.paymentTypes };
        const answer = await test.step(`MID ${existing!.mid} (registered under ${existing!.hostCode}) under ${host.name}: Submit`, async () => {
          await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
          await form.open();
          await form.fillCompany(data);
          return form.submitForAvailability();
        });
        if (answer === 'duplicate') {
          test.info().annotations.push({ type: 'info', description: `MID ${existing!.mid} already used with ${host.name} (an earlier run): next provider` });
          continue;
        }
        await test.step(`Accepted: Review shows MID ${existing!.mid} with ${host.name}; Confirm (creates the company)`, async () => {
          await form.verifyReview(data);
          await form.confirm();
        });
        await test.step('Listed Active; Company Details and Edit show the MID under the new provider', async () => {
          await form.verifyListedActiveWithAllMids(data);
          await companyDetailsPage.openForCompany(data.business.businessName);
          await companyDetailsPage.verifyMid(host, data);
          await companyDetailsPage.openEdit();
          await editCompanyPage.verifyMidRow(data, PORTAL_PROFILE.form.midRowExtraFields);
        });
        return;
      }
      test.skip(true, `MID ${existing!.mid} is already used with every provider in sameMidOtherProviders: set a new known MID in existingMids.ts`);
    }
  );

  // Baseline TC-APH-BP-CMP-028 / TC-FB-BP-CMP-028 (Tier F (Full), Positive): MID status Disable saves a disabled MID. The
  // two Hong Leong MIDs of TC-COMP-501 (Retail; Pre Auth + HLB MyDebit), MID 2 set to Disable. Dry run 2 Dec 2026: Review
  // shows "Status : Disabled" for it (Kai Wen 2 Dec: follow the portal; the sheet says "Status : Disable"). !! CREATES a company.
  test(
    'MID status Disable saves a disabled MID',
    testCase({ id: 'TC-COMP-508', module: 'Add a Company', priority: 'Low', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const host = hostsFor().find((h) => h.code === HLB_CODE);
      test.skip(!host, `${HLB_CODE} is not a host of ${ENV_NAME} (portals.config.ts)`);
      test.info().annotations.push({ type: 'finding', description: 'Sheet: Confirm page "Status : Disable"; the portal shows "Status : Disabled" (Kai Wen 2 Dec 2026: portal correct)' });
      const data = withExtraMid(
        { ...createCompanyForHost(host!), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] },
        { cardSchemes: ['HLB MyDebit'], paymentTypes: ['preAuth'], status: 'disable' }
      );
      const disabledMid = data.extraMids![0].mid;

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage }, async () => {
        await expect.soft(addCompanyFormPage.step2, `Review: MID ${data.mid} Status : Enabled`).toContainText(
          new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${data.mid}\\s*Service Provider\\s*:\\s*${host!.name}${OPTIONAL_DBA}\\s*Status\\s*:\\s*Enabled`));
        await expect.soft(addCompanyFormPage.step2, `Review: MID ${disabledMid} Status : Disabled`).toContainText(
          new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${disabledMid}\\s*Service Provider\\s*:\\s*${host!.name}${OPTIONAL_DBA}\\s*Status\\s*:\\s*Disabled`));
      });
      await test.step(`Company Details: MID ${data.mid} Active, MID ${disabledMid} disabled`, async () => {
        await companyDetailsPage.openForCompany(data.business.businessName);
        expect.soft(await companyDetailsPage.midStatus(data.mid), `MID ${data.mid} status`).toMatch(/^active$/i);
        const status = await companyDetailsPage.midStatus(disabledMid);
        test.info().annotations.push({ type: 'info', description: `Company Details shows MID ${disabledMid} "Status : ${status}"` });
        expect.soft(status, `MID ${disabledMid} shown disabled on Company Details`).toMatch(/disable|inactive/i);
      });
    }
  );

  // Baseline TC-APH-BP-CMP-101 / TC-FB-BP-CMP-101 (Tier R (Regression), Positive): one company with a MID on every host
  // of the Host Matrix (QA Lead 22 Nov: all-host company; can serve as the TD-06 all-host reference). 12 MIDs, each row
  // with its own host. Dry run 2 Dec 2026 (explore/scan/addCompanyAllHosts.scan.ts): all 12 reach Review, no messages;
  // Global Payment Retail and IPP may both have VISA + MasterCard (HM-GP-01). !! CREATES a company.
  test(
    'Create one company with a MID on every host',
    testCase({ id: 'TC-COMP-509', module: 'Add a Company', priority: 'Medium', screenshots: 'final', gaps: [{
      description: 'Global Payment IPP is added without a plan code / tenure (the APH form has no such fields on the MID row). Fasspay QR Host ticks 4 QR schemes (DuitNow, TnG, Boost, GrabPay), as TC-COMP-015.',
      impact: 'IPP plan set-up and the other QR schemes are not covered here.'
    }] }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      const need = ['ACS', 'AMB', 'HLB', 'MBB', 'GP', 'UOB', 'TPA', 'CIMB', 'FP'];
      const missing = need.filter((c) => !hostsFor().some((h) => h.code === c));
      test.skip(missing.length > 0, `Hosts not on ${ENV_NAME}: ${missing.join(', ')} (portals.config.ts)`);
      test.setTimeout(900_000);   // 12 MID rows
      const h = (code: string) => hostsFor().find((x) => x.code === code)!;
      let data: NewHostCompany = { ...createCompanyForHost(h('ACS')), cardSchemes: h('ACS').cardSchemes, paymentTypes: ['retail', 'qr'] };   // HM-ACS-01
      const add = (row: Parameters<typeof withExtraMid>[1]) => { data = withExtraMid(data, row); };
      add({ host: h('ACS'), cardSchemes: [], paymentTypes: ['member'] });                                                   // HM-ACS-02
      add({ host: h('AMB'), cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] });      // HM-AMB-01
      add({ host: h('HLB'), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] });                       // HM-HLB-01
      add({ host: h('MBB'), cardSchemes: MBB_RETAIL_SCHEMES, paymentTypes: ['retail'] });                                   // HM-MBB-01
      add({ host: h('MBB'), mid: tenDigitMid(data), midPattern: MAYBANK_AMEX_MID, cardSchemes: [MBB_AMEX_SCHEME], paymentTypes: ['amex'] });   // HM-MBB-02
      add({ host: h('GP'), cardSchemes: ['VISA', 'MasterCard'], paymentTypes: ['retail'] });                                // HM-GP-01 Retail
      const gpSecond = PORTAL_PROFILE.form.gpSecondMidCardSchemes;
      if (gpSecond) {
        test.info().annotations.push({ type: 'finding', description: `${PORTAL_PROFILE.name} offers VISA / MasterCard on one Global Payment MID only: the IPP MID uses ${gpSecond.join(' / ')}; Host Matrix HM-GP-01 says Retail and IPP may both have VISA + MasterCard (Kai Wen 4 Dec 2026: follow the portal)` });
      }
      add({ host: h('GP'), cardSchemes: gpSecond ?? ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });                     // HM-GP-01 IPP
      add({ host: h('UOB'), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] });                       // HM-UOB-01
      add({ host: h('TPA'), cardSchemes: h('TPA').cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] });             // HM-TPA-01 (TC-COMP-503), portal's TPA scheme name
      add({ host: h('CIMB'), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] });                    // HM-CIMB-01
      add({ host: h('FP'), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: FP_QR_SCHEMES });                  // HM-FP-01
      // Host Swing Priority must be unique in one form (APH: "Duplicate Host Swing Priority in form" at Submit, see TC-COMP-098):
      // first MID 1, extra MID rows 2, 3, ... (only Retail rows show the box; Edit Company Details checks each row's value)
      data = { ...data, hostSwingPriority: 1, extraMids: (data.extraMids ?? []).map((m, i) => ({ ...m, hostSwingPriority: i + 2 })) };

      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, h('ACS'), { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // ---------- Fassbayar sheet cases added 9 Dec 2026 (CMP-010, CMP-017, CMP-022): run only where the sheet links them ----------

  // Baseline TC-FB-BP-CMP-017 (Tier R, area 3.3, FassBayar only: OCBC is not an APH host). Host Matrix HM-OCBC-01: Retail,
  // card schemes OCBC VISA / OCBC Mastercard. !! CREATES a company.
  test(
    'Add an OCBC company: Retail only',
    testCase({ id: 'TC-COMP-099', module: 'Add a Company', priority: 'Medium', screenshots: 'final' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage, companyDetailsPage, editCompanyPage }) => {
      inThisSheet('TC-COMP-099');
      const host = hostsFor().find((h) => h.code === 'OCBC');
      test.skip(!host, `OCBC is not a host of ${ENV_NAME} (portals.config.ts)`);
      const data: NewHostCompany = { ...createCompanyForHost(host!), cardSchemes: ['OCBC VISA', 'OCBC Mastercard'], paymentTypes: ['retail'] };   // HM-OCBC-01
      await loginAs({ loginPage, consolePage });
      await test.step('Open All Companies > Add a Company', async () => {
        await homePage.openAllCompanies();
        await addCompanyFormPage.open();
      });
      await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
    }
  );

  // Baseline TC-FB-BP-CMP-010 (Tier R, area 3.3): the first MID row can be IPP or QR - QA Lead 22 Nov: neither portal enforces a
  // Retail primary MID, so both companies save with no "Primary MID must be Retail" message. Run 1: first row Maybank IPP only
  // (HM-MBB-03); Run 2: first row Aeon Credit QR only. Page script 9 Dec 2026 (midCompanySettings.js): "Primary MID must be a
  // retail MID only" is commented out, but "IPP cannot be a primary MID" (row 1 IPP without Retail) is ACTIVE.
  // Derrick 23 Dec 2026: only QR or Retail can be the FIRST MID. IPP as MID 1 is blocked ("IPP cannot be a primary MID" =
  // expected), even with a Retail MID after it; IPP as MID 2 works. Run 1a IPP only (blocked), 1b IPP + Retail (blocked),
  // 1c Retail + IPP (saves), Run 2 QR first (saves).
  // !! CREATES up to 2 companies (each run that the form accepts).
  test(
    'First MID row can be IPP or QR (no primary-Retail rule)',
    testCase({ id: 'TC-COMP-100', module: 'Add a Company', priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, addCompanyFormPage: form, companyDetailsPage }) => {
      inThisSheet('TC-COMP-100');
      test.setTimeout(15 * 60_000);
      const MBB = hostsFor().find((h) => h.code === MBB_CODE);
      const ACS = hostsFor().find((h) => h.code === ACS_CODE);
      test.skip(!MBB || !ACS, `Maybank / Aeon Credit not hosts of ${ENV_NAME}`);
      const PRIMARY = /Primary MID|IPP cannot be a primary/i;
      // data is built when its run starts: runs built in the same second share the time stamp in their names and MIDs
      const runs: { name: string; make: () => NewHostCompany; blocked?: boolean }[] = [
        { name: 'Run 1a: only MID = Maybank IPP (HM-MBB-03) - blocked "IPP cannot be a primary MID"', blocked: true, make: () => ({ ...createCompanyForHost(MBB!), cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['ipp'] }) },
        { name: 'Run 1b: MID 1 = Maybank IPP + MID 2 = Maybank Retail - blocked "IPP cannot be a primary MID"', blocked: true, make: () => withExtraMid({ ...createCompanyForHost(MBB!), cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['ipp'] }, { cardSchemes: ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'].filter((c) => MBB!.cardSchemes.includes(c)), paymentTypes: ['retail'] }) },
        { name: 'Run 1c: MID 1 = Maybank Retail + MID 2 = Maybank IPP (IPP not first: saves)', make: () => withExtraMid({ ...createCompanyForHost(MBB!), cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['retail'] }, { cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['ipp'] }) },
        { name: 'Run 2: first MID row = Aeon Credit QR only', make: () => ({ ...createCompanyForHost(ACS!), cardSchemes: [], paymentTypes: ['qr'] }) }
      ];
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      for (const spec of runs) {
        const run = { ...spec, data: spec.make() };
        await test.step(`${run.name} > Submit${run.blocked ? ': refused with "IPP cannot be a primary MID"' : ' > Confirm: the company saves, no primary-MID message'}`, async () => {
          await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
          await form.open();
          await form.fillCompany(run.data);
          if (run.data.extraMids?.length) await form.fillExtraMids(run.data);   // MID 2 row (fillCompany fills MID 1 only)
          await form.submitButton.scrollIntoViewIfNeeded();
          await form.submitButton.click();
          // the review slides in, or the form shows its messages (the availability check can take ~30 s)
          let review = false; let messages: string[] = [];
          for (let k = 0; k < 60 && !review; k++) {
            await form.page.waitForTimeout(1000);
            review = await form.confirmButton.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth + 1; }).catch(() => false);
            messages = await form.visibleMessages();
            if (k > 4 && messages.length) break;
          }
          const primary = messages.filter((m) => PRIMARY.test(m));
          if (run.blocked) {
            const ipp = messages.some((m) => /IPP cannot be a primary MID/i.test(m));
            const bad = [...(!ipp ? [`expected "IPP cannot be a primary MID", portal showed ${messages.length ? `"${messages.join('" / "')}"` : 'no message'}`] : []), ...(review ? ['Review & Confirm opened: IPP as the first MID should be blocked'] : [])];
            const shot = await markedScreenshot(form.page, { caption: `${run.name} > Submit: ${review ? 'Review & Confirm opened' : `refused - ${messages.join(' / ') || 'no message'}`} | page: Add a Company (${new URL(form.page.url()).pathname})`, failures: bad });
            if (shot) await test.info().attach(`screen: ${bad.length ? 'FAILED - ' : ''}${run.name} > Submit`, { body: shot, contentType: 'image/jpeg' });
            expect.soft(ipp, `${run.name}: "IPP cannot be a primary MID" shown`).toBe(true);
            expect.soft(review, `${run.name}: Review & Confirm does NOT open`).toBe(false);
            return;
          }
          const problems = [
            ...(primary.length ? [`expected no primary-MID rule (QA Lead 22 Nov), portal showed "${primary.join('", "')}" on MID row 1`] : []),
            ...(!review ? [`Review & Confirm did not open${messages.length ? ` (messages: ${messages.join(' / ')})` : ''}: the company cannot be saved`] : [])
          ];
          const body = await markedScreenshot(form.page, { caption: `${run.name} > Submit: ${review ? 'Review & Confirm opened' : `refused - ${messages.join(' / ') || 'no message'}`} | page: Add a Company (${new URL(form.page.url()).pathname})`, failures: problems });
          if (body) await test.info().attach(`screen: ${problems.length ? 'FAILED - ' : ''}${run.name} > Submit`, { body, contentType: 'image/jpeg' });
          expect.soft(primary, `${run.name}: no primary-MID message`).toEqual([]);
          expect.soft(review, `${run.name}: Review & Confirm opens (the company can be saved)`).toBe(true);
          if (!review) return;
          await form.confirm();
          await form.verifyListedActiveWithAllMids(run.data);
          await companyDetailsPage.openFor(run.data.mid);
          await companyDetailsPage.verifyMid(run.data.host, run.data);
          for (const extra of run.data.extraMids ?? []) await companyDetailsPage.verifyMid(extra.host ?? run.data.host, { ...run.data, ...extra });
          test.info().annotations.push({ type: 'info', description: `${run.name}: created ${run.data.business.businessName} (MID ${run.data.mid})` });
        });
      }
    }
  );

  // Baseline TC-FB-BP-CMP-022 (area 3.14 AEON360 / Superks): sheet Automation N - "Needs partner log access" (the INSERT /
  // UPDATE request sent to the Superks partner after create / edit). Listed for a tester, never run.
  test(
    'AEON360 MID is registered with the Superks partner after save',
    testCase({ id: 'TC-COMP-102', module: 'Add a Company', priority: 'Low' }),
    async () => {
      inThisSheet('TC-COMP-102');
      humanAction('sheet Automation N: create an AEON360 company, edit and save it again, then check the Superks partner request log (INSERT {action, mid, serviceProvider, merchantName = Business Name, status ACTIVE}; UPDATE with updated:true; a failed partner call still saves the company and lists the MID) - needs partner log access');
    }
  );

  // Baseline TC-FB-BP-CMP-020 (Tier S, area 3.14 AEON360 / Superks, HM-A360-01, feature 016): human action - not run by the
  // automation (Derrick 9 Dec 2026: cases needing human action are created but not run; listed in the Human Action table).
  test(
    'AEON360 MID: only Superks can be ticked; DBA, card scheme and CVM limit are hidden',
    testCase({ id: 'TC-COMP-104', module: 'Add a Company', priority: 'High' }),
    async () => {
      inThisSheet('TC-COMP-104');
      humanAction('Add a Company > MID row: Service Provider = AEON360. Check: every card and QR payment type stays visible but unticked and disabled; DBA, Card Scheme and CVM Limit are hidden; only Superks can be ticked. Tick Superks > Submit > Confirm: the company saves, and Company Details shows the MID with Payment Type Superks only, an empty DBA and no card brands (HM-A360-01)');
    }
  );
});
