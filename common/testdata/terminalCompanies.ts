import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ENV_NAME, PORTAL_PROFILE, hostsFor } from '../../portals.config';
import { createCompanyForHost, withExtraMid, tenDigitMid, type NewHostCompany, type QrSchemeKey } from '../creation/hostCompanyData';
import { MAYBANK_AMEX_MID } from '../hosts';
import type { AddCompanyFormPage } from '../pages/AddCompanyFormPage';

// MIDs the Register New Terminal cases (TRM-004 .. 035) register TIDs on: the automation's OWN companies, one small company
// per host group (1 - 4 MIDs, the payment types of the Host Matrix), created on first use and kept in
// .cache/trm-companies-<env>.json (git-ignored) so later runs reuse them. A group a portal does not have is skipped.
// !! Creating a group CREATES a company (ADM_ALLOW_UAT_CHANGES=true). Upload-only checks never save anything.

export type MidRole =
  | 'ACS_RQ' | 'ACS_MI' | 'AMB' | 'HLB_R' | 'HLB_DP' | 'HLB_IPP' | 'HLB_MD' | 'HLB_PA' | 'MBB_R' | 'MBB_AMEX' | 'MBB_IPP'
  | 'GP_R' | 'GP_IPP' | 'UOB' | 'TPA' | 'CIMB_R' | 'CIMB_IPP' | 'FP' | 'OCBC' | 'NDPS' | 'A360';
export interface TrmCompany { name: string; mids: Partial<Record<MidRole, string>>; hosts: Partial<Record<MidRole, string>> }

const CACHE = path.join(__dirname, '..', '..', '.cache', `trm-companies-${ENV_NAME.toLowerCase()}.json`);
const MBB_RETAIL = ['MBB VISA', 'MBB Mastercard', 'JCB', 'UPI'];
const FP_QR: QrSchemeKey[] = ['duitNow', 'tng', 'boost', 'grabpay'];
const host = (code: string) => hostsFor().find((h) => h.code === code);
const has = (code: string, type: string) => !!host(code)?.paymentTypes.includes(type as never);

type Group = { key: string; host: string; build: () => { data: NewHostCompany; roles: MidRole[] } };
// roles[0] = the first MID row, roles[i] = extraMids[i - 1]
const GROUPS: Group[] = [
  { key: 'ACS', host: 'ACS', build: () => {
    const d = withExtraMid({ ...createCompanyForHost(host('ACS')!), cardSchemes: host('ACS')!.cardSchemes, paymentTypes: ['retail', 'qr'] }, { cardSchemes: [], paymentTypes: ['member'] });
    return { data: d, roles: ['ACS_RQ', 'ACS_MI'] };
  } },
  { key: 'AMB', host: 'AMB', build: () => ({ data: { ...createCompanyForHost(host('AMB')!), cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] }, roles: ['AMB'] }) },
  { key: 'HLB', host: 'HLB', build: () => {
    // one MID per payment type (HM-HLB-01..04). APH's HM-HLB-02 is "MyDebit + Pre Auth (own MID)", but the APH form does not
    // let both be ticked on one MID row (10 Dec 2026): MyDebit and Pre Auth get a MID each there too
    let d: NewHostCompany = { ...createCompanyForHost(host('HLB')!), cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] };
    const roles: MidRole[] = ['HLB_R'];
    if (has('HLB', 'ipp')) { d = withExtraMid(d, { cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['ipp'] }); roles.push('HLB_IPP'); }
    d = withExtraMid(d, { cardSchemes: ['HLB MyDebit'], paymentTypes: ['myDebit'] }); roles.push('HLB_MD');
    d = withExtraMid(d, { cardSchemes: ['HLB MyDebit'], paymentTypes: ['preAuth'] }); roles.push('HLB_PA');
    return { data: d, roles };
  } },
  { key: 'MBB', host: 'MBB', build: () => {
    let d: NewHostCompany = { ...createCompanyForHost(host('MBB')!), cardSchemes: MBB_RETAIL, paymentTypes: ['retail'] };
    d = withExtraMid(d, { mid: tenDigitMid(d), midPattern: MAYBANK_AMEX_MID, cardSchemes: ['MBB AMEX'], paymentTypes: ['amex'] });
    if (has('MBB', 'ipp')) d = withExtraMid(d, { cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['ipp'] });
    return { data: d, roles: has('MBB', 'ipp') ? ['MBB_R', 'MBB_AMEX', 'MBB_IPP'] : ['MBB_R', 'MBB_AMEX'] };
  } },
  { key: 'GP', host: 'GP', build: () => {
    const d = withExtraMid({ ...createCompanyForHost(host('GP')!), cardSchemes: ['VISA', 'MasterCard'], paymentTypes: ['retail'] },
      { cardSchemes: PORTAL_PROFILE.form.gpSecondMidCardSchemes ?? ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });
    return { data: d, roles: ['GP_R', 'GP_IPP'] };
  } },
  { key: 'UOB', host: 'UOB', build: () => ({ data: { ...createCompanyForHost(host('UOB')!), cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] }, roles: ['UOB'] }) },
  { key: 'TPA', host: 'TPA', build: () => ({ data: { ...createCompanyForHost(host('TPA')!), cardSchemes: host('TPA')!.cardSchemes, paymentTypes: ['tpa', 'preAuth', 'cashOut'] }, roles: ['TPA'] }) },
  { key: 'CIMB', host: 'CIMB', build: () => {
    let d: NewHostCompany = { ...createCompanyForHost(host('CIMB')!), cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] };
    if (has('CIMB', 'ipp')) d = withExtraMid(d, { cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['ipp'] });
    return { data: d, roles: has('CIMB', 'ipp') ? ['CIMB_R', 'CIMB_IPP'] : ['CIMB_R'] };
  } },
  { key: 'FP', host: 'FP', build: () => ({ data: { ...createCompanyForHost(host('FP')!), cardSchemes: [], paymentTypes: has('FP', 'duitNowQRStatic') ? ['fasspayWallet', 'duitNowQRStatic'] : ['fasspayWallet'], qrSchemes: FP_QR }, roles: ['FP'] }) },
  { key: 'OCBC', host: 'OCBC', build: () => ({ data: { ...createCompanyForHost(host('OCBC')!), cardSchemes: ['OCBC VISA', 'OCBC Mastercard'], paymentTypes: ['retail'] }, roles: ['OCBC'] }) },
  { key: 'NDPS', host: 'NDPS', build: () => {   // HM-NDPS-01: 6-digit MID (TRM-017)
    const d = createCompanyForHost(host('NDPS')!);
    // NDPS Wallet alone opened the portal's error page on save (10 Dec 2026): Retail with VISA / MasterCard (Host Matrix)
    return { data: { ...d, mid: `${Date.now()}`.slice(-6), cardSchemes: ['VISA', 'MasterCard'], paymentTypes: ['retail'] }, roles: ['NDPS'] };
  } },
  { key: 'A360', host: 'AEON360', build: () => ({ data: { ...createCompanyForHost(host('AEON360')!), cardSchemes: [], paymentTypes: ['superks'] }, roles: ['A360'] }) }   // DBA is required on the FassBayar form (10 Dec 2026)
];

const ROLE_GROUP: Record<MidRole, string> = {
  ACS_RQ: 'ACS', ACS_MI: 'ACS', AMB: 'AMB', HLB_R: 'HLB', HLB_DP: 'HLB', HLB_IPP: 'HLB', HLB_MD: 'HLB', HLB_PA: 'HLB', MBB_R: 'MBB', MBB_AMEX: 'MBB', MBB_IPP: 'MBB',
  GP_R: 'GP', GP_IPP: 'GP', UOB: 'UOB', TPA: 'TPA', CIMB_R: 'CIMB', CIMB_IPP: 'CIMB', FP: 'FP', OCBC: 'OCBC', NDPS: 'NDPS', A360: 'A360'
};
const read = (): Record<string, TrmCompany> => { try { return JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch { return {}; } };
const write = (all: Record<string, TrmCompany>) => { fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(all, null, 2)); };

export const hostCodeOf = (role: MidRole): string => GROUPS.find((g) => g.key === ROLE_GROUP[role])!.host;
export const groupAvailable = (role: MidRole): boolean => {
  const g = GROUPS.find((x) => x.key === ROLE_GROUP[role])!;
  if (!host(g.host)) return false;
  // a host's IPP MID exists only where the portal offers IPP for that host (APH: GP and ACS only)
  return !/^(HLB|MBB|CIMB)_IPP$/.test(role) || has(g.host, 'ipp');
};
export const cachedCompany = (role: MidRole): TrmCompany | undefined => read()[ROLE_GROUP[role]];

// The company holding a role's MID: from the cache, else created now (Add a Company > Submit > Confirm)
export async function trmCompany(role: MidRole, form: AddCompanyFormPage): Promise<TrmCompany> {
  const key = ROLE_GROUP[role];
  const all = read();
  if (all[key]?.mids[role]) return all[key];
  const g = GROUPS.find((x) => x.key === key)!;
  if (!host(g.host)) throw new Error(`${g.host} is not a host of ${ENV_NAME}`);
  let last: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { data, roles } = g.build();
    try {
      await test.step(`Set-up: create the TRM test company for ${g.host} (${roles.join(', ')})`, async () => {
        await form.page.goto('/company/register', { waitUntil: 'domcontentloaded', timeout: 90_000 });
        await form.open();
        await form.fillCompany(data);
        await form.fillExtraMids(data);
        await form.submit();
        await form.confirm();
        await form.verifyListed(data);
      });
      const mids = Object.fromEntries(roles.map((r, i) => [r, i === 0 ? data.mid : data.extraMids![i - 1].mid])) as TrmCompany['mids'];
      const hosts = Object.fromEntries(roles.map((r) => [r, g.host])) as TrmCompany['hosts'];
      all[key] = { name: data.business.businessName, mids, hosts };
      write(all);
      test.info().annotations.push({ type: 'info', description: `Set-up: created ${data.business.businessName} (${roles.map((r) => `${r} ${mids[r]}`).join(', ')}) for the TRM cases` });
      return all[key];
    } catch (e) {
      last = e;
      test.info().annotations.push({ type: 'info', description: `Set-up ${g.host} attempt ${attempt} failed: ${String(e).split(/\r?\n/)[0].slice(0, 200)}` });
    }
  }
  throw new Error(`Set-up: the TRM test company for ${g.host} could not be created (${String(last).split(/\r?\n/)[0].slice(0, 200)})`);
}

// The MID of a role (creates its company when needed)
export async function midOf(role: MidRole, form: AddCompanyFormPage): Promise<string> {
  const c = await trmCompany(role, form);
  const mid = c.mids[role];
  expect(mid, `MID for ${role}`).toBeTruthy();
  return mid!;
}
