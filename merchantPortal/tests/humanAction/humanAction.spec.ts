import { test } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { humanAction } from '../../../common/utils/uatChanges';

// Merchant Portal cases a person must do (Derrick 28 Dec 2026: every sheet case has a test ID in the report).
// The sheet marks them HAR (mailbox, SMS, device / payment, time window), or they would email the company authoriser
// (Export to CSV) or need a sale made on a device. Never run: each one is skipped with the reason, so the report lists it
// under Human Action Required with the sheet's steps and expected result (one row per case).
// Generated from FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx (Test Case Library) on 28 Dec 2026.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/humanAction

interface HarCase { id: string; module: string; title: string; priority: 'High' | 'Medium' | 'Low'; why: string; data: string; steps: string; expected: string }

const CASES: HarCase[] = [
  {
    id: 'TC-FB-MP-XCUT-010',
    module: 'Cross-cutting',
    title: 'Session-expiry pop-up after idle time - Merchant',
    priority: 'Medium',
    why: 'Time window (idle period)',
    data: 'TD-04',
    steps: '1. Stay idle until the pop-up appears 2. \'Yes, keep me signed in\' 3. Idle again › \'No, sign me out\' 4. Idle again and do nothing',
    expected: 'Step 1: \'Your session is about to expire\' with a countdown. Step 2: session continues. Step 3: logged out. Step 4: logged out when the countdown ends. Same behaviour at every level.'
  },
  {
    id: 'TC-FB-MP-XCUT-011',
    module: 'Cross-cutting',
    title: 'CSV exports contain only Master-scope records and mask card data - Master',
    priority: 'Medium',
    why: 'CSV export emails the company authoriser (never clicked by the automation)',
    data: 'TD-01',
    steps: '1. Export to CSV on Company Summary, Parent Company Summary, Mobile Users, Readers, Transactions, Batch Details, Web Users and Audit Trail 2. Open each file',
    expected: 'Each file holds exactly the rows of the listing as filtered on screen – only records of every company linked to the Master – through its HQs (TD-03 → TD-05, TD-06) and directly (TD-04); nothing of TD-07 (unrelated hierarchy). PAN masked (first 6 / last 4).'
  },
  {
    id: 'TC-FB-MP-XCUT-012',
    module: 'Cross-cutting',
    title: 'CSV exports contain only HQ-scope records and mask card data - HQ',
    priority: 'Medium',
    why: 'CSV export emails the company authoriser (never clicked by the automation)',
    data: 'TD-03',
    steps: '1. Export to CSV on Company Summary, Parent Company Summary, Mobile Users, Readers, Transactions, Batch Details, Web Users and Audit Trail 2. Open each file',
    expected: 'Each file holds exactly the rows of the listing as filtered on screen – only records of only the companies linked to this HQ (TD-05, TD-06); nothing of TD-04 (branch linked directly to the Master), TD-17 (sibling HQ\'s branch) and TD-07 (unrelated hierarchy). PAN masked (first 6 / last 4).'
  },
  {
    id: 'TC-FB-MP-XCUT-013',
    module: 'Cross-cutting',
    title: 'CSV exports contain only Merchant-scope records and mask card data - Merchant',
    priority: 'Medium',
    why: 'CSV export emails the company authoriser (never clicked by the automation)',
    data: 'TD-04',
    steps: '1. Export to CSV on Mobile Users, Readers, Transactions, Batch Details, Web Users and Audit Trail 2. Open each file',
    expected: 'Each file holds exactly the rows of the listing as filtered on screen – only records of its own company (TD-04); nothing of TD-05 / TD-06 (other branches under the same Master) and TD-07 (unrelated hierarchy). PAN masked (first 6 / last 4).'
  },
  {
    id: 'TC-FB-MP-AUTH-022',
    module: 'Login (AUTH)',
    title: 'Merchant resets the password with User ID + MID',
    priority: 'Medium',
    why: 'Mailbox',
    data: 'Disposable Merchant user (not the main login); mailbox TD-13',
    steps: '1. Merchant Type = Merchant, enter User ID + MID › Submit 2. Open the email',
    expected: 'Success message; reset email with link (NTF-MP-03); old password refused until the reset is completed.'
  },
  {
    id: 'TC-FB-MP-AUTH-023',
    module: 'Login (AUTH)',
    title: 'Master Merchant resets the password with User ID only',
    priority: 'Medium',
    why: 'Mailbox',
    data: 'Disposable Master user (not the main login); mailbox TD-13',
    steps: '1. Merchant Type = Master Merchant, enter User ID only › Submit 2. Open the email',
    expected: 'Success message; reset email with link (NTF-MP-03); old password refused until the reset is completed.'
  },
  {
    id: 'TC-FB-MP-AUTH-024',
    module: 'Login (AUTH)',
    title: 'HQ Merchant resets the password with User ID only',
    priority: 'Medium',
    why: 'Mailbox',
    data: 'Disposable HQ user (not the main login); mailbox TD-13',
    steps: '1. Merchant Type = HQ Merchant, enter User ID only › Submit 2. Open the email',
    expected: 'Success message; reset email with link (NTF-MP-03); old password refused until the reset is completed.'
  },
  {
    id: 'TC-FB-MP-AUTH-027',
    module: 'Login (AUTH)',
    title: 'Reset / activation page from the email link',
    priority: 'Medium',
    why: 'Mailbox + SMS',
    data: 'TD-10; TD-13',
    steps: '1. Open the email link 2. Check every element 3. Request Activation Code',
    expected: 'Page \'Reset Password\': MID, New / Retype Password (max 20), Activation Code (6 digits), Request Activation Code, Submit. Step 3: \'SMS has been sent {masked no.}\' / \'Kindly fill in the Activation Code …\' / Confirm.'
  },
  {
    id: 'TC-FB-MP-AUTH-028',
    module: 'Login (AUTH)',
    title: 'Password updated: trigger reset, activate the account and log in with the new password - Master',
    priority: 'Medium',
    why: 'Mailbox + SMS',
    data: 'TD-12a; TD-13 mailbox; TD-14 phone',
    steps: 'Run 1 (self): 1. Forgot Password with the level\'s Merchant Type 2. Open the email link 3. New password twice + SMS activation code › Submit 4. Log in with the new password 5. Log in with the old password. Run 2 (admin): 1. The level\'s admin uses Reset Password on the user (Manage Web Users) 2–5. As Run 1',
    expected: 'Step 3: success shown on the page (no result pop-up); account Active. Step 4: login succeeds with the newly updated password. Step 5: the old password is refused. Audit Trail shows the reset and the login.'
  },
  {
    id: 'TC-FB-MP-AUTH-029',
    module: 'Login (AUTH)',
    title: 'Password updated: trigger reset, activate the account and log in with the new password - HQ',
    priority: 'Medium',
    why: 'Mailbox + SMS',
    data: 'TD-12b; TD-13 mailbox; TD-14 phone',
    steps: 'Run 1 (self): 1. Forgot Password with the level\'s Merchant Type 2. Open the email link 3. New password twice + SMS activation code › Submit 4. Log in with the new password 5. Log in with the old password. Run 2 (admin): 1. The level\'s admin uses Reset Password on the user (Manage Web Users) 2–5. As Run 1',
    expected: 'Step 3: success shown on the page (no result pop-up); account Active. Step 4: login succeeds with the newly updated password. Step 5: the old password is refused. Audit Trail shows the reset and the login.'
  },
  {
    id: 'TC-FB-MP-AUTH-030',
    module: 'Login (AUTH)',
    title: 'Password updated: trigger reset, activate the account and log in with the new password - Merchant',
    priority: 'Medium',
    why: 'Mailbox + SMS',
    data: 'TD-12c; TD-13 mailbox; TD-14 phone',
    steps: 'Run 1 (self): 1. Forgot Password with the level\'s Merchant Type 2. Open the email link 3. New password twice + SMS activation code › Submit 4. Log in with the new password 5. Log in with the old password. Run 2 (admin): 1. The level\'s admin uses Reset Password on the user (Manage Web Users) 2–5. As Run 1',
    expected: 'Step 3: success shown on the page (no result pop-up); account Active. Step 4: login succeeds with the newly updated password. Step 5: the old password is refused. Audit Trail shows the reset and the login.'
  },
  {
    id: 'TC-FB-MP-AUTH-031',
    module: 'Login (AUTH)',
    title: 'Reset page field validation',
    priority: 'Low',
    why: 'Needs a fresh reset link',
    data: 'TD-10',
    steps: '1. 11 / 21 characters 2. Missing a character class 3. Retype different 4. Code 5 digits / letters',
    expected: 'Rule message; \'Your passwords does not match\'; \'Please enter valid Activation Code\'. Nothing saved.'
  },
  {
    id: 'TC-FB-MP-AUTH-048',
    module: 'Login (AUTH)',
    title: 'A reset link cannot be used a second time',
    priority: 'Medium',
    why: 'Mailbox + SMS',
    data: 'TD-12a, TD-12b or TD-12c; TD-13 mailbox; TD-14 phone',
    steps: '1. Open the reset link, set P2 with a valid activation code › Submit 2. Log in with P2, log out 3. Open the same link again 4. If a form is shown, try to set P3 with a new activation code › Submit',
    expected: 'Step 1: success. Step 2: login works. Steps 3–4: the link is refused (expired / invalid link message) – no password can be set; P3 does not work and P2 still does.'
  },
  {
    id: 'TC-FB-MP-AUTH-049',
    module: 'Login (AUTH)',
    title: 'An expired reset link or activation code is refused',
    priority: 'Medium',
    why: 'Time window + mailbox + SMS',
    data: 'TD-12a, TD-12b or TD-12c; TD-13 mailbox; TD-14 phone',
    steps: 'Run 1 (code): 1. Open the link › Request Activation Code 2. Wait more than 30 minutes (activation code validity) 3. Enter that code + a valid new password › Submit 4. Request a new code and submit. Run 2 (link): 1. Trigger a new reset 2. Wait past the link validity 3. Open the link',
    expected: 'Run 1: step 3 refused (activation code expired / invalid), password unchanged; step 4 succeeds. Run 2: the link is refused – no form; the old password still works and a new reset can be requested.'
  },
  {
    id: 'TC-FB-MP-HOME-004',
    module: 'Home',
    title: 'Snapshot totals cover Master-scope transactions only - Master',
    priority: 'Medium',
    why: 'Needs sales today',
    data: 'TD-11',
    steps: '1. Note Settled / Unsettled / Voided 2. View Details 3. Compare with today\'s transactions per company',
    expected: 'Totals equal today\'s transactions of every company linked to the Master – through its HQs (TD-03 → TD-05, TD-06) and directly (TD-04); sales of TD-07 (unrelated hierarchy) are not counted. View Details opens today\'s list for the same scope.'
  },
  {
    id: 'TC-FB-MP-HOME-005',
    module: 'Home',
    title: 'Snapshot totals cover HQ-scope transactions only - HQ',
    priority: 'Medium',
    why: 'Needs sales today',
    data: 'TD-11',
    steps: '1. Note Settled / Unsettled / Voided 2. View Details 3. Compare with today\'s transactions per company',
    expected: 'Totals equal today\'s transactions of only the companies linked to this HQ (TD-05, TD-06); sales of TD-04 (branch linked directly to the Master), TD-17 (sibling HQ\'s branch) and TD-07 (unrelated hierarchy) are not counted. View Details opens today\'s list for the same scope.'
  },
  {
    id: 'TC-FB-MP-HOME-006',
    module: 'Home',
    title: 'Snapshot totals cover Merchant-scope transactions only - Merchant',
    priority: 'Medium',
    why: 'Needs sales today',
    data: 'TD-11',
    steps: '1. Note Settled / Unsettled / Voided 2. View Details 3. Compare with today\'s transactions per company',
    expected: 'Totals equal today\'s transactions of its own company (TD-04); sales of TD-05 / TD-06 (other branches under the same Master) and TD-07 (unrelated hierarchy) are not counted. View Details opens today\'s list for the same scope.'
  },
  {
    id: 'TC-FB-MP-MU-028',
    module: 'Manage Mobile Users',
    title: 'Reset User PIN of an in-scope mobile user - Master',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-08; TD-13',
    steps: '1. Reset User PIN 2. Check the pop-up 3. Cancel, reopen, Continue 4. Ok 5. Email',
    expected: 'Pop-up \'Are you sure you want to reset User PIN?\' / \'If you continue, an activation email will be sent to {email}\'; Cancel changes nothing; Continue: \'Email has been sent to [{email}]\' / \'Mobile User should follow the instructions in activation email.\' / Ok reloads. Audit \'Reset Mobile User PIN\' by this user. Email NTF-MP-04.'
  },
  {
    id: 'TC-FB-MP-MU-029',
    module: 'Manage Mobile Users',
    title: 'Reset User PIN of an in-scope mobile user - HQ',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-05b; TD-13',
    steps: '1. Reset User PIN 2. Check the pop-up 3. Cancel, reopen, Continue 4. Ok 5. Email',
    expected: 'Pop-up \'Are you sure you want to reset User PIN?\' / \'If you continue, an activation email will be sent to {email}\'; Cancel changes nothing; Continue: \'Email has been sent to [{email}]\' / \'Mobile User should follow the instructions in activation email.\' / Ok reloads. Audit \'Reset Mobile User PIN\' by this user. Email NTF-MP-04.'
  },
  {
    id: 'TC-FB-MP-MU-030',
    module: 'Manage Mobile Users',
    title: 'Reset User PIN of an in-scope mobile user - Merchant',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-08; mailbox TD-13',
    steps: '1. Reset User PIN 2. Check the pop-up 3. Cancel, reopen, Continue 4. Ok 5. Email',
    expected: 'Pop-up \'Are you sure you want to reset User PIN?\' / \'If you continue, an activation email will be sent to {email}\'; Cancel changes nothing; Continue: \'Email has been sent to [{email}]\' / \'Mobile User should follow the instructions in activation email.\' / Ok reloads. Audit \'Reset Mobile User PIN\' by this user. Email NTF-MP-04.'
  },
  {
    id: 'TC-FB-MP-MU-040',
    module: 'Manage Mobile Users',
    title: 'A suspended mobile user cannot use the mobile app - Merchant',
    priority: 'Medium',
    why: 'Device',
    data: 'TD-08; device TD-14',
    steps: '1. Suspend 2. Log in to the app 3. Reinstate and log in',
    expected: 'Step 2 refused; step 3 works.'
  },
  {
    id: 'TC-FB-MP-TXN-029',
    module: 'Manage Transactions',
    title: 'Merchant and Customer receipts match the Receipt Registry - Master',
    priority: 'Low',
    why: 'One transaction per receipt type',
    data: 'TD-11 (one per receipt type)',
    steps: 'Download both receipts per transaction type; compare with the System Portal Receipt Registry',
    expected: 'Each PDF matches its template; PAN masked; QR receipts show Scheme Ref and Issuer Name. Same PDF at every level.'
  },
  {
    id: 'TC-FB-MP-TXN-030',
    module: 'Manage Transactions',
    title: 'Merchant and Customer receipts match the Receipt Registry - HQ',
    priority: 'Low',
    why: 'One transaction per receipt type',
    data: 'TD-11 (one per receipt type)',
    steps: 'Download both receipts per transaction type; compare with the System Portal Receipt Registry',
    expected: 'Each PDF matches its template; PAN masked; QR receipts show Scheme Ref and Issuer Name. Same PDF at every level.'
  },
  {
    id: 'TC-FB-MP-TXN-031',
    module: 'Manage Transactions',
    title: 'Merchant and Customer receipts match the Receipt Registry - Merchant',
    priority: 'Medium',
    why: 'One transaction per receipt type',
    data: 'TD-11 (one per receipt type)',
    steps: 'Download both receipts per transaction type; compare with the System Portal Receipt Registry',
    expected: 'Each PDF matches its template; PAN masked; QR receipts show Scheme Ref and Issuer Name. Same PDF at every level.'
  },
  {
    id: 'TC-FB-MP-TXN-034',
    module: 'Manage Transactions',
    title: 'Void Payment Now shown only at merchant level on an unsettled sale - Merchant',
    priority: 'High',
    why: 'Needs an approved unsettled sale made on a TD-04 device (TD-11; ask Cher Lynn)',
    data: 'TD-11 approved unsettled sale; a settled and a voided sale',
    steps: '1. Open the approved unsettled TD-11 sale 2. Open a settled and a voided sale',
    expected: 'Step 1: \'The credit settlement for this transaction is still pending\' and \'Void Payment Now\'. Step 2: no void button.'
  },
  {
    id: 'TC-FB-MP-TXN-035',
    module: 'Manage Transactions',
    title: 'Void a card sale from the Merchant Portal - Merchant',
    priority: 'High',
    why: 'Needs a fresh approved sale',
    data: 'TD-11 approved unsettled card sale',
    steps: '1. Void Payment Now 2. Review & Confirm 3. Submit 4. Close',
    expected: 'Step 2: Transaction ID, Approval Code, Invoice No., Date / Time, Batch No., Amount, Card Holder, masked PAN. Step 3: Complete. Step 4: Voided; void receipt; Audit \'Void a transaction\'; void reaches the host.'
  },
  {
    id: 'TC-FB-MP-TXN-036',
    module: 'Manage Transactions',
    title: 'Void pop-up uses the same formats as Transaction Details - Merchant',
    priority: 'Medium',
    why: 'Needs an approved unsettled sale made on a TD-04 device (TD-11; ask Cher Lynn)',
    data: 'TD-11',
    steps: 'Compare the pop-up with Transaction Details',
    expected: 'Same formats as Transaction Details: date \'dd Mmm yyyy / hh:mm:ss\', Invoice No. with leading zeros (6 digits), Amount \'MYR 0.00\'.'
  },
  {
    id: 'TC-FB-MP-TXN-037',
    module: 'Manage Transactions',
    title: 'Void a QR sale from the Merchant Portal - Merchant',
    priority: 'Medium',
    why: 'Needs a QR sale',
    data: 'TD-11 QR sale',
    steps: 'Void the QR sale',
    expected: 'Voided (or refused for QR types that cannot be voided).'
  },
  {
    id: 'TC-FB-MP-TXN-038',
    module: 'Manage Transactions',
    title: 'Void refused when the host declines or times out - Merchant',
    priority: 'Low',
    why: 'Host simulator',
    data: 'TD-11 + host simulator',
    steps: 'Void while the simulator declines / times out',
    expected: 'Error; stays Approved; no void receipt.'
  },
  {
    id: 'TC-FB-MP-TXN-042',
    module: 'Manage Transactions',
    title: 'Bill Payment Report lists Master-scope batches only - Master',
    priority: 'Medium',
    why: 'Needs bill payment data',
    data: 'TD-06e and a bill payment company outside the scope',
    steps: '1. Search a one-month range 2. Open a batch',
    expected: 'Only batches of every company linked to the Master – through its HQs (TD-03 → TD-05, TD-06) and directly (TD-04).'
  },
  {
    id: 'TC-FB-MP-TXN-043',
    module: 'Manage Transactions',
    title: 'Bill Payment Report lists HQ-scope batches only - HQ',
    priority: 'Medium',
    why: 'Needs bill payment data',
    data: 'TD-06e and a bill payment company outside the scope',
    steps: '1. Search a one-month range 2. Open a batch',
    expected: 'Only batches of only the companies linked to this HQ (TD-05, TD-06).'
  },
  {
    id: 'TC-FB-MP-TXN-044',
    module: 'Manage Transactions',
    title: 'Bill Payment Report lists Merchant-scope batches only - Merchant',
    priority: 'Medium',
    why: 'Needs bill payment data',
    data: 'TD-06e and a bill payment company outside the scope',
    steps: '1. Search a one-month range 2. Open a batch',
    expected: 'Only batches of its own company (TD-04).'
  },
  {
    id: 'TC-FB-MP-STL-026',
    module: 'Manage Credit Settlements',
    title: 'Settle a pending batch from the Merchant Portal - Merchant',
    priority: 'High',
    why: 'Needs a pending batch with sales',
    data: 'TD-04 pending batch with ≥1 sale',
    steps: '1. Settle Credit 2. Review & Confirm 3. Submit 4. Close',
    expected: 'Step 2: Batch No.; Issuer / No. of Sales / Total Amount (MYR) with TOTAL = batch totals. Step 3: Complete. Step 4: batch leaves Pending; Audit \'Do settle batch\'; report available.'
  },
  {
    id: 'TC-FB-MP-ADM-023',
    module: 'Administrator',
    title: 'Add a web user of the Master level and activate it - Master',
    priority: 'High',
    why: 'Mailbox for step 4',
    data: 'Generated user; mailbox TD-13',
    steps: '1. Fill every field (a role of this level) › Submit 2. Back, then Submit 3. Confirm 4. Activation email 5. Check All Users at the other levels',
    expected: 'Step 3: Complete with the new User ID; listed for this level; Audit \'Register new Web User\'. Step 4: NTF-MP-01. Step 5: the new user is not visible to TD-07 (unrelated hierarchy).'
  },
  {
    id: 'TC-FB-MP-ADM-024',
    module: 'Administrator',
    title: 'Add a web user of the HQ level and activate it - HQ',
    priority: 'High',
    why: 'Mailbox for step 4',
    data: 'Generated user; mailbox TD-13',
    steps: '1. Fill every field (a role of this level) › Submit 2. Back, then Submit 3. Confirm 4. Activation email 5. Check All Users at the other levels',
    expected: 'Step 3: Complete with the new User ID; listed for this level; Audit \'Register new Web User\'. Step 4: NTF-MP-01. Step 5: the new user is not visible to TD-04 (branch linked directly to the Master), TD-17 (sibling HQ\'s branch) and TD-07 (unrelated hierarchy).'
  },
  {
    id: 'TC-FB-MP-ADM-025',
    module: 'Administrator',
    title: 'Add a web user of the Merchant level and activate it - Merchant',
    priority: 'High',
    why: 'Mailbox for step 4',
    data: 'Generated user; mailbox TD-13',
    steps: '1. Fill every field (a role of this level) › Submit 2. Back, then Submit 3. Confirm 4. Activation email 5. Check All Users at the other levels',
    expected: 'Step 3: Complete with the new User ID; listed for this level; Audit \'Register new Web User\'. Step 4: NTF-MP-01. Step 5: the new user is not visible to TD-05 / TD-06 (other branches under the same Master) and TD-07 (unrelated hierarchy).'
  },
  {
    id: 'TC-FB-MP-ADM-035',
    module: 'Administrator',
    title: 'Reset an in-scope web user\'s password - Master',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-02; TD-13',
    steps: '1. Reset Password 2. Pop-up 3. Continue 4. Ok 5. Email',
    expected: '\'Are you sure you want to reset password?\' / \'Yes, an activation email will be sent to {email}\'; Continue: \'Email has been sent to {email}\' / \'Kindly follow the instructions in the email to reset your merchant portal password.\'; old password then refused; Audit \'Reset Web User password\'.'
  },
  {
    id: 'TC-FB-MP-ADM-036',
    module: 'Administrator',
    title: 'Reset an in-scope web user\'s password - HQ',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-03a; TD-13',
    steps: '1. Reset Password 2. Pop-up 3. Continue 4. Ok 5. Email',
    expected: '\'Are you sure you want to reset password?\' / \'Yes, an activation email will be sent to {email}\'; Continue: \'Email has been sent to {email}\' / \'Kindly follow the instructions in the email to reset your merchant portal password.\'; old password then refused; Audit \'Reset Web User password\'.'
  },
  {
    id: 'TC-FB-MP-ADM-037',
    module: 'Administrator',
    title: 'Reset an in-scope web user\'s password - Merchant',
    priority: 'Medium',
    why: 'Mailbox for step 5',
    data: 'TD-10; TD-13',
    steps: '1. Reset Password 2. Pop-up 3. Continue 4. Ok 5. Email',
    expected: '\'Are you sure you want to reset password?\' / \'Yes, an activation email will be sent to {email}\'; Continue: \'Email has been sent to {email}\' / \'Kindly follow the instructions in the email to reset your merchant portal password.\'; old password then refused; Audit \'Reset Web User password\'.'
  }
];

test.describe('Merchant Portal human action cases', { tag: '@humanAction' }, () => {
  for (const c of CASES) {
    test(c.title, testCase({ id: c.id, module: c.module, priority: c.priority }), async () => {
      humanAction(`${c.why} (test data: ${c.data}). Steps: ${c.steps} Expected: ${c.expected}`);
    });
  }
});
