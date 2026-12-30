// Companies that already exist on the portals, used by the search scenarios.
// Tests only search and view them: nothing is created, edited or suspended.
// If one is removed from UAT, pick another from the All Companies list.

export interface KnownCompany {
  mid: string;            // search with the plain MID (searching with the suffix finds nothing)
  midShown: string;       // first MID as the list shows it, with the host suffix
  businessName: string;
  authoriser: string;
  status: string;
}

// Sync company: synced to BOTH portals, same data on APH and Fassbayar.
// Seen 17 Nov 2026 on UAT-APH and UAT-Fassbayar:
//   000452839489382-ACS, 800389283402930-FP, 000452839489381-ACS
//   (Test APH Sync FB) | Nur Hazirah | ACTIVE
export const syncCompany: KnownCompany = {
  mid: '000452839489382',
  midShown: '000452839489382-ACS',
  businessName: 'Test APH Sync FB',
  authoriser: 'Nur Hazirah',
  status: 'ACTIVE'
};

// The authoriser no longer matches on both portals: someone changed it on UAT-Fassbayar.
// Seen 22 Dec 2026 on UAT-APH (JDK8 run): "Nur Hazirah"; seen 23 Dec 2026 on UAT-Fassbayar: "Testing".
// 28 Dec 2026 on UAT-Fassbayar: "Hazirah Razali" (changed by a later APH sync; dev retest notes say test data, not a bug).
export const syncCompanyAuthoriser: Record<string, string> = {
  'UAT-APH': 'Nur Hazirah',
  'UAT-FASSBAYAR': 'Hazirah Razali'
};

// TC-COMP-004 company per portal, where it is not the sync company (Kai Wen 24 Dec 2026): on UAT-APH many people
// edit "Test APH Sync FB", so its authoriser keeps changing. APH uses the FacePay company instead (authoriser
// "facepay one"), read from the APH list on 24 Dec 2026. Its business name has brackets inside: "EISR GS (Q) FIVKEH".
export const searchByMidCompanies: Record<string, KnownCompany> = {
  'UAT-APH': {
    mid: '000458010028044',
    midShown: '000458010028044-ACS',
    businessName: 'EISR GS (Q) FIVKEH',
    authoriser: 'facepay one',
    status: 'ACTIVE'
  },
  // Derrick 30 Dec 2026: FassBayar uses Test Data TD-06 (read only, never edited by the tests) instead of the sync
  // company, whose authoriser changes whenever it is edited on APH ("Testing" 23 Dec, "Hazirah Razali" 28 Dec).
  // Read from the FassBayar list on 30 Dec 2026: search 800019000000001 -> 1 record, 22 MIDs, created 09 Sep 2025.
  'UAT-FASSBAYAR': {
    mid: '800019000000001',
    midShown: '800019000000001-TPA',
    businessName: 'SS FP Test',
    authoriser: 'Tester',
    status: 'ACTIVE'
  }
};

export const syncCompanyFor = (env: string): KnownCompany =>
  Object.entries(searchByMidCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1] ?? {
    ...syncCompany,
    authoriser: Object.entries(syncCompanyAuthoriser).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1] ?? syncCompany.authoriser
  };

// Reference company = Test Data TD-06 of each baseline workbook (v1.1, 24 Nov 2026): READ ONLY, never
// edited, suspended or toggled. Used by the Company Summary search case (CMP-002). The sheet names only
// the company, so the test finds it by part of its name and reads its MID and authoriser from the list.
export interface ReferenceCompany {
  businessName: string;   // as in the Test Data sheet
  partialName: string;    // part of the business name to search with (CMP-002 step 2)
  mid: string;            // its primary MID (Company Details header "MID: ..."): opens Company Details (CMP-045)
  note: string;
}

export const referenceCompanies: Record<string, ReferenceCompany> = {
  'UAT-APH': {
    businessName: 'onn parent company',
    partialName: 'onn parent',
    mid: '048800001853662',
    note: 'APH baseline v1.1 Test Data TD-06 (a child company: search All Companies, not Parent Company Summary)'
  },
  'UAT-FASSBAYAR': {
    businessName: 'SS FP TEST',
    partialName: 'SS FP',
    mid: '800019000000001',
    note: 'Fassbayar baseline v1.1 Test Data TD-06 (all-host QA account)'
  }
};

export const referenceCompanyFor = (env: string): ReferenceCompany | undefined =>
  Object.entries(referenceCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Company whose Edit Company Details form is OPENED and read (CMP-060), never submitted:
// APH sheet = TD-07 working company (testcreate888), Fassbayar sheet = TD-06 (SS FP Test). Seen 25 Nov 2026.
export interface EditViewCompany { businessName: string; mid: string; testData: string }

export const editViewCompanies: Record<string, EditViewCompany> = {
  'UAT-APH': { businessName: 'testcreate888', mid: '202610011060002', testData: 'TD-07' },
  'UAT-FASSBAYAR': { businessName: 'SS FP Test', mid: '800019000000001', testData: 'TD-06' }
};

export const editViewCompanyFor = (env: string): EditViewCompany | undefined =>
  Object.entries(editViewCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Company whose AUTHORISER is suspended, to open Reinstate Authoriser (CMP-105, TC-COMP-026). The form is checked
// with blank remarks only (rejected by the page), so the authoriser stays suspended.
// APH: Kai Wen 1 Dec 2026 - test_automation_suspended, MID 202611391011231 (company ACTIVE, authoriser 6243532464776001
// Suspended, checked 1 Dec). Before that (30 Nov): testingparentcompany, whose authoriser was never suspended.
// Fassbayar: not given yet - Kai Wen will provide it (30 Nov 2026) if Fassbayar has the function.
export interface ReinstateAuthoriserCompany { businessName: string; parent: boolean; note: string }

export const reinstateAuthoriserCompanies: Record<string, ReinstateAuthoriserCompany> = {
  'UAT-APH': { businessName: 'test_automation_suspended', parent: false, note: 'Kai Wen 1 Dec 2026; authoriser 6243532464776001 kept Suspended' }
  // 'UAT-FASSBAYAR': to be provided by Kai Wen (30 Nov 2026)
};

export const reinstateAuthoriserCompanyFor = (env: string): ReinstateAuthoriserCompany | undefined =>
  Object.entries(reinstateAuthoriserCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Company that the Suspend / Reinstate tests REALLY suspend and reinstate (CMP-067, TC-COMP-030; also the blank-remarks
// Submit of CMP-068 / 092 and the authoriser of CMP-095, TC-COMP-038). Only with ADM_ALLOW_UAT_CHANGES=true.
// APH: Kai Wen 30 Nov 2026 - test_create_aph, MID 202611391010001 (ACTIVE, no parent, created 30 Nov 2026).
// Fassbayar: not given yet (to be provided by Kai Wen).
export interface SuspendTestCompany { businessName: string; mid: string; note: string }

export const suspendTestCompanies: Record<string, SuspendTestCompany> = {
  'UAT-APH': { businessName: 'test_create_aph', mid: '202611391010001', note: 'Kai Wen 30 Nov 2026: suspended and reinstated by the tests' }
  // 'UAT-FASSBAYAR': to be provided by Kai Wen
};

export const suspendTestCompanyFor = (env: string): SuspendTestCompany | undefined =>
  Object.entries(suspendTestCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// A company that is ALREADY Suspended, read only (CMP-098, TC-COMP-041). What it has decides what can be checked:
// View Parent only with a parent, Reinstate Authoriser only when its authoriser is suspended too.
// Fassbayar: the sheet's 112233445566778-HLB (TEST_DUP_CHILD). APH: 112233445566778 is not on APH (scan 30 Nov 2026);
// 202610011010004 "suspended acc" is (Suspended since 01 Oct 2026, no parent, authoriser active) - to be confirmed by Kai Wen.
export interface SuspendedCompany { mid: string; businessName: string; parent: boolean; authoriserSuspended: boolean; note: string }

export const suspendedCompanies: Record<string, SuspendedCompany> = {
  'UAT-APH': { mid: '202610011010004', businessName: 'suspended acc', parent: false, authoriserSuspended: false, note: 'Seen 30 Nov 2026 (scan); not the test data in the sheet' },
  'UAT-FASSBAYAR': { mid: '112233445566778', businessName: 'TEST_DUP_CHILD', parent: true, authoriserSuspended: true, note: 'Sheet test data (CMP-098)' }
};

export const suspendedCompanyFor = (env: string): SuspendedCompany | undefined =>
  Object.entries(suspendedCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Working company TD-07 of each sheet: "Edited, toggled, suspended and reinstated by the tests" (Company Details
// CMP-046 .. 058). APH: testcreate888; Fassbayar: TEST COMPANY AUTOMATION 1 (both Test Data sheets, scan 1 Dec 2026).
export interface WorkingCompany { businessName: string; mid: string }
export const workingCompanies: Record<string, WorkingCompany> = {
  'UAT-APH': { businessName: 'testcreate888', mid: '202610011060002' },
  'UAT-FASSBAYAR': { businessName: 'TEST COMPANY AUTOMATION 1', mid: '098821328347823' }
};
export const workingCompanyFor = (env: string): WorkingCompany | undefined =>
  Object.entries(workingCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Company Logo cases (FB CMP-088 / 089 / 090, 8 Dec 2026): two automation companies that had NO logo (not on the
// Remove Company Logo list, scan 8 Dec). The tests upload a logo to them and remove it again afterwards.
// TD-07 + TEST COMPANY AUTOMATION 2 (not used by any other test). APH has no logo screens (features.logoUpload).
export const logoCompanies: Record<string, string[]> = {
  'UAT-FASSBAYAR': ['TEST COMPANY AUTOMATION 1', 'TEST COMPANY AUTOMATION 2']
};
export const logoCompaniesFor = (env: string): string[] =>
  Object.entries(logoCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1] ?? [];

// Parent company cases CMP-082 / 083 (Kai Wen 2 Dec 2026). referenceParents = TD-09, view only (Parent Company Details
// labels). editParent: a parent the TESTS created (TC-COMP-510, 2 Dec), its Business Short Name is changed and saved.
// suspendParent: suspended and reinstated by the test, with linkCompanies linked to it (linked once, then kept).
export interface ParentTestData { referenceParents: string[]; editParent: string; suspendParent: string; linkCompanies: string[]; note: string }

export const parentTestData: Record<string, ParentTestData> = {
  'UAT-APH': {
    referenceParents: ['APH MM 261117160905', 'APH HQ 261117160916'],
    editParent: 'Cahaya Baru 261202143437',
    suspendParent: 'testingparentcompany1',
    linkCompanies: ['QA HLB Test 0113', 'QA HLB Test 0114'],
    note: 'Kai Wen 2 Dec 2026'
  }
  // 'UAT-FASSBAYAR': TD-09 = Master "parent B", HQ "HQ HQ BHD"; edit / suspend parent and the 2 companies to link: to be provided by Kai Wen
};

export const parentTestDataFor = (env: string): ParentTestData | undefined =>
  Object.entries(parentTestData).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];

// Test Data TD-09: reference parent companies (Master / HQ merchant). VIEW ONLY: link / unlink / suspend cases create
// their own parent (TD-09 notes). itemid = the parent's id in /company/linkCompanies?itemid= (scan 3 Dec 2026).
export interface ReferenceParents { master: string; hq: string; masterItemId: string }
const referenceParents: Record<string, ReferenceParents> = {
  'UAT-APH': { master: 'APH MM 261117160905', hq: 'APH HQ 261117160916', masterItemId: '1686' },
  'UAT-FASSBAYAR': { master: 'parent B', hq: 'HQ HQ BHD', masterItemId: '1539' }
};
export const referenceParentsFor = (env: string): ReferenceParents | undefined => referenceParents[env.toUpperCase()];
