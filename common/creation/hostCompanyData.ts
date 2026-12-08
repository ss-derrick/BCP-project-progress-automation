import type { HostProfile } from '../hosts';
import type { PaymentTypeKey } from '../hosts/types';
import type { BusinessDetails, AuthoriserDetails, CompanyExtras } from './types';
import { PORTAL_PROFILE, type PortalProfile } from '../../portals.config';
import { pick, randInt, letters } from '../utils/random';
import * as R from './randomCompanyData';
import { CREATION_EMAIL } from '../testdata/testMailbox';

// Authoriser email: the team test mailbox softspace.automation@gmail.com for every new company (Kai Wen 8 Dec 2026;
// common/testdata/testMailbox.ts; .env AUTHORISER_EMAIL / ADM_TEST_EMAIL can point it elsewhere). Was: a random
// <name>.<xxxx>@example.com per company unless AUTHORISER_EMAIL was set.
export const AUTHORISER_EMAIL = CREATION_EMAIL;

// Builds a NEW company for one host that is valid on the given portal.
// RANDOM on every call: business, authoriser, location, bank, MCC, references
// (pools in randomCompanyData.ts). UNIQUE: business name, short name, user ID
// prefix and MID carry a timestamp, so runs never collide and a company can be
// traced to its run. Lengths come from the portal's form rules
// (portals.config.ts); MID rule, card schemes and payment types from the host.
// Transaction limits are not touched (the form's defaults stay).

export interface NewHostCompany {
  host: HostProfile;
  business: BusinessDetails;
  authoriser: AuthoriserDetails;
  extras: CompanyExtras;         // fields only some portals have (Fassbayar fills them)
  mid: string;
  cardSchemes: string[];
  paymentTypes: PaymentTypeKey[];
  // portal-only MID-row values (the portal page uses the one it has)
  hostSwingPriority: number;     // APH
  dba: string;                   // Fassbayar (max 25)
  // More MID rows of the same company ("Add another MID"), rows 1, 2, ... Same host as row 0.
  extraMids?: ExtraMid[];
  // QR schemes ticked under Fasspay Wallet (Fasspay QR Host), e.g. ['duitNow', 'tng', 'boost', 'grabpay']
  qrSchemes?: QrSchemeKey[];
}

// QR scheme boxes shown under Fasspay Wallet once it is ticked (scan 25 Nov 2026, APH,
// explore/scan/addCompanyHosts.scan.ts): key = box prefix ("<key>QRCheckbox<row>"), value = label
export const QR_SCHEMES = {
  fasspay: 'Fasspay QR', alipay: 'Alipay QR', boost: 'Boost QR', grabpay: 'GrabPay QR', maybank: 'Maybank QR',
  mcash: 'MCash QR', tng: 'TnG QR', unionpay: 'UnionPay QR', shopeepay: 'ShopeePay QR', wechatpaycn: 'WeChat Pay CN',
  duitNow: 'DuitNow QR'
} as const;
export type QrSchemeKey = keyof typeof QR_SCHEMES;

// One more MID row: its own unique MID, card schemes and payment types (portal-only values like row 0)
export interface ExtraMid {
  mid: string;
  cardSchemes: string[];
  paymentTypes: PaymentTypeKey[];
  qrSchemes?: QrSchemeKey[];
  hostSwingPriority: number;     // APH
  dba: string;                   // Fassbayar
  status?: 'enable' | 'disable'; // MID Status radios midStatus{n} (default Enable; baseline CMP-028, 2 Dec 2026)
  host?: HostProfile;            // another host than MID 1's (one company, every host: baseline CMP-101, 2 Dec 2026)
}

// The company with one more MID row of the same host, e.g. Aeon Credit "Member Info on its own MID"
// (baseline CMP-009). MID = row 0's 12-digit stamp + 3 other random digits, so it is unique and traceable.
// row.mid / row.midPattern: a MID with another rule than the host's, e.g. Maybank AMEX = 10 digits
// (baseline CMP-013, MAYBANK_AMEX_MID; tenDigitMid() below).
export function withExtraMid(
  data: NewHostCompany,
  row: { cardSchemes: string[]; paymentTypes: PaymentTypeKey[]; qrSchemes?: QrSchemeKey[]; mid?: string; midPattern?: RegExp; status?: 'enable' | 'disable'; host?: HostProfile }
): NewHostCompany {
  const taken = new Set([data.mid, ...(data.extraMids ?? []).map((m) => m.mid)]);
  let mid = row.mid ?? data.mid;
  while (!row.mid && taken.has(mid)) mid = `${data.mid.slice(0, 12)}${String(randInt(0, 999)).padStart(3, '0')}`;
  const rowHost = row.host ?? data.host;
  const rule = row.midPattern ?? rowHost.midPattern;
  if (!rule.test(mid) || taken.has(mid)) {
    throw new Error(`MID ${mid} does not match ${rowHost.name}'s rule ${rule} or is already used`);
  }
  const { mid: _m, midPattern: _p, ...rest } = row;
  const extra: ExtraMid = { mid, ...rest, hostSwingPriority: data.hostSwingPriority, dba: data.dba };
  return { ...data, extraMids: [...(data.extraMids ?? []), extra] };
}

// A 10-digit MID from row 0's timestamp (MMddHHmmss), e.g. for a Maybank AMEX MID: unique per second, traceable
export const tenDigitMid = (data: NewHostCompany): string => data.mid.slice(2, 12);

// yyMMddHHmmss, e.g. 261118103045
function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}` +
    `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

export function createCompanyForHost(host: HostProfile, portal: PortalProfile = PORTAL_PROFILE): NewHostCompany {
  const s = stamp();
  const form = portal.form;
  const fit = (text: string, max: number) => text.slice(0, max);

  // MID: 12-digit stamp + 3 random digits = 15 (checked against the host's rule)
  const mid = `${s}${String(randInt(0, 999)).padStart(3, '0')}`;
  if (!host.midPattern.test(mid)) {
    throw new Error(`Generated MID ${mid} does not match ${host.name}'s rule ${host.midPattern}`);
  }

  const { name, trade } = R.businessName(s, form.businessNameMax);   // e.g. "Sinar Jaya Trading 261118103045"
  const loc = pick(R.LOCATIONS);
  const person = R.authoriserPerson();
  const contactBody = R.mobileBody();
  if (!form.contactBody.test(contactBody)) {
    throw new Error(`Generated contact number ${contactBody} does not match ${portal.name}'s rule ${form.contactBody}`);
  }

  return {
    host,
    business: {
      businessName: name,
      businessShortName: fit(`${trade.replace(/\s+/g, '')}${s}`, 25),   // trade name cut, stamp kept
      registrationNo: R.registrationNo(),
      address1: R.address1(),
      address2: R.address2(),
      postcode: loc.postcode,
      city: loc.city,
      state: loc.state,
      businessContact: R.landline(loc)
    },
    authoriser: {
      salutation: person.salutation,
      fullName: fit(person.fullName, form.nameLength[1]),
      contactPrefix: R.mobilePrefix(),
      contactBody,
      email: AUTHORISER_EMAIL || R.emailFor(person.fullName),
      userIdPrefix: `${letters(3)}${s}`                 // e.g. "kqz261118103045", unique
    },
    extras: {
      sst: R.sstNo(),
      tin: R.tinNo(),
      bankName: pick(R.BANKS),
      bankAccountNo: R.bankAccountNo(),
      bankAccountHolder: fit(name, 50),
      mcc: pick(R.MCC_CODES),
      references: [1, 2, 3, 4, 5].map(R.referenceValue)
    },
    mid,
    cardSchemes: host.cardSchemes.slice(0, 1),           // the host's first scheme, e.g. VISA
    paymentTypes: host.paymentTypes.slice(0, 1),         // the host's first payment type, e.g. retail
    hostSwingPriority: 1,
    dba: fit(`${trade} ${s}`, 25)
  };
}
