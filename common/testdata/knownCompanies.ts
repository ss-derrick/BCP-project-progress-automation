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
// APH: Kai Wen 30 Nov 2026 - testingparentcompany (a parent company); Kai Wen suspends its authoriser first.
// Fassbayar: not given yet - Kai Wen will provide it (30 Nov 2026) if Fassbayar has the function.
export interface ReinstateAuthoriserCompany { businessName: string; parent: boolean; note: string }

export const reinstateAuthoriserCompanies: Record<string, ReinstateAuthoriserCompany> = {
  'UAT-APH': { businessName: 'testingparentcompany', parent: true, note: 'Kai Wen 30 Nov 2026; authoriser to be suspended by Kai Wen' }
  // 'UAT-FASSBAYAR': to be provided by Kai Wen (30 Nov 2026)
};

export const reinstateAuthoriserCompanyFor = (env: string): ReinstateAuthoriserCompany | undefined =>
  Object.entries(reinstateAuthoriserCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];
