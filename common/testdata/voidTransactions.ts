// Sales made ON PURPOSE for the void tests (sheet TXN-013 / 014 / 015, 8 Dec 2026). A void cannot be undone, so the
// void tests NEVER pick "the newest sale": they void only a Transaction ID named here, from .env, per environment
// (e.g. UAT_APH_VOID_TRX_ID=...). Make the sale on the test device first (sheet TD-16a / TD-16c), then name it.
// Not set -> the void step is skipped (Human action). Voiding also needs ADM_ALLOW_UAT_CHANGES=true.
import { ENV_NAME } from '../../portals.config';

const key = ENV_NAME.replace(/-/g, '_').toUpperCase();
const env = (name: string): string => (process.env[`${key}_${name}`] ?? '').trim();

export const voidTransactions = {
  // TXN-013: an Approved CARD sale to void once (sheet TD-16a)
  card: env('VOID_TRX_ID'),
  // TXN-014 step 3: another Approved sale, Submit clicked twice quickly (only one void may be processed)
  doubleClick: env('DOUBLE_VOID_TRX_ID'),
  // TXN-015 step 1: an Approved DuitNow / Fasspay QR sale to void (sheet TD-16c)
  qr: env('VOID_QR_TRX_ID'),
  envNames: { card: `${key}_VOID_TRX_ID`, doubleClick: `${key}_DOUBLE_VOID_TRX_ID`, qr: `${key}_VOID_QR_TRX_ID` }
};
