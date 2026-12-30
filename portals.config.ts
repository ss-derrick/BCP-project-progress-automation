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
import { APH_AUDIT_ACTIONS } from './common/testdata/auditActions';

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

// browser = which browser this environment's tests run in (edge | chrome | chromium | firefox | webkit).
//   BROWSER=<name> (terminal) or <ENV>_BROWSER in .env wins for one run. CI: edge / chrome -> bundled Chromium.
export type BrowserName = 'edge' | 'chrome' | 'chromium' | 'firefox' | 'webkit';

// app = which product of the portal: 'system' (System Portal, the default) or 'merchant' (Merchant Portal, 23 Dec 2026:
//   only FassBayar has one). A Merchant Portal environment runs merchantPortal/tests only (playwright.config.ts).
export type App = 'system' | 'merchant';

export const environments: Record<string, { portal: Portal; app?: App; browser?: BrowserName }> = {
  'UAT-APH':          { portal: 'aph',       browser: 'edge' },
  'UAT-FASSBAYAR':    { portal: 'fassbayar', browser: 'firefox' },
  'UAT-FASSBAYAR-MP': { portal: 'fassbayar', app: 'merchant', browser: 'edge' }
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
  // Card schemes of a SECOND Global Payment MID (IPP) when the first GP MID (Retail) already has VISA + MasterCard.
  // Not set = the same VISA + MasterCard (Host Matrix HM-GP-01, APH). Fassbayar offers them on one GP MID only
  // (4 Dec 2026, TC-COMP-509; Kai Wen: follow the portal, remark).
  gpSecondMidCardSchemes?: string[];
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
  // Audit Trail Action options incl. Select One, as in the sheet's Option Lists (OPT_AUDIT_ACTION).
  // APH sheet: 117 listed; FB sheet: "60+" only, so undefined = count and names not checked.
  auditActions?: string[];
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
  // All Plan Code search box placeholder (TC-ADM-026). Both sheets' Field Registry say "xxx"; Fassbayar now shows
  // "Plan Code" and that is correct (Derrick, 18 Dec 2026); APH still shows "xxx".
  planCodeSearchPlaceholder: string;
}

// All Companies > Company Summary (baseline Field Registry SCR-CMP-S01, v1.1, 24 Nov 2026).
// The rest of the screen is the same on every portal (common/pages/CompanySummaryPage.ts).
export interface CompanySummaryRules {
  exportButtons: string[];           // buttons under the list (Fassbayar adds "Export SSO List", FR-CMP-S01-020)
  statuses: string[];                // Status filter options, in order (FR-CMP-S01-002; Fassbayar adds "Disabled")
  csvInjectionCheck?: boolean;       // CMP-006: CSV cells starting with = + - @ must be neutralised (FB sheet remark: =HYPERLINK business name)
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
  // RDR-004 (TC-RDR-004): the message this portal shows when a .xlsx is uploaded, where it differs from the sheet's
  // "Please upload a valid CSV" (the file is still refused: nothing read). Unset = the sheet's message.
  notCsvError?: string;
}

// Company Details / Edit Company Details / Parent Company Summary / Add a Company empty submit
// (baseline CMP-045 / 060 / 079 / 031, Field Registry v1.1 + read-only scan 25 Nov 2026,
// explore/scan/companyScreens.scan.ts). What both portals share is in common/pages (CompanyDetailsPage,
// EditCompanyPage, ParentCompanySummaryPage); only the differences are here.
// Company Details setting toggles (CMP-046): checkbox id + the confirmation pop-up text of each direction, from the
// portal's own Field Registry SCR-CMP-S18 (wording kept as the sheet has it, e.g. "will be enable").
// inverted = the box says "Disable ...": ticking it DISABLES the feature, so an unticked box opens the "disable" pop-up.
export interface DetailsToggleRule { id: string; label: string; enable: string; disable: string; inverted?: boolean }
export interface CompanyDetailsCaseRules {
  toggles: DetailsToggleRule[];
  humanActionCases: string[];   // baseline CMP numbers the sheet marks human action (device / terminal: TD-19)
}

// Add a Company > settings (baseline CMP-041 .. 044), from each portal's sheet + explore/scan/addCompanySettings.scan.ts (1 Dec 2026).
// tick: form checkbox id -> how Company Details shows it: a toggle id there, or 'fasstapPin' (Edit Fasstap Setting pop-up)
export interface CompanySettingRule { form: string; label: string; details: string }
// Bulk Company Upload (baseline CMP-072 .. 078, TD-14), from each portal's sheet + explore/scan/bulkUpload.scan.ts (2 Dec 2026).
// Rows are built from the portal's own template (common/testdata/bulkCompanyCsv.ts).
export interface BulkHostRule { code: string; midHeader: string; cardSchemes: string }
// invalid row: header '@mid' = the host's MID column; value '@td06' = the reference company's business name
export interface BulkInvalidRule { label: string; header: string; value: string }
export interface BulkUploadRules {
  validHosts: BulkHostRule[];        // CMP-073: one company row per host
  cimbHost?: BulkHostRule;           // APH CMP-075: Retail-only CIMB
  invalid: BulkInvalidRule[];        // CMP-074: the sheet's bad rows
  edit: boolean;                     // Fassbayar: Bulk Company Upload (Edit), CMP-077 / 078
  // CMP-073 / 075 (TC-COMP-074, 076): minutes to keep searching All Companies for the uploaded companies (checked every
  // minute, stops as soon as they are listed). Unset = checked once right after the upload.
  createdWaitMinutes?: number;
  // Template columns (trimmed header) whose sample value must be replaced in every row: the template's sample holds a
  // list of the allowed values ("AFFIN;AGRO;..."), which the server rejects as one value.
  fixedValues?: Record<string, string>;
  // The page only says the file was received; the row checks run in the background and their result (with each bad
  // row's reason) is emailed to the uploader. Then CMP-074 checks on screen only that nothing was created.
  resultByEmail?: boolean;
  // With resultByEmail, CMP-074 (TC-COMP-075): minutes to keep checking that the rejected file's valid row is NOT
  // created (it must wait the whole time). Unset = createdWaitMinutes.
  rejectedWaitMinutes?: number;
  // With resultByEmail: what the last result email showed that the screen cannot (report Notes "Finding: ...")
  resultEmailFinding?: string;
}

// Edit Company Details (baseline CMP-061, 062, 063, 103), from each portal's sheet + explore/scan/editCompany.scan.ts (2 Dec 2026)
export interface EditMandatoryField { name: string; label: string; error: string }
export interface EditCaseRules {
  update: Record<string, string>;        // CMP-061: field name -> new value on TD-07 (restored after)
  updateLabels: Record<string, string>;  // review label expected for a changed field (sheet wording)
  mandatory: EditMandatoryField[];       // CMP-103: Field IDs of the sheet -> field + its error element
  newMidHost: string;                    // CMP-062: host of the MID added on edit (sheet: 15-digit UOB MID)
  referenceCheck: boolean;               // CMP-063: Reference 1 with '<' (Fassbayar only)
  // A field the portal now requires but the edited company (TD-07) has blank: filled with this valid value when the
  // Edit form opens, so Submit is not refused for a field the test does not change (Fassbayar, 23 Dec 2026)
  fillIfBlank?: Record<string, string>;
  // CMP-103: fields whose blank-error shows only on a second Submit, once the other mandatory fields are filled
  secondRound?: string[];
  // CMP-103: fields whose error stays while typing the value back and clears on Submit (the review then opens)
  clearOnSubmit?: string[];
}

export interface CompanySettingsRules {
  host: string;                      // host code of the company created (Test Data / Host Matrix)
  paymentTypes: string[];            // MID row 1 payment types (APH: QR, so FacePay can be ticked)
  tick: CompanySettingRule[];
  defaultOn: CompanySettingRule[];   // ticked by default and kept (contactless)
  unattended: { default: string; pick: string };
  applicationIdentifier: { default: string; pick: string };
  qrType: { default: string; pick: string };
  facepayNeedsQr: boolean;           // CMP-043 (APH only)
}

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
  // Link Companies (CMP-120 search case): true = the page is hidden on this portal (not in the Quicklinks), the case is
  // not run. Kai Wen 18 Dec 2026: hidden on APH
  linkCompaniesHidden: boolean;
  // Edit Parent Company (CMP-081): what the portal does with a 9-digit authoriser contact (the box allows 12 there).
  // Dry run 2 Dec 2026: APH refuses it, Fassbayar accepts it; Kai Wen 2 Dec: follow the portal, remark on Fassbayar.
  // stopsAt8 (APH, 29 Dec 2026): the box keeps only 8 digits, so Review opens with 8 (as on Add a Parent Company).
  parentEditContact9: 'refused' | 'accepted' | 'stopsAt8';
  // Edit Parent Company (CMP-081): City 16 characters. Dry run 2 Dec 2026: accepted on both portals (Add refuses it).
  // APH 29 Dec 2026 (full run + rerun): refused "Please enter valid City" = City 15 as on Add (QA Lead 19/22 Nov). Not set = accepted.
  parentEditCity16?: 'refused' | 'accepted';
  // Parent Company Details (CMP-082): Field Registry labels this portal does not show. Kai Wen 2 Dec 2026: follow the
  // portal, reported as a finding.
  parentDetailsNotShown: string[];
  // Parent company field validation (CMP-107 .. 109, dry run 3 Dec 2026): the portal's Field Registry screens, the Field
  // IDs CMP-108 lists as mandatory, and the messages the portal shows on an empty Submit (Kai Wen 3 Dec: follow the
  // portal, the differences from the Field IDs are a finding)
  parentScreens: { summary: string; add: string; edit: string; suspend: string; reinstate: string };
  // CMP-111 (Edit Parent Company, dry run 3 Dec 2026): the sheet's mandatory Field IDs and what the portal flags
  parentEditMandatoryFieldIds: string[];
  parentEditRequiredErrors: string[];
  parentMandatoryFieldIds: string[];
  parentRequiredErrors: string[];
  // Add a Company (CMP-007, TC-COMP-042): Field Registry rows where Kai Wen decided the PORTAL is right. Per Field ID,
  // the registry values that are replaced (e.g. default: '' = no default expected) and why (shown as a finding).
  registryDecisions: Record<string, { default?: string; options?: string; maxlength?: string; hint?: string; why: string }>;
  // Parent company forms (TC-COMP-516 / 518): per field id, the Validation Rule's max length the PORTAL follows instead of
  // the workbook's (Kai Wen's decision); the value is judged with that max and noted as "Portal correct (decision)"
  ruleDecisions?: Record<string, { max: number; why: string }>;
  // Suspend / Reinstate Authoriser (CMP-095, TC-COMP-038): set where the developers decided the authoriser's Suspended /
  // Reinstate rows are NOT checked in the company's Status History on this portal (why = shown as a finding).
  // Unset = checked (a row with the run's remarks must appear).
  authoriserHistoryIgnored?: string;
  // Edit Mobile App Settings (CMP-106, TC-COMP-027): the message this portal shows when a .js without the required method
  // is submitted, where it differs from the sheet's "Required method not found in Javascript file" (the file is still
  // blocked: no Review & Confirm). Unset = the sheet's message.
  mobileAppJsMethodError?: string;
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
// Manage Mobile Users > Terminal Summary (All Terminals, /terminal; baseline TRM-001 / 002, both sheets SCR-TRM-S01).
// Kai Wen 9 Dec 2026, from the dry run explore/scan/terminals.scan.ts. Columns differ: APH adds Fassbayar Sync History.
export interface TerminalRules {
  screen: string;                    // Field Registry screen ID
  statuses: string[];                // Status filter options (sheet: Select One / Active / Available / Deleted)
  columns: string[];                 // listing columns, in order
  syncHistory: boolean;              // "Fassbayar Sync History" column with "View Sync History >>" (APH, SSR-496)
  // Register New Terminal CSV (TRM-003 .. 036, scan 10 Dec 2026, explore/scan/terminalRegister.scan.ts)
  register: {
    header: string[];                // columns of the portal's template, in order (a row's values are written by name)
    defaults: Record<string, string>;// value of a column a row leaves out (APH LEVEL = Primary: required since SSR-496)
    sheetHeader: string;             // the template header TRM-003 expects (the sheet's, or the portal's where it is agreed correct)
    types: Record<string, string>;   // TIDTYPE spelling of the portal's template (Pre Auth / PreAuth ...)
    expect: Record<string, RegExp>;  // this sheet's expected row messages, by rule (TRM-005 .. 035)
  };
}

export interface MobileUserRules {
  sheetCases: string[];              // MU case numbers in this portal's sheet (APH: no 009; Fassbayar: no 011, 020, 022)
  refCompany: { name: string; mid: string };   // TD-06 reference company: READ ONLY (lists, details, forms never saved)
  workCompany: { name: string; mid: string };  // TD-07 working company: the automation's own test mobile users
  quicklinks: string[];              // left panel
  failover: boolean;                 // Secondary Terminal (Failover-Capable) tables + Fassbayar Sync Status (APH, SSR-496)
  counterNo: boolean;                // Counter No field (Fassbayar)
  fasstap: boolean;                  // Enable Fasstap flag (Fassbayar)
  contactMandatoryOnEdit: boolean;   // Edit form shows a contact error when blank
  // Status History >> order. Sheet: newest first. APH (Kai Wen 28 Dec 2026): oldest first, each new action added at the
  // bottom (mobile user itemid=74). Not set = newest first.
  statusHistoryOldestFirst?: boolean;
}

// Add a Company field validation (baseline CMP-033 / 034 / 035), each portal from ITS OWN sheet + Field Registry.
// error = the field's error element id ("" when it has none); needsFasstapPin = only shown after ticking
// "Enable PIN for Fasstap devices" (Fassbayar Remark).
export interface LengthFieldRule { id: string; label: string; max: number; error: string; needsFasstapPin?: boolean }
// bad -> message; good clears it. submit = used again in the Submit step; other = the contact box that shares the error
// and must stay valid; recordOnly = the sheet asks to confirm the rule: the result is recorded, not judged.
export interface FormatCaseRule {
  label: string; id: string; bad: string; good: string; error: string; message: string;
  submit?: boolean; other?: [string, string]; recordOnly?: boolean;
}
export interface CompanyValidationRules {
  lengthFields: LengthFieldRule[];
  formatCases: FormatCaseRule[];
  contactBodyExactly8: boolean;   // APH CMP-034 (QA Lead): a 7-digit contact number is rejected
  recordLimitOrder: boolean;      // FB CMP-035 remark: is Day >= Transaction and Month >= Day enforced? (recorded)
}

// Cross-cutting, sheet module XCUT (both sheets, area 12.1 Listing behaviour). Listings that show rows WITHOUT a
// search (Transactions / Credit Settlements need one), 15 rows per page; screens reachable by URL only.
export interface CrossCuttingRules {
  listings: { name: string; path: string; grouped?: boolean }[];   // grouped: one entry spans several records (rows not counted)
  urlOnly: string[];
  // XCUT-007 (9 Dec 2026): CSV upload screens of the sheet (file input #realupload, "Upload" link)
  uploadScreens: { name: string; path: string }[];
}

export interface PortalProfile {
  name: string;
  hosts: HostProfile[];
  form: FormRules;
  creditSettlement: CreditSettlementRules;
  administrator: AdministratorRules;
  readers: ReaderRules;
  companySummary: CompanySummaryRules;
  companyValidation: CompanyValidationRules;
  companyScreens: CompanyScreenRules;
  companyDetailsCases: CompanyDetailsCaseRules;
  companySettings: CompanySettingsRules;
  editCases: EditCaseRules;
  bulkUpload: BulkUploadRules;
  home: HomeRules;
  auth: AuthRules;
  mobileUsers: MobileUserRules;
  terminals: TerminalRules;
  crossCutting: CrossCuttingRules;
  features: {
    sstTin: boolean;          // SST / TIN / bank / MCC / references / DBA fields on Add a Company
    logoUpload: boolean;      // Upload / Remove Company Logo
    bulkUpload: boolean;      // Bulk Company Upload (create / edit)
    // Administrator screens shown to the automation account (explore/scan/administrator.scan.ts, 23 Nov 2026)
    bankUsers: boolean;       // Manage Bank Users, Add a Bank User, suspend / reinstate, Reset Password
    cardBrandSettings: boolean;  // Card Brand Settings (contactless CVM limit)
    hostSettings: boolean;    // Host Settings (Host Downtime Check Period)
    fasstapSettings: boolean; // Add a Company > Fasstap Settings: Enable PIN, Rental Per MUID (RM), Remark (FB CMP-038 / 039)
    aphFailoverControl: boolean;  // Administrator > APH Failover Control (FassBayar BCP release 5.3.48: per-merchant APH transacting toggle)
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
    features: { sstTin: false, logoUpload: false, bulkUpload: false, bankUsers: true, cardBrandSettings: true, hostSettings: true, fasstapSettings: false, aphFailoverControl: false },
    // APH Test Data: TD-04 disposable user test_email (ADM-004, 006, 009); TD-02 for ADM-018 = qaautotest01
    // (QA Lead 23 Nov: "can use qaautotest01"; the automation's own user); TD-11 test plan code 789
    administrator: {
      cardBrandLimitColumn: 'Contactless CVM Limit (MYR)', auditActions: APH_AUDIT_ACTIONS, auditRangeLimited: false,   // no limit: QA Lead 24 Nov
      testBankUser: 'test_email', resetUser: 'test_email', loginTestUser: 'qaautotest01',
      testPlanCode: '789', testPlanProvider: '',
      planCodeSearchPlaceholder: 'xxx'   // Field Registry FR-ADM-S12-002
    },
    companySummary: { exportButtons: ['Export to CSV'], statuses: ['Select One', 'Active', 'Suspended'] },
    // APH Field Registry SCR-CMP-S18 (KOB / Merchant Portal Void out of scope: OQ-APH-08); CMP-047..050 need TD-19 (HAR)
    companyDetailsCases: {
      toggles: [
        { id: 'canSupportContactlessPayment', label: 'Enable contactless payment acceptance', enable: 'Are you sure you want to enable Contactless Payment Acceptance for this merchant? Contactless Payment Acceptance will be enable for this merchant', disable: 'Are you sure you want to disable Contactless Payment Acceptance for this merchant? Contactless Payment Acceptance will be disable for this merchant' },
        { id: 'canOptInMccs', label: 'Opt In (MyDebit Priority Selection)', enable: 'Are you sure you want to select Opt In MCCS for this merchant? Opt In for MCCS will be enable for this merchant.', disable: 'Are you sure you want to disable Opt In MCCS for this merchant? Opt In MCCS will be disable for this merchant.' },
        { id: 'canSSOLoginCheckbox', label: 'Enable login via Single Sign On (SSO)', enable: "Are you sure you want to enable SSO login for this merchant? SSO login will be enabled for this merchant and all of its mobile users.Mobile users of this merchant will be unable to login manually. This setting will OVERRIDE all the existing mobile users' setting.", disable: "Are you sure you want to disable SSO login for this merchant? SSO login will be disabled for this merchant and all of its mobile users.Mobile users of this merchant will be able to login manually. This setting will OVERRIDE all the existing mobile users' setting." },
        { id: 'canEnableTerminalQRResponse', label: 'Enable Terminal QR Response', enable: 'Are you sure you want to enable Terminal QR Response for this merchant? Terminal QR Response will be enable for this merchant', disable: 'Are you sure you want to disable Terminal QR Response for this merchant? Terminal QR Response will be disable for this merchant' },
        { id: 'canEnablePrintReceipt', label: 'Enable Auto Print Receipt', enable: 'Are you sure you want to enable Auto Print Receipt for this merchant? Auto Print Receipt will be enable for this merchant', disable: 'Are you sure you want to disable Auto Print Receipt for this merchant? Auto Print Receipt will be disable for this merchant' },
        { id: 'onecardMembershipCheckbox', label: 'Enable 1U Membership (OneCard/1PAY)', enable: 'Are you sure you want to enable 1U Membership (OneCard/1PAY) for this merchant? 1U Membership (OneCard/1PAY) will be enabled for this merchant.', disable: 'Are you sure you want to disable 1U Membership (OneCard/1PAY) for this merchant? 1U Membership (OneCard/1PAY) will be disabled for this merchant.' },
        { id: 'facepayCheckbox', label: 'Enable FacePay', enable: 'Are you sure you want to enable FacePay for this merchant? FacePay will be enabled for this merchant.', disable: 'Are you sure you want to disable FacePay for this merchant? FacePay will be disabled for this merchant.' },
        { id: 'apiAuthenticationSettingCheckbox', label: 'Enable API Authentication Setting', enable: 'Are you sure you want to enable API Authentication Setting for this merchant? API Authentication Setting will be enabled for this merchant.', disable: 'Are you sure you want to disable API Authentication Setting for this merchant? API Authentication Setting will be disabled for this merchant.' }
      ],
      humanActionCases: ['047', '048', '049', '050']
    },
    // APH sheet CMP-041 Field IDs 067, 069, 078, 090, 092-094, 096 / CMP-042 (Steps: Unattended 02:00; Test Data says 22:00) / CMP-043.
    // FacePay is greyed out until a MID has QR: host ACS (HM-ACS-01, Retail + QR), as TD-07.
    companySettings: {
      host: 'ACS', paymentTypes: ['retail', 'qr'],
      tick: [
        { form: 'optInMccsCheckbox', label: 'Opt In (MyDebit Priority Selection)', details: 'canOptInMccs' },
        { form: 'canSSOLoginCheckbox', label: 'Enable login via Single Sign On (SSO)', details: 'canSSOLoginCheckbox' },
        { form: 'enableTerminalQRResponse', label: 'Enable Terminal QR Response', details: 'canEnableTerminalQRResponse' },
        { form: 'enablePrintReceipt', label: 'Enable Auto Print Receipt', details: 'canEnablePrintReceipt' },
        { form: 'onecardMembershipCheckbox', label: 'Enable 1U Membership (OneCard/1PAY)', details: 'onecardMembershipCheckbox' },
        { form: 'facepayCheckbox', label: 'Enable FacePay', details: 'facepayCheckbox' },
        { form: 'apiAuthenticationSettingCheckbox', label: 'Enable API Authentication Setting', details: 'apiAuthenticationSettingCheckbox' }
      ],
      defaultOn: [{ form: 'enableContaclessSupport', label: 'Enable contactless payment acceptance', details: 'canSupportContactlessPayment' }],
      unattended: { default: '03:00', pick: '02:00' },
      applicationIdentifier: { default: 'AEON Bayar', pick: 'Fasspay Bayar' },
      qrType: { default: 'Merchant Scan', pick: 'Customer Scan' },
      facepayNeedsQr: true
    },
    // APH sheet CMP-061 (Address, City, authoriser contact + email, Maximum Charged Amount per Day) and CMP-103 Field IDs
    // 045-047, 050, 051, 053, 056, 059, 061-063 (+ 072 Host Swing Priority of the existing MID row)
    editCases: {
      update: { address1: 'No. 9, Jalan Automasi', city: 'Petaling Jaya', contact_body: '23575149', email: 'automation.edit@example.com', maxAmountPerDay: '888888' },
      updateLabels: { maxAmountPerDay: 'Maximum Charged Amount per Day' },
      mandatory: [
        { name: 'businessName', label: 'Business Name', error: 'businessNameError' },
        { name: 'businessShortName', label: 'Business Short Name', error: 'businessShortNameError' },
        { name: 'businessRegistrationNo', label: 'Business Registration Number (BRN)', error: 'businessRegistrationNoError' },
        { name: 'postcode', label: 'Postcode', error: 'postcodeError' },
        { name: 'city', label: 'City', error: 'cityError' },
        { name: 'businessContact', label: 'Business Contact No.', error: 'businessContactError' },
        { name: 'fullName', label: 'Name', error: 'fullNameError' },
        { name: 'email', label: 'Email Address', error: 'emailError' },
        { name: 'maxAmountPerTransac', label: 'Maximum Charged Amount per Transaction', error: 'maxAmountPerTransacError' },
        { name: 'maxAmountPerDay', label: 'Maximum Charged Amount per Day', error: 'maxAmountPerDayError' },
        { name: 'maxAmountPerMonth', label: 'Maximum Charged Amount per Month', error: 'maxAmountPerMonthError' },
        // MID row 1's message is #hostSwingPriority0Error in the form ("Please enter valid priority"); #hostSwingPriorityError
        // is the hidden row template outside #step1 (read-only check 28 Dec 2026, TC-COMP-068)
        { name: 'hostSwingPriority0', label: 'Host Swing Priority (MID row 1)', error: 'hostSwingPriority0Error' }
      ],
      // Dry run 28 Dec 2026: Host Swing Priority's error clears on Submit, not while typing (Review & Confirm opens)
      clearOnSubmit: ['hostSwingPriority0'],
      newMidHost: 'UOB',
      referenceCheck: false
    },
    // APH sheet CMP-073 (TD-14 "ACS + HLB rows"), CMP-074 (MID with letters, bad email, duplicate business name, postcode
    // with letters), CMP-075 (CIMB row)
    bulkUpload: {
      // Kai Wen 24 Dec 2026, from the developer: the uploaded companies take 13-15 minutes to sync into the portal
      createdWaitMinutes: 15,
      validHosts: [
        { code: 'ACS', midHeader: 'ACS Retail MID', cardSchemes: 'Aeon Visa;Aeon Mastercard' },
        { code: 'HLB', midHeader: 'HLB Retail MID', cardSchemes: 'HLB Visa;HLB Mastercard' }
      ],
      cimbHost: { code: 'CIMB', midHeader: 'CIMB Retail MID', cardSchemes: 'CIMB Visa;CIMB Mastercard' },
      invalid: [
        { label: 'MID with letters', header: '@mid', value: 'ABC123456789012' },
        { label: 'bad email', header: 'Authoriser Email', value: 'not-an-email' },
        { label: 'duplicate business name', header: 'Business Name', value: '@td06' },
        { label: 'postcode with letters', header: 'Post code', value: '3400A' }
      ],
      edit: false
    },
    // APH sheet CMP-033 (QA Lead 22 Nov: follow FassBayar limits) and CMP-034 Test Data
    companyValidation: {
      lengthFields: [
        { id: 'businessName', label: 'Business Name', max: 50, error: 'businessNameError' },
        { id: 'businessShortName', label: 'Business Short Name', max: 25, error: 'businessShortNameError' },
        { id: 'businessRegistrationNo', label: 'Business Registration Number', max: 30, error: 'businessRegistrationNoError' },
        { id: 'address1', label: 'Business Registration Address line 1', max: 250, error: 'addressError' },
        { id: 'address2', label: 'Business Registration Address line 2', max: 250, error: 'addressError' },
        { id: 'postcode', label: 'Postcode', max: 5, error: 'postcodeError' },
        { id: 'city', label: 'City', max: 15, error: 'cityError' },
        { id: 'businessContact', label: 'Business Contact No.', max: 20, error: 'businessContactError' },
        { id: 'fullName', label: 'Authoriser Name', max: 50, error: 'fullNameError' },
        { id: 'email', label: 'Email Address', max: 50, error: 'emailError' },
        // 47 on the form: the backend adds a 3-character suffix (001) = 50 stored (developer, Kai Wen 22 Dec 2026)
        { id: 'partnerPrefix', label: 'User ID Prefix', max: 47, error: 'partnerPrefixError' }
      ],
      formatCases: [
        { label: 'Postcode', id: 'postcode', bad: '4000', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode' },
        { label: 'Postcode', id: 'postcode', bad: '4A000', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode', submit: true },
        { label: 'City', id: 'city', bad: 'K', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City' },
        { label: 'City', id: 'city', bad: 'KL#', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City', submit: true },
        { label: 'BRN', id: 'businessRegistrationNo', bad: 'AB 12', good: 'AB-12/34', error: 'businessRegistrationNoError', message: 'Please enter valid Business Registration Number', submit: true },
        { label: 'Contact No. prefix', id: 'contact_prefix', bad: '01', good: '012', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_body', '12345678'] },
        { label: 'Contact No. (6 digits)', id: 'contact_body', bad: '123456', good: '12345678', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_prefix', '012'] },
        { label: 'Contact No. (9 digits)', id: 'contact_body', bad: '123456789', good: '12345678', error: 'contactError', message: 'Please enter valid Contact', other: ['contact_prefix', '012'] },
        { label: 'Email', id: 'email', bad: 'abc@', good: 'qa.validation@test.com', error: 'emailError', message: 'Please enter valid Email', submit: true }
      ],
      contactBodyExactly8: false,   // Kai Wen 14 Dec 2026: portal accepts 7-8 digits (regex_contact_body); 6 / 9 digits show "Please enter valid Contact" (FORMAT_CASES), reviewed as correct
      recordLimitOrder: false
    },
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
      urlOnly: ['/mobileUser/bulkupload', '/reader/replacement', '/reader/getReplacementReport', '/fasstap/list'],
      // APH sheet XCUT-007: SCR-CMP-S03, SCR-TRM-S02, SCR-RDR-S07, SCR-MU-S13
      uploadScreens: [
        { name: 'Bulk Company Upload', path: '/company/bulkupload' }, { name: 'Register New Terminal', path: '/terminal/register' },
        { name: 'Register New Readers', path: '/reader/register' }, { name: 'Bulk Mobile User Upload', path: '/mobileUser/bulkupload' }
      ]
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
        'Please enter valid Email', 'Please enter valid User ID Prefix', 'Please enter valid MID', 'Invalid payment type',
        // Kai Wen 28 Dec 2026: expected - BRN and Business Contact No. have error elements in the Field Registry
        // (FR-CMP-S02-046 businessRegistrationNoError, FR-CMP-S02-052 businessContactError); APH flags them on an empty Submit
        'Please enter valid Business Registration Number', 'Please enter valid Business Contact'],
      parentStatuses: ['Select One', 'Active', 'Suspended'],   // FR-CMP-S19-004
      // APH list leaves Merchant Type blank; each parent's View Details shows it. Kai Wen 30 Nov 2026: portal correct (CMP-079)
      parentListMerchantType: false,
      linkCompaniesHidden: true,      // Kai Wen 18 Dec 2026: Link Companies hidden on APH (CMP-120 not run)
      // 29 Dec 2026: the box stops at 8 digits (was: 9 refused, 2 Dec); City 16 refused (was accepted). Kai Wen 29 Dec: follow the portal
      parentEditContact9: 'stopsAt8', parentEditCity16: 'refused',
      parentDetailsNotShown: ['Application Identifier'],   // FR-CMP-S22-021 (dry run 2 Dec 2026)
      parentScreens: { summary: 'SCR-CMP-S19', add: 'SCR-CMP-S20', edit: 'SCR-CMP-S23', suspend: 'SCR-CMP-S26', reinstate: 'SCR-CMP-S27' },
      // APH CMP-111 Field IDs: FR-CMP-S23-006-008, 011-012, 014, 017, 020
      parentEditMandatoryFieldIds: ['FR-CMP-S23-006', 'FR-CMP-S23-007', 'FR-CMP-S23-008', 'FR-CMP-S23-011', 'FR-CMP-S23-012', 'FR-CMP-S23-014',
        'FR-CMP-S23-017', 'FR-CMP-S23-020'],
      parentEditRequiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Name', 'Please enter valid Contact', 'Please enter valid Email',
        // Kai Wen 28 Dec 2026: expected - BRN, Postcode, City and Business Contact No. are in the sheet's Field IDs
        // (FR-CMP-S23-008, 011, 012, 014) with error elements; APH flags them on an empty Submit (TC-COMP-517 / CMP-111)
        'Please enter valid Business Registration Number', 'Please enter valid Postcode', 'Please enter valid City',
        'Please enter valid Business Contact'],
      // APH CMP-108 Field IDs: FR-CMP-S20-001, 004, 029, 044-046, 049-050, 052, 055, 058-059
      parentMandatoryFieldIds: ['FR-CMP-S20-001', 'FR-CMP-S20-004', 'FR-CMP-S20-029', 'FR-CMP-S20-044', 'FR-CMP-S20-045', 'FR-CMP-S20-046',
        'FR-CMP-S20-049', 'FR-CMP-S20-050', 'FR-CMP-S20-052', 'FR-CMP-S20-055', 'FR-CMP-S20-058', 'FR-CMP-S20-059'],
      parentRequiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Postcode', 'Please enter valid City', 'Please enter valid Name', 'Please enter valid Contact',
        'Please enter valid Email', 'Please enter valid User ID Prefix',
        // Kai Wen 28 Dec 2026: expected - BRN and Business Contact No. are in the sheet's Field IDs (FR-CMP-S20-046, 052) and
        // the Field Registry gives them error elements; APH flags them on an empty Submit (TC-COMP-515 / CMP-108)
        'Please enter valid Business Registration Number', 'Please enter valid Business Contact'],
      // Kai Wen 24 Dec 2026, discussed with the developer: on APH the authoriser's Suspended / Reinstate is not checked in
      // the company's Status History (TC-COMP-038 failed only there; suspend and reinstate themselves work)
      authoriserHistoryIgnored: 'Kai Wen 24 Dec 2026, discussed with the developer: the authoriser\'s Suspended / Reinstate rows in the company Status History can be ignored on APH',
      // Kai Wen 28 Dec 2026: portal correct. The developer raised these limits in MPOS-6429 (fixed in a80ef02f, build 5.2.35; Kai Wen retest Pass 28 Dec 2026);
      // the workbook's Validation Rules still say 25 / 20 / 20 (to be updated by the workbook owner)
      ruleDecisions: {
        businessName: { max: 50, why: 'Business Name 1-50 (workbook regex_businessName 1-25): MPOS-6429 (fixed in a80ef02f, build 5.2.35; Kai Wen retest Pass 28 Dec 2026)' },
        fullName: { max: 50, why: 'Authoriser Name 3-50 (workbook regex_name 3-20): MPOS-6429 (fixed in a80ef02f, build 5.2.35; Kai Wen retest Pass 28 Dec 2026)' },
        partnerPrefix: { max: 47, why: 'User ID Prefix 3-47, the backend adds 001 = 50 (workbook regex_name 3-20): MPOS-6429 (fixed in a80ef02f, build 5.2.35; Kai Wen retest Pass 28 Dec 2026)' }
      },
      registryDecisions: {
        // Kai Wen 1 Dec 2026: portal correct. Service Provider defaults to Aeon Credit; no card scheme is pre-selected
        'FR-CMP-S02-005': { default: '', why: 'the sheet says default "VISA"; Kai Wen 1 Dec 2026: the portal is correct (Service Provider Aeon Credit, no card scheme pre-selected)' },
        // User ID Prefix on Add a Company (S02) and Add a Parent Company (S20): maxlength 47, not the sheet's 50
        'FR-CMP-S02-059': { maxlength: '47', why: 'Kai Wen 22 Dec 2026, confirmed with the developer: the form takes 47 characters and the backend adds a 3-character suffix (001), 47 + 3 = 50 stored; the sheet 50 is the stored length' },
        // Kai Wen 28 Dec 2026: portal correct (TC-COMP-518) - Edit Parent's mobile number box is 8, as on Add a Parent Company
        // (FR-CMP-S20-057) and the Validation Rule regex_contact_body (7-8 digits); the registry's 12 for S23-019 is out of step
        'FR-CMP-S23-019': { maxlength: '8', why: 'Kai Wen 28 Dec 2026: Contact No. takes 8 digits, as on Add a Parent Company (FR-CMP-S20-057) and regex_contact_body (7-8); the registry says 12' },
        'FR-CMP-S20-059': { maxlength: '47', why: 'Kai Wen 22 Dec 2026, confirmed with the developer: the form takes 47 characters and the backend adds a 3-character suffix (001), 47 + 3 = 50 stored; the sheet 50 is the stored length' }
      },
      // Kai Wen 22 Dec 2026: follow the portal. A .js without the required method is still blocked (no Review & Confirm);
      // APH shows this message instead of the sheet's "Required method not found in Javascript file"
      mobileAppJsMethodError: 'Error uploading file. Please try again'
    },
    auth: { lockoutUser: 'test180', viewerUser: 'qaautotest01', wrongPasswordUser: 'TD-03' },   // APH Test Data TD-03 / TD-02
    mobileUsers: {
      sheetCases: ['001', '002', '003', '004', '005', '006', '007', '008', '010', '011', '012', '013', '014', '015', '016', '017', '018', '019', '020', '021', '022', '023', '024', '025', '026', '027', '028', '029'],
      refCompany: { name: 'onn parent company', mid: '048800001853662' },      // Test Data TD-06 (read only)
      workCompany: { name: 'testcreate888', mid: '202610011060002' },           // Test Data TD-07
      statusHistoryOldestFirst: true,   // Status History lists oldest first, newest action at the bottom (TC-MU-022, 28 Dec)
      quicklinks: ['Mobile User Summary', 'Add a Mobile User', 'Terminal Summary', 'Register New Terminal'],
      failover: true, counterNo: false, fasstap: false, contactMandatoryOnEdit: true
    },
    terminals: {   // Terminal Summary, APH sheet TRM-001 / 002 (dry run 9 Dec 2026)
      screen: 'SCR-TRM-S01', statuses: ['Select One', 'Active', 'Available', 'Deleted'],
      columns: ['TID', 'Status', 'Mobile User ID', 'MID(Business Name)', 'Created Date', 'Quicklink', 'Fassbayar Sync History'], syncHistory: true,
      register: {   // template TID;MID;HOST;TIDTYPE;LEVEL - LEVEL (Primary / Secondary) is required (SSR-496); no TENURE / MUID column
        header: ['TID', 'MID', 'HOST', 'TIDTYPE', 'LEVEL'], defaults: { LEVEL: 'Primary' },
        // the sheet (TRM-003) still says TID;MID;HOST;TIDTYPE: the portal's LEVEL column (SSR-496) is correct (Derrick 14 Dec 2026)
        sheetHeader: 'TID;MID;HOST;TIDTYPE;LEVEL',
        types: { retail: 'Retail', qr: 'QR', member: 'Member Info', myDebit: 'MyDebit', preAuth: 'PreAuth', cashOut: 'CashOut', tpa: 'TPA', upi: 'UPI', amex: 'AMEX', fasspay: 'Fasspay Wallet', duitNowStatic: 'DuitNow Static QR', superks: 'Superks' },
        expect: {   // APH sheet TRM-005 .. 031 (APH code texts)
          fileError: /Please upload a valid CSV|invalid|not a valid|format/i, invalidMid: /Invalid MID/i, notRegistered: /Company not registered/i,
          invalidHost: /Invalid Service Provider/i, invalidTid: /Invalid TID/i, duplicateDb: /Duplicat/i, duplicateCsv: /Duplicated TID in CSV/i,
          invalidType: /TID type is invalid/i, unknownPlan: /Unregistered IPP Plan Code\s*:\s*IPP999/i, noApproved: /No Approved Terminal/i,
          cimbType: /TID type must be Retail only/i, ambPair: /No TID pair found or Prefix TID registered is wrong/i, ambType: /TID type must be Retail & MyDebit only/i,
          unmatchedType: /Unmatched TID type/i, superksHost: /./, tenure: /./
        }
      }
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
      // Kai Wen 24 Dec 2026: the .xlsx is refused (nothing read), only the text differs from the sheet: follow the portal
      notCsvError: 'Please select a file to upload',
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
      onPortal(Tpa, { cardSchemes: ['TPA Test MyDebit'] }),   // Fassbayar names it "TPA Test MyDebit" (scan 4 Dec 2026, cardSchemeOptions)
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
      midRowExtraFields: ['dba'],
      gpSecondMidCardSchemes: ['HSBC VISA', 'HSBC Mastercard']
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
    features: { sstTin: true, logoUpload: true, bulkUpload: true, bankUsers: true, cardBrandSettings: true, hostSettings: false, fasstapSettings: true, aphFailoverControl: true },
    // Fassbayar Test Data: TD-01 disposable user hGtkMDzs (suspend / reinstate, ADM-018); no reset user
    // given; TD-05 test plan code 789 (Maybank)
    administrator: {
      cardBrandLimitColumn: 'Contactless CVM Limit (RM)', auditActions: undefined, auditRangeLimited: false,  // no limit: QA Lead 24 Nov
      testBankUser: 'hGtkMDzs', resetUser: '', loginTestUser: 'hGtkMDzs',
      testPlanCode: '789', testPlanProvider: 'MBB',   // MBB = Maybank (list shows the host code)
      planCodeSearchPlaceholder: 'Plan Code'   // portal since Dec 2026; sheet FR-ADM-S08-001 still says "xxx" (Derrick 18 Dec: Plan Code is right)
    },
    // Status: "Disabled" confirmed on the Fassbayar portal (Kai Wen, sheet FR-CMP-S01-002 updated 24 Nov 14:03)
    // Status options: "Disabled" IS expected on Fassbayar (Derrick, 30 Nov 2026: the portal is right; the FB sheet's
    // CMP-001 remark "same as APH, no Disabled" is overruled). CSV injection: FB CMP-006 remark.
    companySummary: { exportButtons: ['Export SSO List', 'Export to CSV'], statuses: ['Select One', 'Active', 'Suspended', 'Disabled'], csvInjectionCheck: true },
    // Fassbayar Field Registry SCR-CMP-S18 (title + text). "Enable Bypass Confirm Void" is shown only while Bypass Void is on.
    companyDetailsCases: {
      toggles: [
        { id: 'canSupportContactlessPayment', label: 'Enable contactless payment acceptance', enable: 'Are you sure you want to enable Contactless Payment Acceptance for this merchant? Contactless Payment Acceptance will be enable for this merchant', disable: 'Are you sure you want to disable Contactless Payment Acceptance for this merchant? Contactless Payment Acceptance will be disable for this merchant' },
        { id: 'canOptInMccs', label: 'Opt In (MyDebit Priority Selection)', enable: 'Are you sure you want to select Opt In MCCS for this merchant? Opt In for MCCS will be enable for this merchant.', disable: 'Are you sure you want to disable Opt In MCCS for this merchant? Opt In MCCS will be disable for this merchant.' },
        { id: 'canEnableBillPayment', label: 'Enable Bill Payment', enable: 'Are you sure you want to enable Bill Payment for this merchant? Bill Payment will be enable for this merchant', disable: 'Are you sure you want to disable Bill Payment for this merchant? Bill Payment will be disable for this merchant' },
        { id: 'canDisableBypassLoginVoid', label: 'Enable Bypass Void', enable: 'Are you sure you want to enable bypass login level 2 Void Payment for this merchant? Bypass login level 2 Void Payment will be enable for this merchant', disable: 'Are you sure you want to disable bypass login level 2 Void Payment for this merchant? Bypass login level 2 Void Payment will be disable for this merchant' },
        { id: 'canDisableBypassConfirmVoid', label: 'Enable Bypass Confirm Void', enable: 'Are you sure you want to enable bypass Confirm Void Payment for this merchant? Bypass Confirm Void Payment will be enable for this merchant', disable: 'Are you sure you want to disable bypass Confirm Void Payment for this merchant? Bypass Confirm Void Payment will be disable for this merchant' },
        { id: 'canDisableBypassLoginSettlement', label: 'Enable Bypass Settlement', enable: 'Are you sure you want to enable bypass login level 2 Settlement for this merchant? Bypass login level 2 Settlement will be enable for this merchant', disable: 'Are you sure you want to disable bypass login level 2 Settlement for this merchant? Bypass login level 2 Settlement will be disable for this merchant' },
        { id: 'canSSOLoginCheckbox', label: 'Enable login via Single Sign On (SSO)', enable: "Are you sure you want to enable SSO login for this merchant? SSO login will be enabled for this merchant and all of its mobile users.Mobile users of this merchant will be unable to login manually. This setting will OVERRIDE all the existing mobile users' setting.", disable: "Are you sure you want to disable SSO login for this merchant? SSO login will be disabled for this merchant and all of its mobile users.Mobile users of this merchant will be able to login manually. This setting will OVERRIDE all the existing mobile users' setting." },
        { id: 'canEnablePrintReceipt', label: 'Enable Print Receipt', enable: 'Are you sure you want to enable Print Receipt for this merchant? Print Receipt will be enable for this merchant', disable: 'Are you sure you want to disable Print Receipt for this merchant? Print Receipt will be disable for this merchant' },
        { id: 'canEnableSkipReceipt', label: 'Enable Skip Receipt', enable: 'Are you sure you want to enable Skip Receipt for this merchant? Skip Receipt will be enable for this merchant', disable: 'Are you sure you want to disable Skip Receipt for this merchant? Skip Receipt will be disable for this merchant' },
        { id: 'canDisableSignature', label: 'Disable Signature', enable: 'Are you sure you want to enable Signature for this merchant? Signature will be enable for this merchant', disable: 'Are you sure you want to disable Signature for this merchant? Signature will be disable for this merchant', inverted: true },
        { id: 'apiAuthenticationSettingCheckbox', label: 'Enable API Authentication Setting', enable: 'Are you sure you want to enable API Authentication Setting for this merchant? API Authentication Setting will be enabled for this merchant.', disable: 'Are you sure you want to disable API Authentication Setting for this merchant? API Authentication Setting will be disabled for this merchant.' }
      ],
      humanActionCases: ['050']   // FB CMP-050: log in on the terminal / call the API as the company (TD-19)
    },
    // FB sheet CMP-041 Steps (HM-UOB-01) / CMP-042 (default Fasspay Bayar). "Enable Bypass Confirm Void" is shown once
    // "Enable Bypass Void" is ticked; "Disable Signature" ticked = signature off (Company Details canDisableSignature ticked).
    companySettings: {
      host: 'UOB', paymentTypes: ['retail'],
      tick: [
        { form: 'enableBillPayment', label: 'Enable Bill Payment', details: 'canEnableBillPayment' },
        { form: 'byPassVoid', label: 'Enable Bypass Void', details: 'canDisableBypassLoginVoid' },
        { form: 'byPassVoidConfirm', label: 'Enable Bypass Confirm Void', details: 'canDisableBypassConfirmVoid' },
        { form: 'byPassSettlement', label: 'Enable Bypass Settlement', details: 'canDisableBypassLoginSettlement' },
        { form: 'canSSOLoginCheckbox', label: 'Enable login via Single Sign On (SSO)', details: 'canSSOLoginCheckbox' },
        { form: 'enableKernelOnBoardPin', label: 'Enable PIN for Fasstap devices', details: 'fasstapPin' },
        { form: 'enablePrintReceipt', label: 'Enable Print Receipt', details: 'canEnablePrintReceipt' },
        { form: 'enableSkipReceipt', label: 'Enable Skip Receipt', details: 'canEnableSkipReceipt' },
        { form: 'disableSignature', label: 'Disable Signature', details: 'canDisableSignature' },
        { form: 'apiAuthenticationSettingCheckbox', label: 'Enable API Authentication Setting', details: 'apiAuthenticationSettingCheckbox' }
      ],
      defaultOn: [{ form: 'enableContaclessSupport', label: 'Enable contactless payment acceptance', details: 'canSupportContactlessPayment' }],
      unattended: { default: '05:00', pick: '02:00' },   // the form shows 05:00 (scan 1 Dec 2026); APH 03:00
      applicationIdentifier: { default: 'Fasspay Bayar', pick: 'NTech' },
      qrType: { default: 'Merchant Scan', pick: 'Customer Scan' },
      facepayNeedsQr: false
    },
    // FB sheet CMP-061 (Business Short Name, City, contact number, bank account, Maximum Charged Amount per Day) and CMP-103
    // Field IDs 002 (DBA), 007-009, 014, 015, 017, 019, 022, 024, 025, 027-029
    editCases: {
      update: { businessShortName: 'TEST AUTO EDIT', city: 'Petaling Jaya', contact_body: '12345679', businessBankAccountNo: '22222222222222', maxAmountPerDay: '888888' },
      updateLabels: { maxAmountPerDay: 'Maximum Charged Amount per Day' },
      mandatory: [
        { name: 'dba0', label: 'DBA (MID row 1)', error: 'dba0Error' },
        { name: 'businessName', label: 'Business Name', error: 'businessNameError' },
        { name: 'businessShortName', label: 'Business Short Name', error: 'businessShortNameError' },
        { name: 'businessRegistrationNo', label: 'Business Registration Number (BRN)', error: 'businessRegistrationNoError' },
        { name: 'postcode', label: 'Postcode', error: 'postcodeError' },
        { name: 'city', label: 'City', error: 'cityError' },
        { name: 'businessContact', label: 'Business Contact No.', error: 'businessContactError' },
        { name: 'fullName', label: 'Name', error: 'fullNameError' },
        { name: 'email', label: 'Email Address', error: 'emailError' },
        { name: 'businessBankAccountNo', label: 'Business Bank Account No.', error: 'businessBankAccountNoError' },
        { name: 'businessBankAccountHolderName', label: 'Business Bank Account Holder Name', error: 'businessBankAccountHolderNameError' },
        { name: 'maxAmountPerTransac', label: 'Maximum Charged Amount per Transaction', error: 'maxAmountPerTransacError' },
        { name: 'maxAmountPerDay', label: 'Maximum Charged Amount per Day', error: 'maxAmountPerDayError' },
        { name: 'maxAmountPerMonth', label: 'Maximum Charged Amount per Month', error: 'maxAmountPerMonthError' }
      ],
      newMidHost: 'UOB',
      referenceCheck: true,
      // TD-07 has no Business Contact No.; mandatory on Fassbayar since 23 Dec 2026 (Derrick 23 Dec)
      fillIfBlank: { businessContact: '0312345678' },
      // Edit: BRN, Business Contact No. and Bank Account No. are flagged only once the rest is filled (run 23 Dec 2026)
      secondRound: ['businessRegistrationNo', 'businessContact', 'businessBankAccountNo']
    },
    // FB sheet CMP-073 (TD-14 "3 rows, 3 hosts"), CMP-074 (duplicate business name, bad MID length, invalid MCC, special
    // field > 100), CMP-077 / 078 (Bulk Company Upload (Edit))
    bulkUpload: {
      // Result email of the 30 Dec 2026 00:54 upload came at 01:10 (16 min); the companies are created only then
      createdWaitMinutes: 20,
      // 30 Dec 2026 result email (MPOS-6443): every row was rejected for "Application Identifier can be Fasspay Bayar, NTech
      // or Aeon360 only" and "The Bank name is invalid" - the template sample has "Fasspay Bayar;NTech" and all 32 banks
      fixedValues: { 'Application Identifier': 'Fasspay Bayar', 'Business Bank Name': 'MAYBANK' },
      // Hazirah 29 Dec 2026 (MPOS-6443): the result comes only by email, to the uploading System Portal user's own email
      resultByEmail: true,
      // Derrick 30 Dec 2026: the result emails took 7-10 minutes this morning (16 the night before); 10 keeps the run short
      rejectedWaitMinutes: 10,
      resultEmailFinding: 'Result email 30 Dec 2026 08:20: the duplicate business name row (SS FP TEST) was counted as valid; only the MID length, MCC and special field rows were rejected (MPOS-6509)',
      validHosts: [
        { code: 'ACS', midHeader: 'ACS Retail MID', cardSchemes: 'Aeon Visa;Aeon Mastercard' },
        { code: 'HLB', midHeader: 'HLB Retail MID', cardSchemes: 'HLB VISA;HLB Mastercard' },
        { code: 'UOB', midHeader: 'UOB Retail MID', cardSchemes: 'UOB Visa;UOB Mastercard' }
      ],
      invalid: [
        { label: 'duplicate business name', header: 'Business Name', value: '@td06' },
        { label: 'bad MID length (14 digits)', header: '@mid', value: '12345678901234' },
        { label: 'invalid MCC', header: 'Merchant Category Code', value: 'ABCD' },
        { label: 'special field over 100 characters', header: 'Reference1', value: 'R'.repeat(101) }
      ],
      edit: true
    },
    // FB sheet CMP-033 Field IDs (053 .. 099) and CMP-034 runs. FB remark: the email rule rejects upper-case domains and
    // TLDs over 4 letters - "confirm that is intended" -> recorded, not judged
    companyValidation: {
      lengthFields: [
        { id: 'businessName', label: 'Business Name', max: 50, error: 'businessNameError' },
        { id: 'businessShortName', label: 'Business Short Name', max: 25, error: 'businessShortNameError' },
        { id: 'businessRegistrationNo', label: 'Business Registration Number', max: 30, error: 'businessRegistrationNoError' },
        { id: 'businessSST', label: 'Sales and Services Tax (SST)', max: 50, error: '' },
        { id: 'businessTIN', label: 'Tax Identification Number (TIN)', max: 50, error: '' },
        { id: 'address1', label: 'Business Registration Address line 1', max: 250, error: 'addressError' },
        { id: 'address2', label: 'Business Registration Address line 2', max: 250, error: 'addressError' },
        { id: 'city', label: 'City', max: 15, error: 'cityError' },
        { id: 'businessContact', label: 'Business Contact No.', max: 20, error: 'businessContactError' },
        { id: 'fullName', label: 'Authoriser Name', max: 50, error: 'fullNameError' },
        { id: 'email', label: 'Email Address', max: 50, error: 'emailError' },
        { id: 'partnerPrefix', label: 'User ID Prefix', max: 50, error: 'partnerPrefixError' },
        { id: 'businessBankAccountNo', label: 'Business Bank Account No. (digits)', max: 30, error: 'businessBankAccountNoError' },
        { id: 'businessBankAccountHolderName', label: 'Business Bank Account Holder Name', max: 50, error: 'businessBankAccountHolderNameError' },
        { id: 'specialField1Value', label: 'Reference 1', max: 100, error: 'specialField1Error' },
        { id: 'specialField2Value', label: 'Reference 2', max: 100, error: 'specialField2Error' },
        { id: 'specialField3Value', label: 'Reference 3', max: 100, error: 'specialField3Error' },
        { id: 'specialField4Value', label: 'Reference 4', max: 100, error: 'specialField4Error' },
        { id: 'specialField5Value', label: 'Reference 5', max: 100, error: 'specialField5Error' },
        { id: 'remarks', label: 'Remark', max: 500, error: 'remarksError', needsFasstapPin: true }
      ],
      formatCases: [
        { label: 'Postcode (4 digits)', id: 'postcode', bad: '4000', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode' },
        { label: 'Postcode', id: 'postcode', bad: 'ABCDE', good: '50000', error: 'postcodeError', message: 'Please enter valid Postcode', submit: true },
        { label: 'City', id: 'city', bad: 'K', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City' },
        { label: 'City', id: 'city', bad: 'Kuala_Lumpur', good: 'Kuala Lumpur', error: 'cityError', message: 'Please enter valid City', submit: true },
        { label: 'BRN', id: 'businessRegistrationNo', bad: 'AB#12', good: 'AB-12/34', error: 'businessRegistrationNoError', message: 'Please enter valid Business Registration Number', submit: true },
        { label: 'Contact No. prefix (2 digits)', id: 'contact_prefix', bad: '01', good: '012', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_body', '12345678'] },
        { label: 'Contact No. with letters', id: 'contact_body', bad: '12ab5678', good: '12345678', error: 'contactError', message: 'Please enter valid Contact', submit: true, other: ['contact_prefix', '012'] },
        { label: 'Email', id: 'email', bad: 'a@b', good: 'qa.validation@test.com', error: 'emailError', message: 'Please enter valid Email', submit: true },
        { label: 'Email (upper-case domain)', id: 'email', bad: 'A@B.COM', good: 'qa.validation@test.com', error: 'emailError', message: 'Please enter valid Email', recordOnly: true },
        { label: 'Email (TLD over 4 letters)', id: 'email', bad: 'x@y.museum', good: 'qa.validation@test.com', error: 'emailError', message: 'Please enter valid Email', recordOnly: true },
        { label: 'Bank Account No.', id: 'businessBankAccountNo', bad: '1234-5678', good: '12345678', error: 'businessBankAccountNoError', message: 'Please enter a valid account number', submit: true }
      ],
      contactBodyExactly8: false,
      recordLimitOrder: true
    },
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
      urlOnly: ['/mobileUser/bulkupload'],
      // FassBayar sheet XCUT-007: SCR-CMP-S03, SCR-TRM-S02, SCR-RDR-S02 (CSV); SCR-CMP-S09 Upload Company Logo is an
      // image upload after picking companies: its .txt refusal is TC-COMP-087, not repeated here
      uploadScreens: [
        { name: 'Bulk Company Upload (Create)', path: '/company/bulkupload' }, { name: 'Register New Terminal', path: '/terminal/register' },
        { name: 'Register New Readers', path: '/reader/register' }
      ]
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
      // + BRN, Business Contact No. and Business Bank Account No.: mandatory on Fassbayar since 23 Dec 2026 (TC-COMP-013
      // passed 22 Dec 09:08 without them; Derrick 23 Dec: the portal is right)
      requiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Postcode', 'Please enter valid City', 'Please enter valid Name', 'Please enter valid Contact',
        'Please enter valid Email', 'Please enter valid User ID Prefix', 'Please enter valid MID', 'Please enter valid DBA', 'Invalid payment type',
        'Please enter valid Business Registration Number', 'Please enter valid Business Contact', 'Please enter a valid account number'],
      parentStatuses: ['Select One', 'Active', 'Suspended', 'Disabled'],   // FR-CMP-S05-002
      parentListMerchantType: true,   // Fassbayar list shows Master / HQ Merchant (25 Nov run)
      linkCompaniesHidden: false,
      parentEditContact9: 'accepted',   // Review opens (dry run 2 Dec 2026); remark (Kai Wen 2 Dec)
      parentDetailsNotShown: [],   // not dry run on Fassbayar yet (CMP-082 Fassbayar test data to be provided)
      parentScreens: { summary: 'SCR-CMP-S05', add: 'SCR-CMP-S06', edit: 'SCR-CMP-S17', suspend: 'SCR-CMP-S25', reinstate: 'SCR-CMP-S26' },
      // Fassbayar CMP-111 Field IDs: FR-CMP-S17-001-003, 008-009, 011, 013, 016. Not dry run yet (no Fassbayar parent
      // test data): the messages are recorded on the first run
      parentEditMandatoryFieldIds: ['FR-CMP-S17-001', 'FR-CMP-S17-002', 'FR-CMP-S17-003', 'FR-CMP-S17-008', 'FR-CMP-S17-009', 'FR-CMP-S17-011',
        'FR-CMP-S17-013', 'FR-CMP-S17-016'],
      parentEditRequiredErrors: [],
      // Fassbayar CMP-108 Field IDs: FR-CMP-S06-002-004, 009-010, 012, 014, 017-018
      parentMandatoryFieldIds: ['FR-CMP-S06-002', 'FR-CMP-S06-003', 'FR-CMP-S06-004', 'FR-CMP-S06-009', 'FR-CMP-S06-010', 'FR-CMP-S06-012',
        'FR-CMP-S06-014', 'FR-CMP-S06-017', 'FR-CMP-S06-018'],
      parentRequiredErrors: ['Please enter valid Business Name', 'Please enter valid Business Short Name', 'Please enter valid Address',
        'Please enter valid Postcode', 'Please enter valid City', 'Please enter valid Name', 'Please enter valid Contact',
        'Please enter valid Email', 'Please enter valid User ID Prefix'],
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
    terminals: {   // Terminal Summary, Fassbayar sheet TRM-001 / 002 (no Sync History column in the sheet)
      screen: 'SCR-TRM-S01', statuses: ['Select One', 'Active', 'Available', 'Deleted'],
      columns: ['TID', 'Status', 'Mobile User ID', 'MID(Business Name)', 'Created Date', 'Quicklink'], syncHistory: false,
      register: {   // template TID;MID;HOST;TIDTYPE;TENURE;MUID (MUID: MBB only)
        header: ['TID', 'MID', 'HOST', 'TIDTYPE', 'TENURE', 'MUID'], defaults: {}, sheetHeader: 'TID;MID;HOST;TIDTYPE;TENURE;MUID',
        types: { retail: 'Retail', qr: 'QR', member: 'Member Info', myDebit: 'MyDebit', preAuth: 'Pre Auth', cashOut: 'Cash Out', tpa: 'TPA', upi: 'UPI', amex: 'AMEX', fasspay: 'Fasspay Wallet', duitNowStatic: 'DuitNow Static QR', superks: 'Superks' },
        expect: {   // FassBayar sheet TRM-005 .. 035 (texts the sheet gives; "rejected" without a text = any row error)
          fileError: /Please upload a valid CSV|invalid|not a valid|format/i, invalidMid: /Invalid MID/i, notRegistered: /Company not registered/i,
          invalidHost: /Invalid Service Provider/i, invalidTid: /Invalid TID/i, duplicateDb: /Duplicat/i, duplicateCsv: /Duplicated TID in CSV/i,
          // TRM-013: sheet "Unregistered IPP Plan Code : IPP999"; portal since 23 Dec 2026 "No registered MBB IPP plan code found
          // for plan code '999' with tenure 6" - both accepted (Derrick 24 Dec 2026: follow the portal)
          invalidType: /./, unknownPlan: /Unregistered IPP Plan Code\s*:\s*IPP999|No registered MBB IPP plan code found for plan code '?(IPP)?999'?/i, noApproved: /No Approved Terminal/i,
          cimbType: /./, ambPair: /No TID pair found or Prefix TID registered is wrong/i, ambType: /TID type must be Retail & MyDebit only/i,
          unmatchedType: /Unmatched TID type/i, superksHost: /./, tenure: /./,
          // TRM-033: sheet "MBB service provider"; portal "MBB or CIMB service provider, current: HLB" - both accepted (Derrick 24 Dec 2026)
          muidNotMbb: /MUID is only applicable for MBB (or CIMB )?service provider/i, muidUnknown: /Mobile user not found for MUID/i,
          muidInactive: /Mobile user is not active for MUID/i, muidOtherCompany: /Mobile user does not belong to the same company as MID/i,
          dupMbbRow: /Duplicate MBB row: same TID, MID, TIDTYPE and TENURE combination found in this file/i,
          dupMbbIpp: /Duplicate MBB IPP row: same MUID, MID, plan code and TENURE combination found in this file/i,
          mbbIppExists: /already has an MBB IPP terminal with plan code IPP006 and TENURE 6 under this merchant/i
        }
      }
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

// System Portal or Merchant Portal (environments above)
export const APP: App = envEntry?.app ?? 'system';

// Hosts the scenarios of this run should cover
export const hostsFor = (portal: Portal = PORTAL): HostProfile[] => portals[portal].hosts;

const ENV_KEY = ENV_NAME.toUpperCase().replace(/[^A-Z0-9]/g, '_');
const envValue = (name: string): string | undefined => process.env[`${ENV_KEY}_${name}`];

// Portal address. BASE_URL (if set) wins over the environment's own URL.
export const BASE_URL =
  process.env.BASE_URL ?? envValue('URL') ?? 'https://10.0.1.30:35190';

// Browser of this run (see environments above): BROWSER > <ENV>_BROWSER > the environment's browser > edge
export const BROWSER: BrowserName =
  ((process.env.BROWSER ?? envValue('BROWSER') ?? envEntry?.browser ?? 'edge').toLowerCase() as BrowserName);

// Both portals use a self-signed HTTPS certificate on an IP address
export const IGNORE_HTTPS_ERRORS =
  (process.env.IGNORE_HTTPS_ERRORS ?? 'true') === 'true';

// Login page path (same on both portals)
export const LOGIN_PATH = '/auth/login';

// Login page heading: "System Portal Login" / "Merchant Portal Login" (Merchant Portal sheet FR-MP-AUTH-S01-001)
export const LOGIN_HEADING = APP === 'merchant' ? 'Merchant Portal Login' : 'System Portal Login';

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
// The office FortiGate firewall page (24 Dec 2026): blocks SQL / script text sent to the portal. Same handling as above.
export const FIREWALL_BLOCK_TEXT = 'Intrusion Prevention Triggered';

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

// ==========================================
// 4. MERCHANT PORTAL (FassBayar only, ENV_NAME=UAT-FASSBAYAR-MP)
// ==========================================
// From the sheet FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx (Cher Lynn, 23 Dec 2026): Test Data TD-01 / 03 / 04,
// Screen Index, Field Registry SCR-MP-XCUT-S01 / AUTH-S01 / HOME-S01. Scan of the UAT portal 23-24 Dec 2026.
// Every case runs as one of three levels. User IDs are the sheet's; passwords ONLY in .env:
//   UAT_FASSBAYAR_MP_MASTER_PASSWORD / _HQ_PASSWORD / _MERCHANT_PASSWORD   (a user ID can be changed with _<LEVEL>_USERNAME)
export type MerchantLevel = 'Master' | 'HQ' | 'Merchant';
export interface MerchantLevelProfile {
  level: MerchantLevel;
  td: string;                 // Test Data ref in the sheet
  role: string;               // "Required Role" in the sheet
  user: string;
  password: string;
  allCompanies: boolean;      // All Companies menu + Home panel (Master, HQ); Merchant level: none, /company = Access Denied
}
const mpLevel = (level: MerchantLevel, td: string, role: string, user: string, allCompanies: boolean): MerchantLevelProfile => ({
  level, td, role, allCompanies,
  user: envValue(`${level.toUpperCase()}_USERNAME`) ?? user,
  password: envValue(`${level.toUpperCase()}_PASSWORD`) ?? ''
});
export const MP_LEVELS: Record<MerchantLevel, MerchantLevelProfile> = {
  Master:   mpLevel('Master',   'TD-01', 'Master Admin',   'wei001',            true),
  HQ:       mpLevel('HQ',       'TD-03', 'HQ Admin',       'hqcompany001',      true),
  Merchant: mpLevel('Merchant', 'TD-04', 'Merchant Admin', '48800001853662001', false)
};
export const MP_LEVEL_NAMES = Object.keys(MP_LEVELS) as MerchantLevel[];

export interface MpLink { text: string; href: string; masterHqOnly?: boolean }
export interface MpScreen { path: string; heading: string; title: string; masterHqOnly?: boolean; screenId: string }
const mpScreen = (screenId: string, path: string, heading: string, title = `${heading} | Fasspay`, masterHqOnly = false): MpScreen =>
  ({ screenId, path, heading, title, masterHqOnly });

export const merchantPortal = {
  titleSuffix: ' | Fasspay',
  loginTitle: 'LOGIN | Fasspay',                               // Screen Index SCR-MP-AUTH-S01
  footer: 'Copyright © Fasspay Sdn. Bhd. All Rights Reserved',
  supportedBrowsers: 'Supported browsers: Google Chrome [Ver. 38+], Mozilla Firefox [Ver. 33+], Internet Explorer [Ver. 8+], Safari [Ver. 6+]',
  wrongLogin: 'Invalid User Name or Password',                  // FR-MP-AUTH-S01-008 (Cher Lynn 23 Dec)
  accessDenied: { path: '/issue/401', title: 'Access Denied | Fasspay', heading: 'Access Denied' },
  // Main menu, in order (FR-MP-XCUT-S01-002..009)
  menu: [
    { text: 'Home', href: '/' },
    { text: 'All Companies', href: '/company', masterHqOnly: true },
    { text: 'Manage Mobile Users', href: '/mobileUser' },
    { text: 'Readers', href: '/reader' },
    { text: 'Transactions', href: '/transaction' },
    { text: 'Credit Settlements', href: '/creditSettlement' },
    { text: 'Setting', href: '/setting' },
    { text: 'Administrator', href: '/admin' }
  ] as MpLink[],
  // System Portal links the Merchant Portal must NOT have (XCUT-001..003)
  notInMenu: ['Add Mobile User', 'Register Terminal', 'Schedule Settlement', 'Add Company', 'Add a Company'],
  // Home Quicklink panels, in order (SCR-MP-HOME-S01, HOME-001..003)
  panels: [
    { title: 'All Companies', masterHqOnly: true, links: [{ text: 'Company Summary', href: '/company' }, { text: 'Parent Company Summary', href: '/company/parentCompanyListing' }] },
    { title: 'Manage Mobile Users', links: [{ text: 'Mobile User Summary', href: '/mobileUser' }] },
    { title: 'Manage Readers', links: [{ text: 'Reader Summary', href: '/reader' }] },
    { title: 'Manage Transactions', links: [{ text: 'Transaction Summary', href: '/transaction' }, { text: 'Bill Payment Report', href: '/transaction/billPaymentBatchList' }] },
    { title: 'Manage Credit Settlements', links: [{ text: 'Credit Settlement Summary', href: '/creditSettlement' }] },
    { title: 'Setting', links: [{ text: 'Change Password', href: '/setting/changePassword' }, { text: 'Support', href: '/setting/support' }] },
    { title: 'Administrator', links: [{ text: 'Manage Web Users', href: '/admin' }, { text: 'Add Web User', href: '/admin/register' }, { text: 'Audit Trail', href: '/admin/auditTrail' }] }
  ] as { title: string; masterHqOnly?: boolean; links: MpLink[] }[],
  snapshotTotal: 'Total Amount (MYR)',
  // Screens reached from the menu / Quicklinks (XCUT-007..009): heading = Screen Index name, title = "<heading> | Fasspay"
  // unless the Screen Index says otherwise (SCR-MP-CMP-S03: heading "All Parent Companies", tab "All Companies | Fasspay").
  screens: [
    mpScreen('SCR-MP-HOME-S01', '/console', '', 'Home | Fasspay'),
    mpScreen('SCR-MP-CMP-S01', '/company', 'All Companies', undefined, true),
    mpScreen('SCR-MP-CMP-S03', '/company/parentCompanyListing', 'All Parent Companies', 'All Companies | Fasspay', true),
    mpScreen('SCR-MP-MU-S01', '/mobileUser', 'All Mobile Users'),
    mpScreen('SCR-MP-RDR-S01', '/reader', 'All Readers'),
    mpScreen('SCR-MP-TXN-S01', '/transaction', 'All Transactions'),
    mpScreen('SCR-MP-TXN-S06', '/transaction/billPaymentBatchList', 'Bill Payment Report'),
    mpScreen('SCR-MP-STL-S01', '/creditSettlement', 'All Credit Settlements'),
    mpScreen('SCR-MP-AUTH-S04', '/setting/changePassword', 'Change Password'),
    mpScreen('SCR-MP-SET-S01', '/setting/support', 'Merchant Support'),
    mpScreen('SCR-MP-ADM-S01', '/admin', 'All Users'),
    mpScreen('SCR-MP-ADM-S02', '/admin/register', 'Add a Web User'),
    mpScreen('SCR-MP-ADM-S05', '/admin/auditTrail', 'User Activities')
  ]
};

// Merchant Portal records to search for and open (sheet Test Data, values as on UAT 24 Dec 2026). READ ONLY records.
export const MP_DATA = {
  mids: { td04: '048800001853662', td05: '128821328347823', td06: '202245', td07: '261210120926901', td15: '261210113220657', td17a: '202605245180403' },
  td17bTid: '51804003',
  // TD-04a: TD-04's card sale of 17 Dec 2026 (host MID 000000000102001-ACS, mobile user onn456)
  td04a: { txn: '11071342171226001677', itemid: '125283', tid: '11071342', hostMid: '000000000102001', muid: 'onn456', status: 'Settled', date: '17 Dec 2026', company: 'Onn Parent Company' },
  // TD-06c: TD-06 (Adaptis UAT Account) sale of 02 Dec 2026
  td06c: { txn: '10000841021226000489', itemid: '124816', tid: '10000841', thirdPartyRef: 'SS1796205470269', status: 'Settled', date: '02 Dec 2026', company: 'Adaptis UAT Account' },
  td07c: { txn: '00009968221226000030', tid: '00009968' },
  companies: { td04: '6', td06: '2070' },                       // itemid (company-scoped transaction lists)
  mobileUsers: { td06a: { id: 'fpndps1', itemid: '19260' }, td08: { id: 'hhacs', itemid: '74' } },
  // All Companies / Mobile Users / Readers (Test Data tab v1.3; itemids read from the Merchant Portal lists 28 Dec 2026)
  company: {
    td04: { itemid: '6', name: 'Onn Parent Company', mid: '048800001853662', authoriser: 'Ming Han' },
    td05: { itemid: '1672', name: 'TEST COMPANY AUTOMATION 2', mid: '128821328347823', authoriser: 'AUTOMATION' },
    td06: { itemid: '2070', name: 'Adaptis UAT Account', mid: '202245', authoriser: 'Automation' },
    td07: { itemid: '', name: 'TD-07', mid: '261210120926901', authoriser: 'TD-07' },
    td15: { itemid: '2302', name: 'Bistro Kita Sdn Bhd', mid: '261210113220657', authoriser: 'TD-15' },
    td17a: { itemid: '1900', name: '26may release test 304 bulk', mid: '202605245180403', authoriser: 'han han' },
    td18: { itemid: '1568', name: 'Test OCBA', mid: '990018888888710', authoriser: 'Suspend Portal' },   // TD-18a / TD-18d
    // TD-16: disposable company for the System Portal link / unlink cases (CMP-041 / 042); not linked to any parent
    td16: { itemid: '', name: 'Delima Store Holdings', mid: '261218165735398', authoriser: '' }
  },
  parents: { td01: { itemid: '1772', name: 'Wayne Enterprise I' }, td03: { itemid: '131', name: 'SS Parent Company' }, td17: { itemid: '106', name: 'gogoPWRGR' } },
  mu: {
    td05b: { id: 'automation1', itemid: '8330' }, td06a: { id: 'fpndps1', itemid: '19260' }, td07a: { id: 'qatrm965112', itemid: '' },
    td08: { id: 'hhacs', itemid: '74' }, td15a: { id: 'qatrm742502', itemid: '19293' }, td17c: { id: 'mbbbulkmhd01', itemid: '19069' },
    td18b: { id: 'test1', itemid: '8116' }
  },
  // Credit settlement batches (TD-04b / 06d / 07d) + known settled batches read from the lists 28 Dec 2026 (no Pending batch exists)
  stl: {
    td04b: { batch: '300', tid: '11071342' }, td06d: { batch: '37', tid: '10000841' }, td07d: { batch: '9', tid: '00009968' },
    td04Known: { batch: '302', itemid: '52094', range: 'true', tid: '11071342', muid: 'onn456', date: '22 Dec 2026', status: 'Successful', company: 'Onn Parent Company' },
    hqKnown: { batch: '35', itemid: '4306', range: 'false', tid: '00005836', muid: 'biller', date: '17 Oct 2024', status: 'Successful', company: 'SS Bill Payment UAT' }
  },
  // Forgot Password (AUTH-025): only disposable users (TD-10, TD-02), never the automation logins TD-01 / 03 / 04
  forgot: { td10: '48800001853662013', td02: 'wei002', unknownUser: 'nosuchuser9x' },
  rdr: {
    td06b: { id: 'P302P41L10262', itemid: '391' }, td07b: { id: '5600000001', itemid: '' }, td09: { id: 'PP01E54H10012', itemid: '587' },
    td15b: { id: '0000000000', itemid: '' }, td17d: { id: '5600990001', itemid: '1714' }, td18c: { id: '5600900001', itemid: '1713' },
    // TD-05c disposable reader (HQ-level suspend / reinstate); TD-09b may be terminated (not found in UAT on 28 Dec 2026)
    td05c: { id: '5608990001', itemid: '1715' }, td09b: { id: '5608990401', itemid: '' }
  },
  webUsers: {
    td01: 'wei001', td02: { id: 'wei002', itemid: '2071' }, td03: 'hqcompany001', td03a: 'hqcompany009', td04: '48800001853662001',
    td05a: 'abcauto2001', td07e: 'qsc261210120926001', td10: { id: '48800001853662013', itemid: '1892' },
    td03aItem: '2072'     // itemid of TD-03a hqcompany009 (HQ list, 28 Dec 2026)
  }
};

// Merchant Portal Transactions / Administrator screens (Field Registry SCR-MP-TXN-S01 / S04 / S06, ADM-S01 / S02 / S03 / S05)
export const mpScreens = {
  txnStatus: ['Select One', 'Approved', 'Reversed', 'Voided', 'Pending Signature', 'Settled', 'Expired'],
  txnFilters: [['mid', 'Merchant ID (MID)'], ['tid', 'Terminal ID (TID)'], ['muid', 'Mobile User'], ['thirdPartyReferenceNo', 'Third Party Reference No'], ['qrRefId', 'Scheme Ref Id']] as [string, string][],
  txnColumns: ['Date/ Time', 'Transaction ID (Business Name)', 'Transaction Type Status', 'Amount (Approval Code)', 'Mobile User', 'Verification Method', 'TID (MID)', 'Scheme Ref Id', 'Quicklink'],
  txnDetailLabels: ['Batch No.', 'Payment Status', 'Amount', 'Card Holder Name', 'Issuer / Card Application', 'Primary Account No.(PAN)', 'Expiry Date',
    'MID', 'Business Name', 'TID', 'Approval Code', 'Invoice No.', 'Host Reference No.', 'Third Party Reference No', 'Mobile User ID', 'Payment Type'],
  billStatus: ['Select One', 'Successful', 'Unsuccessful', 'Pending', 'Processing'],
  webUserRoles: ['Select One', 'Merchant Admin', 'Merchant Sub Admin', 'Viewer'],     // ADM-S01-006: the same at every level (Cher Lynn 17 Dec)
  webUserStatus: ['Select One', 'Active', 'Suspended', 'Resigned'],
  webUserColumns: ['User ID', 'Role', 'Status', 'Created Date', 'Quicklink'],
  addUserRoles: { Master: ['Master Sub Admin', 'Master Key Viewer', 'Master Viewer'], HQ: ['HQ Viewer'], Merchant: ['Merchant Sub Admin', 'Viewer'] } as Record<MerchantLevel, string[]>,
  salutations: ['Mr.', 'Ms.', 'Mrs'],
  auditColumns: ['Date/ Time', 'User ID (Role)', 'Action', 'Status', 'Description'],
  // ADM-051: actions the Merchant Portal cannot do, so the Action filter must not offer them
  auditNotSupported: ['Register new Mobile User', 'Register bulk Mobile Users', 'Edit Mobile User details', 'Schedule Settlement'],
  // All Companies / Mobile Users / Readers (sheet CMP-001 / 033, MU-001 / 020, RDR-001, 018, 019, 022, 031, 033)
  cmpSearch: 'MID / Name of Business / Authoriser',
  cmpStatus: ['Select One', 'Active', 'Suspended'],
  cmpColumns: ['MID (Business Name)', 'Authoriser', 'Status', 'Created Date', 'Quicklink'],
  cmpQuicklinks: ['View Details', 'View Mobile Users', 'View Readers', 'View Transactions', 'View Credit Settlements'],
  cmpNotOffered: ['Add Company', 'Add a Company', 'Suspend Company Access', 'Reinstate Company Access'],
  cmpSections: ['Business Details', 'Authoriser Details', 'Transactions Limit', 'Special Fields', 'Reference 1', 'Reference 5', 'MID Settings',
    'Contactless', 'MCCS', 'Bill Payment', 'Bypass Login Level 2', 'Mobile App Settings', 'Content Validation', 'Single Sign On (SSO)',
    'Unattended Schedule Time', 'Application Identifier', 'Types of presented QR', 'Fasstap', 'Merchant Settings', 'API Authentication Setting'],
  parentColumns: ['Business Name', 'Authoriser', 'Status', 'Activation Date/ Suspended Date', 'Quicklink'],
  parentSections: ['Business Details', 'Authoriser Details', 'Business Configurations', 'Merchant Type'],
  muSearch: 'Mobile User ID / Terminal ID (TID)',
  muStatus: ['Select One', 'Active', 'Suspended'],
  muColumns: ['MID (Business Name)', 'Mobile User ID', 'TID', 'Status', 'Created Date', 'Quicklink'],
  muQuicklinks: ['View Details', 'View Transactions', 'Suspend Mobile User Access|Reinstate Mobile User Access'],
  muSections: ['Company Details', 'Mobile User Details', 'Authorisation', 'Reader Acceptance', 'Single Sign On (SSO)', 'Unattended Usage', 'Coupon Acceptance', 'Merchant ID (MID)'],
  muDetailActions: ['View Transactions', 'Reset User PIN', 'Suspend Mobile User Access|Reinstate Mobile User Access', 'Status History', 'View Company Details'],
  muSuspendReasons: ['Resigned', 'Others'],
  rdrSearch: 'Serial Number',
  rdrStatus: ['Select One', 'Active', 'Suspended', 'Permanently Suspended'],
  rdrColumns: ['Reader Serial No.', 'Status', 'Created Date', 'MID (Business Name)', 'Quicklink'],
  rdrSuspendReasons: ['Lost', 'Not functioning', 'Deactivate - Reassignment', 'Terminate', 'Others'],
  historyColumns: ['Date / Time', 'User ID', 'Status', 'Reason', 'Description'],
  descriptionMax: 250,
  emptyDescription: 'Please enter a short description',
  // Reinstate page of a record suspended from the System Portal (sheet CMP-031 / MU-039 / RDR-033, seen in UAT 22 Dec)
  bankSuspended: (what: string) => `This ${what} has been suspended by the bank, please contact our Merchant Hotline at 03-9212 7900 for assistance.`,
  pageSize: 15,
  // Credit Settlements / Setting / Forgot & Change Password (sheet STL-001, 020, SET-001, AUTH-021, 032)
  stlSearch: 'Batch No.',
  stlStatus: ['Select One', 'Successful', 'Unsuccessful', 'Pending', 'Processing'],
  stlColumns: ['Date/ Time', 'Status', 'Batch No.', 'Mobile User ID (Business Name)', 'TID (MID)', 'Quicklink'],
  stlBatchColumns: ['Date/ Time', 'Transaction ID', 'TID', 'Approval Code', 'Status', 'Amount', 'Quicklink'],
  stlFrom: '01 Jan 2020',               // "wide date range" of the sheet
  support: { email: 'support@fasspay.com', phone: '+6015-4600 0188', guides: ['Merchant Portal User Guide', 'K9 Reader User Guide', 'Lighthouse User Guide', 'Fasstap Reader User Guide'] },
  forgotTypes: ['Merchant', 'Master Merchant', 'HQ Merchant'],
  invalidMid: 'Please enter valid MID',
  passwordMax: 50,
  // Search Standard of the Merchant Portal sheet (QA Lead 3 / 7 Dec 2026): partial from 1 character, no trim, % and _
  // wildcards, * and ? plain text, blank = the default listing (common/utils/searchStandard.ts opts.standard)
  searchStandard: 'wildcard' as const,
  noRecord: 'No record found',
  monthDays: 30     // the Transactions / Bill Payment date range is limited to one month
};
