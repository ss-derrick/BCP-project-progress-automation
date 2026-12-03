import type { PaymentTypeKey } from '../hosts';

// MIDs that already exist on an environment, for "duplicate MID" checks.
// Per environment: a MID is real data on ONE environment only.
// An environment with no entry -> the duplicate-MID scenario is skipped there.

export interface ExistingMid {
  mid: string;
  hostCode: string;      // the host it was registered with
  note: string;          // where it came from
}

export const existingMids: Record<string, ExistingMid> = {
  'UAT-APH': {
    mid: '261118112937535',
    hostCode: 'GP',
    note: 'Global Payment company created by TC-COMP-001 on 18 Nov 2026, 11:29'
  },
  'UAT-FASSBAYAR': {
    mid: '261118140251604',
    hostCode: 'GP',
    note: 'Global Payment company created by TC-COMP-001 on 18 Nov 2026, 14:02'
  }
};

// Baseline CMP-027 (Kai Wen 2 Dec 2026: "create once with the known MID"): the existing MID number is entered under
// ANOTHER service provider, taken in this order; a provider the MID is already used with (by an earlier run) is
// refused at Submit ("Duplicated. Not Available") and the next one is tried. All used: the test skips.
export interface SameMidProvider { host: string; cardSchemes: string[]; paymentTypes: PaymentTypeKey[] }
export const sameMidOtherProviders: SameMidProvider[] = [
  { host: 'UOB', cardSchemes: ['UOB VISA', 'UOB Mastercard'], paymentTypes: ['retail'] },
  { host: 'CIMB', cardSchemes: ['CIMB VISA', 'CIMB Mastercard'], paymentTypes: ['retail'] },
  { host: 'AMB', cardSchemes: ['AmBank VISA', 'AmBank Mastercard'], paymentTypes: ['retail', 'myDebit'] },
  { host: 'HLB', cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['retail'] },
  { host: 'MBB', cardSchemes: ['MBB VISA', 'MBB Mastercard'], paymentTypes: ['retail'] }
];

export const existingMidFor = (env: string): ExistingMid | undefined =>
  Object.entries(existingMids).find(([name]) => name.toUpperCase() === env.toUpperCase())?.[1];
