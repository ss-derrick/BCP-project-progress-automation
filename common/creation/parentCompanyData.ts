import type { BusinessDetails, AuthoriserDetails } from './types';
import { PORTAL_PROFILE, hostsFor, type PortalProfile } from '../../portals.config';
import { createCompanyForHost } from './hostCompanyData';
import { CREATION_EMAIL } from '../testdata/testMailbox';

// A NEW parent company (All Companies > Add a Parent Company, /company/registerMasterMerchant; CMP-080 / 081).
// The parent form has the company form's Business + Authoriser details and a Merchant Type radio, no MID
// (dry run 2 Dec 2026, explore/scan/addParentCompany.scan.ts, both portals). Business / authoriser values come from
// the same random generator as Add a Company (unique name, short name and User ID prefix carry a timestamp).
// Authoriser email: the team test mailbox (TD-18, Kai Wen 2 Dec 2026) so a tester can check the welcome email (NTF-04);
// since 8 Dec 2026 always softspace.automation@gmail.com unless .env says otherwise (common/testdata/testMailbox.ts).

export type MerchantType = 'Master Merchant' | 'HQ Merchant';

export interface NewParentCompany {
  business: BusinessDetails;
  authoriser: AuthoriserDetails;
  merchantType: MerchantType;
}

export function createParentCompany(merchantType: MerchantType, portal: PortalProfile = PORTAL_PROFILE): NewParentCompany {
  const { business, authoriser } = createCompanyForHost(hostsFor()[0], portal);   // host only feeds the MID, not used here
  return { business, authoriser: { ...authoriser, email: CREATION_EMAIL }, merchantType };
}
