// A Pending batch made ON PURPOSE for the Settle Credit test (sheet STL-004, 8 Dec 2026). Settling cannot be undone and
// settles a merchant's money, so the test NEVER picks "the first Pending batch": it settles only the batch named here,
// from .env per environment, as "<Batch No.>/<TID>" (e.g. UAT_APH_SETTLE_BATCH=000061/00005536): a Batch No. is per
// terminal, so the TID makes it unique. Not set -> the settle step is skipped (Human action). Also needs
// ADM_ALLOW_UAT_CHANGES=true.
import { ENV_NAME } from '../../portals.config';

const envName = `${ENV_NAME.replace(/-/g, '_').toUpperCase()}_SETTLE_BATCH`;
const [batchNo = '', tid = ''] = (process.env[envName] ?? '').trim().split('/').map((s) => s.trim());

export const settleBatch = { batchNo, tid, envName };
