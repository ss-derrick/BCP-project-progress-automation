import { test } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';

// Merchant Portal cases that log in AS a disposable user (lockout TD-12a/b/c, suspended TD-02 / TD-03a / TD-10 / TD-05a,
// open reset TD-10, change password / password history TD-12a/b/c, unrelated hierarchy TD-07). On 28 Dec 2026 every one
// of these users refused the shared test password (Cher Lynn: "all password are ..."), so they are probably not
// activated yet, and wei002 (TD-02) is Suspended. Each case is listed with its sheet ID and skipped with the reason and
// the sheet's steps (report: Human Action Required) until the passwords are confirmed: a wrong password counts towards
// the 3-failure lockout, so the tests never try to log in as these users with a password that is not known to work.
// Generated from FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx (Test Case Library) on 28 Dec 2026.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/login/disposableUsers.spec.ts

interface BlockedCase { id: string; module: string; title: string; priority: 'High' | 'Medium' | 'Low'; td: string; why: string; steps: string; expected: string }

const CASES: BlockedCase[] = [
  {
    id: 'TC-FB-MP-XCUT-004',
    module: 'Cross-cutting',
    title: 'A user of an unrelated hierarchy sees none of the TD-01 hierarchy data - Master',
    priority: 'Medium',
    td: 'TD-07',
    why: 'the TD-07 user qsc261210120926001 (TD-07e; no TD-07 Master / HQ user in Test Data) cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. As the TD-07 user open every listing 2. Search for the TD-05 MID, TD-08 mobile user, TD-09 reader, a TD-11 transaction ID, a TD-04b and the TD-10 web user 3. Open the same records by direct URL',
    expected: 'Nothing of the TD-01 hierarchy is listed or found; direct URLs open Access Denied.'
  },
  {
    id: 'TC-FB-MP-XCUT-005',
    module: 'Cross-cutting',
    title: 'A user of an unrelated hierarchy sees none of the TD-01 hierarchy data - HQ',
    priority: 'Medium',
    td: 'TD-07',
    why: 'the TD-07 user qsc261210120926001 (TD-07e; no TD-07 Master / HQ user in Test Data) cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. As the TD-07 user open every listing 2. Search for the TD-05 MID, TD-08 mobile user, TD-09 reader, a TD-11 transaction ID, a TD-04b and the TD-10 web user 3. Open the same records by direct URL',
    expected: 'Nothing of the TD-01 hierarchy is listed or found; direct URLs open Access Denied.'
  },
  {
    id: 'TC-FB-MP-XCUT-006',
    module: 'Cross-cutting',
    title: 'A user of an unrelated hierarchy sees none of the TD-01 hierarchy data - Merchant',
    priority: 'Medium',
    td: 'TD-07',
    why: 'the TD-07 user qsc261210120926001 (TD-07e; no TD-07 Master / HQ user in Test Data) cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. As the TD-07 user open every listing 2. Search for the TD-05 MID, TD-08 mobile user, TD-09 reader, a TD-11 transaction ID, a TD-04b and the TD-10 web user 3. Open the same records by direct URL',
    expected: 'Nothing of the TD-01 hierarchy is listed or found; direct URLs open Access Denied.'
  },
  {
    id: 'TC-FB-MP-AUTH-006',
    module: 'Login (AUTH)',
    title: 'Failed-login counter resets after a successful login (wrong, right) - Master',
    priority: 'Medium',
    td: 'TD-12a',
    why: 'the TD-12a user wei003 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message. Step 2: login succeeds with the current password. Steps 4–5: the account stays Active and login succeeds – the counter was reset to 0 at step 2 (otherwise step 4 would reach 3 failures and suspend it).'
  },
  {
    id: 'TC-FB-MP-AUTH-007',
    module: 'Login (AUTH)',
    title: 'Failed-login counter resets after a successful login (wrong, right) - HQ',
    priority: 'Medium',
    td: 'TD-12b',
    why: 'the TD-12b user hqcompany007 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message. Step 2: login succeeds with the current password. Steps 4–5: the account stays Active and login succeeds – the counter was reset to 0 at step 2 (otherwise step 4 would reach 3 failures and suspend it).'
  },
  {
    id: 'TC-FB-MP-AUTH-008',
    module: 'Login (AUTH)',
    title: 'Failed-login counter resets after a successful login (wrong, right) - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message. Step 2: login succeeds with the current password. Steps 4–5: the account stays Active and login succeeds – the counter was reset to 0 at step 2 (otherwise step 4 would reach 3 failures and suspend it).'
  },
  {
    id: 'TC-FB-MP-AUTH-009',
    module: 'Login (AUTH)',
    title: 'Failed-login counter increases and resets after 2 wrong attempts (wrong, wrong, right) - Master',
    priority: 'Medium',
    td: 'TD-12a',
    why: 'the TD-12a user wei003 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password twice 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message each time; the account stays Active. Step 2: login succeeds with the current password. Steps 4–5: still Active and login succeeds – the counter was reset at step 2.'
  },
  {
    id: 'TC-FB-MP-AUTH-010',
    module: 'Login (AUTH)',
    title: 'Failed-login counter increases and resets after 2 wrong attempts (wrong, wrong, right) - HQ',
    priority: 'Medium',
    td: 'TD-12b',
    why: 'the TD-12b user hqcompany007 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password twice 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message each time; the account stays Active. Step 2: login succeeds with the current password. Steps 4–5: still Active and login succeeds – the counter was reset at step 2.'
  },
  {
    id: 'TC-FB-MP-AUTH-011',
    module: 'Login (AUTH)',
    title: 'Failed-login counter increases and resets after 2 wrong attempts (wrong, wrong, right) - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password twice 2. Enter the current password 3. Log out 4. Enter a wrong password twice 5. Enter the current password',
    expected: 'Step 1: failed-login message each time; the account stays Active. Step 2: login succeeds with the current password. Steps 4–5: still Active and login succeeds – the counter was reset at step 2.'
  },
  {
    id: 'TC-FB-MP-AUTH-012',
    module: 'Login (AUTH)',
    title: 'Failed-login counter: three wrong passwords suspend the web user (wrong, wrong, wrong, right) - Master',
    priority: 'Medium',
    td: 'TD-12a',
    why: 'the TD-12a user wei003 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 3 times for the TD-12a user of this level 2. Enter the current (correct) password 3. Reinstate the user (Manage Web Users) and log in',
    expected: 'Steps 1–2: after the 3rd failure the account is Suspended; the correct password in step 2 is refused with \'Your account is suspended\' (status visible in Manage Web Users and Status History). Step 3: login works and the counter starts again from 0.'
  },
  {
    id: 'TC-FB-MP-AUTH-013',
    module: 'Login (AUTH)',
    title: 'Failed-login counter: three wrong passwords suspend the web user (wrong, wrong, wrong, right) - HQ',
    priority: 'Medium',
    td: 'TD-12b',
    why: 'the TD-12b user hqcompany007 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 3 times for the TD-12b user of this level 2. Enter the current (correct) password 3. Reinstate the user (Manage Web Users) and log in',
    expected: 'Steps 1–2: after the 3rd failure the account is Suspended; the correct password in step 2 is refused with \'Your account is suspended\' (status visible in Manage Web Users and Status History). Step 3: login works and the counter starts again from 0.'
  },
  {
    id: 'TC-FB-MP-AUTH-014',
    module: 'Login (AUTH)',
    title: 'Failed-login counter: three wrong passwords suspend the web user (wrong, wrong, wrong, right) - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Enter a wrong password 3 times for the TD-12c user of this level 2. Enter the current (correct) password 3. Reinstate the user (Manage Web Users) and log in',
    expected: 'Steps 1–2: after the 3rd failure the account is Suspended; the correct password in step 2 is refused with \'Your account is suspended\' (status visible in Manage Web Users and Status History). Step 3: login works and the counter starts again from 0.'
  },
  {
    id: 'TC-FB-MP-AUTH-015',
    module: 'Login (AUTH)',
    title: 'Suspended web user cannot log in; reinstated user can - Master',
    priority: 'Medium',
    td: 'TD-02',
    why: 'the TD-02 user wei002 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated); wei002 is also Suspended. Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Log in as the suspended user 2. Reinstate the user 3. Log in again',
    expected: 'Step 1: \'Your account is suspended\', no session. Step 3: Home opens.'
  },
  {
    id: 'TC-FB-MP-AUTH-016',
    module: 'Login (AUTH)',
    title: 'Suspended web user cannot log in; reinstated user can - HQ',
    priority: 'Medium',
    td: 'TD-03a',
    why: 'the TD-03a user hqcompany009 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Log in as the suspended user 2. Reinstate the user 3. Log in again',
    expected: 'Step 1: \'Your account is suspended\', no session. Step 3: Home opens.'
  },
  {
    id: 'TC-FB-MP-AUTH-017',
    module: 'Login (AUTH)',
    title: 'Suspended web user cannot log in; reinstated user can - Merchant',
    priority: 'Medium',
    td: 'TD-10',
    why: 'the TD-10 user 48800001853662013 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Log in as the suspended user 2. Reinstate the user 3. Log in again',
    expected: 'Step 1: \'Your account is suspended\', no session. Step 3: Home opens.'
  },
  {
    id: 'TC-FB-MP-AUTH-018',
    module: 'Login (AUTH)',
    title: 'Suspended authoriser cannot log in; reinstated authoriser can',
    priority: 'Medium',
    td: 'TD-05a',
    why: 'the TD-05a user abcauto2001 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Log in as the suspended authoriser 2. Reinstate it 3. Log in again',
    expected: 'Step 1 refused (\'Your account is suspended\'). Step 3: Home opens.'
  },
  {
    id: 'TC-FB-MP-AUTH-019',
    module: 'Login (AUTH)',
    title: 'Login is refused while a password reset is open',
    priority: 'Medium',
    td: 'TD-10',
    why: 'the TD-10 user 48800001853662013 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Log in as TD-10 with the old password',
    expected: 'Refused with \'Please reset your account password\'.'
  },
  {
    id: 'TC-FB-MP-AUTH-035',
    module: 'Login (AUTH)',
    title: 'Change the password with a valid new password - Master',
    priority: 'Medium',
    td: 'TD-12a',
    why: 'the TD-12a user wei003 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Current password + valid new password twice › Submit 2. Log out and in with the new password',
    expected: 'Success message; audit \'Company user change password\'; new password works, old refused.'
  },
  {
    id: 'TC-FB-MP-AUTH-036',
    module: 'Login (AUTH)',
    title: 'Change the password with a valid new password - HQ',
    priority: 'Medium',
    td: 'TD-12b',
    why: 'the TD-12b user hqcompany007 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Current password + valid new password twice › Submit 2. Log out and in with the new password',
    expected: 'Success message; audit \'Company user change password\'; new password works, old refused.'
  },
  {
    id: 'TC-FB-MP-AUTH-037',
    module: 'Login (AUTH)',
    title: 'Change the password with a valid new password - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Current password + valid new password twice › Submit 2. Log out and in with the new password',
    expected: 'Success message; audit \'Company user change password\'; new password works, old refused.'
  },
  {
    id: 'TC-FB-MP-AUTH-038',
    module: 'Login (AUTH)',
    title: 'Password rule: 12–20, digit, lower, upper and special; * allowed - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: 'New Password values: 11 chars; 12 valid; 20 valid; 21; no upper; no digit; no special; valid with *; valid with -',
    expected: '11, 21 and the values missing a class are refused with the 12~20 rule message; 12, 20, * and - values are accepted (QA Lead: * allowed). Same rule at every level.'
  },
  {
    id: 'TC-FB-MP-AUTH-042',
    module: 'Login (AUTH)',
    title: 'Password history: the last 5 passwords cannot be reused - Master',
    priority: 'Medium',
    td: 'TD-12a',
    why: 'the TD-12a user wei003 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Change Password P1 › P2 › P3 › P4 › P5 › P6 (P6 is now current; the last 5 are P2–P6) 2. Try to change to each of P2, P3, P4, P5 and P6 3. Change to P1 (6th oldest) 4. Forgot Password › on the reset page try P6 (now one of the last 5), then a new P7',
    expected: 'Step 2: each refused with \'Please choose a password that you haven\'t used before\'; password not changed. Step 3: accepted. Step 4: P6 refused on the reset page too; P7 accepted.'
  },
  {
    id: 'TC-FB-MP-AUTH-043',
    module: 'Login (AUTH)',
    title: 'Password history: the last 5 passwords cannot be reused - HQ',
    priority: 'Medium',
    td: 'TD-12b',
    why: 'the TD-12b user hqcompany007 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Change Password P1 › P2 › P3 › P4 › P5 › P6 (P6 is now current; the last 5 are P2–P6) 2. Try to change to each of P2, P3, P4, P5 and P6 3. Change to P1 (6th oldest) 4. Forgot Password › on the reset page try P6 (now one of the last 5), then a new P7',
    expected: 'Step 2: each refused with \'Please choose a password that you haven\'t used before\'; password not changed. Step 3: accepted. Step 4: P6 refused on the reset page too; P7 accepted.'
  },
  {
    id: 'TC-FB-MP-AUTH-044',
    module: 'Login (AUTH)',
    title: 'Password history: the last 5 passwords cannot be reused - Merchant',
    priority: 'Medium',
    td: 'TD-12c',
    why: 'the TD-12c user 48800001853662014 cannot log in yet: the shared test password was refused on 28 Dec 2026 (account probably not activated). Needs its real password, or the account activated (TD-13 mailbox), before this case can run',
    steps: '1. Change Password P1 › P2 › P3 › P4 › P5 › P6 (P6 is now current; the last 5 are P2–P6) 2. Try to change to each of P2, P3, P4, P5 and P6 3. Change to P1 (6th oldest) 4. Forgot Password › on the reset page try P6 (now one of the last 5), then a new P7',
    expected: 'Step 2: each refused with \'Please choose a password that you haven\'t used before\'; password not changed. Step 3: accepted. Step 4: P6 refused on the reset page too; P7 accepted.'
  }
];

test.describe('Merchant Portal cases that log in as a disposable user', { tag: '@disposableUsers' }, () => {
  for (const c of CASES) {
    test(c.title, testCase({ id: c.id, module: c.module, priority: c.priority }), async () => {
      test.skip(true, `Precondition not met: ${c.why}. Steps: ${c.steps} Expected: ${c.expected}`);
    });
  }
});
