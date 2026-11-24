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
  note: string;
}

export const referenceCompanies: Record<string, ReferenceCompany> = {
  'UAT-APH': {
    businessName: 'onn parent company',
    partialName: 'onn parent',
    note: 'APH baseline v1.1 Test Data TD-06 (a child company: search All Companies, not Parent Company Summary)'
  },
  'UAT-FASSBAYAR': {
    businessName: 'SS FP TEST',
    partialName: 'SS FP',
    note: 'Fassbayar baseline v1.1 Test Data TD-06 (all-host QA account)'
  }
};

export const referenceCompanyFor = (env: string): ReferenceCompany | undefined =>
  Object.entries(referenceCompanies).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];
