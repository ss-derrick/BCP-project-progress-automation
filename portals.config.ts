// ==========================================================================
// THE config for System Portal automation (APH + Fassbayar, one codebase)
// ==========================================================================
// .env holds only what is personal or secret (ENV_NAME + each environment's
// URL, user, password). This file holds everything the team shares:
//   1. environments  -> which portal each environment is
//   2. portals       -> name, hosts and features of each portal
//   3. run settings  -> DEMO / MOBILE modes, timeouts, report labels
//
// Pick the environment for a run:
//   in .env:          ENV_NAME=UAT-APH
//   or per run:       $env:ENV_NAME='UAT-Fassbayar'; npx playwright test
// ==========================================================================
import * as path from 'node:path';
import type { HostProfile } from './common/hosts/types';
import {
  AeonCredit, HongLeongBank, AmBank, GlobalPayment, FasspayQrHost, Tpa, Uob, Maybank, Cimb,
  Ocbc, Aeon360, Ndps
} from './common/hosts';

try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
  // No .env file - fine; values come from the terminal or the defaults
}

// ==========================================
// 1. ENVIRONMENTS
// ==========================================
// Add one line per environment. Its .env block is named after it with "-"
// turned into "_": UAT-APH -> UAT_APH_URL / _USERNAME / _PASSWORD
export type Portal = 'aph' | 'fassbayar';

export const environments: Record<string, { portal: Portal }> = {
  'UAT-APH':       { portal: 'aph' },
  'UAT-FASSBAYAR': { portal: 'fassbayar' }
};

// ==========================================
// 2. PORTALS
// ==========================================
// hosts    = the Service Providers this portal's scenarios run against
// features = screens the portal has; a scenario needing one the portal
//            lacks is skipped with the reason (requireFeature in fixtures)
// Same host, something different on one portal (label, card schemes, payment
// types): the profile stays in common/hosts, only the difference is written here.
//   onPortal(Cimb, { name: 'CIMB' })  -> Cimb profile, shown as "CIMB" on this portal
const onPortal = (host: HostProfile, diff: Partial<HostProfile>): HostProfile => ({ ...host, ...diff });

// Form rules that differ per portal (the page's own regex_* values, scan of 18 Nov 2026).
// Test data builders read these instead of hard-coding a length.
export interface FormRules {
  nameLength: [number, number];       // Authoriser Name + User ID Prefix (regex_name)
  businessNameMax: number;            // Business Name / Short Name (regex_businessName)
  contactBody: RegExp;                // Authoriser contact number body (regex_contact_body)
  hostSwingPriorityRequired: boolean; // "Host Swing Priority" field in each MID row
  midRowExtraFields: string[];        // extra fields in a MID row, e.g. 'dba'
}

// Manage Credit Settlements > View Details (batch page) - differs per portal
// (read-only scan of 18 Nov 2026, by Derrick)
export interface CreditSettlementRules {
  showsRefundedTotal: boolean;        // "Total Refunded Amount" in the batch summary
  settleCreditButton: boolean;        // "Settle Credit" on a PENDING batch (never clicked by tests)
  batchFilters: string[];             // filter labels on Batch Details, in page order
  transactionStatuses: string[];      // Status filter options on Batch Details
}

// Administrator differences per portal (sheet + exploration 23 Nov 2026)
export interface AdministratorRules {
  cardBrandLimitColumn: string;      // Card Brand list column: APH "(MYR)", Fassbayar "(RM)"
  auditActionCount?: number;         // Audit Trail Action options incl. Select One (APH sheet: 117; FB sheet: "60+")
  // Audit Trail date range (ADM-019): true = a range beyond the limit must be refused with a message;
  // false = no limit by design (a long range simply lists the records). APH and Fassbayar: false (QA Lead, 24 Nov 2026).
  auditRangeLimited: boolean;
  // From each baseline workbook's Test Data sheet (QA Lead, 23 Nov 2026). '' = not given yet: the tests
  // then use the automation's own dummy users (qaautotest01 / 02). ADM_TEST_BANK_USER (.env) overrides.
  testBankUser: string;              // disposable user: edit / suspend / reinstate (ADM-004, 006)
  resetUser: string;                 // Reset Password target (ADM-009)
  loginTestUser: string;             // logged in as while suspended / reinstated (ADM-018); password: <ENV>_TEST_BANK_USER_PASSWORD
  testPlanCode: string;              // unused 3-digit IPP plan code, created / edited / deleted only by ADM-013
  testPlanProvider: string;          // its Service Provider host code where the form has one, as on the list ('' = first option)
}

// All Companies > Company Summary (baseline Field Registry SCR-CMP-S01, v1.1, 24 Nov 2026).
// The rest of the screen is the same on every portal (common/pages/CompanySummaryPage.ts).
export interface CompanySummaryRules {
  exportButtons: string[];           // buttons under the list (Fassbayar adds "Export SSO List", FR-CMP-S01-020)
  statuses: string[];                // Status filter options, in order (FR-CMP-S01-002; Fassbayar adds "Disabled")
}

// Manage Readers (explore/scan/readers.scan.ts 23 Nov 2026 + each workbook's Test Data sheet)
export interface ReaderRules {
  quicklinks: string[];              // left panel on Reader Summary
  detailsButtons: string[];          // Reader Details buttons of an Active reader (besides Suspend Reader)
  // TD-07 working company (Test Data sheet): test readers are registered on it (RDR-003 .. 016)
  workingCompany: string;            // business name
  workingMid: string;                // its MID ('' = looked up from All Companies by the name)
  // RDR-005 "company B": the test reader is moved to it. '' = not named yet -> the case asks for it
  secondMid: string;
}

// Company Details / Edit Company Details / Parent Company Summary / Add a Company empty submit
// (baseline CMP-045 / 060 / 079 / 031, Field Registry v1.1 + read-only scan 25 Nov 2026,
// explore/scan/companyScreens.scan.ts). What both portals share is in common/pages (CompanyDetailsPage,
// EditCompanyPage, ParentCompanySummaryPage); only the differences are here.
export interface CompanyScreenRules {
  // Company Details (APH SCR-CMP-S04, Fassbayar SCR-CMP-S12): labels / sections only this portal has
  detailsLabels: string[];
  detailsMidLabels: string[];        // labels of each MID block, besides "Merchant ID (MID) :" / "Status :" ...
  detailsToggles: string[];          // setting checkboxes by id (state is only read)
  detailsSelects: Record<string, string[]>;   // setting dropdowns by id -> options (sheet), in order
  detailsButtons: string[];          // buttons only this portal has
  limitCurrency: string;             // "MYR" / "RM" in front of the Transactions Limit values
  // Edit Company Details (APH SCR-CMP-S05, Fassbayar SCR-CMP-S15): fields only this portal has, id -> maxlength
  editFields: Record<string, number>;
  // Add a Company submitted empty (CMP-031): the messages the portal shows on step 1, in page order
  requiredErrors: string[];
  // Parent Company Summary (APH SCR-CMP-S19, Fassbayar SCR-CMP-S05)
  parentStatuses: string[];
  parentListMerchantType: boolean;  // true = the list's Merchant Type column is filled; false = blank (shown on View Details only)
  // Add a Company (CMP-007, TC-COMP-042): Field Registry rows where Kai Wen decided the PORTAL is right. Per Field ID,
  // the registry values that are replaced (e.g. default: '' = no default expected) and why (shown as a finding).
  registryDecisions: Record<string, { default?: string; options?: string; maxlength?: string; hint?: string; why: string }>;
}

// Home (/console): Quicklinks panel boxes and their links (explore/scan/home.scan.ts 24 Nov 2026 + the APH
// Field Registry FR-HOME-S01-001..024). heading = title of the page the link opens.
export interface HomeLink { text: string; href: string; heading: string }
export interface HomeRules {
  panels: { title: string; links: HomeLink[] }[];
  dailySnapshot: boolean;            // Daily Transaction Snapshot chart (Fassbayar sheet HOME-001/002); APH Home has none
  headerCases: boolean;              // header + Quicklinks panel, last login cases: only in the APH sheet (HOME-003, 005)
  quicklinkCase: boolean;            // each Quicklink opens the right page: APH HOME-004, Fassbayar HOME-003 (added 24 Nov)
  quicklinkId: string;               // its Automation ID, numbered in each sheet's Home order (APH 2nd case, Fassbayar 3rd)
}
const L = (text: string, href: string, heading: string): HomeLink => ({ text, href, heading });
const HOME_COMPANIES = [L('Company Summary', '/company', 'All Companies'), L('Add a Company', '/company/register', 'Add a Company'),
  L('Bulk Company Upload', '/company/bulkupload', 'Bulk Company Upload')];
const HOME_MOBILE = [L('Mobile User Summary', '/mobileUser', 'All Mobile Users'), L('Add a Mobile User', '/mobileUser/registerSearch', 'Add a Mobile User'),
  L('Terminal Summary', '/terminal', 'All Terminals'), L('Register New Terminal', '/terminal/register', 'Register New Terminal')];
const HOME_READERS = [L('Reader Summary', '/reader', 'All Readers'), L('Register New Readers', '/reader/register', 'Register New Readers')];
const HOME_TRANSACTIONS = [L('Transaction Summary', '/transaction', 'All Transactions'),
  L('Geofencing Bypassed Transaction Report', '/transaction/getBlankTransactionsReport', 'Geofencing Bypassed Transaction Report'),
  L('Reporting', '/transaction/billingReport', 'Reporting')];
const HOME_SETTLEMENTS = [L('Credit Settlement Summary', '/creditSettlement', 'All Credit Settlements'),
  L('Schedule Force Settlement', '/creditSettlement/searchCompany', 'Schedule Force Settlement')];
const HOME_ADMIN = [L('Manage Bank Users', '/admin', 'All Users'), L('Add a Bank User', '/admin/register', 'Add a Bank User'),
  L('System Error Log', '/admin/errorLog', 'System Error Log'), L('Audit Trail', '/admin/auditTrail', 'User Activities')];

// Login (AUTH) test users, from each workbook's Test Data sheet (TD-02, TD-03). Passwords only in .env:
//   <ENV>_LOCKOUT_USER_PASSWORD (TD-03) and <ENV>_VIEWER_PASSWORD (TD-02; falls back to <ENV>_TEST_BANK_USER_PASSWORD
//   when the Viewer is also the Administrator loginTestUser). No password -> the case says what is missing.
export interface AuthRules {
  lockoutUser: string;               // TD-03: lockout cases (AUTH-006, 007)
  viewerUser: string;                // TD-02: a role without Add a Bank User (AUTH-017 Access Denied)
  wrongPasswordUser: 'TD-01' | 'TD-03';  // AUTH-003 Test Data in this portal's sheet: TD-01 main user or TD-03 lockout user
}

// Manage Mobile Users (explore/scan/mobileUsers.scan.ts 26 Nov 2026 + each workbook's Test Data sheet)
export interface MobileUserRules {
  sheetCases: string[];              // MU case numbers in this portal's sheet (APH: no 009; Fassbayar: no 011, 020, 022)
  refCompany: { name: string; mid: string };   // TD-06 reference company: READ ONLY (lists, details, forms never saved)
  workCompany: { name: string; mid: string };  // TD-07 working company: the automation's own test mobile users
  quicklinks: string[];              // left panel
  failover: boolean;                 // Secondary Terminal (Failover-Capable) tables + Fassbayar Sync Status (APH, SSR-496)
  counterNo: boolean;                // Counter No field (Fassbayar)
  fasstap: boolean;                  // Enable Fasstap flag (Fassbayar)
  contactMandatoryOnEdit: boolean;   // Edit form shows a contact error when blank
}

// Cross-cutting, sheet module XCUT (both sheets, area 12.1 Listing behaviour). Listings that show rows WITHOUT a
// search (Transactions / Credit Settlements need one), 15 rows per page; screens reachable by URL only.
export interface CrossCuttingRules {
  listings: { name: string; path: string; grouped?: boolean }[];   // grouped: one entry spans several records (rows not counted)
  urlOnly: string[];
}

export interface PortalProfile {
  name: string;
  hosts: HostProfile[];
  form: FormRules;
  creditSettlement: CreditSettlementRules;
  administrator: AdministratorRules;
  readers: ReaderRules;
  companySummary: CompanySummaryRules;
  companyScreens: CompanyScreenRules;
  home: HomeRules;
  auth: AuthRules;
  mobileUsers: MobileUserRules;
  crossCutting: CrossCuttingRules;
  features: {
    sstTin: boolean;          // SST / TIN / bank / MCC / references / DBA fields on Add a Company
    logoUpload: boolean;      // Upload / Remove Company Logo
    bulkUpload: boolean;      // Bulk Company Upload (create / edit)
    // Administrator screens shown to the automation account (explore/scan/administrator.scan.ts, 23 Nov 2026)
    bankUsers: boolean;       // Manage Bank Users, Add a Bank User, suspend / reinstate, Reset Password
    cardBrandSettings: boolean;  // Card Brand Settings (contactless CVM limit)
    hostSettings: boolean;    // Host Settings (Host Downtime Check Period)
  };
}

export const portals: Record<Portal, PortalProfile> = {
  aph: {
    name: 'Aeon Payment Hub',
    // APH Service Providers = APH's dropdown (scan 18 Nov 2026)
    hosts: [AeonCredit, HongLeongBank, FasspayQrHost, AmBank, Tpa, GlobalPayment, Uob, Maybank, Cimb],
    form: {
      nameLength: [3, 20],
      businessNameMax: 25,
      contactBody: /^\d{7,8}$/,
      hostSwingPriorityRequired: true,
      midRowExtraFields: ['hostSwingPriority']
    },
    creditSettlement: {
      showsRefundedTotal: false,
      settleCreditButton: true,
      batchFilters: ['Terminal ID (TID)', 'Approval Code', 'Status', 'Amount', 'Date'],
      transactionStatuses: ['Approved', 'Reversed', 'Voided', 'Pending Signature', 'Settled', 'Refunded', 'Expired']
    },
    // TODO(confirm): logo / bulk upload not checked on APH yet
    features: { sstTin: false, logoUpload: false, bulkUpload: false, bankUsers: true, cardBrandSettings: true, hostSettings: true },
    // APH Test Data: TD-04 disposable user test_email (ADM-004, 006, 009); TD-02 for ADM-018 = qaautotest01
    // (QA Lead 23 Nov: "can use qaautotest01"; the automation's own user); TD-11 test plan code 789
    administrator: {
      cardBrandLimitColumn: 'Contactless CVM Limit (MYR)', auditActionCount: 117, auditRangeLimited: false,   // no limit: QA Lead 24 Nov
      testBankUser: 'test_email', resetUser: 'test_email', loginTestUser: 'qaautotest01',
      testPlanCode: '789', testPlanProvider: ''
    },
    companySummary: { exportButtons: ['Export to CSV'], statuses: ['Select One', 'Active', 'Suspended'] },
    // XCUT-001 / 004 (explore/scan/crossCutting.scan.ts, 1 Dec 2026)
    crossCutting: {
      listings: [
        { name: 'All Companies', path: '/company' }, { name: 'Parent Company Summary', path: '/company/parentCompanyListing' },
        { name: 'All Mobile Users', path: '/mobileUser' }, { name: 'All Terminals', path: '/terminal' },
        { name: 'All Readers', path: '/reader' }, { name: 'All Fasstap', path: '/fasstap/list' },
        { name: 'All Users (bank users)', path: '/admin' }, { name: 'System Error Log', path: '/admin/errorLog' },
        { name: 'User Activities (Audit Trail)', path: '/admin/auditTrail' }, { name: 'All Plan Code', path: '/admin/ippList' },
        { name: 'All Card Brand Settings', path: '/admin/getCardBrandList', grouped: true }
      ],
      // Screen Index screens in no menu / left panel / Home Quicklink (APH sheet XCUT-004 remarks, OQ-APH-09)
      urlOnly: ['/mobileUser/bulkupload', '/reader/replacement', '/reader/getReplacementReport', '/fasstap/list']
    },
    companyScreens: {
      // SCR-CMP-S04
      detailsLabels: ['Fassbayar Sync Status', 'Last Sync Date', 'Last Sync Status', 'Allow Terminal to Show QR Response String',
        'Enable Terminal QR Response', 'Enable Auto Print Receipt', 'Enable 1U Membership (OneCard/1PAY)', 'Enable FacePay'],
      // Card Scheme / Host Swing Priority (FR-CMP-S04-033 / 034) are shown on Edit Company Details only, not on
      // Company Details: Kai Wen confirmed the portal is correct (30 Nov 2026, CMP-045). Checked in TC-COMP-009 / 011.
      detailsMidLabels: [],
      detailsToggles: ['canSupportContactlessPayment', 'canOptInMccs', 'canSSOLoginCheckbox', 'canEnableTerminalQRResponse',
        'canEnablePrintReceipt', 'onecardMembershipCheckbox', 'facepayCheckbox', 'apiAuthenticationSettingCheckbox'],
      detailsSelects: { changeApplicationIdentifier: ['AEON Bayar', 'Fasspay Bayar'], changeQRScanType: ['Merchant Scan', 'Customer Scan'] },
      detailsButtons: ['View Sync History >>', 'Retrigger FassBayar Sync'],   // FR-CMP-S04-008 / 073 (073: OQ-APH-05)
      limitCurrency: 'MYR',
      editFields: { hostSwingPriority0: 2 },   // FR-CMP-S05-072
      // Scan 25 Nov 2026 (the sheet marks the MID-row fields Mandatory (*); Service Provider has a default)
      requiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Postcode', 'Please enter valid City', 'Please enter valid Name', 'Please enter valid Contact',
        'Please enter valid Email', 'Please enter valid User ID Prefix', 'Please enter valid MID', 'Invalid payment type'],
      parentStatuses: ['Select One', 'Active', 'Suspended'],   // FR-CMP-S19-004
      // APH list leaves Merchant Type blank; each parent's View Details shows it. Kai Wen 30 Nov 2026: portal correct (CMP-079)
      parentListMerchantType: false,
      registryDecisions: {
        // Kai Wen 1 Dec 2026: portal correct. Service Provider defaults to Aeon Credit; no card scheme is pre-selected
        'FR-CMP-S02-005': { default: '', why: 'the sheet says default "VISA"; Kai Wen 1 Dec 2026: the portal is correct (Service Provider Aeon Credit, no card scheme pre-selected)' }
      }
    },
    auth: { lockoutUser: 'test180', viewerUser: 'qaautotest01', wrongPasswordUser: 'TD-03' },   // APH Test Data TD-03 / TD-02
    mobileUsers: {
      sheetCases: ['001', '002', '003', '004', '005', '006', '007', '008', '010', '011', '012', '013', '014', '015', '016', '017', '018', '019', '020', '021', '022', '023', '024', '025', '026', '027', '028', '029'],
      refCompany: { name: 'onn parent company', mid: '048800001853662' },      // Test Data TD-06 (read only)
      workCompany: { name: 'testcreate888', mid: '202610011060002' },           // Test Data TD-07
      quicklinks: ['Mobile User Summary', 'Add a Mobile User', 'Terminal Summary', 'Register New Terminal'],
      failover: true, counterNo: false, fasstap: false, contactMandatoryOnEdit: true
    },
    home: {
      dailySnapshot: false, headerCases: true, quicklinkCase: true, quicklinkId: 'TC-HOME-002',   // APH sheet: HOME-003..005
      panels: [
        { title: 'All Companies', links: HOME_COMPANIES },
        { title: 'Manage Mobile Users', links: HOME_MOBILE },
        { title: 'Manage Readers', links: HOME_READERS },
        { title: 'Manage Transactions', links: HOME_TRANSACTIONS },
        { title: 'Manage Credit Settlements', links: HOME_SETTLEMENTS },
        { title: 'Administrator', links: HOME_ADMIN }
      ]
    },
    readers: {
      quicklinks: ['Reader Summary', 'Register New Readers'],
      detailsButtons: ['View Company Details', 'Status History >>', 'View Sync History >>', 'Retrigger Fassbayar Sync'],
      workingCompany: 'testcreate888', workingMid: '202610011060002',   // Test Data TD-07 (ACS)
      secondMid: ''                                                      // not named in Test Data yet (RDR-005 asks)
    }
  },
  fassbayar: {
    name: 'Fassbayar',
    // Fassbayar Service Providers = Fassbayar's dropdown (scan 18 Nov 2026):
    // APH's 9 + OCBC, AEON360, NDPS. Differences from the APH profiles:
    hosts: [
      AeonCredit,
      onPortal(HongLeongBank, { paymentTypes: ['retail', 'ipp', 'myDebit', 'preAuth'] }),
      onPortal(FasspayQrHost, { paymentTypes: ['fasspayWallet', 'duitNowQRStatic'] }),
      onPortal(AmBank, { autoTicked: ['retail', 'myDebit'] }),
      Tpa,
      onPortal(GlobalPayment, { cardSchemes: ['VISA', 'MasterCard', 'HSBC VISA', 'HSBC Mastercard'] }),
      Ocbc,
      onPortal(Maybank, { paymentTypes: ['retail', 'ipp', 'amex'] }),
      Uob,
      onPortal(Cimb, { name: 'CIMB', paymentTypes: ['retail', 'ipp'] }),
      Aeon360,
      Ndps
    ],
    form: {
      nameLength: [2, 50],
      businessNameMax: 50,
      contactBody: /^\d{0,12}$/,
      hostSwingPriorityRequired: false,
      midRowExtraFields: ['dba']
    },
    creditSettlement: {
      showsRefundedTotal: true,
      // Same as APH: a pending batch offers "Settle Credit" (confirmed by QA team, 19 Nov 2026;
      // seen on batch 000009). Was false in Derrick's version.
      settleCreditButton: true,
      batchFilters: ['Terminal ID (TID)', 'Status', 'Date'],
      transactionStatuses: ['Approved', 'Reversed', 'Voided', 'Pending Signature', 'Settled', 'Expired']
    },
    // Administrator for automationfb (exploration 23 Nov 2026): bank users + card brands yes, no Host Settings (404)
    features: { sstTin: true, logoUpload: true, bulkUpload: true, bankUsers: true, cardBrandSettings: true, hostSettings: false },
    // Fassbayar Test Data: TD-01 disposable user hGtkMDzs (suspend / reinstate, ADM-018); no reset user
    // given; TD-05 test plan code 789 (Maybank)
    administrator: {
      cardBrandLimitColumn: 'Contactless CVM Limit (RM)', auditActionCount: undefined, auditRangeLimited: false,  // no limit: QA Lead 24 Nov
      testBankUser: 'hGtkMDzs', resetUser: '', loginTestUser: 'hGtkMDzs',
      testPlanCode: '789', testPlanProvider: 'MBB'   // MBB = Maybank (list shows the host code)
    },
    // Status: "Disabled" confirmed on the Fassbayar portal (Kai Wen, sheet FR-CMP-S01-002 updated 24 Nov 14:03)
    companySummary: { exportButtons: ['Export SSO List', 'Export to CSV'], statuses: ['Select One', 'Active', 'Suspended', 'Disabled'] },
    // XCUT-001 / 004 (explore/scan/crossCutting.scan.ts, 1 Dec 2026). Terminal Summary opened "Internal Error" that day.
    crossCutting: {
      listings: [
        { name: 'All Companies', path: '/company' }, { name: 'Parent Company Summary', path: '/company/parentCompanyListing' },
        { name: 'All Mobile Users', path: '/mobileUser' }, { name: 'All Terminals', path: '/terminal' },
        { name: 'All Readers', path: '/reader' }, { name: 'All Fasstap (Fasstap Summary)', path: '/fasstap/list' },
        { name: 'All Users (bank users)', path: '/admin' }, { name: 'System Error Log', path: '/admin/errorLog' },
        { name: 'User Activities (Audit Trail)', path: '/admin/auditTrail' }, { name: 'All Plan Code', path: '/admin/ippList' },
        { name: 'All Card Brand Settings', path: '/admin/getCardBrandList', grouped: true }
      ],
      // Fassbayar: Replace Readers, Replacement Report and Fasstap Summary are Home Quicklinks; Bulk Mobile User Upload not seen
      urlOnly: ['/mobileUser/bulkupload']
    },
    companyScreens: {
      // SCR-CMP-S12
      detailsLabels: ['Sales and Services Tax (SST)', 'Tax Identification Number (TIN)', 'Bank Details', 'Business Bank Name',
        'Business Bank Account No.', 'Business Bank Account Holder Name', 'Merchant Category Code (MCC)', 'Special Fields',
        'Reference 1', 'Reference 2', 'Reference 3', 'Reference 4', 'Reference 5', 'Bill Payment Settings', 'Enable Bill Payment',
        'Bypass Login Level 2', 'Enable Bypass Void', 'Enable Bypass Confirm Void', 'Enable Bypass Settlement', 'Fasstap Settings',
        'Rental Per MUID (RM)', 'Remark', 'Enable Print Receipt', 'Enable Skip Receipt', 'Disable Signature'],
      detailsMidLabels: ['DBA :', 'Card Scheme :'],   // FR-CMP-S12-034 / 038
      detailsToggles: ['canSupportContactlessPayment', 'canOptInMccs', 'canEnableBillPayment', 'canDisableBypassLoginVoid',
        'canDisableBypassConfirmVoid', 'canDisableBypassLoginSettlement', 'canSSOLoginCheckbox', 'canEnablePrintReceipt',
        'canEnableSkipReceipt', 'canDisableSignature', 'apiAuthenticationSettingCheckbox'],
      detailsSelects: { changeApplicationIdentifier: ['Fasspay Bayar', 'NTech', 'Aeon360'], changeQRScanType: ['Merchant Scan', 'Customer Scan'] },
      detailsButtons: ['Edit Fasstap Setting'],   // FR-CMP-S12-053
      limitCurrency: 'RM',
      // FR-CMP-S15-010 .. 030
      editFields: { businessSST: 50, businessTIN: 50, businessBankAccountNo: 50, businessBankAccountHolderName: 50,
        specialField1Value: 100, specialField2Value: 100, specialField3Value: 100, specialField4Value: 100, specialField5Value: 100, dba0: 25 },
      // Scan 25 Nov 2026. The sheet's CMP-031 list (FR-CMP-S02-001, 004, 005, 006, 053, 055, 060, 061, 063, 065 .. 068) says
      // "confirm the full set on first run": this is what the portal flags (no BRN / Business Contact / Card Scheme message;
      // Service Provider has a default); Short Name, Address, User ID Prefix and payment type are flagged too.
      requiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Postcode', 'Please enter valid City', 'Please enter valid Name', 'Please enter valid Contact',
        'Please enter valid Email', 'Please enter valid User ID Prefix', 'Please enter valid MID', 'Please enter valid DBA', 'Invalid payment type'],
      parentStatuses: ['Select One', 'Active', 'Suspended', 'Disabled'],   // FR-CMP-S05-002
      parentListMerchantType: true,   // Fassbayar list shows Master / HQ Merchant (25 Nov run)
      registryDecisions: {}
    },
    auth: { lockoutUser: 'ZifvhxMD', viewerUser: 'ICynadCm', wrongPasswordUser: 'TD-01' },      // Fassbayar Test Data TD-03 / TD-02
    mobileUsers: {
      sheetCases: ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010', '012', '013', '014', '015', '016', '017', '018', '019', '021', '023', '024', '025', '026', '027', '028', '029'],
      refCompany: { name: 'SS FP TEST', mid: '201805230000001' },               // Test Data TD-06 (read only)
      workCompany: { name: 'TEST COMPANY AUTOMATION 1', mid: '098821328347823' },  // Test Data TD-07 (no Available TID on 26 Nov)
      quicklinks: ['Mobile User Summary', 'Add a Mobile User', 'Terminal Summary', 'Register New Terminal'],
      failover: false, counterNo: true, fasstap: true, contactMandatoryOnEdit: false
    },
    home: {
      dailySnapshot: true, headerCases: false, quicklinkCase: true, quicklinkId: 'TC-HOME-006',   // Fassbayar sheet: HOME-001..003
      panels: [
        { title: 'All Companies', links: [...HOME_COMPANIES,
          L('Parent Company Summary', '/company/parentCompanyListing', 'All Parent Companies'),
          L('Add a Parent Company', '/company/registerMasterMerchant', 'Add a Parent Company'),
          L('Upload Company Logo', '/company/uploadCompanyLogo', 'Upload Company Logo'),
          L('Remove Company Logo', '/company/removeCompanyLogo', 'Remove Company Logo')] },
        { title: 'Manage Mobile Users', links: HOME_MOBILE },
        { title: 'Manage Readers', links: [...HOME_READERS,
          L('Readers Replacement Report', '/reader/getReplacementReport', 'Readers Replacement Report'),
          L('Replace Readers', '/reader/replacement', 'Replace Readers'),
          L('Fasstap Summary', '/fasstap', 'All Fasstap')] },
        { title: 'Manage Transactions', links: [...HOME_TRANSACTIONS, L('Bill Payment Report', '/transaction/billPaymentBatchList', 'Bill Payment Report')] },
        { title: 'Manage Credit Settlements', links: HOME_SETTLEMENTS },
        { title: 'Administrator', links: HOME_ADMIN }
      ]
    },
    readers: {
      quicklinks: ['Reader Summary', 'Register New Readers', 'Readers Replacement Report', 'Replace Readers', 'Fasstap Summary'],
      detailsButtons: ['View Company Details', 'Status History >>'],
      workingCompany: 'TEST COMPANY AUTOMATION 1', workingMid: '',       // Test Data TD-07
      secondMid: ''                                                      // not named in Test Data yet (RDR-005 asks)
    }
  }
};

// ==========================================
// THIS RUN
// ==========================================
export const ENV_NAME = process.env.ENV_NAME ?? 'UAT-APH';

const envEntry = Object.entries(environments)
  .find(([name]) => name.toUpperCase() === ENV_NAME.toUpperCase())?.[1];

export const PORTAL: Portal =
  (process.env.PORTAL as Portal | undefined)
  ?? envEntry?.portal
  ?? (/FASSBAYAR/i.test(ENV_NAME) ? 'fassbayar' : 'aph');

export const PORTAL_PROFILE = portals[PORTAL];

// Hosts the scenarios of this run should cover
export const hostsFor = (portal: Portal = PORTAL): HostProfile[] => portals[portal].hosts;

const ENV_KEY = ENV_NAME.toUpperCase().replace(/[^A-Z0-9]/g, '_');
const envValue = (name: string): string | undefined => process.env[`${ENV_KEY}_${name}`];

// Portal address. BASE_URL (if set) wins over the environment's own URL.
export const BASE_URL =
  process.env.BASE_URL ?? envValue('URL') ?? 'https://10.0.1.30:35190';

// Both portals use a self-signed HTTPS certificate on an IP address
export const IGNORE_HTTPS_ERRORS =
  (process.env.IGNORE_HTTPS_ERRORS ?? 'true') === 'true';

// Login page path (same on both portals)
export const LOGIN_PATH = '/auth/login';

// Login account of the chosen environment, from .env (<ENV>_USERNAME /
// <ENV>_PASSWORD). Never write a password in this file. APP_USERNAME /
// APP_USER / APP_PASSWORD (if set) win, e.g. for one run.
export const Credentials = {
  username: process.env.APP_USERNAME ?? process.env.APP_USER ?? envValue('USERNAME') ?? '',
  password: process.env.APP_PASSWORD ?? envValue('PASSWORD') ?? ''
} as const;

// The Fassbayar team's explore scripts read APP_USER / APP_PASSWORD /
// BASE_URL straight from the environment: fill them from this run's environment.
process.env.BASE_URL ??= BASE_URL;
process.env.APP_USER ??= Credentials.username;
process.env.APP_PASSWORD ??= Credentials.password;

// Password of the disposable test bank user (Administrator TC-ADM-018 logs in as it), per environment:
// <ENV>_TEST_BANK_USER_PASSWORD in .env. Set once by hand from the user's activation email.
export const TEST_BANK_USER_PASSWORD = envValue('TEST_BANK_USER_PASSWORD') ?? '';

// Login (AUTH) test users' passwords (see AuthRules): <ENV>_LOCKOUT_USER_PASSWORD, <ENV>_VIEWER_PASSWORD
export const LOCKOUT_USER_PASSWORD = envValue('LOCKOUT_USER_PASSWORD') ?? '';
export const VIEWER_PASSWORD = envValue('VIEWER_PASSWORD') ??
  (PORTAL_PROFILE.auth.viewerUser === PORTAL_PROFILE.administrator.loginTestUser ? TEST_BANK_USER_PASSWORD : '');

// Optional: real mailbox for authoriser emails (Fassbayar builders use a
// unique "+alias" of it). Not set = random @example.com address.
export const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL ?? '';

// ==========================================
// 3. RUN SETTINGS
// ==========================================
// DEMO mode = headed, slow, watchable. FAST mode = headless, no waits.
// Default: DEMO locally, FAST on CI.   Fast locally: $env:DEMO='false'
export const DEMO_MODE =
  process.env.DEMO !== undefined ? process.env.DEMO === 'true' : !process.env.CI;

// MOBILE mode = phone-sized screen.   $env:MOBILE='true' (MOBILE_DEVICE='iPhone 14')
export const MOBILE_MODE = process.env.MOBILE === 'true';
export const MOBILE_DEVICE = process.env.MOBILE_DEVICE ?? 'Pixel 7';

// Report header
export const PROJECT_NAME = process.env.PROJECT_NAME ?? 'System Portal Automation';
export const SYSTEM_LABEL =
  process.env.SYSTEM_LABEL ?? `${ENV_NAME} - ${PORTAL_PROFILE.name} (${BASE_URL})`;
export const REPORT_TIMEZONE = process.env.REPORT_TIMEZONE ?? 'Asia/Kuala_Lumpur';
export const REPORT_TIMEZONE_SHORT = process.env.REPORT_TIMEZONE_SHORT ?? 'KL';

// Test case ID prefix of the shared login test (TC-APH-001)
export const TEST_ID_PREFIX = process.env.TEST_ID_PREFIX ?? 'TC-APH';

// Text a firewall shows when it blocks automation: a failed test showing it
// is reported as "blocked-env", not a product defect. Empty = check off.
export const BLOCKED_PAGE_TEXT = process.env.BLOCKED_PAGE_TEXT ?? 'Web Page Blocked!';

// Normal desktop user agent for headless runs (some firewalls block "HeadlessChrome")
export const HEADLESS_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0';

export const Timeouts = {
  test: 240_000,          // one full test (Add a Company forms are long)
  expect: 10_000,         // each expect()
  pageLoad: 60_000,       // navigation / form post
  action: 15_000,         // one click / fill
  redirect: 75_000        // automatic redirects
} as const;

// Values that only apply in DEMO mode (0 = disabled)
export const Demo = {
  slowMo: DEMO_MODE ? 500 : 0,
  typingDelay: DEMO_MODE ? 50 : 0,
  stepPause: DEMO_MODE ? 1000 : 0,
  viewPage: DEMO_MODE ? 5_000 : 0
} as const;
