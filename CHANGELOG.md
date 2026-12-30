# Changelog: system-portal-automation (TryOut)

Every change to this folder is recorded here: **what** changed, **why**, **which files**, the **key code**
and **how to run or check it**. Newest first. Times are Malaysia time (MYT).

> **Rule:** every time something is added, changed or removed, add an entry at the top of
> [Changes](#changes). Code merged from a teammate says whose it is and what was adapted to fit
> the agreed structure (see README "Rules").

<details>
<summary>Entry template (copy this)</summary>

~~~markdown
### YYYY-MM-DD HH:MM: <short title>

**Why:** <the reason / request>

| File / folder | Change |
|---|---|
| `path/to/file.ts` | New / Changed / Removed: what |

**Key code**
```ts
// the important lines
```

**How to run / check**
```powershell
<command>
```
~~~
</details>

## Changes

- [2026-12-30 09:00: Full-run stability: longer waits (TC-COMP-091, TC-COMP-511); TC-COMP-004 on FassBayar uses TD-06](#2026-12-30-0900-full-run-stability-longer-waits-tc-comp-091-tc-comp-511-tc-comp-004-on-fassbayar-uses-td-06)
- [2026-12-30 08:07: FassBayar bulk upload: valid test data, 20-minute wait, result by email (TC-COMP-074 / 075)](#2026-12-30-0807-fassbayar-bulk-upload-valid-test-data-20-minute-wait-result-by-email-tc-comp-074--075)
- [2026-12-29 15:33: Merge Kai Wen 9edeafb (kaiwen/main): his 28-29 Dec APH fixes](#2026-12-29-1533-merge-kai-wen-9edeafb-kaiwenmain-his-28-29-dec-aph-fixes)
- [2026-12-29 14:20: Review fixes for the qa-automation PR #4: no username in CHANGELOG, .gitignore comment](#2026-12-29-1420-review-fixes-for-the-qa-automation-pr-4-no-username-in-changelog-gitignore-comment)
- [2026-12-29 11:18: TC-COMP-511 Edit Parent follows APH's new limits; Register waits for Complete (TC-TRM-004)](#2026-12-29-1118-tc-comp-511-edit-parent-follows-aphs-new-limits-register-waits-for-complete-tc-trm-004)
- [2026-12-29 11:00: Merchant Portal: Hazirah's retest notes (automation fixes) and "Waiting for Cher Lynn" in the report](#2026-12-29-1100-merchant-portal-hazirahs-retest-notes-automation-fixes-and-waiting-for-cher-lynn-in-the-report)
- [2026-12-29 09:33: TC-TRM-031 split per portal: APH IPP TID type, FassBayar TENURE](#2026-12-29-0933-tc-trm-031-split-per-portal-aph-ipp-tid-type-fassbayar-tenure)
- [2026-12-29 09:28: TC-TRM-031 on APH checks the IPP TID type (no TENURE)](#2026-12-29-0928-tc-trm-031-on-aph-checks-the-ipp-tid-type-no-tenure)
- [2026-12-29 08:18: TC-COMP-004 on FassBayar expects authoriser "Hazirah Razali"](#2026-12-29-0818-tc-comp-004-on-fassbayar-expects-authoriser-hazirah-razali)
- [2026-12-28 16:30: Failure screenshots show where it failed: the failing component outlined on the screen of the failure](#2026-12-28-1630-failure-screenshots-show-where-it-failed-the-failing-component-outlined-on-the-screen-of-the-failure)
- [2026-12-28 16:24: TC-COMP-517 / 518: Edit Parent Company follows the portal (APH)](#2026-12-28-1624-tc-comp-517--518-edit-parent-company-follows-the-portal-aph)
- [2026-12-28 16:20: TC-COMP-516: Business Name 50, Name 50, User ID Prefix 47 follow MPOS-6429 (APH)](#2026-12-28-1620-tc-comp-516-business-name-50-name-50-user-id-prefix-47-follow-mpos-6429-aph)
- [2026-12-28 16:06: TC-COMP-515: BRN and Business Contact are mandatory on Add a Parent Company (APH)](#2026-12-28-1606-tc-comp-515-brn-and-business-contact-are-mandatory-on-add-a-parent-company-aph)
- [2026-12-28 15:47: TC-COMP-068: Host Swing Priority error ID on Edit Company (APH)](#2026-12-28-1547-tc-comp-068-host-swing-priority-error-id-on-edit-company-aph)
- [2026-12-28 15:43: TC-COMP-013: BRN and Business Contact are expected on an empty Submit (APH)](#2026-12-28-1543-tc-comp-013-brn-and-business-contact-are-expected-on-an-empty-submit-aph)
- [2026-12-28 12:40: Merchant Portal: every sheet case has a test (124 more: Search Standard, change data, HAR)](#2026-12-28-1240-merchant-portal-every-sheet-case-has-a-test-124-more-search-standard-change-data-har)
- [2026-12-28 10:58: TC-RDR-012: "Suspended" badge = "Suspended Date" banner + Status Suspended in the Reader Details](#2026-12-28-1058-tc-rdr-012-suspended-badge--suspended-date-banner--status-suspended-in-the-reader-details)
- [2026-12-28 10:55: TC-MU-022: APH Status History is oldest first (portals.config.ts mobileUsers.statusHistoryOldestFirst)](#2026-12-28-1055-tc-mu-022-aph-status-history-is-oldest-first-portalsconfigts-mobileusersstatushistoryoldestfirst)
- [2026-12-28 10:25: TC-MU-016: "Suspended" badge = the "Suspended Date" banner in the mobile user details](#2026-12-28-1025-tc-mu-016-suspended-badge--the-suspended-date-banner-in-the-mobile-user-details)
- [2026-12-28 09:49: TC-CS-013: only Successful transactions count in the settlement total (Voided / Reversed not counted)](#2026-12-28-0949-tc-cs-013-only-successful-transactions-count-in-the-settlement-total-voided--reversed-not-counted)
- [2026-12-28 09:26: Merge Derrick 7e890ce + 04a9822 + 69ba2c9: Merchant Portal 121 more tests, Search Standard spaces-only middle part](#2026-12-28-0926-merge-derrick-7e890ce--04a9822--69ba2c9-merchant-portal-121-more-tests-search-standard-spaces-only-middle-part)
- [2026-12-28 09:20: Merge Kai Wen d1c37a3 (kaiwen/main): his 22-24 Dec APH fixes](#2026-12-28-0920-merge-kai-wen-d1c37a3-kaiwenmain-his-22-24-dec-aph-fixes)
- [2026-12-28 08:40: Search Standard: a middle part that is only spaces expects "No record found" (TC-CS-020)](#2026-12-28-0840-search-standard-a-middle-part-that-is-only-spaces-expects-no-record-found-tc-cs-020)
- [2026-12-28 02:40: Merchant Portal Credit Settlements, Support, Forgot / Change Password screens (36 tests, read-only)](#2026-12-28-0240-merchant-portal-credit-settlements-support-forgot--change-password-screens-36-tests-read-only)
- [2026-12-28 01:45: Merchant Portal All Companies, Mobile Users and Readers (85 tests, read-only)](#2026-12-28-0145-merchant-portal-all-companies-mobile-users-and-readers-85-tests-read-only)
- [2026-12-24 16:28: TC-RDR-004 on APH: .xlsx refusal message follows the portal](#2026-12-24-1628-tc-rdr-004-on-aph-xlsx-refusal-message-follows-the-portal)
- [2026-12-24 15:57: TC-COMP-074 / 076 on APH wait up to 15 minutes for the bulk-uploaded companies](#2026-12-24-1557-tc-comp-074--076-on-aph-wait-up-to-15-minutes-for-the-bulk-uploaded-companies)
- [2026-12-24 15:49: TC-COMP-038 on APH: authoriser Status History not checked (developer decision)](#2026-12-24-1549-tc-comp-038-on-aph-authoriser-status-history-not-checked-developer-decision)
- [2026-12-24 15:22: TC-COMP-004 on APH searches the FacePay company (authoriser "facepay one")](#2026-12-24-1522-tc-comp-004-on-aph-searches-the-facepay-company-authoriser-facepay-one)
- [2026-12-24 10:13: APH User ID Prefix 47 (backend adds 001): TC-COMP-042, 021, 516](#2026-12-24-1013-aph-user-id-prefix-47-backend-adds-001-tc-comp-042-021-516)
- [2026-12-24 09:17: Merge Derrick 770ba0a + cb2a2c4 + 7624f20: FassBayar fixes, TC-COMP-100, Merchant Portal suite](#2026-12-24-0917-merge-derrick-770ba0a--cb2a2c4--7624f20-fassbayar-fixes-tc-comp-100-merchant-portal-suite)
- [2026-12-24 09:16: Merchant Portal re-runs no longer overwrite the FassBayar System Portal zip](#2026-12-24-0916-merchant-portal-re-runs-no-longer-overwrite-the-fassbayar-system-portal-zip)
- [2026-12-24 02:16: Merchant Portal report like the System Portal reports (sheet links, Excel expected, module names); clearer failure marks](#2026-12-24-0216-merchant-portal-report-like-the-system-portal-reports-sheet-links-excel-expected-module-names-clearer-failure-marks)
- [2026-12-24 01:34: Merchant Portal Transactions and Administrator (64 tests, read-only)](#2026-12-24-0134-merchant-portal-transactions-and-administrator-64-tests-read-only)
- [2026-12-24 00:55: Merchant Portal set up (UAT-FASSBAYAR-MP); first batch Login, Home, Navigation (18 tests)](#2026-12-24-0055-merchant-portal-set-up-uat-fassbayar-mp-first-batch-login-home-navigation-18-tests)
- [2026-12-24 00:35: Portal wording accepted for TC-MU-007, TC-TRM-013, TC-TRM-033](#2026-12-24-0035-portal-wording-accepted-for-tc-mu-007-tc-trm-013-tc-trm-033)
- [2026-12-24 00:25: Home snapshot amounts of RM 1,000+ read whole (TC-HOME-004, TC-HOME-005)](#2026-12-24-0025-home-snapshot-amounts-of-rm-1000-read-whole-tc-home-004-tc-home-005)
- [2026-12-23 22:20: Removed the left-over test_summary_adm.html and test_summary_security.html](#2026-12-23-2220-removed-the-left-over-test_summary_admhtml-and-test_summary_securityhtml)
- [2026-12-23 14:25: TC-COMP-100 first MID: QR or Retail only, IPP blocked as MID 1](#2026-12-23-1425-tc-comp-100-first-mid-qr-or-retail-only-ipp-blocked-as-mid-1)
- [2026-12-23 11:40: Only MBB IPP rows fill TENURE (TC-TRM-012, 015, 029)](#2026-12-23-1140-only-mbb-ipp-rows-fill-tenure-tc-trm-012-015-029)
- [2026-12-23 11:20: TC-TRM-031 TENURE is Maybank IPP only; one file per row; upload result read after the page settles](#2026-12-23-1120-tc-trm-031-tenure-is-maybank-ipp-only-one-file-per-row-upload-result-read-after-the-page-settles)
- [2026-12-23 10:35: TC-COMP-019 Export SSO List passes on a "Successfully ..." pop-up](#2026-12-23-1035-tc-comp-019-export-sso-list-passes-on-a-successfully--pop-up)
- [2026-12-23 10:25: Hazirah's review: bulk edit all-or-nothing (TC-COMP-079), no-MID message (TC-MU-007), Delete on a new TID (TC-TRM-023)](#2026-12-23-1025-hazirahs-review-bulk-edit-all-or-nothing-tc-comp-079-no-mid-message-tc-mu-007-delete-on-a-new-tid-tc-trm-023)
- [2026-12-23 09:40: TC-TRM-021 checks the GP shared TID without TENURE](#2026-12-23-0940-tc-trm-021-checks-the-gp-shared-tid-without-tenure)
- [2026-12-23 09:20: TC-TRM-023 failure reads "Delete button shown on Active TID"](#2026-12-23-0920-tc-trm-023-failure-reads-delete-button-shown-on-active-tid)
- [2026-12-23 09:10: Fassbayar company form: BRN, Business Contact No. and Bank Account No. now mandatory (TC-COMP-013, 065-068, 071)](#2026-12-23-0910-fassbayar-company-form-brn-business-contact-no-and-bank-account-no-now-mandatory-tc-comp-013-065-068-071)
- [2026-12-23 08:50: TC-COMP-004 authoriser per portal, TC-COMP-084 any-length MID, TC-COMP-042 cut-short option names](#2026-12-23-0850-tc-comp-004-authoriser-per-portal-tc-comp-084-any-length-mid-tc-comp-042-cut-short-option-names)
- [2026-12-22 16:45: TC-COMP-010 expects "Enable Bypass Confirm Void" only while Bypass Void is on; "missing" failures say "not found"](#2026-12-22-1645-tc-comp-010-expects-enable-bypass-confirm-void-only-while-bypass-void-is-on-missing-failures-say-not-found)
- [2026-12-22 16:12: TC-COMP-030 / 038: Status History checked by this run's unique remarks, not the last row](#2026-12-22-1612-tc-comp-030--038-status-history-checked-by-this-runs-unique-remarks-not-the-last-row)
- [2026-12-22 16:03: TC-COMP-027: follow APH's message for a .js without the required method](#2026-12-22-1603-tc-comp-027-follow-aphs-message-for-a-js-without-the-required-method)
- [2026-12-22 14:45: Mobile user contact number is 7 or 8 digits (TC-MU-007, TC-MU-014)](#2026-12-22-1445-mobile-user-contact-number-is-7-or-8-digits-tc-mu-007-tc-mu-014)
- [2026-12-22 14:20: TC-COMP-019 counts every company row (NDPS 6-digit MIDs and companies without a MID)](#2026-12-22-1420-tc-comp-019-counts-every-company-row-ndps-6-digit-mids-and-companies-without-a-mid)
- [2026-12-22 14:10: TC-COMP-509: a unique Host Swing Priority on every MID row](#2026-12-22-1410-tc-comp-509-a-unique-host-swing-priority-on-every-mid-row)
- [2026-12-22 09:30: Merge Kai Wen 2a19274 (kaiwen/main); his comment removals not taken](#2026-12-22-0930-merge-kai-wen-2a19274-kaiwenmain-his-comment-removals-not-taken)
- [2026-12-21 16:20: FassBayar report links open the workbook again (new SharePoint document ID)](#2026-12-21-1620-fassbayar-report-links-open-the-workbook-again-new-sharepoint-document-id)
- [2026-12-21 16:19: Merge Derrick 68b9593 + 0963c47: run-ids prints results; Security test category](#2026-12-21-1619-merge-derrick-68b9593--0963c47-run-ids-prints-results-security-test-category)
- [2026-12-21 16:10: "Security" test category from the sheet's Type column (run only Security; report Category filter)](#2026-12-21-1610-security-test-category-from-the-sheets-type-column-run-only-security-report-category-filter)
- [2026-12-21 15:35: run-ids prints each test's result (PASS / FAIL / SKIPPED) at the end of the terminal](#2026-12-21-1535-run-ids-prints-each-tests-result-pass--fail--skipped-at-the-end-of-the-terminal)
- [2026-12-21 14:22: Merge Derrick 466c6fe: TC-TRX-008 skips the MID / TID in the PAN check; run-all takes --module](#2026-12-21-1422-merge-derrick-466c6fe-tc-trx-008-skips-the-mid--tid-in-the-pan-check-run-all-takes---module)
- [2026-12-21 14:10: TC-TRX-008 no longer reports the MID / TID as an unmasked card number](#2026-12-21-1410-tc-trx-008-no-longer-reports-the-mid--tid-as-an-unmasked-card-number)
- [2026-12-21 10:05: test:parallel / test:all take --module=<tag> (AND with --smoke); a portal name that does not exist is refused](#2026-12-21-1005-testparallel--testall-take---moduletag-and-with---smoke-a-portal-name-that-does-not-exist-is-refused)
- [2026-12-21 09:12: Merge Derrick 6e76efa: sheet links to the new Excel rows, newer report and workbook code](#2026-12-21-0912-merge-derrick-6e76efa-sheet-links-to-the-new-excel-rows-newer-report-and-workbook-code)
- [2026-12-21 09:10: Report code, workbook sync and sheet links back in the repo; workbook sync off unless WORKBOOK_SYNC=true](#2026-12-21-0910-report-code-workbook-sync-and-sheet-links-back-in-the-repo-workbook-sync-off-unless-workbook_synctrue)
- [2026-12-21 08:30: Run tests by ID (scripts/run-ids.js from Derrick a4f4061)](#2026-12-21-0830-run-tests-by-id-scriptsrun-idsjs-from-derrick-a4f4061)
- [2026-12-20 22:06: Merge Kai Wen 7c9c803 (kaiwen/main); Derrick's contact 8-digit and Settlement Date rules kept](#2026-12-20-2206-merge-kai-wen-7c9c803-kaiwenmain-derricks-contact-8-digit-and-settlement-date-rules-kept)
- [2026-12-18 22:55: FassBayar report = 18:18 run, its 26 failures re-run with circles; run-ids runs only the asked IDs](#2026-12-18-2255-fassbayar-report--1818-run-its-26-failures-re-run-with-circles-run-ids-runs-only-the-asked-ids)
- [2026-12-18 22:20: Failure screenshots circle the failing element in red](#2026-12-18-2220-failure-screenshots-circle-the-failing-element-in-red)
- [2026-12-18 15:58: TC-ADM-026 All Plan Code search placeholder is "Plan Code" on FassBayar](#2026-12-18-1558-tc-adm-026-all-plan-code-search-placeholder-is-plan-code-on-fassbayar)
- [2026-12-18 15:52: TC-TRX-013 (TXN-014) opens each status from Transaction Summary](#2026-12-18-1552-tc-trx-013-txn-014-opens-each-status-from-transaction-summary)
- [2026-12-18 15:47: TC-TRX-010 (TXN-011) follows the portal: CSV has no Settlement Date column](#2026-12-18-1547-tc-trx-010-txn-011-follows-the-portal-csv-has-no-settlement-date-column)
- [2026-12-18 15:37: TC-COMP-024 (CMP-040) step 4 follows the portal: rejected with no message](#2026-12-18-1537-tc-comp-024-cmp-040-step-4-follows-the-portal-rejected-with-no-message)
- [2026-12-18 14:26: Merge Derrick 170ee08 (Hazirah's 18 Dec deploy: TRX-005, COMP-010, COMP-042)](#2026-12-18-1426-merge-derrick-170ee08-hazirahs-18-dec-deploy-trx-005-comp-010-comp-042)
- [2026-12-18 11:35: TC-COMP-010 follows Hazirah's Card Scheme rule; TC-COMP-042 failure picture shows the wrong option](#2026-12-18-1135-tc-comp-010-follows-hazirahs-card-scheme-rule-row-hidden-when-not-needed-tc-comp-042-failure-picture-shows-the-wrong-option)
- [2026-12-18 11:18: Search cases CMP-118 / 120 / 121 / MU-031 follow the portal (empty search = "No record found"; Link Companies hidden on APH)](#2026-12-18-1118-search-cases-cmp-118--120--121--mu-031-follow-the-portal-empty-search--no-record-found-link-companies-hidden-on-aph)
- [2026-12-18 11:06: TC-TRX-005 reads every line of "You are currently viewing" (MID and Mobile User ID)](#2026-12-18-1106-tc-trx-005-reads-every-line-of-you-are-currently-viewing-mid-and-mobile-user-id)
- [2026-12-18 10:45: Merge Derrick 2364ab5: SR-06 plain text also passes when every row contains the text (Hazirah's rule)](#2026-12-18-1045-merge-derrick-2364ab5-sr-06-plain-text-also-passes-when-every-row-contains-the-text-hazirahs-rule)
- [2026-12-18 10:06: Merge Derrick d2244e9: Search Standard of 17 Dec (dev), name-part search, SKIP_TESTS; our blankShows change dropped](#2026-12-18-1006-merge-derrick-d2244e9-search-standard-of-17-dec-dev-name-part-search-skiptests-our-blankshows-change-dropped)
- [2026-12-18 09:40: Mobile user Contact No. accepts 7 or more digits (TC-MU-007, TC-MU-014)](#2026-12-18-0940-mobile-user-contact-no-accepts-7-or-more-digits-tc-mu-007-tc-mu-014)
- [2026-12-18 01:33: Search tests follow the developers' search standard (17 Dec 2026), name-part search, re-run tests by ID](#2026-12-18-0133-search-tests-follow-the-developers-search-standard-17-dec-2026-name-part-search-re-run-tests-by-id)
- [2026-12-17 15:03: Every Search Standard SR-07 follows the portal: blank search shows "No record found. Please try again"](#2026-12-17-1503-every-search-standard-sr-07-follows-the-portal-blank-search-shows-no-record-found-please-try-again)
- [2026-12-17 11:30: SKIP_TESTS: leave chosen tests out of one run (the 15-minute session-timeout tests)](#2026-12-17-1130-skip_tests-leave-chosen-tests-out-of-one-run-the-15-minute-session-timeout-tests)
- [2026-12-17 11:17: TC-ADM-031 SR-07 follows the portal: blank search shows "No record found. Please try again"](#2026-12-17-1117-tc-adm-031-sr-07-follows-the-portal-blank-search-shows-no-record-found-please-try-again)
- [2026-12-17 09:40: TC-COMP-089 (CMP-100, re-activated parent: payments succeed again) also an APH case, listed as human action](#2026-12-17-0940-tc-comp-089-cmp-100-re-activated-parent-payments-succeed-again-also-an-aph-case-listed-as-human-action)
- [2026-12-17 09:02: Merge Derrick 3ca931d + f153369: TC-COMP-089 (CMP-100) also an APH human-action case, drop-down / Settle Credit / logo test fixes](#2026-12-17-0902-merge-derrick-3ca931d--f153369-tc-comp-089-cmp-100-also-an-aph-human-action-case-drop-down--settle-credit--logo-test-fixes)
- [2026-12-16 17:10: Copied to the team monorepo softspace-my/qa-automation (branch + PR #4)](#2026-12-16-1710-copied-to-the-team-monorepo-softspace-myqa-automation-branch--pr-4)
- [2026-12-16 16:35: FassBayar report and workbook updated with the re-run of the fixed tests](#2026-12-16-1635-fassbayar-report-and-workbook-updated-with-the-re-run-of-the-fixed-tests)
- [2026-12-16 16:12: Merge Derrick fbf9534 + 088fea2: Test Summary boxes (Failed / Skipped / Blocked / Not run), failure card shows the last screen before the failure](#2026-12-16-1612-merge-derrick-fbf9534--088fea2-test-summary-boxes-failed--skipped--blocked--not-run-failure-card-shows-the-last-screen-before-the-failure)
- [2026-12-16 16:10: Script fixes from Hazirah's FassBayar failure cross-check (drop-down lists, Settle Credit link, logo step)](#2026-12-16-1610-script-fixes-from-hazirahs-fassbayar-failure-cross-check-drop-down-lists-settle-credit-link-logo-step)
- [2026-12-16 15:08: Add a Company waits for the card scheme reply, not 'networkidle' (JDK21 antivirus long-poll)](#2026-12-16-1508-add-a-company-waits-for-the-card-scheme-reply-not-networkidle-jdk21-antivirus-long-poll)
- [2026-12-16 13:40: Workbook sync writes skipped tests as N/A; 16 Dec FassBayar report moved into place, old backups deleted](#2026-12-16-1340-workbook-sync-writes-skipped-tests-as-na-16-dec-fassbayar-report-moved-into-place-old-backups-deleted)
- [2026-12-15 23:55: FassBayar workbook synced with the 15 Dec results](#2026-12-15-2355-fassbayar-workbook-synced-with-the-15-dec-results)
- [2026-12-15 16:20: Test Summary page (summaryReport.ts) pushed to the repo](#2026-12-15-1620-test-summary-page-summaryreportts-pushed-to-the-repo)
- [2026-12-15 16:05: TC-COMP-084 (CMP-113) accepts "{Business Name} (N/A)" in the Link Companies sub company list](#2026-12-15-1605-tc-comp-084-cmp-113-accepts-business-name-na-in-the-link-companies-sub-company-list)
- [2026-12-15 16:00: Test Summary: "Excluded" renamed "Not run"](#2026-12-15-1600-test-summary-excluded-renamed-not-run)
- [2026-12-15 15:55: Test Summary: "Not passed" = Failed only; Blocked has its own box; pass rate of passed + failed](#2026-12-15-1555-test-summary-not-passed--failed-only-blocked-has-its-own-box-pass-rate-of-passed--failed)
- [2026-12-15 15:39: Test Summary: Skipped has its own box, "Not passed" = Failed + Blocked only](#2026-12-15-1539-test-summary-skipped-has-its-own-box-not-passed--failed--blocked-only)
- [2026-12-15 15:30: Failure picture shows the last screen before the failure first (TC-ADM-003)](#2026-12-15-1530-failure-picture-shows-the-last-screen-before-the-failure-first-tc-adm-003)
- [2026-12-15 14:55: Suspend Authoriser reason follows the portal: "Resigned" (default) and "Others" (TC-COMP-037)](#2026-12-15-1455-suspend-authoriser-reason-follows-the-portal-resigned-default-and-others-tc-comp-037)
- [2026-12-15 14:49: TC-COMP-037 (CMP-094) follows the portal: Suspend Authoriser reasons Resigned / Others, default Resigned](#2026-12-15-1449-tc-comp-037-cmp-094-follows-the-portal-suspend-authoriser-reasons-resigned--others-default-resigned)
- [2026-12-15 11:35: Read-only scan of 5 browser titles for TC-XCUT-003 (APH)](#2026-12-15-1135-read-only-scan-of-5-browser-titles-for-tc-xcut-003-aph)
- [2026-12-14 18:59: Continue a stopped run later and merge both parts into one report](#2026-12-14-1859-continue-a-stopped-run-later-and-merge-both-parts-into-one-report)
- [2026-12-14 11:49: Merge Derrick 29b2c5a: tests follow the portal (ADM-001 / 014, TRM-002 / 003), Terminals and Fasstap as report modules, other-portal tests left out](#2026-12-14-1149-merge-derrick-29b2c5a-tests-follow-the-portal-adm-001--014-trm-002--003-terminals-and-fasstap-as-report-modules-other-portal-tests-left-out)
- [2026-12-14 11:42: Terminals (TRM) is its own module; a test of the other portal's sheet is not shown (TRM-009 letter row, ADM-030)](#2026-12-14-1142-terminals-trm-is-its-own-module-a-test-of-the-other-portals-sheet-is-not-shown-trm-009-letter-row-adm-030)
- [2026-12-14 11:36: Credit Settlement review: TC-CS-007 / 010 / 014 follow the portal, TC-CS-013 settles first, then downloads](#2026-12-14-1136-credit-settlement-review-tc-cs-007--010--014-follow-the-portal-tc-cs-013-settles-first-then-downloads)
- [2026-12-14 11:32: TC-APH-BP-TRM-003 expects the APH template header with LEVEL](#2026-12-14-1132-tc-aph-bp-trm-003-expects-the-aph-template-header-with-level)
- [2026-12-14 11:20: TC-TRM-002 finds a terminal with a mobile user via Status = Active; sheet_expected.json rebuilt from the live workbooks](#2026-12-14-1120-tc-trm-002-finds-a-terminal-with-a-mobile-user-via-status--active-sheetexpectedjson-rebuilt-from-the-live-workbooks)
- [2026-12-14 11:07: TC-TRX-018 (Fassbayar TXN-007) checks the listing columns on a day that has sales](#2026-12-14-1107-tc-trx-018-fassbayar-txn-007-checks-the-listing-columns-on-a-day-that-has-sales)
- [2026-12-14 10:18: Fasstap (FTP) is its own module in the report](#2026-12-14-1018-fasstap-ftp-is-its-own-module-in-the-report)
- [2026-12-14 10:12: APH review of the 11 Dec report: TC-COMP-022 / 090 / 105 checks follow the portal, TC-COMP-098 commented out](#2026-12-14-1012-aph-review-of-the-11-dec-report-tc-comp-022--090--105-checks-follow-the-portal-tc-comp-098-commented-out)
- [2026-12-14 10:04: TC-ADM-014 (APH + FB) and TC-ADM-001 (FB) pass with the portal's behaviour; reports and Test Summary updated](#2026-12-14-1004-tc-adm-014-aph--fb-and-tc-adm-001-fb-pass-with-the-portals-behaviour-reports-and-test-summary-updated)
- [2026-12-11 17:10: Merge Derrick 4477d67: nothing to apply (reports and CHANGELOG only); APH workbook renumbering noted](#2026-12-11-1710-merge-derrick-4477d67-nothing-to-apply-reports-and-changelog-only-aph-workbook-renumbering-noted)
- [2026-12-11 17:02: reports/ for 11 Dec 2026 (full run, both portals, after the APH link fix)](#2026-12-11-1702-reports-for-11-dec-2026-full-run-both-portals-after-the-aph-link-fix)
- [2026-12-11 16:49: 11 Dec full-run results synced to both workbooks (Excel Online, both at once); read-back retried once](#2026-12-11-1649-11-dec-full-run-results-synced-to-both-workbooks-excel-online-both-at-once-read-back-retried-once)
- [2026-12-11 15:04: APH report links re-pointed to the renumbered APH workbook rows (local sheet_links.json)](#2026-12-11-1504-aph-report-links-re-pointed-to-the-renumbered-aph-workbook-rows-local-sheetlinksjson)
- [2026-12-11 14:54: Merge Derrick 98e7dc2: browser per portal (APH Edge, Fassbayar Firefox), own results folders, npm run test:parallel](#2026-12-11-1454-merge-derrick-98e7dc2-browser-per-portal-aph-edge-fassbayar-firefox-own-results-folders-npm-run-testparallel)
- [2026-12-10 16:29: Browser per portal (APH Edge, FassBayar Firefox) + run both portals at the same time, one Test Summary](#2026-12-10-1629-browser-per-portal-aph-edge-fassbayar-firefox--run-both-portals-at-the-same-time-one-test-summary)
- [2026-12-10 14:53: Merge Derrick f96725b: Fasstap FTP-001..007 (Fassbayar), Register New Terminal + Terminal Summary actions TRM-003..038 (both portals)](#2026-12-10-1453-merge-derrick-f96725b-fasstap-ftp-001007-fassbayar-register-new-terminal--terminal-summary-actions-trm-003038-both-portals)
- [2026-12-10 10:00: TC-TRX-020 / 021 (Fassbayar TXN-016 / 017) listed as Human action; TXN-007 / 018 / 022 results online; no voidable QR sale for TXN-015](#2026-12-10-1000-tc-trx-020--021-fassbayar-txn-016--017-listed-as-human-action-txn-007--018--022-results-online-no-voidable-qr-sale-for-txn-015)
- [2026-12-10 09:48: Fassbayar TXN-007 / 018 / 022: TC-TRX-018, TC-TRX-019, TC-BILL-002 (dry run + run); HAR TXN-016 / 017 / 020 set N/A](#2026-12-10-0948-fassbayar-txn-007--018--022-tc-trx-018-tc-trx-019-tc-bill-002-dry-run--run-har-txn-016--017--020-set-na)
- [2026-12-10 07:22: Pulled Kai Wen e8d2619 (FB TXN-007 / 015..018 / 022: TC-TRX-018..021, TC-BILL-002) without the workbook-sync files](#2026-12-10-0722-pulled-kai-wen-e8d2619-fb-txn-007--015018--022-tc-trx-018021-tc-bill-002-without-the-workbook-sync-files)
- [2026-12-10 06:10: TRM tests corrected after the first runs (HLB MIDs, TIDTYPE files, MBB plan codes, waits); results synced](#2026-12-10-0610-trm-tests-corrected-after-the-first-runs-hlb-mids-tidtype-files-mbb-plan-codes-waits-results-synced)
- [2026-12-10 03:32: APH + FB TRM-003 .. 038 (Register New Terminal, host matrix, delete, status, export, field validation, search): TC-TRM-003..038](#2026-12-10-0332-aph--fb-trm-003--038-register-new-terminal-host-matrix-delete-status-export-field-validation-search-tc-trm-003038)
- [2026-12-10 02:13: Test Execution Report: a caption with </script> no longer runs as script (alert "1" pop-up)](#2026-12-10-0213-test-execution-report-a-caption-with-script-no-longer-runs-as-script-alert-1-pop-up)
- [2026-12-10 01:54: FB FTP-001 .. 007 Fasstap Summary / Details: TC-FTP-001..007, FasstapPage](#2026-12-10-0154-fb-ftp-001--007-fasstap-summary--details-tc-ftp-001007-fasstappage)
- [2026-12-10 01:28: Pulled Kai Wen b9271c3 (TRM-001 / 002 Terminal Summary, XCUT-005..008 security / browsers) without the workbook-sync files](#2026-12-10-0128-pulled-kai-wen-b9271c3-trm-001--002-terminal-summary-xcut-005008-security--browsers-without-the-workbook-sync-files)
- [2026-12-09 17:25: Merge Derrick 11f3787: APH CMP-122/123 Host Swing Priority, FB CMP-010..024, MU / RDR / ADM Search Standard (TC-COMP-099..106, MU-030/031, RDR-017, ADM-031..033)](#-2026-12-09-1725-merge-derrick-11f3787-aph-cmp-122123-host-swing-priority-fb-cmp-010024-mu--rdr--adm-search-standard-tc-comp-099106-mu-030031-rdr-017-adm-031033)
- [2026-12-09 16:31: ADM_ALLOW_UAT_CHANGES=true turned on in local .env](#2026-12-09-1631-adm_allow_uat_changestrue-turned-on-in-local-env)
- [2026-12-09 16:30: FB CMP-010 / 013 / 017 / 019 / 021 / 022 / 024 (Add a Company - MID & host, AEON360 / Superks): TC-COMP-014 / 015 extended, TC-COMP-099..103](#2026-12-09-1630-fb-cmp-010--013--017--019--021--022--024-add-a-company---mid--host-aeon360--superks-tc-comp-014--015-extended-tc-comp-099103)
- [2026-12-09 16:29: TC-TRM-001 / 002 Terminal Summary (page, searches) in common/tests/manageMobileUsers/](#2026-12-09-1629-tc-trm-001--002-terminal-summary-page-searches-in-commontestsmanagemobileusers)
- [2026-12-09 16:01: Fassbayar dry run + run of XCUT-005 ... 007; security scan uses each sheet's URLs](#2026-12-09-1601-fassbayar-dry-run--run-of-xcut-005--007-security-scan-uses-each-sheets-urls)
- [2026-12-09 15:50: Dry run of CMP-122 / CMP-123 (duplicate Host Swing Priority): read-only scan](#2026-12-09-1550-dry-run-of-cmp-122--cmp-123-duplicate-host-swing-priority-read-only-scan)
- [2026-12-09 14:28: TC-XCUT-005 ... 008 (protected pages, CSRF, bad uploads, Chrome / Edge) in common/tests/crossCutting/](#2026-12-09-1428-tc-xcut-005--008-protected-pages-csrf-bad-uploads-chrome--edge-in-commontestscrosscutting)
- [2026-12-09 14:25: Search Standard on Administrator lists, APH ADM-030..032 / FB ADM-031..033: TC-ADM-031 / 032 / 033](#2026-12-09-1425-search-standard-on-administrator-lists-aph-adm-030032--fb-adm-031033-tc-adm-031--032--033)
- [2026-12-09 14:18: Dry run of XCUT-005 ... 008 (security, browsers): read-only scan](#2026-12-09-1418-dry-run-of-xcut-005--008-security-browsers-read-only-scan)
- [2026-12-09 11:50: Search Standard on Reader Summary, APH + FB RDR-017: TC-RDR-017 (in readers.spec.ts); MU tests: every check its own screenshot](#2026-12-09-1150-search-standard-on-reader-summary-aph--fb-rdr-017-tc-rdr-017-in-readersspects-mu-tests-every-check-its-own-screenshot)
- [2026-12-09 10:10: Search Standard on Manage Mobile Users, APH + FB MU-030 / 031: TC-MU-030 / 031; shared runner searchStandardListing.ts](#2026-12-09-1010-search-standard-on-manage-mobile-users-aph--fb-mu-030--031-tc-mu-030--031-shared-runner-searchstandardlistingts)
- [2026-12-09 09:45: Pulled Kai Wen 8c827f1 (Credit Settlements STL-003..015, Transactions TXN-020, team mailbox) without the workbook-sync files](#2026-12-09-0945-pulled-kai-wen-8c827f1-credit-settlements-stl-003015-transactions-txn-020-team-mailbox-without-the-workbook-sync-files)
- [2026-12-09 09:20: APH CMP-117 Switch Company search field validation linked to TC-COMP-059 (APH pass)](#2026-12-09-0920-aph-cmp-117-switch-company-search-field-validation-linked-to-tc-comp-059-aph-pass)
- [2026-12-09 08:59: APH CMP-122 / CMP-123 duplicate Host Swing Priority (Add a Company, Add a Parent Company, Edit Company): TC-COMP-105 / 106](#2026-12-09-0859-aph-cmp-122--cmp-123-duplicate-host-swing-priority-add-a-company-add-a-parent-company-edit-company-tc-comp-105--106)
- [2026-12-09 08:47: FB CMP-020 (AEON360 MID: only Superks, DBA / card scheme / CVM hidden): TC-COMP-104 as a human-action case](#2026-12-09-0847-fb-cmp-020-aeon360-mid-only-superks-dba--card-scheme--cvm-hidden-tc-comp-104-as-a-human-action-case)
- [2026-12-08 16:57: Merge Derrick e732422: Company Logo, duplicates in one form, Pre-auth / NDPS, parent HAR, Search Standard (TC-COMP-086 ... 097)](#2026-12-08-1657-merge-derrick-e732422-company-logo-duplicates-in-one-form-pre-auth--ndps-parent-har-search-standard-tc-comp-086--097)
- [2026-12-08 16:55: TC-COMP-098 duplicate Host Swing Priority in one Add a Company form (APH, not a sheet case)](#2026-12-08-1655-tc-comp-098-duplicate-host-swing-priority-in-one-add-a-company-form-aph-not-a-sheet-case)
- [2026-12-08 16:45: Dry run: duplicate Host Swing Priority on APH Add a Company (Cher Lynn, Bunga Raya 261208101104)](#2026-12-08-1645-dry-run-duplicate-host-swing-priority-on-aph-add-a-company-cher-lynn-bunga-raya-261208101104)
- [2026-12-08 16:40: reports/ folder: 8 Dec Test Execution Reports (APH, FassBayar) and Test Summary pushed](#2026-12-08-1640-reports-folder-8-dec-test-execution-reports-aph-fassbayar-and-test-summary-pushed)
- [2026-12-08 16:30: New companies, parent companies and bulk uploads use the team mailbox softspace.automation@gmail.com](#2026-12-08-1630-new-companies-parent-companies-and-bulk-uploads-use-the-team-mailbox-softspaceautomationgmailcom)
- [2026-12-08 16:25: TC-TRX-017 (sheet TXN-020, HAR) + dry run of TC-TRX-001, TC-CS-001 ... 005, 008](#2026-12-08-1625-tc-trx-017-sheet-txn-020-har--dry-run-of-tc-trx-001-tc-cs-001--005-008)
- [2026-12-08 16:15: Search Standard for 4 company listings, APH + FB CMP-118..121: TC-COMP-094..097](#2026-12-08-1615-search-standard-for-4-company-listings-aph--fb-cmp-118121-tc-comp-094097)
- [2026-12-08 15:21: TC-ADM-025 names the missing / extra Audit Trail actions in the failure note](#2026-12-08-1521-tc-adm-025-names-the-missing--extra-audit-trail-actions-in-the-failure-note)
- [2026-12-08 15:15: Credit Settlements sheet STL-003 ... 015: TC-CS-012 ... 020, dry run on UAT-APH](#2026-12-08-1515-credit-settlements-sheet-stl-003--015-tc-cs-012--020-dry-run-on-uat-aph)
- [2026-12-08 14:30: Linked company payments while the parent is suspended, APH + FB CMP-084 (HAR): TC-COMP-093; N/A rows are never overwritten](#2026-12-08-1430-linked-company-payments-while-the-parent-is-suspended-aph--fb-cmp-084-har-tc-comp-093-na-rows-are-never-overwritten)
- [2026-12-08 14:10: Pre-auth Type saved (FB CMP-029): TC-COMP-091; NDPS Wallet only on an NDPS MID (FB CMP-030): TC-COMP-092](#2026-12-08-1410-pre-auth-type-saved-fb-cmp-029-tc-comp-091-ndps-wallet-only-on-an-ndps-mid-fb-cmp-030-tc-comp-092)
- [2026-12-08 14:05: STL-004 batch settled (Kai Wen OK), TXN-022 = finding, APH sheet ID fix](#2026-12-08-1405-stl-004-batch-settled-kai-wen-ok-txn-022--finding-aph-sheet-id-fix)
- [2026-12-08 12:55: Duplicates in one Add a Company form, APH + FB CMP-026: TC-COMP-090; Excel Online sync picks the sheet and clears session filters](#2026-12-08-1255-duplicates-in-one-add-a-company-form-aph--fb-cmp-026-tc-comp-090-excel-online-sync-picks-the-sheet-and-clears-session-filters)
- [2026-12-08 12:26: TC-TRX-015 / 016, TC-CS-010 / 011 (sheet TXN-021 / 022, STL-004 / 006)](#2026-12-08-1226-tc-trx-015--016-tc-cs-010--011-sheet-txn-021--022-stl-004--006)
- [2026-12-08 11:57: TC-TRX-012 / 013 / 014 (sheet TXN-013 / 014 / 015: void)](#2026-12-08-1157-tc-trx-012--013--014-sheet-txn-013--014--015-void)
- [2026-12-08 11:49: TC-TRX-007 ... 011 (sheet TXN-008 ... 012: Transaction Details, receipts, Export CSV, Void page)](#2026-12-08-1149-tc-trx-007--011-sheet-txn-008--012-transaction-details-receipts-export-csv-void-page)
- [2026-12-08 11:45: TC-TRX-004 step 2 follows the portal (yesterday's rows = finding)](#2026-12-08-1145-tc-trx-004-step-2-follows-the-portal-yesterdays-rows--finding)
- [2026-12-08 11:30: Company Logo CMP-088 / 089 / 090 (Fassbayar): TC-COMP-086..088; CMP-100 HAR: TC-COMP-089](#2026-12-08-1130-company-logo-cmp-088--089--090-fassbayar-tc-comp-086088-cmp-100-har-tc-comp-089)
- [2026-12-08 11:30: TC-TRX-005 / 006 (sheet TXN-004 / 005: company and mobile user views, no card data in the listing)](#2026-12-08-1130-tc-trx-005--006-sheet-txn-004--005-company-and-mobile-user-views-no-card-data-in-the-listing)
- [2026-12-08 10:30: Pulled Kai Wen da1b2cc (Add Company fixes for Fassbayar, multi-MID) without the workbook-sync files](#2026-12-08-1030-pulled-kai-wen-da1b2cc-add-company-fixes-for-fassbayar-multi-mid-without-the-workbook-sync-files)
- [2026-12-07 16:16: TC-TRX-002 / 003 / 004 (sheet TXN-001 / 002 / 003, Transaction Summary date window)](#2026-12-07-1616-tc-trx-002--003--004-sheet-txn-001--002--003-transaction-summary-date-window)
- [2026-12-07 15:40: Read-only scan: Transaction Summary date window (sheet TXN-001 / 002 / 003)](#2026-12-07-1540-read-only-scan-transaction-summary-date-window-sheet-txn-001--002--003)
- [2026-12-07 14:30: Card scheme list is closed after each pick (multi-MID Add Company tests)](#2026-12-07-1430-card-scheme-list-is-closed-after-each-pick-multi-mid-add-company-tests)
- [2026-12-04 16:55: TC-COMP-045 reads the remark counter from its countdown box](#2026-12-04-1655-tc-comp-045-reads-the-remark-counter-from-its-countdown-box)
- [2026-12-04 15:52: TC-COMP-509 on Fassbayar: second Global Payment MID uses HSBC VISA / HSBC Mastercard (follow the portal)](#2026-12-04-1552-tc-comp-509-on-fassbayar-second-global-payment-mid-uses-hsbc-visa--hsbc-mastercard-follow-the-portal)
- [2026-12-04 15:14: Fassbayar Add a Company fixes: TPA scheme name, exact card scheme pick, DBA on Review (TC-COMP-503 / 508 / 509)](#2026-12-04-1514-fassbayar-add-a-company-fixes-tpa-scheme-name-exact-card-scheme-pick-dba-on-review-tc-comp-503--508--509)
- [2026-12-03 14:30: Pulled Kai Wen 7f00dbf (TC-COMP-514..520) without the workbook-sync files](#2026-12-03-1430-pulled-kai-wen-7f00dbf-tc-comp-514520-without-the-workbook-sync-files)
- [2026-12-03 14:20: docs/workbook-sync.md (how a run reaches the online baseline Excel)](#2026-12-03-1420-docsworkbook-syncmd-how-a-run-reaches-the-online-baseline-excel)
- [2026-12-03 11:46: TC-COMP-517..520 (CMP-111 / 112 Edit Parent validation, CMP-115 / 116 parent Suspend / Reinstate form validation)](#2026-12-03-1146-tc-comp-517520-cmp-111--112-edit-parent-validation-cmp-115--116-parent-suspend--reinstate-form-validation)
- [2026-12-03 11:11: TC-COMP-514 / 515 / 516 (CMP-107 parent search fields, CMP-108 parent mandatory fields, CMP-109 parent field format and length)](#2026-12-03-1111-tc-comp-514--515--516-cmp-107-parent-search-fields-cmp-108-parent-mandatory-fields-cmp-109-parent-field-format-and-length)
- [2026-12-03 11:10: Test Summary counts every test script (418), with an Excluded list](#2026-12-03-1110-test-summary-counts-every-test-script-418-with-an-excluded-list)
- [2026-12-03 09:32: Merge Derrick's 3b48e1b (Parent / child company link and unlink, TC-COMP-080..085), no reporting files](#2026-12-03-0932-merge-derricks-3b48e1b-parent--child-company-link-and-unlink-tc-comp-080085-no-reporting-files)
- [2026-12-03 09:30: Kai Wen's tests get their own ID block TC-COMP-500.. (were 080..093; Derrick's 3b48e1b uses 080..085)](#2026-12-03-0930-kai-wens-tests-get-their-own-id-block-tc-comp-500-were-080093-derricks-3b48e1b-uses-080085)
- [2026-12-03 02:45: Excel Online sync: 4-hour limit, stale cell reads retried](#2026-12-03-0245-excel-online-sync-4-hour-limit-stale-cell-reads-retried)
- [2026-12-03 00:55: Parent / child link and unlink CMP-085, 086, 087, 110, 113, 114 (both): TC-COMP-080..085](#2026-12-03-0055-parent--child-link-and-unlink-cmp-085-086-087-110-113-114-both-tc-comp-080085)
- [2026-12-02 15:54: Merge Derrick's 79c26dd (Edit Company, Bulk Company Upload, CMP-102) without his report / workbook-sync removal](#2026-12-02-1554-merge-derricks-79c26dd-edit-company-bulk-company-upload-cmp-102-without-his-report--workbook-sync-removal)
- [2026-12-02 15:52: Renumber TC-COMP-065..078 to 080..093 before merging Derrick 79c26dd (his 065..079 are published)](#2026-12-02-1552-renumber-tc-comp-065078-to-080093-before-merging-derrick-79c26dd-his-065079-are-published)
- [2026-12-02 15:37: Bulk Company Upload CMP-072..076 (both) + FB Bulk Edit CMP-077 / 078: TC-COMP-073..079](#2026-12-02-1537-bulk-company-upload-cmp-072076-both--fb-bulk-edit-cmp-077--078-tc-comp-073079)
- [2026-12-02 15:33: TC-COMP-077 / 078 (CMP-082 parent details + edit, CMP-083 suspend / reinstate a parent)](#2026-12-02-1533-tc-comp-077--078-cmp-082-parent-details--edit-cmp-083-suspend--reinstate-a-parent)
- [2026-12-02 14:33: Company Summary search and filter field validation (CMP-102, both): TC-COMP-072](#2026-12-02-1433-company-summary-search-and-filter-field-validation-cmp-102-both-tc-comp-072)
- [2026-12-02 14:32: TC-COMP-075 / 076 (CMP-080 Add a Parent Company, CMP-081 parent field rules)](#2026-12-02-1432-tc-comp-075--076-cmp-080-add-a-parent-company-cmp-081-parent-field-rules)
- [2026-12-02 11:35: Workbook sync keeps the SharePoint properties (APH stuck on Sync pending)](#2026-12-02-1135-workbook-sync-keeps-the-sharepoint-properties-aph-stuck-on-sync-pending)
- [2026-12-02 11:16: Edit Company CMP-061, 062, 063, 103 (both), APH 065 / 099, FB 064: TC-COMP-065..071](#2026-12-02-1116-edit-company-cmp-061-062-063-103-both-aph-065--099-fb-064-tc-comp-065071)
- [2026-12-02 10:55: Add a Company create tests keep a Company Details screenshot (proof of creation)](#2026-12-02-1055-add-a-company-create-tests-keep-a-company-details-screenshot-proof-of-creation)
- [2026-12-02 10:44: TC-COMP-074 (CMP-101 one company, a MID on every host); card-scheme picker retries a missed Enter](#2026-12-02-1044-tc-comp-074-cmp-101-one-company-a-mid-on-every-host-card-scheme-picker-retries-a-missed-enter)
- [2026-12-02 10:36: Excel Online sync types values (no clipboard), Area-filter option, recovers from a covered Name Box](#2026-12-02-1036-excel-online-sync-types-values-no-clipboard-area-filter-option-recovers-from-a-covered-name-box)
- [2026-12-02 10:00: TC-COMP-072 (CMP-027 same MID, other provider) and TC-COMP-073 (CMP-028 disabled MID)](#2026-12-02-1000-tc-comp-072-cmp-027-same-mid-other-provider-and-tc-comp-073-cmp-028-disabled-mid)
- [2026-12-01 17:13: Workbook sync back to Kai Wen's pre-merge version (Derrick's Excel Online / self-healing sync taken out)](#2026-12-01-1713-workbook-sync-back-to-kai-wens-pre-merge-version-derricks-excel-online--self-healing-sync-taken-out)
- [2026-12-01 16:14: Merged Derrick's 42b1f3e (Add a Company settings, Company Details actions, Excel Online sync); report kept as Kai Wen's; Kai Wen's TC-COMP-043..049 -> 065..071](#2026-12-01-1614-merged-derricks-42b1f3e-add-a-company-settings-company-details-actions-excel-online-sync-report-kept-as-kai-wens-kai-wens-tc-comp-043049---065071)
- [2026-12-01 15:59: TC-COMP-048 (CMP-023 MID length) and TC-COMP-049 (CMP-025 MID row required fields)](#2026-12-01-1559-tc-comp-048-cmp-023-mid-length-and-tc-comp-049-cmp-025-mid-row-required-fields)
- [2026-12-01 15:07: TC-COMP-045 / 046 / 047: Add a Company with UOB, TPA, CIMB (CMP-015 / 016 / 018)](#2026-12-01-1507-tc-comp-045--046--047-add-a-company-with-uob-tpa-cimb-cmp-015--016--018)
- [2026-12-01 14:59: Add a Company settings CMP-041..044 (TC-COMP-061..064), FB CMP-050/052/053 linked; Excel Online paste verified](#2026-12-01-1459-add-a-company-settings-cmp-041044-tc-comp-061064-fb-cmp-050052053-linked-excel-online-paste-verified)
- [2026-12-01 14:39: Company Details writes the Pre Auth payment type as "PreAuth" (TC-COMP-044)](#2026-12-01-1439-company-details-writes-the-pre-auth-payment-type-as-preauth-tc-comp-044)
- [2026-12-01 14:33: TC-COMP-044 (CMP-012): 2 Hong Leong MIDs, Pre Auth with HLB MyDebit; form messages fail the Submit step](#2026-12-01-1433-tc-comp-044-cmp-012-2-hong-leong-mids-pre-auth-with-hlb-mydebit-form-messages-fail-the-submit-step)
- [2026-12-01 13:57: TC-COMP-043 (CMP-011 AmBank) and TC-COMP-044 (CMP-012 Hong Leong Bank) Add a Company](#2026-12-01-1357-tc-comp-043-cmp-011-ambank-and-tc-comp-044-cmp-012-hong-leong-bank-add-a-company)
- [2026-12-01 13:55: Dry run of CMP-011 (AmBank) and CMP-012 (Hong Leong Bank) Add a Company, no Confirm](#2026-12-01-1355-dry-run-of-cmp-011-ambank-and-cmp-012-hong-leong-bank-add-a-company-no-confirm)
- [2026-12-01 11:45: TC-COMP-042 (CMP-007): Card Scheme default follows the portal (Kai Wen's decision)](#2026-12-01-1145-tc-comp-042-cmp-007-card-scheme-default-follows-the-portal-kai-wens-decision)
- [2026-12-01 11:41: Excel Online sync (reaches SharePoint while a colleague has the workbook open); FB MCC test renumbered TC-COMP-060](#2026-12-01-1141-excel-online-sync-reaches-sharepoint-while-a-colleague-has-the-workbook-open-fb-mcc-test-renumbered-tc-comp-060)
- [2026-12-01 11:28: TC-COMP-042 (CMP-007): Add a Company form vs the workbook's Field Registry (data-driven)](#2026-12-01-1128-tc-comp-042-cmp-007-add-a-company-form-vs-the-workbooks-field-registry-data-driven)
- [2026-12-01 10:53: CMP-105 (TC-COMP-026) runs on test_automation_suspended; CMP-069 dry run of a suspended-authoriser login](#2026-12-01-1053-cmp-105-tc-comp-026-runs-on-testautomationsuspended-cmp-069-dry-run-of-a-suspended-authoriser-login)
- [2026-12-01 10:05: Company Details CMP-046..058 (both portals) + FB CMP-117: TC-COMP-046..059](#2026-12-01-1005-company-details-cmp-046058-both-portals--fb-cmp-117-tc-comp-046059)
- [2026-12-01 09:53: TC-XCUT-001 / 003 / 004 (pagination, page titles, navigation) in new common/tests/crossCutting/](#2026-12-01-0953-tc-xcut-001--003--004-pagination-page-titles-navigation-in-new-commontestscrosscutting)
- [2026-12-01 09:32: Dry run of XCUT-001 / 003 / 004 (pagination, page titles, navigation): read-only scan](#2026-12-01-0932-dry-run-of-xcut-001--003--004-pagination-page-titles-navigation-read-only-scan)
- [2026-12-01 00:25: FassBayar Add a Company field validation CMP-032..040: per-portal rules, TC-COMP-042..045](#2026-12-01-0025-fassbayar-add-a-company-field-validation-cmp-032040-per-portal-rules-tc-comp-042045)
- [2026-11-30 23:28: FassBayar CMP-001, 003..006 run; FB sheet rules (no "Disabled", CSV injection), SSO list e-mailed](#2026-11-30-2328-fassbayar-cmp-001-003006-run-fb-sheet-rules-no-disabled-csv-injection-sso-list-e-mailed)
- [2026-11-30 22:40: Human-action skips are written to the workbook as Blocked (with the reason)](#2026-11-30-2240-human-action-skips-are-written-to-the-workbook-as-blocked-with-the-reason)
- [2026-11-30 22:33: Root cause of "results not on SharePoint": the sync dropped the SharePoint properties; kept / restored now](#2026-11-30-2233-root-cause-of-results-not-on-sharepoint-the-sync-dropped-the-sharepoint-properties-kept--restored-now)
- [2026-11-30 17:07: Merged Kai Wen's main (efb829f): TC-COMP-025..041, Fassbayar Sync History; his Excel sync code not in his push](#2026-11-30-1707-merged-kai-wens-main-efb829f-tc-comp-025041-fassbayar-sync-history-his-excel-sync-code-not-in-his-push)
- [2026-11-30 16:42: CMP-032..035 / 040 dry run; a Submit click that does nothing is clicked again](#2026-11-30-1642-cmp-032035--040-dry-run-a-submit-click-that-does-nothing-is-clicked-again)
- [2026-11-30 16:34: TC-COMP-030 / 038 run with UAT changes (Kai Wen OK); Submit button fix on the Suspend forms](#2026-11-30-1634-tc-comp-030--038-run-with-uat-changes-kai-wen-ok-submit-button-fix-on-the-suspend-forms)
- [2026-11-30 16:16: TC-COMP-029..041: Status & authoriser (CMP-066..071, 092..098), Suspend forms on ReinstateFormPage](#2026-11-30-1616-tc-comp-029041-status--authoriser-cmp-066071-092098-suspend-forms-on-reinstateformpage)
- [2026-11-30 16:02: Dry run of APH area 3.8 Status & authoriser (CMP-066..071, 092..098): read-only scan](#2026-11-30-1602-dry-run-of-aph-area-38-status--authoriser-cmp-066071-092098-read-only-scan)
- [2026-11-30 15:52: Self-healing workbook sync: wiped rows written again, newer results never overwritten](#2026-11-30-1552-self-healing-workbook-sync-wiped-rows-written-again-newer-results-never-overwritten)
- [2026-11-30 15:50: Workbook sync always through Excel (closed workbook opened hidden, saved, closed)](#2026-11-30-1550-workbook-sync-always-through-excel-closed-workbook-opened-hidden-saved-closed)
- [2026-11-30 15:39: TC-COMP-028 (APH CMP-059): Fassbayar Sync Status and Sync History, first APH-only spec](#2026-11-30-1539-tc-comp-028-aph-cmp-059-fassbayar-sync-status-and-sync-history-first-aph-only-spec)
- [2026-11-30 15:20: Workbook open in Excel (AutoSave): results written through Excel, not over the file](#2026-11-30-1520-workbook-open-in-excel-autosave-results-written-through-excel-not-over-the-file)
- [2026-11-30 15:13: Field validation run; Submit waits for the server's answer](#2026-11-30-1513-field-validation-run-submit-waits-for-the-servers-answer)
- [2026-11-30 15:13: Workbook sync waits for / explains a workbook open in Excel (no Python traceback)](#2026-11-30-1513-workbook-sync-waits-for--explains-a-workbook-open-in-excel-no-python-traceback)
- [2026-11-30 14:54: Merged Derrick's 7c4d232 (Add a Company validation TC-COMP-020..024, list tests TC-COMP-016..019, workbook sync on every PC); Kai Wen's CMP-104/105/106 renumbered TC-COMP-025/026/027](#2026-11-30-1454-merged-derricks-7c4d232-add-a-company-validation-tc-comp-020024-list-tests-tc-comp-016019-workbook-sync-on-every-pc-kai-wens-cmp-104105106-renumbered-tc-comp-025026027)
- [2026-11-30 14:48: Workbook sync works on every PC (finds the synced workbook itself; workbook:check / workbook:sync)](#2026-11-30-1448-workbook-sync-works-on-every-pc-finds-the-synced-workbook-itself-workbookcheck--workbooksync)
- [2026-11-30 14:33: Add a Company field validation: TC-COMP-020..024 (CMP-032..035, 040)](#2026-11-30-1433-add-a-company-field-validation-tc-comp-020024-cmp-032035-040)
- [2026-11-30 14:00: TC-COMP-019: the hidden-company screenshot says what the portal shows](#2026-11-30-1400-tc-comp-019-the-hidden-company-screenshot-says-what-the-portal-shows)
- [2026-11-30 11:56: TC-COMP-016 / 017 / 018: Reinstate Company Access, Reinstate Authoriser, Edit Mobile App Settings (CMP-104 / 105 / 106)](#2026-11-30-1156-tc-comp-016--017--018-reinstate-company-access-reinstate-authoriser-edit-mobile-app-settings-cmp-104--105--106)
- [2026-11-30 11:52: Report viewer: jump between failed screens (Prev / Next failure)](#2026-11-30-1152-report-viewer-jump-between-failed-screens-prev--next-failure)
- [2026-11-30 11:44: TC-COMP-019 screenshots show exactly where CMP-006 fails](#2026-11-30-1144-tc-comp-019-screenshots-show-exactly-where-cmp-006-fails)
- [2026-11-30 11:35: TC-COMP-019 compares every row of the screen with the CSV](#2026-11-30-1135-tc-comp-019-compares-every-row-of-the-screen-with-the-csv)
- [2026-11-30 11:26: Read-only scan for CMP-104 / 105 / 106 (Reinstate Company / Authoriser, Edit Mobile App Settings)](#2026-11-30-1126-read-only-scan-for-cmp-104--105--106-reinstate-company--authoriser-edit-mobile-app-settings)
- [2026-11-30 11:18: TC-COMP-017 accepts the portal's no-match message](#2026-11-30-1118-tc-comp-017-accepts-the-portals-no-match-message)
- [2026-11-30 11:11: Company Summary list & search: TC-COMP-016..019 (CMP-003..006)](#2026-11-30-1111-company-summary-list--search-tc-comp-016019-cmp-003006)
- [2026-11-30 11:01: APH full run (dry run) after the Kai Wen merge; workbook keeps each result's real run date](#2026-11-30-1101-aph-full-run-dry-run-after-the-kai-wen-merge-workbook-keeps-each-results-real-run-date)
- [2026-11-30 11:00: TC-COMP-012 (APH CMP-079): Merchant Type checked on the parent's View Details, not in the list](#2026-11-30-1100-tc-comp-012-aph-cmp-079-merchant-type-checked-on-the-parents-view-details-not-in-the-list)
- [2026-11-30 10:50: TC-COMP-010: missing "Retrigger FassBayar Sync" stays a failure, with a remark](#2026-11-30-1050-tc-comp-010-missing-retrigger-fassbayar-sync-stays-a-failure-with-a-remark)
- [2026-11-30 09:56: TC-COMP-010 (APH CMP-045): Card Scheme / Host Swing Priority not expected on Company Details](#2026-11-30-0956-tc-comp-010-aph-cmp-045-card-scheme--host-swing-priority-not-expected-on-company-details)
- [2026-11-30 09:52: Merged Kai Wen's main (69bc1d8): All Companies TC-COMP-007..015; FB sheet links fixed](#2026-11-30-0952-merged-kai-wens-main-69bc1d8-all-companies-tc-comp-007015-fb-sheet-links-fixed)
- [2026-11-26 10:56: Merged Derrick's e0e5d77 (Manage Mobile Users TC-MU-001..029)](#2026-11-26-1056-merged-derricks-e0e5d77-manage-mobile-users-tc-mu-001029)
- [2026-11-26 01:21: Manage Mobile Users tests TC-MU-001..029 for both portals](#2026-11-26-0121-manage-mobile-users-tests-tc-mu-001029-for-both-portals)
- [2026-11-25 17:41: TC-COMP-014 Maybank (CMP-013) and TC-COMP-015 Fasspay QR Host (CMP-019), APH](#2026-11-25-1741-tc-comp-014-maybank-cmp-013-and-tc-comp-015-fasspay-qr-host-cmp-019-aph)
- [2026-11-25 17:32: Area "3.3 Add a Company - MID & host": final result screenshot only](#2026-11-25-1732-area-33-add-a-company---mid--host-final-result-screenshot-only)
- [2026-11-25 17:23: README lists TC-COMP-010..013 (entry added 26 Nov)](#2026-11-25-1723-readme-lists-tc-comp-010013-entry-added-26-nov)
- [2026-11-25 16:23: Merged Derrick's d809005 (Login AUTH tests, Home in sheet order, Failover Operator ignored)](#2026-11-25-1623-merged-derricks-d809005-login-auth-tests-home-in-sheet-order-failover-operator-ignored)
- [2026-11-25 16:20: TC-COMP-009 fixed: Host Swing Priority only on a Retail MID; card schemes checked on Edit Company Details](#2026-11-25-1620-tc-comp-009-fixed-host-swing-priority-only-on-a-retail-mid-card-schemes-checked-on-edit-company-details)
- [2026-11-25 15:30: TC-AUTH-010 waits the real 15 minutes](#2026-11-25-1530-tc-auth-010-waits-the-real-15-minutes)
- [2026-11-25 14:53: TC-AUTH-003 uses each sheet's Test Data (Fassbayar TD-01)](#2026-11-25-1453-tc-auth-003-uses-each-sheets-test-data-fassbayar-td-01)
- [2026-11-25 14:47: AUTH tests shown as module "Login (AUTH)"](#2026-11-25-1447-auth-tests-shown-as-module-login-auth)
- [2026-11-25 14:42: TC-ADM-003 note explains the Fassbayar 3-character User ID failure](#2026-11-25-1442-tc-adm-003-note-explains-the-fassbayar-3-character-user-id-failure)
- [2026-11-25 14:35: Results written to the online APH workbook; workbook write-back switched on (local .env)](#2026-11-25-1435-results-written-to-the-online-aph-workbook-workbook-write-back-switched-on-local-env)
- [2026-11-25 14:30: "Failover Operator" no longer fails TC-ADM-001 / 002](#2026-11-25-1430-failover-operator-no-longer-fails-tc-adm-001--002)
- [2026-11-25 14:20: Login (AUTH) tests TC-AUTH-001..017 for both portals](#2026-11-25-1420-login-auth-tests-tc-auth-001017-for-both-portals)
- [2026-11-25 14:10: Four read-only baseline cases on both portals: Company Details, Edit form, Parent Company Summary, empty form (TC-COMP-010..013, Smoke)](#2026-11-25-1410-four-read-only-baseline-cases-on-both-portals-company-details-edit-form-parent-company-summary-empty-form-tc-comp-010013-smoke)
- [2026-11-25 10:00: Home runs in sheet order; Fassbayar Quicklink case = TC-HOME-006](#2026-11-25-1000-home-runs-in-sheet-order-fassbayar-quicklink-case--tc-home-006)
- [2026-11-25 09:30: Fassbayar runs TC-HOME-002 (new sheet case TC-FB-BP-HOME-003)](#2026-11-25-0930-fassbayar-runs-tc-home-002-new-sheet-case-tc-fb-bp-home-003)
- [2026-11-25 09:05: TC-ADM-020 leaves "Failover Operator" to TC-ADM-001; Fassbayar sheet links re-aligned](#2026-11-25-0905-tc-adm-020-leaves-failover-operator-to-tc-adm-001-fassbayar-sheet-links-re-aligned)
- [2026-11-24 16:25: Smoke tag on every case added today (TC-COMP-001 with CMP-008, TC-COMP-009)](#2026-11-24-1625-smoke-tag-on-every-case-added-today-tc-comp-001-with-cmp-008-tc-comp-009)
- [2026-11-24 16:10: Merged Derrick's 945aafa (Home tests, failure cards, report sharing fixes)](#2026-11-24-1610-merged-derricks-945aafa-home-tests-failure-cards-report-sharing-fixes)
- [2026-11-24 15:53: TC-COMP-009 Aeon Credit company with two MIDs (baseline CMP-009)](#2026-11-24-1553-tc-comp-009-aeon-credit-company-with-two-mids-baseline-cmp-009)
- [2026-11-24 15:40: Failure cards: Excel's Expected Result next to what the portal shows, on every failed screen](#2026-11-24-1540-failure-cards-excels-expected-result-next-to-what-the-portal-shows-on-every-failed-screen)
- [2026-11-24 15:27: "Maximum Changed Amount per Day / Month" marked as an existing issue (TC-COMP-001)](#2026-11-24-1527-maximum-changed-amount-per-day--month-marked-as-an-existing-issue-tc-comp-001)
- [2026-11-24 15:20: Home: each portal runs only its own sheet's cases](#2026-11-24-1520-home-each-portal-runs-only-its-own-sheets-cases)
- [2026-11-24 15:16: TC-COMP-001 review label failure shows the label the portal shows](#2026-11-24-1516-tc-comp-001-review-label-failure-shows-the-label-the-portal-shows)
- [2026-11-24 15:10: TC-HOME-001: a clock that does not tick is a finding, not a failure](#2026-11-24-1510-tc-home-001-a-clock-that-does-not-tick-is-a-finding-not-a-failure)
- [2026-11-24 15:00: TC-COMP-001 review checks fixed after the first Fassbayar run (label spacing, Back)](#2026-11-24-1500-tc-comp-001-review-checks-fixed-after-the-first-fassbayar-run-label-spacing-back)
- [2026-11-24 15:00: Each portal's report lists only the cases that apply to it](#2026-11-24-1500-each-portals-report-lists-only-the-cases-that-apply-to-it)
- [2026-11-24 14:52: TC-COMP-001 checks the Review & Confirm labels and Back (baseline CMP-008)](#2026-11-24-1452-tc-comp-001-checks-the-review--confirm-labels-and-back-baseline-cmp-008)
- [2026-11-24 14:45: Home results in the main reports, workbooks and zip; not-applicable skips kept out of Human Action](#2026-11-24-1445-home-results-in-the-main-reports-workbooks-and-zip-not-applicable-skips-kept-out-of-human-action)
- [2026-11-24 14:34: Suspended company Created Date follows the portal (one date)](#2026-11-24-1434-suspended-company-created-date-follows-the-portal-one-date)
- [2026-11-24 14:20: Home: 5 test cases (TC-HOME-001..005) on both portals](#2026-11-24-1420-home-5-test-cases-tc-home-001005-on-both-portals)
- [2026-11-24 14:04: Company Summary Status options per portal (Fassbayar has "Disabled")](#2026-11-24-1404-company-summary-status-options-per-portal-fassbayar-has-disabled)
- [2026-11-24 13:15: Report zip: short paths (Windows 260-character limit); in-zip warning only for real zip paths](#2026-11-24-1315-report-zip-short-paths-windows-260-character-limit-in-zip-warning-only-for-real-zip-paths)
- [2026-11-24 12:50: Summary checks each report folder; zip with standard "/" paths](#2026-11-24-1250-summary-checks-each-report-folder-zip-with-standard--paths)
- [2026-11-24 12:30: Summary warns when opened inside the zip or as a single file](#2026-11-24-1230-summary-warns-when-opened-inside-the-zip-or-as-a-single-file)
- [2026-11-24 12:18: Company Summary fixes after the first Fassbayar run (labels, results on every page)](#2026-11-24-1218-company-summary-fixes-after-the-first-fassbayar-run-labels-results-on-every-page)
- [2026-11-24 12:12: TC-COMP-007 / 008 check every expected result of CMP-001 / CMP-002](#2026-11-24-1212-tc-comp-007--008-check-every-expected-result-of-cmp-001--cmp-002)
- [2026-11-24 12:00: Pushed to GitHub on branch readers-admin-report-highlights; local scan results ignored](#2026-11-24-1200-pushed-to-github-on-branch-readers-admin-report-highlights-local-scan-results-ignored)
- [2026-11-24 11:48: Company Summary: page check (TC-COMP-007) and search by MID / name / authoriser (TC-COMP-008)](#2026-11-24-1148-company-summary-page-check-tc-comp-007-and-search-by-mid--name--authoriser-tc-comp-008)
- [2026-11-24 11:25: Report: failed screens highlighted red in the screenshot flow; "starts failing here"](#2026-11-24-1125-report-failed-screens-highlighted-red-in-the-screenshot-flow-starts-failing-here)
- [2026-11-24 11:10: TC-RDR-016: each kind of blank remarks tried separately](#2026-11-24-1110-tc-rdr-016-each-kind-of-blank-remarks-tried-separately)
- [2026-11-24 10:55: TC-ADM-019: Fassbayar also has no Audit Trail date limit by design](#2026-11-24-1055-tc-adm-019-fassbayar-also-has-no-audit-trail-date-limit-by-design)
- [2026-11-24 10:45: TC-ADM-019: APH has no Audit Trail date limit by design (QA Lead)](#2026-11-24-1045-tc-adm-019-aph-has-no-audit-trail-date-limit-by-design-qa-lead)
- [2026-11-24 10:30: Reader upload CSVs as files in common/testdata (RDR_01..08 with placeholders)](#2026-11-24-1030-reader-upload-csvs-as-files-in-commontestdata-rdr_0108-with-placeholders)
- [2026-11-24 10:00: Report screenshots mark the problem: captions, red boxes on error messages, "FAILED HERE" where a check fails](#2026-11-24-1000-report-screenshots-mark-the-problem-captions-red-boxes-on-error-messages-failed-here-where-a-check-fails)
- [2026-11-24 09:30: TC-ADM-014: Service Provider check only where the field exists (no test-wide skip)](#2026-11-24-0930-tc-adm-014-service-provider-check-only-where-the-field-exists-no-test-wide-skip)
- [2026-11-23 16:40: Shareable report zip; summary explains why "Open full report" can show 404](#2026-11-23-1640-shareable-report-zip-summary-explains-why-open-full-report-can-show-404)
- [2026-11-23 16:00: Sheet links checked: TC-CS-008 linked; every link matches its sheet row](#2026-11-23-1600-sheet-links-checked-tc-cs-008-linked-every-link-matches-its-sheet-row)
- [2026-11-23 15:55: Report: a screenshot of every page in every module](#2026-11-23-1555-report-a-screenshot-of-every-page-in-every-module)
- [2026-11-23 15:50: TC-RDR-010: valid remarks "sss" check (proves the remarks rule typo)](#2026-11-23-1550-tc-rdr-010-valid-remarks-sss-check-proves-the-remarks-rule-typo)
- [2026-11-23 15:45: Report: every "Human action required" case is listed in the Human Action table](#2026-11-23-1545-report-every-human-action-required-case-is-listed-in-the-human-action-table)
- [2026-11-23 15:15: Manage Readers: 16 test cases (TC-RDR-001..016) on both portals](#2026-11-23-1515-manage-readers-16-test-cases-tc-rdr-001016-on-both-portals)
- [2026-11-23 14:15: TC-ADM-018: screenshots of every suspend / reinstate / login step](#2026-11-23-1415-tc-adm-018-screenshots-of-every-suspend--reinstate--login-step)
- [2026-11-23 14:10: TC-ADM-022: screenshots of the form before each Submit](#2026-11-23-1410-tc-adm-022-screenshots-of-the-form-before-each-submit)
- [2026-11-23 13:55: Report Notes explain why a test failed or was skipped](#2026-11-23-1355-report-notes-explain-why-a-test-failed-or-was-skipped)
- [2026-11-23 13:25: TC-ADM-014: Service Provider "required" check only where a blank choice exists](#2026-11-23-1325-tc-adm-014-service-provider-required-check-only-where-a-blank-choice-exists)
- [2026-11-23 13:10: Report: dropdown choices shown in screenshots (Failover Operator)](#2026-11-23-1310-report-dropdown-choices-shown-in-screenshots-failover-operator)
- [2026-11-23 11:52: TC-TRX-001 uses today's newest transaction (APH archive hours)](#2026-11-23-1152-tc-trx-001-uses-todays-newest-transaction-aph-archive-hours)
- [2026-11-23 11:40: Report: a screenshot of every Administrator screen and every Submit result](#2026-11-23-1140-report-a-screenshot-of-every-administrator-screen-and-every-submit-result)
- [2026-11-23 10:38: Administrator test data from the workbooks' Test Data sheets (QA Lead update)](#2026-11-23-1038-administrator-test-data-from-the-workbooks-test-data-sheets-qa-lead-update)
- [2026-11-23 10:04: Team test mailbox: ADM-009 automated, ADM-018 ready (two dummy bank users)](#2026-11-23-1004-team-test-mailbox-adm-009-automated-adm-018-ready-two-dummy-bank-users)
- [2026-11-23 09:57: Resigned no longer tested (OQ-APH-23); findings shown on passed tests](#2026-11-23-0957-resigned-no-longer-tested-oq-aph-23-findings-shown-on-passed-tests)
- [2026-11-23 09:38: Fixes after the first full run with changes on; APH credit settlement Date filter finding](#2026-11-23-0938-fixes-after-the-first-full-run-with-changes-on-aph-credit-settlement-date-filter-finding)
- [2026-11-23 09:17: Skipped tests made runnable: dummy bank user, reusable plan codes, credit settlement look-back](#2026-11-23-0917-skipped-tests-made-runnable-dummy-bank-user-reusable-plan-codes-credit-settlement-look-back)
- [2026-11-23 09:10: First real run of the self-undoing Administrator changes; plan code delete is a form](#2026-11-23-0910-first-real-run-of-the-self-undoing-administrator-changes-plan-code-delete-is-a-form)
- [2026-11-23 08:42: Preview mode for the data-changing Administrator tests (ADM_PREVIEW_CHANGES)](#2026-11-23-0842-preview-mode-for-the-data-changing-administrator-tests-adm_preview_changes)
- [2026-11-23 01:20: Administrator on Fassbayar (FassBayar baseline rows 250-277) + TC-ADM-030](#2026-11-23-0120-administrator-on-fassbayar-fassbayar-baseline-rows-250-277--tc-adm-030)
- [2026-11-23 01:15: New module: Administrator (TC-ADM-001 to 029, APH baseline rows 220-248)](#2026-11-23-0115-new-module-administrator-tc-adm-001-to-029-aph-baseline-rows-220-248)
- [2026-11-22 23:20: Workbook "Automation ID" column filled from the mapping](#2026-11-22-2320-workbook-automation-id-column-filled-from-the-mapping)
- [2026-11-22 23:00: Relinked to the v1.1 baseline workbooks (v1.0 archived)](#2026-11-22-2300-relinked-to-the-v11-baseline-workbooks-v10-archived)
- [2026-11-22 22:30: Workbook: skipped tests -> Blocked with the reason; mapping re-checked](#2026-11-22-2230-workbook-skipped-tests---blocked-with-the-reason-mapping-re-checked)
- [2026-11-22 22:15: Merged Kai Wen's main (Smoke categories); TC-CS-001 on a day with no settlement](#2026-11-22-2215-merged-kai-wens-main-smoke-categories-tc-cs-001-on-a-day-with-no-settlement)
- [2026-11-20 17:05: Workbook update no longer leaves a temp file in the synced folder; FassBayar written](#2026-11-20-1705-workbook-update-no-longer-leaves-a-temp-file-in-the-synced-folder-fassbayar-written)
- [2026-11-20 16:50: First real write into the APH baseline workbook](#2026-11-20-1650-first-real-write-into-the-aph-baseline-workbook)
- [2026-11-20 15:55: Test categories: Smoke (tags + report Category column)](#2026-11-20-1555-test-categories-smoke-tags--report-category-column)
- [2026-11-20 14:45: Run results written into the APH / FassBayar test case workbooks](#2026-11-20-1445-run-results-written-into-the-aph--fassbayar-test-case-workbooks)
- [2026-11-20 11:45: Local .env uses the dedicated automation accounts](#2026-11-20-1145-local-env-uses-the-dedicated-automation-accounts)
- [2026-11-20 11:15: Merged Kai Wen's branch (kaiwen/tryout) into Derrick's repo](#2026-11-20-1115-merged-kai-wens-branch-kaiwentryout-into-derricks-repo)
- [2026-11-20 11:08: Automated tests mapped to the APH and FassBayar baseline test case workbooks](#2026-11-20-1108-automated-tests-mapped-to-the-aph-and-fassbayar-baseline-test-case-workbooks)
- [2026-11-20 11:00: Report links each test to its row in the Excel test case sheet (from ecom-automation)](#2026-11-20-1100-report-links-each-test-to-its-row-in-the-excel-test-case-sheet-from-ecom-automation)
- [2026-11-20 10:55: Open any Markdown file in the browser (npm run md)](#2026-11-20-1055-open-any-markdown-file-in-the-browser-npm-run-md)
- [2026-11-20 10:50: Site map of both portals: every module, flow and difference](#2026-11-20-1050-site-map-of-both-portals-every-module-flow-and-difference)
- [2026-11-20 10:41: Shared on GitHub (private repo, branch kaiwen/tryout)](#2026-11-20-1041-shared-on-github-private-repo-branch-kaiwentryout)
- [2026-11-19 17:30: Tests grouped by menu module (tests/&lt;module&gt;/)](#2026-11-19-1730-tests-grouped-by-menu-module-testsmodule)
- [2026-11-19 16:00: TC-CS-006 archive-hours message is an expected result, not a skip](#2026-11-19-1600-tc-cs-006-archive-hours-message-is-an-expected-result-not-a-skip)
- [2026-11-19 15:27: Structure map updated (no code change)](#2026-11-19-1527-structure-map-updated-no-code-change)
- [2026-11-19 14:41: Fassbayar pending batch shows "Settle Credit", same as APH (TC-CS-007)](#2026-11-19-1441-fassbayar-pending-batch-shows-settle-credit-same-as-aph-tc-cs-007)
- [2026-11-19 14:25: Fassbayar test transaction is now Settled (TC-TRX-001)](#2026-11-19-1425-fassbayar-test-transaction-is-now-settled-tc-trx-001)
- [2026-11-19 11:50: Full Test Execution Report is built again (tools/report-generator)](#2026-11-19-1150-full-test-execution-report-is-built-again-toolsreport-generator)
- [2026-11-19 10:52: Reporting and skipping from Derrick (auto Human Action / Gaps, per-portal summary, portal-only tests)](#2026-11-19-1052-reporting-and-skipping-from-derrick)
- [2026-11-19 09:47: Add a Company validations from Derrick (card schemes, Fassbayar extras, random data)](#2026-11-19-0947-add-a-company-validations-from-derrick)
- [2026-11-19: APH test transaction is now Settled (TC-TRX-001)](#2026-11-19-aph-test-transaction-is-now-settled-tc-trx-001)
- [2026-11-18 17:09: New module: Manage Credit Settlements (from Derrick)](#2026-11-18-1709-new-module-manage-credit-settlements-from-derrick)
- [2026-11-18 15:19: New Fassbayar-only module: Bill Payment Report](#2026-11-18-1519-new-fassbayar-only-module-bill-payment-report)
- [2026-11-18 15:07: Automation accounts in .env](#2026-11-18-1507-automation-accounts-in-env)
- [2026-11-18 15:01: New module: Transaction Summary](#2026-11-18-1501-new-module-transaction-summary)
- [2026-11-18 14:25: New module: Company Summary](#2026-11-18-1425-new-module-company-summary)
- [2026-11-18 afternoon: Old copied pages and specs removed](#2026-11-18-afternoon-old-copied-pages-and-specs-removed)
- [2026-11-18: Structure built: one codebase, two portals](#2026-11-18-structure-built-one-codebase-two-portals)

---

### 2026-12-30 09:00: Full-run stability: longer waits (TC-COMP-091, TC-COMP-511); TC-COMP-004 on FassBayar uses TD-06

**Why:** Derrick asked to stop failures that only happen in full runs. TC-COMP-511 timed out on "Submit answered" in the
28, 29 and 30 Dec full runs and passed every rerun; TC-COMP-091 failed once on "expected visible" (30 Dec) and passed
on the rerun: the portal is slower during a full run than the 10 s default allows. TC-COMP-004 on FassBayar searched
the sync company, whose authoriser changes whenever it is edited on APH ("Testing" 23 Dec, "Hazirah Razali" 28 Dec).

| File / folder | Change |
|---|---|
| `common/pages/AddParentCompanyFormPage.ts` | Changed: `submitParent` clicks Submit once more if nothing answers in 20 s (Submit creates nothing), then waits up to 60 s (was 30 s) |
| `common/pages/AddCompanyFormPage.ts` | Changed: `open()` waits 30 s for the form; `submit()` waits 30 s for Review & Confirm (both were 10 s) |
| `common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts` | Changed: TC-COMP-091 waits 30 s for the Pre-auth Type radio after ticking Pre Auth |
| `common/testdata/knownCompanies.ts` | Changed: `searchByMidCompanies['UAT-FASSBAYAR']` = TD-06 SS FP Test, MID 800019000000001 (-TPA), authoriser "Tester", ACTIVE (read from the FassBayar list 30 Dec 2026) |

**Key code**
```ts
await expect.poll(answered, { timeout: 20_000 }).toBe(true).catch(async () => {
  if (!(await answered())) await this.parentSubmit.click({ timeout: 10_000 }).catch(() => undefined);
});
await expect.poll(answered, { message: 'Submit answered: field messages or Review & Confirm', timeout: 60_000 }).toBe(true);
// knownCompanies.ts
'UAT-FASSBAYAR': { mid: '800019000000001', midShown: '800019000000001-TPA', businessName: 'SS FP Test', authoriser: 'Tester', status: 'ACTIVE' }
```

**How to run / check**
```powershell
Remove-Item Env:REPORT_DIR -ErrorAction SilentlyContinue; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-004 TC-COMP-511
```

---

### 2026-12-30 08:07: FassBayar bulk upload: valid test data, 20-minute wait, result by email (TC-COMP-074 / 075)

**Why:** MPOS-6443 is now processed on UAT FassBayar. The result email for the 30 Dec 00:54 upload (01:10) rejected
EVERY row for "Application Identifier can be Fasspay Bayar, NTech or Aeon360 only" and "The Bank name is invalid":
the rows copied the template's sample, which holds "Fasspay Bayar;NTech" and the list of all 32 banks. The bad rows'
own reasons (MID length, MCC, special field > 100) were listed and nothing was created. Hazirah 29 Dec: the result
comes only by email, to the uploading user; the companies are created only after the background job (about 16 min).

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `BulkUploadRules` gets `fixedValues` and `resultByEmail`; FassBayar `bulkUpload` sets `createdWaitMinutes: 20`, `fixedValues` (Application Identifier "Fasspay Bayar", Business Bank Name "MAYBANK"), `resultByEmail: true` |
| `common/testdata/bulkCompanyCsv.ts` | Changed: `bulkRow(..., fixed)` replaces those template columns in every row |
| `common/tests/allCompanies/bulkUpload.spec.ts` | Changed: rows use `BULK.fixedValues`; TC-COMP-075 with `resultByEmail` checks the "successfully uploaded" message and that the valid row is NOT created until the wait ends, and lists the email check in the Human Action table. `mobileUsersOf` waits for the page to leave the search after Go (08:25: the first rerun read the search page for the HLB / UOB rows; the 3 companies themselves were created within about 1 minute). TC-COMP-075 adds `resultEmailFinding` to the report Notes |
| `portals.config.ts`, `bulkUpload.spec.ts` (08:55) | Changed: `rejectedWaitMinutes: 10` (FassBayar): TC-COMP-075 checks for 10 minutes (not 20) that the rejected file's valid row is not created (Derrick: result emails took 7-10 min this morning). TC-COMP-074 still waits up to 20 |
| `portals.config.ts` (08:30) | Changed: `resultEmailFinding` (FassBayar): the 08:20 result email counted the duplicate business name row (SS FP TEST) as valid; bug MPOS-6509 raised |

**Key code**
```ts
// portals.config.ts (FassBayar)
createdWaitMinutes: 20,
fixedValues: { 'Application Identifier': 'Fasspay Bayar', 'Business Bank Name': 'MAYBANK' },
resultByEmail: true,
// bulkCompanyCsv.ts
for (const [name, v] of Object.entries(fixed)) set(name, v);
```

**How to run / check** (about 20 minutes each: they wait for the background job)
```powershell
Remove-Item Env:REPORT_DIR -ErrorAction SilentlyContinue; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-074 TC-COMP-075
```
Then check the uploader's mailbox: TC-COMP-074's email should confirm the 3 companies; TC-COMP-075's should list the 4 bad rows.

---

### 2026-12-29 15:33: Merge Kai Wen 9edeafb (kaiwen/main): his 28-29 Dec APH fixes

**Why:** Derrick: pull Kai Wen's latest and merge it with ours, no conflict.

His 05de1d2 is a copy of our 28 Dec work (up to 69ba2c9) made as a normal commit, not a git merge, so git saw our
Merchant Portal files as "added on both sides". Each conflict was checked against our 69ba2c9:

| File | Resolution |
|---|---|
| `merchantPortal/flows/listing.ts`, `merchantPortal/tests/{allCompanies/companies, login/password, manageCreditSettlements/creditSettlements, manageMobileUsers/mobileUsers, manageReaders/readers, setting/support}.spec.ts` | Ours: his copy = our 69ba2c9, ours is newer |
| `portals.config.ts` | Both: his `ruleDecisions` (MPOS-6429 limits), the APH BRN / Business Contact errors, `FR-CMP-S23-019`; his removal of `parentEditContact9`. Our `planCodeSearchPlaceholder` (18 Dec) kept: his copy never had it, it is not a removal |
| `CHANGELOG.md` | Both: every entry of both sides, by date |
| His other files (terminal register / tenure / IPP specs, `TerminalRegisterPage.ts`, parent / edit company, settlement actions, mobile users, readers, `searchStandard.ts`, `merge-report-parts.js`, `.gitignore`, `.env.example`) | Merged by git without conflict |

**Key code:** (resolution only, no new code)

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test --list --reporter=list   # 327
$env:ENV_NAME='UAT-APH'; npx playwright test --list --reporter=list            # 320
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --list --reporter=list      # 322
```

---

### 2026-12-29 14:20: Review fixes for the qa-automation PR #4: no username in CHANGELOG, .gitignore comment

**Why**: Cherlynn's review of softspace-my/qa-automation PR #4 (17 Dec 2026), before the suite is copied there again.

| File | Change |
|---|---|
| `CHANGELOG.md` | Changed: a JDK21 run command had a real user ID in `APP_USERNAME`; now `'<username>'` |
| `.gitignore` | Changed: comment "(repo is public)" left over from the old repo; now "(keep out of git)" |

**Key code**
```powershell
$env:APP_USERNAME='<username>'
```

**How to run / check**: `git grep -n "APP_USERNAME='[a-z]"` finds nothing.

---

### 2026-12-29 11:18: TC-COMP-511 Edit Parent follows APH's new limits; Register waits for Complete (TC-TRM-004)

**Why**: Kai Wen 29 Dec 2026, after the full run (09:37 - 10:54) and the rerun (11:10 - 11:13):
- TC-COMP-511 failed twice the same way: APH Edit Parent Company now REFUSES City 16 ("Please enter valid City") and its
  contact box STOPS at 8 digits (Review opens with 12345678). On 24 Dec it accepted City 16 and refused 9 digits.
  The portal now matches the sheet (City 15, QA Lead 19/22 Nov; contact 8, as Add a Parent Company): follow the portal.
- TC-TRM-004 failed twice: after Submit of 10 TIDs the portal was still on /terminal/doRegister when the network went
  quiet, so the test's page.goto(Terminal Summary) was "interrupted by another navigation to /terminal/doRegister".
  register() now waits for "Your registration is successful" (Complete step), up to 3 minutes.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `parentEditContact9` takes `'stopsAt8'`; new optional `parentEditCity16` (not set = accepted). APH: `stopsAt8`, `refused`. FassBayar unchanged |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed: TC-COMP-511 Edit Parent runs read both settings; "Contact 9 digits (box stops at 8)" checks the box keeps 12345678 |
| `common/pages/TerminalRegisterPage.ts` | Changed: `register()` waits for "Your registration is successful" before returning (all callers: TRM-004, 021, 032, TID set-up) |

**Key code**
```ts
// portals.config.ts (APH)
parentEditContact9: 'stopsAt8', parentEditCity16: 'refused',
// TerminalRegisterPage.register()
await this.page.getByText(/Your registration is successful/i).first()
  .waitFor({ state: 'visible', timeout: 180_000 }).catch(() => {});
```

**How to run / check** (dry run 29 Dec 11:16 - 11:18: TC-COMP-510, 511, TC-TRM-004 pass)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-fix-1229'; $env:RESULTS_DIR='test-results-aph-fix-1229'; $env:SUMMARY_FILE='test_summary_fix_1229.html'
npx playwright test -g "Add a Parent Company as|Parent company field rules|Valid CSV registers all rows as Available"
```

---

### 2026-12-29 11:00: Merchant Portal: Hazirah's retest notes (automation fixes) and "Waiting for Cher Lynn" in the report

**Why:** Hazirah's retest notes on the 28 Dec Merchant Portal run (List 2, "QA side"). Derrick: fix in code what the
automation can fix; whatever needs Cher Lynn's opinion is stated in the report. Each item was checked against the sheet
(Test Case Library and Open Questions) before it was sorted.

| File / folder | Change |
|---|---|
| `merchantPortal/tests/administrator/administrator.spec.ts` | Changed: ADM-027 "Name 21 characters" checks that the field stops at 20 (sheet: "invalid values refused"); no error message expected |
| `merchantPortal/tests/administrator/webUserChanges.spec.ts` | Changed: ADM-031 - 033 click View Web User Details (a button under the result box) and check it opens the user, instead of an itemid in the link (OQ-MP-14, by design); ADM-033 enters a valid contact 012 3456789 when the saved one breaks the rule (TD-10 had 342 23541345, which cannot be saved again) |
| `merchantPortal/tests/manageTransactions/transactions.spec.ts` | Changed: TXN-020 - 022 find the "TID (Mobile User ID)" column of the older mobile-user page (was not found, so every row counted as another user's); TXN-016 - 018 Third Party Ref filter checks the row is the sample sale (the list has no Third Party Ref column) |
| `merchantPortal/tests/humanAction/humanAction.spec.ts` | Changed: TXN-034 / 036 "ask Ming Han" -> "ask Cher Lynn" (Derrick: only the lead, Cher Lynn, is named in the reports) |
| `merchantPortal/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: MU-039 header check accepts "MID : <mid>" (the mobile user page puts a space before the colon) - after the 29 Dec deploy the bank message page is shown as the sheet expects |
| `report-notes/uat-fassbayar-mp/investigation_items.json` | New: DEC-01 - 11, the items waiting for Cher Lynn (sheet vs development's answer, test data) with their cases |
| `common/reporters/executionReport.ts` | Changed: an investigation item's `cases` are shown in the card (copy in `data/`), and `applyWaitingNotes()` adds "Waiting for Cher Lynn (DEC-nn): ..." to each listed case's Notes while it is not passing. Runs after a real run AND a rebuild (so cases not re-run get it too); an earlier note of those ids is replaced, never repeated. Other portals: no file, no change |

Waiting for Cher Lynn (not changed in code): blank search (MPOS-6468), leading space, search vs Date filter (OQ-MP-20),
linked-company web users (OQ-MP-30 resolved as a defect on 18 Dec, development says open), Status History 5 columns,
authoriser change in company Status History, merchant company details, wrong current password message (OQ-MP-16),
older transaction list columns, Bistro Kita linked to the Master (TD-15), bank-suspended authoriser (TD-18a).

**Key code:**
```ts
// executionReport.ts
status !== 'pass' ? waiting.get(id) : ''      // "Waiting for Cher Lynn (DEC-05): Status History has 5 columns ..."
// transactions.spec.ts
const col = iCol(r.columns, /MobileUser/);   // "TID (Mobile User ID)" on /transaction/mobileUser
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
node scripts/run-ids.js UAT-FASSBAYAR-MP TC-FB-MP-ADM-027,TC-FB-MP-ADM-031,TC-FB-MP-ADM-032,TC-FB-MP-ADM-033,TC-FB-MP-TXN-017,TC-FB-MP-TXN-020,TC-FB-MP-TXN-021,TC-FB-MP-TXN-022,TC-FB-MP-STL-009,TC-FB-MP-AUTH-020
```
The report's "Investigation / Evidence-Gathering Results" card lists DEC-01 - 11.

Result (29 Dec 11:00 - 11:20): ADM-027, ADM-031, ADM-032, ADM-033, TXN-017 pass (names put back; TD-10's contact is now
012 3456789). TXN-020 - 022 fail only on the columns (DEC-09). STL-009 now fails on the Credit Settlement search error page
(fixed by development, not deployed yet). AUTH-020 blocked again by the firewall. Report: 191 pass, 61 fail, 74 skipped,
1 blocked-env; 43 failed cases carry a "Waiting for Cher Lynn" note.

Retest after development's 29 Dec deploy (15:03 - 15:25): 201 pass, 51 fail (was 191 / 61). Now pass: STL-004 - 006,
MU-039, MU-041 - 043, ADM-051, AUTH-025 (Run 4 refused), AUTH-026. ADM-055 - 057 fail only on the blank search (DEC-01).
RDR-029 added to DEC-07 (button no longer shown to Merchant). Credit Settlement search (STL-007 - 009, 013 - 015, 019)
still shows the General Error page.

---

### 2026-12-29 09:33: TC-TRM-031 split per portal: APH IPP TID type, FassBayar TENURE

**Why**: Kai Wen 29 Dec 2026: APH and FassBayar have different rules for an IPP row (APH: TID type vs the MID's plan code
type, no TENURE; FassBayar: TENURE), so one shared test with two rule sets was wrong for APH. Per the project rule, a
scenario for one portal goes in `aph/` or `fassbayar/`. Both keep the ID TC-TRM-031 (each run sees only its own folder),
so the workbook and report links (TC-APH-BP-TRM-031 / TC-FB-BP-TRM-031) are unchanged. Derrick's TENURE test is moved
unchanged; the change of 09:28 (TENURE-column branch in the shared spec) is replaced by this.

| File / folder | Change |
|---|---|
| `aph/tests/manageMobileUsers/terminalRegisterIpp.spec.ts` | New: APH TC-TRM-031 "IPP TID type must match the MID's plan code type (APH has no TENURE)", 4 upload-only rows |
| `fassbayar/tests/manageMobileUsers/terminalRegisterTenure.spec.ts` | New: FassBayar TC-TRM-031 "IPP row requires TENURE; TENURE not allowed on non-IPP rows" (Derrick's rows, unchanged) |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Removed: TC-TRM-031 (a comment points to the two portal files) |

**Key code**
```ts
// aph/tests/manageMobileUsers/terminalRegisterIpp.spec.ts
const form = new AphAddCompanyFormPage(page);   // aph fixtures have no addCompanyFormPage
const rows: Row[] = [
  { tid: newTid(), role: 'GP_IPP', type: 'IPP006', expect: 'ok', what: 'GP IPP MID with IPP006' },
  { tid: newTid(), role: 'GP_R', type: 'IPP006', expect: E('unmatchedType'), what: 'GP Retail MID with IPP006' }, ...];
```

**How to run / check** (`--list` 29 Dec: APH run = the APH file only, FassBayar run = the TENURE file only; APH dry run 09:33: pass)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-trm031'; $env:RESULTS_DIR='test-results-aph-trm031'; $env:SUMMARY_FILE='test_summary_trm031.html'
npx playwright test aph/tests/manageMobileUsers/terminalRegisterIpp.spec.ts
```

---

### 2026-12-29 09:28: TC-TRM-031 on APH checks the IPP TID type (no TENURE)

**Why**: Kai Wen 29 Dec 2026, checked with the developer: APH has no TENURE; it checks only the TID type of an IPP row
against the MID's plan code type (FassBayar checks TENURE). TC-TRM-031 failed on APH because the template has no TENURE column.
An upload-only probe (29 Dec, nothing registered) showed: IPP006 approved on the GP IPP MID; refused on a Retail MID (GP, UOB,
MBB, HLB) with "Unmatched TID type:IPP006 with MID plan code type: Retail", on the ACS Retail & QR MID the same way, and on
CIMB with "TID type must be Retail only". FassBayar (TENURE column) runs the TENURE rows as before.

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed: TC-TRM-031 without a TENURE column uploads 4 IPP rows (each its own file, Upload only) and reports the decision as a finding |

**Key code**
```ts
if (!hasCol('TENURE')) {
  const ippRows: Row[] = [
    { tid: newTid(), role: 'GP_IPP', type: 'IPP006', expect: 'ok', what: 'GP IPP MID with IPP006' },
    { tid: newTid(), role: 'GP_R', type: 'IPP006', expect: E('unmatchedType'), what: 'GP Retail MID with IPP006' },
    { tid: newTid(), role: 'UOB', type: 'IPP006', expect: E('unmatchedType'), what: 'UOB Retail MID with IPP006' },
    ...(groupAvailable('ACS_RQ') ? [{ ..., role: 'ACS_RQ', type: 'IPP006', expect: E('unmatchedType') }] : [])];
```

**How to run / check** (dry run 29 Dec 09:28: pass)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-trm031'; $env:RESULTS_DIR='test-results-aph-trm031'; $env:SUMMARY_FILE='test_summary_trm031.html'
npx playwright test common/tests/manageMobileUsers/terminalRegister.spec.ts -g "IPP row requires TENURE"
```

---

### 2026-12-29 08:18: TC-COMP-004 on FassBayar expects authoriser "Hazirah Razali"

**Why:** The 28 Dec FassBayar run failed TC-COMP-004 only on the authoriser name (expected "Testing", portal shows
"Hazirah Razali"). The sync company's authoriser comes from APH and was changed there by a later sync. Hazirah's
retest notes mark it as test data (QA side, no code change).

| File / folder | Change |
|---|---|
| `common/testdata/knownCompanies.ts` | Changed: `syncCompanyAuthoriser['UAT-FASSBAYAR']` "Testing" -> "Hazirah Razali" |

**Key code**
```ts
export const syncCompanyAuthoriser: Record<string, string> = {
  'UAT-APH': 'Nur Hazirah',
  'UAT-FASSBAYAR': 'Hazirah Razali'
};
```

**How to run / check**
```powershell
Remove-Item Env:REPORT_DIR -ErrorAction SilentlyContinue; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-004
```

---

### 2026-12-28 16:30: Failure screenshots show where it failed: the failing component outlined on the screen of the failure

**Why:** Derrick 28 Dec 2026: every failure screenshot of the Merchant Portal report must show where it failed and what failed,
with the failing component circled / arrowed. Before, a soft check made after the test moved on was shot on the next page, and
checks on values outlined nothing; rings laid over the card image afterwards sat 20-45 px off in Firefox.

| File | Change |
|---|---|
| `common/utils/screenMarks.ts` | Changed: the failing element is marked ON the element (red outline + glow + "N. THIS FAILED" tag) right before the screenshot, then unmarked: the browser paints it exactly where the element is. Wide / flat elements get a box, not a flat oval. A `fallback` component is outlined when the checks name no element |
| `common/utils/failTargets.ts` | Changed: `markFailTarget()` (the element a value check is about) and `setFailFallback()` / `takeFailFallback()` |
| `common/fixtures/base.ts` | Changed: `captureFailuresHere()` takes the failure card now, on the current screen; `currentTestPage()`; `deferFailureShots()` holds the 200 ms timer while a step helper takes the card itself. No effect unless called (System Portal unchanged, except the better outline) |
| `merchantPortal/flows/mpStep.ts` | New: `mpStep()` = test.step that takes the failure card at the end of the step, on the step's screen; when nothing else is outlined it outlines the component of the failure type: the row with the named value, the header row (columns), the page that should be Access Denied, "No record found", the list |
| `merchantPortal/**` (17 files) | Changed: `test.step(` -> `mpStep(` (213 steps) |
| `merchantPortal/tests/crossCutting/searchStandard.spec.ts`, `common/utils/searchStandard.ts` | Changed: each failed search rule is checked on its own result screen (`afterEach` hook), with the search box and the result outlined; "Should be / Portal shows" carry the real values |

**Key code:**
```ts
// merchantPortal/flows/mpStep.ts
if (fresh.length && page && !page.isClosed()) setFailFallback(await fallbackFor(page, fresh.join('\n')));
deferFailureShots(false);
await captureFailuresHere();
```

**How to run / check:** `node scripts/run-ids.js UAT-FASSBAYAR-MP TC-FB-MP-CMP-012 TC-FB-MP-RDR-019`, then open
`execution-report-uat-fassbayar-mp/evidence/TC-FB-MP-CMP-012/*failed*.jpg`

---

### 2026-12-28 16:24: TC-COMP-517 / 518: Edit Parent Company follows the portal (APH)

**Why**: Kai Wen 28 Dec 2026: fix the last Edit Parent Company failures.
- TC-COMP-517 (sheet TC-APH-BP-CMP-111): an empty Submit now also shows BRN, Postcode, City and Business Contact messages.
  All four are in the sheet's Field IDs for CMP-111 (FR-CMP-S23-008, 011, 012, 014) with error elements: expected.
- TC-COMP-518 (sheet TC-APH-BP-CMP-112): Business Name / Name lengths now follow the MPOS-6429 decision (16:20 entry);
  Contact No. box is 8 on Edit Parent while the registry says 12 for FR-CMP-S23-019. Portal correct: 8 matches Add a Parent
  Company (FR-CMP-S20-057) and the Validation Rule `regex_contact_body` (7-8 digits).

| File | Change |
|---|---|
| `portals.config.ts` | APH `parentEditRequiredErrors` + 4 messages; `registryDecisions` + `FR-CMP-S23-019` maxlength 8 |
| `common/tests/allCompanies/parentCompany.spec.ts` | TC-COMP-518 step 1 applies `registryDecisions` (as TC-COMP-516 does), noted as "Portal correct (decision)" |

**Key code**
```ts
'FR-CMP-S23-019': { maxlength: '8', why: '... as on Add a Parent Company (FR-CMP-S20-057) and regex_contact_body (7-8) ...' },
const decided = withDecisions(shown, PORTAL_PROFILE.companyScreens.registryDecisions);
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/parentCompany.spec.ts -g "Edit Parent Company Details: mandatory fields|Edit Parent Company Details: field format"`
(dry run 28 Dec 16:22: 2 passed; Submit only, never confirmed).

---

### 2026-12-28 16:20: TC-COMP-516: Business Name 50, Name 50, User ID Prefix 47 follow MPOS-6429 (APH)

**Why**: TC-COMP-516 (sheet TC-APH-BP-CMP-109) failed 9 checks: Add a Parent Company accepts Business Name and Authoriser
Name up to 50 and User ID Prefix up to 47, while the workbook's Validation Rules say 1-25 (`regex_businessName`) and 3-20
(`regex_name`). These are the limits the developer set in MPOS-6429 (commit a80ef02f, build 5.2.35, deployed 22 Dec; Kai Wen
retest Pass 28 Dec). Kai Wen 28 Dec 2026: portal correct; the workbook rules are out of date (to be updated by its owner).

| File | Change |
|---|---|
| `portals.config.ts` | New `companyScreens.ruleDecisions` (type + APH: `businessName` 50, `fullName` 50, `partnerPrefix` 47, why = MPOS-6429). FassBayar has none |
| `common/tests/allCompanies/parentCompany.spec.ts` | `judgeByValidationRules` (TC-COMP-516 / 518): a field with a rule decision is judged with the decided max; noted as "Portal correct (decision)", added to an earlier finding since the report shows one per test |

**Key code**
```ts
const decision = PORTAL_PROFILE.companyScreens.ruleDecisions?.[id];
const widened = base && decision ? base.re.source.replace(/\{(\d+),(\d+)\}(\)?\$)$/, `{$1,${decision.max}}$3`) : '';
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/parentCompany.spec.ts -g "Add a Parent Company: field format and length"`
(dry run 28 Dec 16:18: pass; Submit only, never confirmed). 51 characters still stops at the box (50 / 47).

---

### 2026-12-28 16:06: TC-COMP-515: BRN and Business Contact are mandatory on Add a Parent Company (APH)

**Why**: TC-COMP-515 (sheet TC-APH-BP-CMP-108) failed: an empty Submit on Add a Parent Company now also shows "Please enter
valid Business Registration Number" and "Please enter valid Business Contact", and with those two left blank Review & Confirm
did not open. Kai Wen 28 Dec 2026: expected. The sheet's Field IDs for CMP-108 already list both (FR-CMP-S20-046, 052) and
the Field Registry gives them error elements. Same decision as TC-COMP-013 for Add a Company.

| File | Change |
|---|---|
| `portals.config.ts` | APH `companyScreens.parentRequiredErrors`: + the two messages, with the reason |
| `common/tests/allCompanies/parentCompany.spec.ts` | Step 2 also fills BRN and Business Contact No.; a field the portal's parent form does not have is skipped |

**Key code**
```ts
['businessRegistrationNo', d.business.registrationNo], ... ['businessContact', d.business.businessContact],
if (!(await form.page.locator(`#${id}:visible`).count())) continue;   // not on this portal's parent form
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/parentCompany.spec.ts -g "Add a Parent Company: mandatory fields"`
(dry run 28 Dec 16:05: pass, 11 messages on an empty Submit, Review & Confirm opens once filled; never confirmed, nothing saved).

---

### 2026-12-28 15:47: TC-COMP-068: Host Swing Priority error ID on Edit Company (APH)

**Why**: TC-COMP-068 (sheet TC-APH-BP-CMP-103) failed with "No error for: Host Swing Priority (MID row 1)", but the screenshot
shows "Please enter valid priority" under it. A read-only check (Submit only, never Confirm) found the form's message for MID
row 1 is `#hostSwingPriority0Error`; `#hostSwingPriorityError` is the hidden row template outside `#step1`. After the fix the
priority's message also stays while typing it back and clears on Submit (Review & Confirm opens), like Business Contact No.
on FassBayar.

| File | Change |
|---|---|
| `portals.config.ts` | APH edit mandatory field: error `hostSwingPriority0Error`; new `clearOnSubmit: ['hostSwingPriority0']` (+ type) |
| `common/tests/allCompanies/editCompany.spec.ts` | Step 3: fields in `EDIT.clearOnSubmit` may clear on Submit, as second-round fields do |

**Key code**
```ts
{ name: 'hostSwingPriority0', label: 'Host Swing Priority (MID row 1)', error: 'hostSwingPriority0Error' }
const onSubmitFields = [...later, ...fields.filter((f) => EDIT.clearOnSubmit?.includes(f.name))];
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/editCompany.spec.ts -g "Edit Company Details: mandatory fields"`
(dry run 28 Dec 15:46: pass, 12 of 12 errors shown, Review & Confirm opens once filled; nothing saved). FassBayar unchanged.

---

### 2026-12-28 15:43: TC-COMP-013: BRN and Business Contact are expected on an empty Submit (APH)

**Why**: on 28 Dec APH flags "Please enter valid Business Registration Number" and "Please enter valid Business Contact"
after an empty Submit on Add a Company. Kai Wen 28 Dec 2026: expected. Both fields have error elements in the Field Registry
(FR-CMP-S02-046 `businessRegistrationNoError`, FR-CMP-S02-052 `businessContactError`), and the sheet (TC-APH-BP-CMP-031) expects
an error under each such field. The script's list was missing them.

| File | Change |
|---|---|
| `portals.config.ts` | APH `companyScreens.requiredErrors`: + the two messages, with the reason |

**Key code**
```ts
'Please enter valid Business Registration Number', 'Please enter valid Business Contact'],
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts -g "Submitting an empty form flags every mandatory field"`
(dry run 28 Dec 15:43: pass). FassBayar unchanged.

---

### 2026-12-28 12:40: Merchant Portal: every sheet case has a test (124 more: Search Standard, change data, HAR)

**Why:** Derrick 28 Dec 2026: include the 124 sheet cases that had no test; HAR cases are not run but must have a test case ID
in the report and feed the Human Action Required table. Cher Lynn 28 Dec: the change-data cases may run anytime (test accounts).
Now all 327 cases of FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3 (Test Case Library) have a test with the sheet's ID.

| File | Change |
|---|---|
| `merchantPortal/tests/humanAction/humanAction.spec.ts` | New: 39 cases a person must do (34 HAR + XCUT-011/012/013 Export to CSV, which emails the authoriser + TXN-034/036, which need a device sale). Generated from the sheet; each is skipped with `humanAction()` and the sheet's reason, test data, steps and expected result, so it is one row of Human Action Required |
| `merchantPortal/tests/crossCutting/searchStandard.spec.ts` | New: 24 Search Standard cases (CMP-012/013, MU-013-015, RDR-013-015, TXN-013-015, STL-013-015, ADM-013-015, ADM-055-057) and the search / filter field validation cases (CMP-014, MU-016, RDR-016, STL-019), with the sheet's step 8 (TXN Date range, ADM linked-company user) |
| `common/utils/searchStandard.ts` | Changed: `opts.standard: 'wildcard'` = the Merchant Portal sheet's rule (% and _ wildcards, * ? plain, blank = default listing). Default (System Portal, plain text) unchanged |
| `merchantPortal/flows/listing.ts` | Changed: `mpSearchListing()` (Search Standard adapter: the page's search box, reads later pages for the known record); `submitEmpty()` now lifts its request block afterwards (it stayed on the page and blocked the real Suspend that followed in ADM-038/039/040) |
| `merchantPortal/flows/statusChange.ts`, `merchantPortal/flows/changeCases.ts` | New: suspend / reinstate helpers (form, Status History, Audit Trail by Action) and shared test bodies (suspend + reinstate, cross-level reinstate, reinstate form); always restore in a `finally` |
| `merchantPortal/tests/manageMobileUsers/mobileUserChanges.spec.ts` | New: MU-032-038 on TD-08 hhacs / TD-05b automation1 |
| `merchantPortal/tests/manageReaders/readerChanges.spec.ts` | New: RDR-024 / 031 on TD-05c; RDR-023/025/026/030/032 skipped (TD-09 is bank-suspended on purpose, Cher Lynn), RDR-034 skipped (TD-09b not in UAT) |
| `merchantPortal/tests/administrator/webUserChanges.spec.ts` | New: ADM-031-034 edit (put back after), ADM-038-041 suspend / reinstate, ADM-052-054 Audit Trail, ADM-059/060 reset URL refused (all non-GET aborted, never continued); ADM-058 skipped (TD-07e itemid unknown) |
| `merchantPortal/tests/allCompanies/companyChanges.spec.ts` | New: CMP-027/028 authoriser suspend / reinstate; CMP-041/042 link / unlink TD-16 in the FassBayar System Portal (always unlinked); CMP-039 skipped (TD-07 parent itemid unknown) |
| `merchantPortal/tests/login/changePasswordErrors.spec.ts` | New: AUTH-039-041 on TD-01/03/04; Run 2 sends the current password as the new one, so the logins can never change |
| `merchantPortal/tests/login/disposableUsers.spec.ts` | New: 24 cases that log in AS a disposable user (AUTH-006-019, 035-038, 042-044, XCUT-004-006), skipped "Precondition not met": the shared test password was refused by all of them on 28 Dec (not activated?), wei002 Suspended |
| `portals.config.ts` | Changed: `mpScreens.searchStandard`, itemids TD-05b 8330, TD-05c 1715, TD-03a 2072, TD-16, TD-09b |
| `.env.example` | Changed: `UAT_FASSBAYAR_MP_TEST_USERS_PASSWORD` (disposable users TD-02, TD-03a, TD-10, TD-12a/b/c) |
| older MP specs | Changed: header notes point to the new files instead of "Not here" |

**Key code:**
```ts
// common/utils/searchStandard.ts
if (opts.standard === 'wildcard') {
  await run('SR-06 % alone', '%', 'record', `${wild}: every record within the filters`);
  await run('SR-07 blank', '', 'record', 'the default listing: every record within the filters');
}
// merchantPortal/tests/humanAction/humanAction.spec.ts
humanAction(`${c.why} (test data: ${c.data}). Steps: ${c.steps} Expected: ${c.expected}`);
```

Findings of the first run (28 Dec): every search box searches its own watermark when left blank (SR-07: "No record found");
the authoriser name search trims a leading space (SR-04); Transaction ID search ignores the Date filter (OQ-MP-20);
Suspend / Reinstate Authoriser is not written to the company Status History; TD-10 cannot be edited (stored contact 342 23541345).

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'   # change-data cases only run with this
node scripts/run-ids.js UAT-FASSBAYAR-MP TC-FB-MP-MU-032 TC-FB-MP-CMP-041
$env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/crossCutting/searchStandard.spec.ts
```

---

### 2026-12-28 10:58: TC-RDR-012: "Suspended" badge = "Suspended Date" banner + Status Suspended in the Reader Details

**Why:** TC-RDR-012 failed on APH (24 and 28 Dec) on the sheet's '"Suspended" badge on the reinstate form': the Reinstate Reader form shows only Serial Number, Effective Date, Reason and remarks. The Reader Details of a suspended reader show "Suspended Date: <date>" and Status Suspended. Kai Wen (28 Dec 2026): same decision as TC-MU-016.

| File | Change |
|---|---|
| `common/tests/manageReaders/readers.spec.ts` | Changed: TC-RDR-012 checks the "Suspended Date:" banner and "Status Suspended" in View Details (step 2) as the "Suspended" badge, with a "Portal correct (decision)" finding; the "Suspended" check on the Reinstate Reader form is removed |

Shared test, no structure change.

**Key code:**
```ts
await expect.soft(rdr.main, '"Suspended" badge = "Suspended Date" banner in the Reader Details').toContainText(/Suspended Date\s*:/);
expect.soft((await rdr.main.innerText()).replace(/\s+/g, ' '), 'Reader Details: Status Suspended').toMatch(/Status\s*Suspended/);
```

**How to run / check:** (suspends and reinstates two QA test readers; 28 Dec 10:57: passed)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-rdr012'; $env:RESULTS_DIR='test-results-aph-rdr012'; $env:SUMMARY_FILE='test_summary_rdr012.html'
npx playwright test common/tests/manageReaders/readers.spec.ts -g "Suspend Reader with reason"
```

---

### 2026-12-28 10:55: TC-MU-022: APH Status History is oldest first (portals.config.ts mobileUsers.statusHistoryOldestFirst)

**Why:** TC-MU-022 failed on APH: the sheet expects Status History "newest first", the portal lists oldest first. Kai Wen (28 Dec 2026): Status History >> on the mobile user details (Manage Mobile Users, e.g. /mobileUser/details?itemid=74) records every action, newest at the bottom; follow the portal. Checked read-only 28 Dec: 5 entries, 03 Jan 2023 ... 28 Dec 2026 10:50, in date order.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: `MobileUserRules.statusHistoryOldestFirst?: boolean` (added); APH `true` (FassBayar not set = newest first; its sheet has no MU-022) |
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: TC-MU-022 checks the entries are in date order oldest first when the setting is on, adds a "Portal correct (decision)" finding with the last entry; also checks the history is not empty |

No structure change; no portal branch in the test (setting from portals.config.ts).

**Key code:**
```ts
const oldestFirst = !!PORTAL_PROFILE.mobileUsers.statusHistoryOldestFirst;
if (oldestFirst) expect.soft(times.every((t, i) => i === 0 || t >= times[i - 1]), `oldest first: ${list}`).toBe(true);
```

**How to run / check:** (read-only; 28 Dec 10:55: passed)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
$env:REPORT_DIR='execution-report-aph-mu022'; $env:RESULTS_DIR='test-results-aph-mu022'; $env:SUMMARY_FILE='test_summary_mu022.html'
npx playwright test common/tests/manageMobileUsers/mobileUsers.spec.ts -g "Status History and Fassbayar Sync History pop-ups"
```

---

### 2026-12-28 10:25: TC-MU-016: "Suspended" badge = the "Suspended Date" banner in the mobile user details

**Why:** TC-MU-016 failed on APH (24 and 28 Dec) on the sheet's '"Suspended" badge on the reinstate form': the Reinstate Mobile User Access form shows only Mobile User ID, Effective Date, Reason and remarks. Checked 28 Dec: only a suspended **company** shows "Suspended" beside the MID (company details, e.g. itemid=1640); the Suspend / Reinstate Authoriser form and the mobile user details do not. The mobile user details show a "Suspended Date : <date>" banner. Kai Wen (28 Dec 2026): use that banner as the badge.

| File | Change |
|---|---|
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: TC-MU-016 checks the "Suspended Date :" banner in View Details (step 2) as the "Suspended" badge, with a "Portal correct (decision)" finding; the "Suspended" check on the Reinstate form is removed |

Shared test, no structure change. TC-RDR-012 and TC-MU-022 unchanged (still fail: Reinstate Reader form badge, Status History oldest first).

**Key code:**
```ts
await expect.soft(mu.main, '"Suspended" badge = "Suspended Date" banner in the record details').toContainText(/Suspended Date\s*:/);
```

**How to run / check:** (suspends and reinstates the QA test mobile user; 28 Dec 10:24: passed)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-mu016'; $env:RESULTS_DIR='test-results-aph-mu016'; $env:SUMMARY_FILE='test_summary_mu016.html'
npx playwright test common/tests/manageMobileUsers/mobileUsers.spec.ts -g "Suspend Mobile User Access with reason and remarks, then reinstate"
```

---

### 2026-12-28 09:49: TC-CS-013: only Successful transactions count in the settlement total (Voided / Reversed not counted)

**Why:** TC-CS-013 failed on APH (24 Dec): batch 000070 lists 1 transaction (Status "Reversed", 0.58) but its Total Amount and the settlement report's TOTAL are 0. The test added every listed transaction. Kai Wen (28 Dec 2026): Voided / Reversed amounts are not counted in the credit settlement total; only Successful transactions are.

| File | Change |
|---|---|
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | Changed: TC-CS-013 counts only transactions whose Status starts with "Success": TOTAL count = Successful count, batch Total Amount = sum of Successful amounts; Voided / Reversed (and any other status) listed in a finding "not counted in the total", a status other than Successful / Voided / Reversed flagged for review |

Both portals (shared test, same rule). No structure change.

**Key code:**
```ts
const counted = trxs.filter((t) => /^success/i.test(statusOf(t)));
expect.soft(totalCount, 'TOTAL count = Successful transactions in the batch ...').toBe(counted.length);
expect.soft(sum, 'batch Total Amount = sum of its Successful transactions ...').toBeCloseTo(pageTotal, 2);
```

**How to run / check:** (read-only without ADM_ALLOW_UAT_CHANGES; dry run 28 Dec 09:49: passed, batch 000001 with 4 Reversed, TOTAL 0 / 0.00)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
$env:REPORT_DIR='execution-report-aph-cs013'; $env:RESULTS_DIR='test-results-aph-cs013'; $env:SUMMARY_FILE='test_summary_cs013.html'
npx playwright test common/tests/manageCreditSettlements/settlementActions.spec.ts -g "Settlement report download and print"
```

---

### 2026-12-28 09:26: Merge Derrick 7e890ce + 04a9822 + 69ba2c9: Merchant Portal 121 more tests, Search Standard spaces-only middle part

**Why:** Derrick's three new commits (24 Dec 10:31, 28 Dec 02:29, 28 Dec 09:14). Kai Wen (28 Dec): check and merge them into TRYOUTII. Taken as a patch of 7624f20..origin/main without CHANGELOG.md, explore/ and reports/ (applied cleanly).

| File / folder | Change |
|---|---|
| `merchantPortal/tests/allCompanies/companies.spec.ts` | New: Merchant Portal All Companies |
| `merchantPortal/tests/manageMobileUsers/mobileUsers.spec.ts` | New: Merchant Portal Mobile Users |
| `merchantPortal/tests/manageReaders/readers.spec.ts` | New: Merchant Portal Readers |
| `merchantPortal/tests/manageCreditSettlements/creditSettlements.spec.ts` | New: Merchant Portal Credit Settlements |
| `merchantPortal/tests/setting/support.spec.ts` | New: Merchant Portal Setting |
| `merchantPortal/tests/login/password.spec.ts` | New: Forgot / Change Password (disposable users only) |
| `merchantPortal/flows/listing.ts` | Changed: listing helpers for the new modules |
| `portals.config.ts` | Changed (Merchant Portal only): `MP_DATA` company / parents / mu / stl / forgot / rdr test data, `mpScreens` lists; APH / FassBayar System Portal blocks untouched |
| `common/utils/searchStandard.ts` | Changed: SR-02 middle part that is only spaces expects "No record found" (TC-CS-020; same rule as searchStandardListing.ts, 18 Dec) |
| `scripts/merge-report-parts.js` | Changed: UAT-FASSBAYAR-MP zips to FassBayar_MerchantPortal, not over the FassBayar System Portal zip |
| `.env.example` | Changed: comment only (MP_LEVELS) |

No structure change: the new specs sit in menu-module folders under `merchantPortal/tests/`. `--list`: Merchant Portal 203 tests (82 + 121), UAT-APH 320 (unchanged).

**Key code:**
```ts
const part = async (rule: string, q: string) =>
  q.trim() ? run(rule, q, 'record') : run(`${rule} = only spaces`, q, 'none', 'an empty search: "No record found"');
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test --list
```

---

### 2026-12-28 09:20: Merge Kai Wen d1c37a3 (kaiwen/main): his 22-24 Dec APH fixes

**Why:** Derrick 28 Dec 2026: pull Kai Wen's latest code (github.com/ss-kaiwen/system-portal-automation, main) and merge it.
His d1c37a3 (28 Dec 09:10) holds Derrick's 770ba0a + cb2a2c4 + 7624f20 copied in as one commit (not a git merge), so git
saw the same work twice: 6 files conflicted, none a real clash. New from him: the 22-24 Dec APH fixes.

| File | Change |
|---|---|
| `merchantPortal/flows/listing.ts`, `portals.config.ts`, `common/fixtures/base.ts`, `.env.example` | Conflicts resolved to Derrick's side: his copy predates the 28 Dec Merchant Portal helpers / test data, the failure-highlight `expect`, and the `MP_LEVELS` comment. His other changes in `portals.config.ts` merged in (APH: User ID Prefix 47, `createdWaitMinutes: 15`, `authoriserHistoryIgnored`, `mobileAppJsMethodError`, `notCsvError`) |
| `common/testdata/knownCompanies.ts` | Conflict resolved to Kai Wen's side: `searchByMidCompanies` (APH uses the FacePay company for TC-COMP-004); Derrick's per-portal authoriser kept as the fallback |
| `CHANGELOG.md` | Every entry of both sides kept, by date; Kai Wen's 9 entries (22 Dec 14:10 - 24 Dec 16:28) placed in order |
| 32 other files (APH tests, pages, utils, scripts) | Merged cleanly from Kai Wen: TC-COMP-042 / 021 / 516, 004, 038, 074 / 076, 027, 030, 509, TC-RDR-004 |

**Key code:** none new (merge only; see his entries below for each fix).

**How to run / check:**
```powershell
npx tsc --noEmit -p .        # passes after the merge
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; node scripts/run-ids.js UAT-APH TC-COMP-004 TC-RDR-004
```

---

### 2026-12-28 08:40: Search Standard: a middle part that is only spaces expects "No record found" (TC-CS-020)

**Why:** the 28 Dec full run failed TC-CS-020: the "1 character from the middle" of the Name of Business was a space,
and a search for " " is an empty search, so the portal said "No record found". `searchStandardListing.ts` already
had Kai Wen's 18 Dec rule for this; `searchStandard.ts` (used by Credit Settlements and Transaction Summary) did not.

| File | Change |
|---|---|
| `common/utils/searchStandard.ts` | Changed: SR-02 middle parts that are only spaces expect "No record found" instead of the record |

**Key code:**
```ts
const part = async (rule: string, q: string) =>
  q.trim() ? run(rule, q, 'record') : run(`${rule} = only spaces`, q, 'none', 'an empty search: "No record found"');
```

**How to run / check:** `node scripts/run-ids.js UAT-FASSBAYAR TC-CS-020`

---

### 2026-12-28 02:40: Merchant Portal Credit Settlements, Support, Forgot / Change Password screens (36 tests, read-only)

**Why:** Derrick 28 Dec 2026: build the read-only cases left in the sheet ("Group A"): STL (all but the Search Standard and
HAR cases), SET-001-003, AUTH-021, 025, 026, 032-034. With this the two untouched modules (Credit Settlements, Setting) are covered.

| File / folder | Change |
|---|---|
| `merchantPortal/tests/manageCreditSettlements/creditSettlements.spec.ts` | New: STL-001-012, 016-018, 020-025, 027-032 (27 tests) |
| `merchantPortal/tests/setting/support.spec.ts` | New: SET-001-003 (each guide PDF fetched) |
| `merchantPortal/tests/login/password.spec.ts` | New: AUTH-021, 025, 026, 032-034 (Forgot Password pop-up, Change Password page; never submitted) |
| `portals.config.ts` | Changed: `MP_DATA.stl` (TD-04b / 06d / 07d + known settled batches), `MP_DATA.forgot`, `mpScreens` STL / SET / password entries |

**Safety:** Settle Credit is never clicked (only its presence; the settleCredit URL is opened at Master / HQ to check it is
refused). The Batch Details Export to CSV is the Transactions export (emails the authoriser): never clicked. Change Password
is never submitted. Forgot Password uses wrong combinations of disposable users only (TD-10, TD-02), never TD-01 / 03 / 04.

**Incident (28 Dec, trial run):** AUTH-025 Run 4 (Merchant type + Master user TD-02 wei002 + TD-04 MID) was ACCEPTED:
"Email has been sent to c***@softspace.com.my" - a real reset of wei002 was opened. Run 4 is now sent only with
`MP_FORGOT_RUN4=1`; otherwise the case records the 28 Dec result and fails. wei002's reset must be completed or abandoned.

**Findings:** mismatched Forgot Password accepted (above); blank Forgot Password shows no User ID error; TD-04b (batch 000300
of TID 11071342) does not exist (numbers jump 265 -> 301); TD-06 has no settlement batches (TD-06d not found); batch search
= General Error (OQ-MP-15, STL-007-009). Result of the main run: 28 pass, 8 fail; the report now holds 203 tests (149 pass, 48 fail, 5 skipped, 1 blocked).
No Pending batch exists at any level: the pending parts of STL-020-025 wait for a TD-11 sale (gap in the report).

**Key code:**
```ts
// password.spec.ts: the accepted run is not repeated by default (it emails a real person)
const sendRun4 = process.env.MP_FORGOT_RUN4 === '1';
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:WORKBOOK_SYNC='false'; $env:DEMO='false'
npx playwright test merchantPortal/tests/manageCreditSettlements merchantPortal/tests/setting merchantPortal/tests/login/password.spec.ts
```

---

### 2026-12-28 01:45: Merchant Portal All Companies, Mobile Users and Readers (85 tests, read-only)

**Why:** Derrick 28 Dec 2026: next Merchant Portal batch after Login / Home / Navigation / Transactions / Administrator:
the sheet modules CMP (43 cases), MU (43) and RDR (34) of `FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx`
(Test Case Library + Test Data tab). Screens scanned read-only first (Master, HQ, Merchant).

| File / folder | Change |
|---|---|
| `merchantPortal/tests/allCompanies/companies.spec.ts` | New: CMP-001-011, 015-026, 029-038, 040, 043 (35 tests) |
| `merchantPortal/tests/manageMobileUsers/mobileUsers.spec.ts` | New: MU-001-012, 017-027, 031, 039, 041-043 (28 tests) |
| `merchantPortal/tests/manageReaders/readers.spec.ts` | New: RDR-001-012, 017-022, 027-029, 033 (22 tests) |
| `merchantPortal/flows/listing.ts` | Changed: `readAllPages` (every `?page=n`), `readHistory` (Status History div grid), `portalTime`, `quicklinkOptions`, `submitEmpty` (empty-form check; the form's own action URL is aborted, so nothing reaches the portal), `mainText` (no inline script / style), `editableFields` |
| `portals.config.ts` | Changed: `MP_DATA.company / parents / mu / rdr` (Test Data refs with itemids read from the lists 28 Dec), `mpScreens` CMP / MU / RDR options, columns, sections, the bank-suspended message |

**Not automated in this batch (and why):**
- CMP-012-014, MU-013-016, RDR-013-016: Search Standard rule still to confirm (same as TXN-013-015).
- CMP-027/028, MU-032-038, RDR-023-025, 030-032, 034: suspend / reinstate / terminate change data: next batch, with restore.
- MU-028-030, MU-040: HAR (mailbox, device). CMP-041/042: link / unlink in the System Portal.
- CMP-039, RDR-026: no TD-07 parent itemid; no reader suspended from the Merchant Portal (TD-09 is suspended by the bank).
- Export to CSV is never clicked (the Transactions export emails the authoriser): listed as a human action.

**Findings of the trial run (28 Dec):**
- TD-15 Bistro Kita (MID 261210113220657, "not linked" in the Test Data) is listed, searchable and opens for the Master:
  company (CMP-003/005/007/010/022) and its 13 mobile users (MU-004/007/010). Either it was linked to TD-01 or the scope is wrong.
- `/mobileUser/updateDetails?itemid=` opens a working Edit Mobile User form at every level (MU-041-043).
- Merchant: View Company Details is hidden (display:none) and its URL is Access Denied (CMP-024, RDR-029; OQ-MP-08 still open).
- Reader Status History has 5 columns, the sheet says 4 (RDR-019-021; same as ADM-042-044).
- TD-18a: the authoriser of Test OCBA is not shown Suspended and there is no Reinstate Authoriser (CMP-031).
- TD-18b test1: Reinstate Mobile User Access answers Access Denied, not the bank-message page (MU-039). The reader page shows it correctly (RDR-033 passes).
- Fixed since the sheet: HQ can no longer open the Master's parent details by URL (CMP-040, OQ-MP-10 passes).
- Data: TD-05a abcauto2001 is Suspended (CMP-025/026 skipped); TD-09 PP01E54H10012 is suspended by the bank (18 Dec).

**Key code:**
```ts
// listing.ts: an empty-form check can never change data
const target = action ? new URL(action).pathname : '';
await page.route((u) => !!target && u.pathname === target, (route) => { attempted = true; return route.abort(); });
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:WORKBOOK_SYNC='false'; $env:DEMO='false'
npx playwright test merchantPortal/tests/allCompanies merchantPortal/tests/manageMobileUsers merchantPortal/tests/manageReaders
# into the main report without losing the other results:
node scripts/run-ids.js UAT-FASSBAYAR-MP TC-FB-MP-CMP-001 TC-FB-MP-MU-001 ...
```

---

### 2026-12-24 16:28: TC-RDR-004 on APH: .xlsx refusal message follows the portal

**Why:** TC-RDR-004 failed on APH (24 Dec 11:31) only on the .xlsx step: the file is refused (nothing read, nothing registered), but APH shows "Please select a file to upload", not the sheet's "Please upload a valid CSV". Kai Wen (24 Dec 2026): the validation works, only the message differs, so follow the portal.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: `ReaderRules` gets optional `notCsvError`; APH sets "Please select a file to upload" (FassBayar unset: the sheet's "Please upload a valid CSV") |
| `common/tests/manageReaders/readers.spec.ts` | Changed: TC-RDR-004 step RDR_07 expects `RULES.notCsvError` when set and adds a finding "Portal correct (decision): ..."; "nothing read from the file" is still checked |

No structure change.

**Key code:**
```ts
const notCsv = RULES.notCsvError ?? 'Please upload a valid CSV';
await expect.soft(rdr.main, `file error message "${notCsv}" ...`).toContainText(notCsv);
```

**How to run / check:** (uploads bad reader rows: needs ADM_ALLOW_UAT_CHANGES=true)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-rdr004'; $env:RESULTS_DIR='test-results-aph-rdr004'; $env:SUMMARY_FILE='test_summary_rdr004.html'
npx playwright test common/tests/manageReaders/readers.spec.ts -g "Reader CSV row errors and file errors"
```

---

### 2026-12-24 15:57: TC-COMP-074 / 076 on APH wait up to 15 minutes for the bulk-uploaded companies

**Why:** TC-COMP-074 (valid bulk file creates every company) and TC-COMP-076 (CIMB row) failed on APH on 24 Dec: the upload was accepted but the companies were not on All Companies when the test searched right after. Kai Wen (24 Dec 2026), from the developer: the uploaded data takes 13-15 minutes to sync into the portal, so wait 15 minutes.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: `BulkUploadRules` gets optional `createdWaitMinutes`; APH sets 15 (FassBayar unset: checked once, as before) |
| `common/tests/allCompanies/bulkUpload.spec.ts` | Changed: new `listedWithin` (search All Companies every minute until listed or upload time + `createdWaitMinutes`), used by TC-COMP-074 (one deadline for all its rows) and TC-COMP-076; their time limits grow by the wait (074: 30 min, 076: 25 min on APH); the report notes how long each company took to appear |

No structure change. The wait ends as soon as the company is listed, so 15 minutes is only the longest it waits.

**Key code:**
```ts
const createdDeadline = () => Date.now() + (BULK.createdWaitMinutes ?? 0) * 60_000;
const row = await listedWithin(page, r.businessName, deadline);   // every minute until listed or the deadline
```

**How to run / check:** (creates companies: needs ADM_ALLOW_UAT_CHANGES=true)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-bulk'; $env:RESULTS_DIR='test-results-aph-bulk'; $env:SUMMARY_FILE='test_summary_bulk.html'
npx playwright test common/tests/allCompanies/bulkUpload.spec.ts -g "valid CSV creates all companies|CIMB row in bulk upload"
```

---

### 2026-12-24 15:49: TC-COMP-038 on APH: authoriser Status History not checked (developer decision)

**Why:** TC-COMP-038 (Suspend Authoriser, then reinstate) failed on APH only on the company's Status History: no row with the run's remarks, "Suspended" / "Reinstate" not shown. The suspend and reinstate themselves work. Kai Wen (24 Dec 2026), discussed with the developer: this can be ignored on APH.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: `CompanyScreenRules` gets optional `authoriserHistoryIgnored` (reason text); APH sets it, FassBayar does not (still checked) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed: TC-COMP-038 skips the two Status History checks when `authoriserHistoryIgnored` is set and adds a finding "Status History not checked (decision): ..."; suspend, the Reinstate Authoriser button, company still Active and reinstate are still checked |

No structure change.

**Key code:**
```ts
const historyIgnored = PORTAL_PROFILE.companyScreens.authoriserHistoryIgnored;
if (historyIgnored) return;   // before each Status History check
```

**How to run / check:** (suspends and reinstates the suspend test company's authoriser: needs ADM_ALLOW_UAT_CHANGES=true)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
$env:REPORT_DIR='execution-report-aph-comp038'; $env:RESULTS_DIR='test-results-aph-comp038'; $env:SUMMARY_FILE='test_summary_comp038.html'
npx playwright test common/tests/allCompanies/companyStatusForms.spec.ts -g "Suspend Authoriser with reason and remarks, then reinstate"
```

---

### 2026-12-24 15:22: TC-COMP-004 on APH searches the FacePay company (authoriser "facepay one")

**Why:** TC-COMP-004 (APH sheet TC-APH-BP-CMP-002) searched "Test APH Sync FB" by MID and checked its authoriser, but many people edit that record, so the authoriser kept changing ("Nur Hazirah" -> "Hazirah Razali", 24 Dec) and the test failed. Kai Wen (24 Dec): use the FacePay company (authoriser "facepay one") on APH instead. Its business name has brackets inside ("EISR GS (Q) FIVKEH"), which the list reader returned as blank.

| File | Change |
|---|---|
| `common/testdata/knownCompanies.ts` | Changed: new `searchByMidCompanies` (UAT-APH: MID 000458010028044, shown 000458010028044-ACS, EISR GS (Q) FIVKEH, facepay one, ACTIVE; read from the APH list 24 Dec 2026); `syncCompanyFor` returns it for APH, else the sync company as before (FassBayar unchanged) |
| `common/pages/CompanySummaryPage.ts` | Changed (added): `readRow` reads a business name with brackets inside from the whole last line of the MID cell, only when the usual "(...)" match finds nothing |

No structure change. Only TC-COMP-004 uses `syncCompanyFor`.

**Key code:**
```ts
export const searchByMidCompanies: Record<string, KnownCompany> = {
  'UAT-APH': { mid: '000458010028044', midShown: '000458010028044-ACS', businessName: 'EISR GS (Q) FIVKEH', authoriser: 'facepay one', status: 'ACTIVE' }
};
if (!nameMatch && lines.length > 1 && /^\(.*\)$/.test(last)) { businessName = last.slice(1, -1).trim(); ... }
```

**How to run / check:** (dry run 24 Dec 15:22: passed)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
$env:REPORT_DIR='execution-report-aph-comp004'; $env:RESULTS_DIR='test-results-aph-comp004'; $env:SUMMARY_FILE='test_summary_comp004.html'
npx playwright test common/tests/allCompanies/companySummary.spec.ts -g "Search the sync company by MID"
```

---

### 2026-12-24 10:13: APH User ID Prefix 47 (backend adds 001): TC-COMP-042, 021, 516

**Why:** TC-COMP-042, 021 and 516 failed on APH on User ID Prefix maxlength 47 vs the sheet's 50. Kai Wen (22 / 24 Dec), confirmed with the developer: the form takes 47 characters and the backend adds a 3-character suffix (`001`), 47 + 3 = 50 stored. The portal is right; the Field Registry's 50 is the stored length.

| File | Change |
|---|---|
| `portals.config.ts` | Changed (APH only): `companyValidation` User ID Prefix `max: 47` (TC-COMP-021); `companyScreens.registryDecisions` adds `FR-CMP-S02-059` (Add a Company) and `FR-CMP-S20-059` (Add a Parent Company) `maxlength: '47'` with the reason |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed: TC-COMP-516 applies `registryDecisions` to the Add a Parent Company registry check (as TC-COMP-042 does), noted as "Portal correct (decision)" |

FassBayar unchanged (50). No structure change. TC-COMP-516 still checks Business Name against regex_businessName (25 vs 50 accepted, MPOS-6429): that part is not changed and can still fail.

**Key code:**
```ts
'FR-CMP-S02-059': { maxlength: '47', why: '... backend adds a 3-character suffix (001), 47 + 3 = 50 stored ...' },
const decided = withDecisions(shown, PORTAL_PROFILE.companyScreens.registryDecisions);
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
npx playwright test common/tests/allCompanies -g "default as in the Field Registry|max accepted, max\+1 blocked|Add a Parent Company: field format and length"
```

---

### 2026-12-24 09:17: Merge Derrick 770ba0a + cb2a2c4 + 7624f20: FassBayar fixes, TC-COMP-100, Merchant Portal suite

**Why:** Derrick's three new commits (23 Dec 11:51, 23 Dec 14:54, 24 Dec 02:28). Kai Wen (24 Dec): merge them into TRYOUTII. (His b4339db only merged our 2a19274 CHANGELOG entries into his repo: nothing to take.)

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/*.spec.ts` (bulkUpload, companyDetails, companySummary, editCompany, parentLink, addCompany) | Changed: TC-COMP-004 authoriser per portal; TC-COMP-042 options cut with "..." matched by their start; TC-COMP-084 any-length MID; FassBayar BRN / Business Contact / Bank Account No. mandatory (013, 065-068, 071); TC-COMP-066 other card scheme; TC-COMP-019 SSO export pop-up; TC-COMP-079 bulk edit all-or-nothing; TC-COMP-100 first MID QR or Retail only |
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: TC-MU-007 expects "Please select at least one MID" and accepts "Duplicated. Not Available" (finding); Contact No. 7-8 digits (MPOS-6447: 7 accepted, 6 rejected on both portals). Replaces our uncommitted `registerMessages` change of 22 Dec 16:59 (same result on APH) |
| `common/tests/manageMobileUsers/terminalActions.spec.ts`, `terminalRegister.spec.ts`, `common/pages/TerminalRegisterPage.ts`, `common/utils/terminalFlows.ts` | Changed: TC-TRM-023 Delete shown on a new TID with no transaction; TENURE only on MBB IPP rows (012, 015, 021, 029, 031); upload result read again after a navigation; TC-TRM-013 / 033 wording |
| `common/fixtures/base.ts`, `portals.config.ts` | Changed: FortiGate "Intrusion Prevention Triggered" page reported as Blocked (`FIREWALL_BLOCK_TEXT`); new environment `UAT-FASSBAYAR-MP` (app: merchant) and its profile; per-portal test data |
| `merchantPortal/` | **New** (third app, FassBayar Merchant Portal): `flows/` (levelLogin, listing) and `tests/` login, home, crossCutting, manageTransactions, administrator - 82 tests, sheet TC IDs. Export to CSV never clicked (emails the authoriser) |
| `report-notes/uat-fassbayar-mp/sheet_links.json`, `common/testdata/sheetTypes.json` | New / Changed: Merchant Portal sheet links and Security types |
| `common/pages/HomePage.ts`, `LoginPage.ts`, `common/testdata/knownCompanies.ts`, `common/utils/explainFailure.ts`, `fieldRegistry.ts` | Changed: Home snapshot amounts RM 1,000+, Merchant Portal login levels, test data, failure notes, option matching |
| `playwright.config.ts`, `tsconfig.json`, `scripts/run-all.js`, `scripts/sheet-types.js`, `tools/workbook-results/export_types.py`, `.env.example` | Changed: run `merchantPortal/tests` only for UAT-FASSBAYAR-MP; Merchant Portal passwords in `.env` |

Not taken: his CHANGELOG, `explore/`, `reports/`. `base.ts` merged by hand (our file has no failTargets). Kept ours: TC-COMP-509 Host Swing Priority, TC-COMP-027 APH `.js` message, TC-COMP-030 / 038 unique history remarks.

**Structure:** `merchantPortal/` is a new top-level app folder next to `aph/` and `fassbayar/`, used only when `ENV_NAME=UAT-FASSBAYAR-MP`; System Portal tests are unchanged.

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; npx playwright test --list            # 320
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --list      # 322
$env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test --list   # 82 (Merchant Portal)
```

---

### 2026-12-24 09:16: Merchant Portal re-runs no longer overwrite the FassBayar System Portal zip

**Why:** `run-ids.js UAT-FASSBAYAR-MP ...` (02:24) rebuilt `Downloads\Test_Reports_FassBayar_2026-12-24.zip` with the Merchant Portal
report: `merge-report-parts.js` named every FASSBAYAR* environment "FassBayar". The System Portal zip was rebuilt from its
unchanged report (303 tests: 228 pass, 6 fail, 69 skipped).

| File / folder | Change |
|---|---|
| `scripts/merge-report-parts.js` | Changed: UAT-FASSBAYAR-MP packs into `Test_Reports_FassBayar_MerchantPortal_<date>.zip` |

**Key code:**
```js
const portal = /FASSBAYAR-MP/i.test(env) ? 'FassBayar_MerchantPortal' : /FASSBAYAR/i.test(env) ? 'FassBayar' : env.replace(/^UAT-/i, '');
```

**How to run / check:**
```powershell
node scripts/run-ids.js UAT-FASSBAYAR-MP TC-FB-MP-HOME-001   # zip: Downloads\Test_Reports_FassBayar_MerchantPortal_<date>.zip
```

---

### 2026-12-24 02:16: Merchant Portal report like the System Portal reports (sheet links, Excel expected, module names); clearer failure marks

**Why:** Derrick 24 Dec 2026: the Merchant Portal report did not look like the APH / FassBayar System Portal reports (no
Automation ID + linked "Test Case ID (Baseline)" column, failure cards said "no linked case in the Excel sheet", other module
names). Also: the ADM-004 failure screenshot circled the users that ARE listed (wei001-003) as "THIS FAILED".

| File / folder | Change |
|---|---|
| `report-notes/uat-fassbayar-mp/sheet_links.json` | New: all 327 cases of FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx -> Excel row (Automation ID = sheet TC ID) |
| `report-notes/uat-fassbayar-mp/sheet_expected.json` | New, local only (git-ignored): the sheet's Expected Result per case for the failure cards (`export_expected.py`) |
| `merchantPortal/tests/*/` | Changed: module names as the System Portal: Login (AUTH), Cross-cutting, Manage Transactions |
| `merchantPortal/tests/administrator/administrator.spec.ts` | Changed: ADM-004 / 005 check each user with a yes / no (the listed users are no longer quoted, so not circled) and the screenshot says "EXPECTED BUT NOT LISTED: ..."; ADM-027 same for the contact cases |

**Key code:**
```ts
expect.soft(ids.includes(u), `${u} (in scope) is in the list of ${ids.length} users`).toBe(true);
```

**How to run / check:**
```powershell
python tools/workbook-results/export_expected.py --workbook <v1.3.xlsx> --mapping report-notes/uat-fassbayar-mp/sheet_links.json --out report-notes/uat-fassbayar-mp/sheet_expected.json
$env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test --list   # rebuild the report (results kept)
```

---

### 2026-12-24 01:34: Merchant Portal Transactions and Administrator (64 tests, read-only)

**Why:** Derrick 24 Dec 2026: next Merchant Portal batch, Transactions and Administrator, read-only cases that run with the
three main logins and the sheet's Test Data records (FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx, sheet TC IDs).

| File / folder | Change |
|---|---|
| `merchantPortal/tests/manageTransactions/transactions.spec.ts` | New: TC-FB-MP-TXN-001-012, 016-028, 032-033, 039-041 (30 tests) |
| `merchantPortal/tests/administrator/administrator.spec.ts` | New: TC-FB-MP-ADM-001-012, 016-022, 026-030, 042-051 (34 tests) |
| `merchantPortal/flows/listing.ts` | New: list / search / filter helpers (GET as the page builds it), `openDenied`, `rowItemId`, `fullPans` |
| `portals.config.ts` | Changed: `MP_DATA` (TD-04a, TD-06c, TD-07c, MIDs, web users, itemids) and `mpScreens` (options, columns, labels per Field Registry) |

Not in this batch: Search Standard cases TXN-013-015, ADM-013-015, ADM-055-057 (the Merchant Portal sheet still has the
QA Lead 3 / 7 Dec SR-06 / SR-07 rule; the System Portal code follows the developers' 17 Dec rule: to confirm), HAR cases,
cases that change data (edit, suspend / reinstate, void), and out-of-scope URL cases without an itemid in the Test Data
(TXN-010, ADM-010, ADM-012 are skipped with that reason).

Found on the portal (24 Dec 2026):
- Transactions **Export to CSV emails** the list to the company authoriser (TD-04: jan.lim@softspace.com.my) instead of
  downloading it. The trial run and a probe sent 3 such emails. TXN-023-025 now only check the button; the CSV is a
  Human Action item. Web Users export (`/admin/export`) is a normal download.
- As HQ / Master, the Search box finds TD-06c (02 Dec 2026, Adaptis) but the All Transactions date / TID filters do not list it.
- As HQ, `/transaction/void?itemid=124816` (TD-06c, settled) opens the Void Review & Confirm page (Master is refused). Never submitted.
- The company transaction list (`/transaction/company?itemid=`) has other columns than All Transactions.
- TD-02 (wei002) was left Suspended on 23 Dec (the sheet says return to Active after each run).
- Administrator: Master / HQ list only their own level's web users (known OQ-MP-30); Add a Web User Name maxlength 50, sheet 20 (OQ-MP-12);
  a 6-digit contact number reaches Review & Confirm (sheet: exactly 8; never confirmed); Status History has 5 columns (sheet: 4);
  the Action filter lists 5 Reader actions twice and offers Schedule Settlement, Edit Mobile User details, Register new / bulk Mobile User.

**Key code:**
```ts
const r = await transactionList(page, { from: s.date, to: s.date, [name]: v });   // GET /transaction/list?...
expect.soft(rowsWith(r, s.txn).length, `${name}: sample listed`).toBe(1);
// Export to CSV is never clicked (it emails a real person): button + Human Action only
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:WORKBOOK_SYNC='false'; $env:DEMO='false'; npx playwright test merchantPortal/tests/manageTransactions merchantPortal/tests/administrator
```

---

### 2026-12-24 00:55: Merchant Portal set up (UAT-FASSBAYAR-MP); first batch Login, Home, Navigation (18 tests)

**Why:** Cher Lynn (lead) 23 Dec 2026: start the FassBayar Merchant Portal (only FassBayar has one), sheet
`Baseline/Merchant Portal/FassBayar_Merchant_Portal_Baseline_Test_Cases_v1.3.xlsx`, UAT https://mpos-uat.fasspay.com:36193, three
logins (Master, HQ, Merchant). Derrick: scan the portal and the sheet first and reuse the System Portal code. The scan (23-24 Dec)
showed the same login form, Home, header and list pages as the FassBayar System Portal, so the shared page objects are reused.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `App` ('system' / 'merchant'), environment `UAT-FASSBAYAR-MP`, `APP`, `LOGIN_HEADING`; new section 4 `MP_LEVELS` (TD-01 wei001, TD-03 hqcompany001, TD-04 48800001853662001; passwords from .env) and `merchantPortal` (menu, Quicklink panels, screens with heading / title from the Screen Index) |
| `playwright.config.ts` | Changed: a Merchant Portal environment runs `merchantPortal/tests` only (never the System Portal tests) |
| `common/pages/LoginPage.ts` | Changed: heading from `LOGIN_HEADING` ("Merchant Portal Login" on the Merchant Portal) |
| `merchantPortal/flows/levelLogin.ts` | New: `loginAsLevel(pages, 'Master' \| 'HQ' \| 'Merchant')`, `byLevel()` (one test per level) |
| `merchantPortal/tests/login/auth.spec.ts` | New: TC-FB-MP-AUTH-001, 002-004, 005, 020, 045-047 |
| `merchantPortal/tests/home/home.spec.ts` | New: TC-FB-MP-HOME-001-003 |
| `merchantPortal/tests/crossCutting/navigation.spec.ts` | New: TC-FB-MP-XCUT-001-003 (menu, Quicklinks, header), 007-009 (headings, titles) |
| `scripts/run-all.js` | Changed: `UAT-FASSBAYAR-MP` accepted when named; the default run stays APH + FassBayar |
| `tsconfig.json` | Changed: includes `merchantPortal/` |
| `scripts/sheet-types.js`, `tools/workbook-results/export_types.py`, `common/testdata/sheetTypes.json` | Changed (Derrick: Security must be a report category, like the System Portals): Type column of the Merchant Portal sheet read too (sheet TC IDs, no sheet_links.json; pattern added only in sheet-types, never to the workbook sync). 56 Security cases; in this batch AUTH-020, 045, 046, 047 |
| `common/fixtures/base.ts`, `portals.config.ts` `FIREWALL_BLOCK_TEXT` | Changed: the office FortiGate page "Intrusion Prevention Triggered" (it stopped the SQL / script text of AUTH-020 before the portal) is reported as Blocked (environment), like "Web Page Blocked!"; applies to the System Portal too |
| `.env.example` | Changed: `UAT_FASSBAYAR_MP_URL`, `_MASTER_PASSWORD`, `_HQ_PASSWORD`, `_MERCHANT_PASSWORD`, `_WORKBOOK=off` (values only in `.env`) |

Test IDs are the sheet's own TC IDs (the sheet's Automation ID column is empty). Not in this batch: AUTH-006..019 (lockout and
suspended users TD-12a-c, TD-02, TD-03a, TD-10, TD-05a), Forgot Password / activation / Change Password, XCUT-004..006 and
010..013 (isolation needs the TD-07 users), HOME-004..006 (HAR).

```mermaid
flowchart LR
  E[ENV_NAME=UAT-FASSBAYAR-MP] --> A[APP = merchant]
  A --> T[merchantPortal/tests only]
  T --> L[loginAsLevel Master / HQ / Merchant]
  L --> P[common/pages: LoginPage, ConsolePage, HomePage]
```

**Key code:**
```ts
'UAT-FASSBAYAR-MP': { portal: 'fassbayar', app: 'merchant', browser: 'edge' }
testMatch: APP === 'merchant' ? ['merchantPortal/tests/**/*.spec.ts'] : ['common/tests/**/*.spec.ts', `${PORTAL}/tests/**/*.spec.ts`],
for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-XCUT-001', HQ: 'TC-FB-MP-XCUT-002', Merchant: 'TC-FB-MP-XCUT-003' })) test(...)
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR-MP'; $env:WORKBOOK_SYNC='false'; $env:DEMO='false'; npx playwright test
npm run sheet:types   # refresh the Type column (Security category) of all three sheets
# report: execution-report-uat-fassbayar-mp\test_execution_report.html
```

---

### 2026-12-24 00:35: Portal wording accepted for TC-MU-007, TC-TRM-013, TC-TRM-033

**Why:** Derrick 24 Dec 2026: "yes update the 3 tests and rerun". In each case the portal refuses the input correctly but words the
message differently from the FassBayar sheet. The sheet's text still passes too.

| File | Change |
|---|---|
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: TC-MU-007 existing Mobile User ID accepts "Mobile User ID already exists" or "Duplicated. Not Available" (finding note on the latter) |
| `portals.config.ts` (FassBayar `terminals.register.expect`) | Changed: `unknownPlan` (TC-TRM-013) also accepts "No registered MBB IPP plan code found for plan code '999'"; `muidNotMbb` (TC-TRM-033) also accepts "MBB or CIMB service provider" |

**Key code:**
```ts
expect.soft(shown, 'existing Mobile User ID refused').toMatch(/Mobile User ID already exists|Duplicated\.?\s*Not Available/i);
unknownPlan: /Unregistered IPP Plan Code\s*:\s*IPP999|No registered MBB IPP plan code found for plan code '?(IPP)?999'?/i,
muidNotMbb: /MUID is only applicable for MBB (or CIMB )?service provider/i,
```

**How to run / check:** (24 Dec 00:35: all 3 PASS; report 228 pass / 6 fail / 69 skipped)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-MU-007 TC-TRM-013 TC-TRM-033
```

---

### 2026-12-24 00:25: Home snapshot amounts of RM 1,000+ read whole (TC-HOME-004, TC-HOME-005)

**Why:** the 23 Dec full run failed TC-HOME-004 ("expected 425.55, portal showed 4528.64") and TC-HOME-005 ("Unsettled expected 4107.09,
portal showed 4"). The portal was right: Settled 421.55 + Unsettled 4,107.09 = 4,528.64. The test split the chart's label list
`['421.55','4,107.09',...]` on every comma, so "4,107.09" became "4" and "107.09". It only shows once a slice reaches RM 1,000.

| File | Change |
|---|---|
| `common/pages/HomePage.ts` | Changed: `snapshotAmounts()` takes each quoted label whole; comma split only for an unquoted `sparkline([...])` list |

**Key code:**
```ts
const quoted = m[1].match(/(['"])(.*?)\1/g);
return quoted ? quoted.map((x) => x.slice(1, -1).trim()) : m[1].split(',').map((x) => x.trim());
```

**How to run / check:**
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-HOME-004 TC-HOME-005
```

---

### 2026-12-23 22:20: Removed the left-over test_summary_adm.html and test_summary_security.html

**Why:** Derrick asked to keep only one Test Summary in the project root. The two extra files came from side runs on 21 Dec
(APH Administrator smoke, FassBayar security) that set `SUMMARY_FILE` to their own name; nothing reads them. They were untracked (not in git).

| File / folder | Change |
|---|---|
| `test_summary_adm.html` | Removed (21 Dec 10:08, APH ADM smoke run) |
| `test_summary_security.html` | Removed (21 Dec 16:08, FassBayar security run) |
| `test_summary.html` | Unchanged: the one summary |

**Key code:** none (files only). A side run that sets `$env:SUMMARY_FILE='test_summary_<name>.html'` creates such a file again.

**How to run / check:**
```powershell
Get-ChildItem test_summary*.html   # only test_summary.html
```

---

### 2026-12-23 14:25: TC-COMP-100 first MID: QR or Retail only, IPP blocked as MID 1

**Why:** Derrick 23 Dec 2026: only QR or Retail can be the first MID. IPP as MID 1 is blocked ("IPP cannot be a primary MID" is
expected); IPP works as MID 2. The test expected an IPP-only company to save, so it failed. Also, the test never filled the
second MID row, and all its runs were built in the same second (same time stamp in names and MIDs), so the company search
could pick the wrong company. Also: the failed-cases export now embeds its screenshots in the HTML, so the one file can be
shared (the reader saw no images when only the .html was sent).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-100 runs 1a IPP only (blocked), 1b IPP + Retail (blocked), 1c Retail + IPP (saves), 2 QR (saves); fills MID 2 (`fillExtraMids`); data built when each run starts; Company Details opened by MID, every MID checked |
| scratchpad `export-fails.js` (not in the repo) | Changed: screenshots embedded as base64 |

**Key code:**
```ts
const runs: { name: string; make: () => NewHostCompany; blocked?: boolean }[] = [ /* 1a, 1b blocked; 1c, 2 save */ ];
const run = { ...spec, data: spec.make() };
if (run.data.extraMids?.length) await form.fillExtraMids(run.data);   // MID 2 row
if (run.blocked) { expect.soft(ipp, '"IPP cannot be a primary MID" shown').toBe(true); expect.soft(review, 'Review & Confirm does NOT open').toBe(false); return; }
```
!! Creates 2 companies per run (1c and 2).

**How to run / check:**
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'; node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-100
```

---

### 2026-12-23 11:40: Only MBB IPP rows fill TENURE (TC-TRM-012, 015, 029)

**Why:** Derrick 23 Dec: of the IPP rows, only MBB fills the TENURE column; the other hosts leave it empty (as the
portal's register_terminal_sample does). The HLB / CIMB IPP rows of TC-TRM-012, 015 and 029 carried TENURE 6 and were
rejected ("TENURE is only applicable for MBB service provider").

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed: the HLB IPP row (TC-TRM-012, 029) and the CIMB IPP row (TC-TRM-015) go without TENURE |

**Key code:**
```ts
{ tid: newTid(), role: 'HLB_IPP', type: 'IPP006', expect: 'ok' }
```

**How to run / check:** (23 Dec, UAT-FassBayar: all 3 pass)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRM-012,TC-TRM-015,TC-TRM-029
```

---

### 2026-12-23 11:20: TC-TRM-031 TENURE is Maybank IPP only; one file per row; upload result read after the page settles

**Why:** Derrick 23 Dec (with Hazirah): TENURE is required on a Maybank IPP row and not allowed on any other row, Maybank
AMEX included (the portal: "TENURE is only applicable for IPP plan type, current: AMEX"; its register_terminal_sample
gives non-Maybank IPP rows no TENURE: "GP;IPP006;;"). The test expected a GP IPP row without TENURE to be rejected.
One bad row (TENURE "six") refuses the whole file ("Invalid CSV format."), which hid the other rows, so each row now has
its own file. A read of the upload result while the page was still loading crashed ("Execution context was destroyed").

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed (TC-TRM-031): rows Maybank IPP blank TENURE (rejected), Maybank IPP TENURE "six" (rejected), Maybank AMEX TENURE 6 (rejected), GP IPP blank TENURE (approved), GP IPP TENURE 6 (rejected), UOB Retail TENURE 6 (rejected); one file per row |
| `common/utils/terminalFlows.ts` | Changed: `uploadAndCheck(..., { fileRejectCounts: true })` - a whole-file rejection counts as "rejected" for rows that should be rejected |
| `common/pages/TerminalRegisterPage.ts` | Changed: `upload()` reads the result again (up to 3 times) after a navigation |

**Key code:**
```ts
{ tid: newTid(), role: 'GP_IPP', type: 'IPP006', tenure: '', expect: 'ok', what: 'GP IPP006, blank TENURE (not Maybank: no TENURE)' },
await uploadAndCheck({ reg, form }, `TRM-031 ${n + 1} ${row.what}`, [row], { fileRejectCounts: true });
```

**How to run / check:** (23 Dec, UAT-FassBayar: pass)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRM-031
```

---

### 2026-12-23 10:35: TC-COMP-019 Export SSO List passes on a "Successfully ..." pop-up

**Why:** Derrick 23 Dec: FassBayar's Export SSO List e-mails the list and shows a pop-up ("Successfully Send SSO List -
Merchant SSO Identifier has been successfully sent to ..."). That is the expected result: a pop-up that says
"Successfully" passes step 3 (was a fail: the sheet says a CSV downloads).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed (TC-COMP-019 step 3): the pop-up passes when it says "Successfully"; screenshot labelled "SSO LIST SENT"; a download still passes as before |

**Key code:**
```ts
const ok = /successful/i.test(`${await popup.innerText().catch(() => '')} ${text}`);
expect.soft(ok, `Export SSO List pop-up says "Successfully ..."`).toBe(true);
```

**How to run / check:** (23 Dec, UAT-FassBayar: pass)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-019
```

---

### 2026-12-23 10:25: Hazirah's review: bulk edit all-or-nothing (TC-COMP-079), no-MID message (TC-MU-007), Delete on a new TID (TC-TRM-023)

**Why:** Derrick and Hazirah went through the FassBayar failed-cases document (23 Dec):
- TC-COMP-079 (#2): one row with an error rejects the whole bulk edit file; the valid row is not updated (the portal
  says "The file has errors and cannot be applied until they are fixed. No changes have been made.").
- TC-MU-007 (#4): the MID must be ticked before its TID counts; with no MID ticked the portal rightly says "Please select
  at least one MID" (same as APH, Kai Wen 22 Dec).
- TC-TRM-023 (#8): a TID cannot be deleted once it has a transaction; while it is new (no transaction) Delete is shown
  and allowed, also for Active (New).
- Left as they are: #3 TC-COMP-100 (confirm with Cher Lynn), #5 TC-MU-031, #9 TC-TRM-029, #11 TC-TRM-033 (Hazirah
  checking), #10 TC-TRM-031 (Derrick: leave for now), #6 TC-TRM-012 / #7 TC-TRM-015 (TENURE on non-MBB IPP rows; CSV of
  TC-TRM-015 given to Hazirah: Downloads/TC-TRM-015_CIMB_for_Hazirah_2026-12-23.csv).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/bulkUpload.spec.ts` | Changed (TC-COMP-079): expects the whole-file rejection message and the valid row NOT updated |
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed (TC-MU-007): no MID ticked expects "Please select at least one MID" (finding vs the sheet's TID messages) |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | Changed (TC-TRM-023): Delete expected on the automation's new TID (no transaction); Deleted TIDs still have none; the direct `/terminal/deleteItem` request step removed |

**Key code:**
```ts
expect.soft(updated, 'valid row NOT updated (one bad row rejects the whole file)').toBe(false);
expect.soft(shown, 'no MID ticked: "Please select at least one MID"').toContain('Please select at least one MID');
if (isNew) expect.soft(href ? 'Delete button shown' : 'no Delete button', ...).toBe('Delete button shown');
```

**How to run / check:** (23 Dec, UAT-FassBayar: 079 and TRM-023 pass; MU-007 still fails only on the existing Mobile User
ID message "Duplicated. Not Available" vs the sheet's "Mobile User ID already exists")
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-079,TC-MU-007,TC-TRM-023
```

---

### 2026-12-23 09:40: TC-TRM-021 checks the GP shared TID without TENURE

**Why:** Hazirah (23 Dec, via Derrick): only GP lets the same TID sit on two MIDs. TC-TRM-021 failed because its IPP
row carried TENURE 6, which FassBayar refuses for non-MBB hosts ("TENURE is only applicable for MBB service provider,
current: GP"), not because of the shared TID. Derrick 23 Dec: drop TENURE from that row so the case checks the shared
TID. The TENURE rule stays reported by TC-TRM-012 / 015 / 029 / 031 (QA Lead decision).

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed (TC-TRM-021): the GP IPP row (IPP006) is sent without TENURE. APH's template has no TENURE column, so APH is unchanged |

**Key code:**
```ts
{ tid: t, role: 'GP_R', type: T('retail'), expect: 'ok', what: 'Retail MID' }, { tid: t, role: 'GP_IPP', type: 'IPP006', expect: 'ok', what: 'IPP MID' }
```

**How to run / check:** (23 Dec, UAT-FassBayar: pass)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRM-021
```

---

### 2026-12-23 09:20: TC-TRM-023 failure reads "Delete button shown on Active TID"

**Why:** Derrick 23 Dec: the TC-TRM-023 note 'expected no error message, portal showed "deleteItem?item=19749"' was
unclear (it read as if the TID did not exist). The finding: Deleted TIDs have no Delete (right), but Active (New) TIDs
assigned to a mobile user still show the Delete button; the sheet allows Delete only while the TID is Available. The
direct delete request is refused (the TID stays Active).

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | Changed (TC-TRM-023 step 1a): the check compares "no Delete button" with "Delete button shown on Active TID ... (only an Available TID can be deleted; link ...)" |

**Key code:**
```ts
expect.soft(href ? `Delete button shown on Active TID ${active.tid} (only an Available TID can be deleted; link ${href})` : 'no Delete button',
  `Quicklink of Active TID ${active.tid}`).toBe('no Delete button');
```

**How to run / check:**
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRM-023
```

---

### 2026-12-23 09:10: Fassbayar company form: BRN, Business Contact No. and Bank Account No. now mandatory (TC-COMP-013, 065-068, 071)

**Why:** Derrick 23 Dec: make the failing company-form cases pass; the portal is right. Since 23 Dec Fassbayar requires
BRN, Business Contact No. and Business Bank Account No. (TC-COMP-013 passed 22 Dec 09:08 without them). TD-07 has no
Business Contact No., so every edit of TD-07 was refused ("Please enter valid Business Contact") and Review & Confirm
never opened (TC-COMP-065, 067, 068, 071; Derrick reproduced it by hand). TC-COMP-066 had another cause: the added MID used
the same card scheme as the first one, now refused with "Duplicate card scheme in form".

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: Fassbayar `requiredErrors` + the 3 new messages; `EditCaseRules.fillIfBlank` / `secondRound` (Fassbayar: `businessContact: '0312345678'`; BRN, Business Contact, Bank Account No.) |
| `common/tests/allCompanies/editCompany.spec.ts` | Changed: `openEditOf` fills a blank now-mandatory field (`fillBlanks`, info note); TC-COMP-068 checks the 3 fields on a second Submit (their error shows only once the rest is filled, and clears on Submit); TC-COMP-066 gives the new MID another of the host's card schemes |

**Key code:**
```ts
fillIfBlank: { businessContact: '0312345678' },
secondRound: ['businessRegistrationNo', 'businessContact', 'businessBankAccountNo']
const otherSchemes = host.cardSchemes.filter((s) => !base.cardSchemes.includes(s));
```

Note: TC-COMP-065 confirms its edit, so TD-07 now keeps Business Contact No. 0312345678 on UAT-Fassbayar.

**How to run / check:** (23 Dec, UAT-Fassbayar: 013, 065, 066, 067, 068 pass; 071 step 1 pass, steps 2-3 human action)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-013,TC-COMP-065,TC-COMP-066,TC-COMP-067,TC-COMP-068,TC-COMP-071
```

---

### 2026-12-23 08:50: TC-COMP-004 authoriser per portal, TC-COMP-084 any-length MID, TC-COMP-042 cut-short option names

**Why:** Derrick (23 Dec FassBayar run, 21 fails): fix the fails that are our test data / test, not the portal.
- TC-COMP-004: the sync company's authoriser is "Testing" on UAT-Fassbayar (seen 23 Dec) but still "Nur Hazirah"
  on UAT-APH (JDK8 run 22 Dec, pass), so one value for both portals cannot pass on both.
- TC-COMP-084: the Link Companies list has UAT-Fassbayar companies with 6-digit MIDs ("Adaptis Card and QR (202284)");
  the test asked for 10-16 digits, the sheet only for "{Business Name} ({MID})".
- TC-COMP-042: the sheet's MCC sample ends "1520 - General Contractors – Residential and Co..." and the portal's
  option is itself cut short ("... Residential and Comm..."), so the exact match could never pass.
- Not changed: TC-COMP-019 stays a fail. Export SSO List e-mails the list (pop-up) instead of downloading a CSV as the
  sheet expects: a portal vs sheet decision for the QA Lead, not an automation bug.

| File / folder | Change |
|---|---|
| `common/testdata/knownCompanies.ts` | Changed: `syncCompanyAuthoriser` (APH "Nur Hazirah", Fassbayar "Testing") and `syncCompanyFor(env)` |
| `common/tests/allCompanies/companySummary.spec.ts` | Changed (TC-COMP-004): uses `syncCompanyFor(ENV_NAME)` |
| `common/tests/allCompanies/parentLink.spec.ts` | Changed (TC-COMP-084): an entry's MID can be any number of digits (or N/A) |
| `common/utils/fieldRegistry.ts` | Changed: an option ending in "..." / "…" matches a portal option by its start (both cut short) |

**Key code:**
```ts
export const syncCompanyAuthoriser: Record<string, string> = { 'UAT-APH': 'Nur Hazirah', 'UAT-FASSBAYAR': 'Testing' };
const bad = all.filter((o) => !/^.+ \((\d+|N\/A)\)$/.test(o)).slice(0, 5);
const same = (w: string, g: string | undefined) => g !== undefined && (w === g
  || (/(…|\.\.\.)$/.test(w) && !/^(…|\.\.\.)/.test(w) && cutText(g).startsWith(cutText(w))));
```

**How to run / check:** (checked 23 Dec on UAT-Fassbayar into a scratch folder: TC-COMP-004, 042, 084, 085 pass)
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-004,TC-COMP-042,TC-COMP-084
```

---

### 2026-12-22 16:45: TC-COMP-010 expects "Enable Bypass Confirm Void" only while Bypass Void is on; "missing" failures say "not found"

**Why:** Derrick: TC-COMP-010 failed with 'labels missing from Company Details - portal has extra "Enable Bypass Confirm
Void"'. The label is in the test's expected list, but the portal shows it only while "Enable Bypass Void" is on
(portals.config.ts, Fassbayar Field Registry note); TD-06 has it off, so the portal was right. And the card's wording
was backwards: an expected-but-not-found label was reported as "portal has extra".

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companyDetails.spec.ts` | Changed (TC-COMP-010): "Enable Bypass Confirm Void" is required only when `#canDisableBypassLoginVoid` (Enable Bypass Void) is checked; otherwise an info note |
| `common/utils/explainFailure.ts` | Changed: an empty-list check named "... missing ..." / "... not on / in / shown / found / listed ..." reads `<check> - not found: <items>` (card: "every item is found" vs "not found: ..."), not "portal has extra" |

**Key code:**
```ts
const CONDITIONAL: Record<string, string> = { 'Enable Bypass Confirm Void': '#canDisableBypassLoginVoid' };
if (extra.length && !missing.length && /\bmissing\b|\bnot (?:on|in|shown|found|listed)\b/i.test(where)) return `${where} - not found: ${extra.join(', ')}`;
```

**How to run / check:**
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-010
```

---

### 2026-12-22 16:12: TC-COMP-030 / 038: Status History checked by this run's unique remarks, not the last row

**Why:** TC-COMP-038 (Suspend Authoriser, then reinstate) failed on 22 Dec 14:02 although the suspend worked (Authoriser badge Suspended, Reinstate Authoriser button shown): the test read only the LAST Status History row and expected "QA baseline suspend" in it, but the last row was an older "Reinstate | QA baseline reinstate" entry. The pop-up keeps every entry of the shared suspend test company (earlier runs, cleanups, company suspends) with the same remarks, so "last row" is not reliably this run's. Kai Wen (22 Dec): make it unique so it passes consistently.

| File | Change |
|---|---|
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed: `lastHistory()` replaced by `runStamp()` + `historyRowWith(rf, tag)`. TC-COMP-038 and TC-COMP-030 put a run stamp (YYMMDDHHmmss) in their suspend / reinstate remarks, look for the row with that text in ANY row of the history (reopened up to 3 times), then check Status Suspended / Reinstate and the reason on that row |

Unchanged: the main checks (badge, buttons, list Status, Quicklink), the cleanup in `finally`. No structure change. If the tagged row is in no row at all, the test still fails: that is then a real finding (the portal did not log it).

**Key code:**
```ts
const suspendRemarks = `QA baseline suspend ${stamp}`;
const hist = await historyRowWith(rf, suspendRemarks);
expect.soft(hist, `Status History: a row with this run's remarks "${suspendRemarks}"`).not.toBe('');
```

**How to run / check** (both REALLY suspend and reinstate the suspend test company):
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'
npx playwright test common/tests/allCompanies/companyStatusForms.spec.ts -g "Suspend Authoriser with reason and remarks"
```

---

### 2026-12-22 16:03: TC-COMP-027: follow APH's message for a .js without the required method

**Why:** TC-COMP-027 (Edit Mobile App Settings) failed on APH only on the message text (22 Dec 14:01 and earlier): a `.js` without the required method is still blocked (Review & Confirm does not open, every other check passed), but APH shows "Error uploading file. Please try again" instead of the sheet's "Required method not found in Javascript file". Kai Wen (22 Dec): not a functional issue, follow the portal's message.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: new optional `companyScreens.mobileAppJsMethodError`; APH = `'Error uploading file. Please try again'`. FassBayar unset (keeps the sheet's message) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed: TC-COMP-027 expects the portal's message from the config (default: the sheet's) and adds a finding when it differs from the sheet |

No structure change: the portal difference is in `portals.config.ts`, the test does not branch on the portal.

**Key code:**
```ts
const methodError = PORTAL_PROFILE.companyScreens.mobileAppJsMethodError ?? MOBILE_APP_JS_METHOD_ERROR;
expect.soft(await ma.jsError(), 'required method error').toBe(methodError);
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
npx playwright test common/tests/allCompanies/companyStatusForms.spec.ts -g "Edit Mobile App Settings: defaults"
```

---

### 2026-12-22 14:45: Mobile user contact number is 7 or 8 digits (TC-MU-007, TC-MU-014)

**Why:** Derrick, after the developer's answer on MPOS-6447: the Contact No. after the prefix (010, 012 ...) is valid
at 7 or 8 digits (>= 7 and <= 8), as the portal does and as on APH. Was "8 digits only" (2026-12-20 22:06 entry), so
TC-MU-007 / 014 failed on a 7-digit number the portal correctly accepts.

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Changed: TC-MU-007 (Add) 7 digits accepted, 6 rejected; TC-MU-014 (Edit) 8 and 7 accepted, 9th digit cut off, 6 rejected; TC-MU-014 title "contact 7-8 digits" |

**Key code:**
```ts
expect.soft((await run('Contact 7 digits', { body: digits(7) })).contactError, 'contact 7 accepted').toBeUndefined();
expect.soft((await run('Contact 6 digits', { body: digits(6) })).contactError, 'contact 6 digits rejected').toBe('Please enter valid Contact');
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-MU-007,TC-MU-014
```

---

### 2026-12-22 14:20: TC-COMP-019 counts every company row (NDPS 6-digit MIDs and companies without a MID)

**Why:** Derrick, checking the open bugs: MPOS-6438 said Company Summary pages list fewer than 15 companies. The
screenshot of page 27 shows 15 rows, but the test only counted rows whose MID has 10-15 digits, so NDPS companies
(6-digit MIDs, e.g. 012301-NDPS) and companies with no MID were left out: the pages looked short and the screen total
(1567) did not match "Total Records" (1628). A test error, not a portal bug (as the developer said on the ticket).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed (TC-COMP-019): each row's key is its first MID of any length, else its business name; screen and CSV use the same key, so every row is counted and matched. The CSV reader now keeps empty cells: the blank "AEON ID" column (`,,`) used to shift later columns left, so "Business Name" was read from "Business Short Name" |

**Key code:**
```ts
const keyOf = (midText: string, name: string) => {
  const mid = midText.match(/\d+/);
  const n = name.replace(/\s+/g, ' ').trim().toLowerCase();
  return mid ? mid[0] : n ? `name:${n}` : '';
};
// screen cell "{MID}-{HOST}, ..." + "({Business Name})"; CSV: MID column + Business Name column
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-COMP-019
```

---

### 2026-12-22 14:10: TC-COMP-509: a unique Host Swing Priority on every MID row

**Why:** TC-COMP-509 ("Create one company with a MID on every host") failed on APH at step 1 Submit with "Duplicate Host Swing Priority in form" under all 7 Retail MID rows (22 Dec 13:40, also 18 Dec). The script typed the company's one value (`1`) into every row's Host Swing Priority box; the portal rightly needs each priority to be unique in the form (TC-COMP-098 checks that rule). Kai Wen (22 Dec): give each row its own value so the scenario can pass.

| File | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-509 sets Host Swing Priority 1 on the first MID and 2, 3, ... on the extra MID rows. Edit Company Details checks each row's value. TC-COMP-098 (duplicate rule) still fills `1` on every row on purpose |

No structure change: the value is test data (`hostSwingPriority` per MID row, already in `NewHostCompany` / `ExtraMid`); FassBayar has no such box, so it ignores it.

**Key code:**
```ts
data = { ...data, hostSwingPriority: 1, extraMids: (data.extraMids ?? []).map((m, i) => ({ ...m, hostSwingPriority: i + 2 })) };
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='false'   # TC-COMP-509 creates one company even with this off
node scripts/run-ids.js UAT-APH TC-COMP-509
```

---

### 2026-12-22 09:30: Merge Kai Wen 2a19274 (kaiwen/main); his comment removals not taken

**Why:** Derrick: pull Kai Wen's latest changes (github.com/ss-kaiwen/system-portal-automation) and merge with mine.
Kai Wen's 006a8e4 + 2a19274 (21 Dec) are his merges of Derrick a4f4061, 6e76efa, 466c6fe, 68b9593, 0963c47: the code
is already here. New on this side: his 4 CHANGELOG entries, and 3 edits that only remove explanation comments or add a
blank line (no behaviour change).

| File / folder | Change |
|---|---|
| `CHANGELOG.md` | Merged: every entry of both sides kept; Kai Wen's 4 entries (21 Dec 08:30, 09:12, 14:22, 16:19) placed by date |
| `common/hosts/globalPayment.ts`, `common/tests/administrator/bankUsers.spec.ts`, `aph/tests/allCompanies/companySyncHistory.spec.ts` | Kept Derrick's version: Kai Wen's side only removed the explanation comments (Card Scheme filter on Global Payment; APH Failover Control quicklink) / added a blank line |

**Key code:** none (no code change from the merge).

**How to run / check:**
```powershell
git log --oneline -3          # the merge commit on top of 0963c47
npm run typecheck
```

---

### 2026-12-21 16:20: FassBayar report links open the workbook again (new SharePoint document ID)

**Why:** Derrick: clicking a Test Case ID (e.g. TC-FB-BP-ADM-011) in the FassBayar report opened SharePoint's "Item does
not exist". The links used the workbook's old document ID `3088B7ED-2146-4B06-ABE0-797AF07B5BCE` (mapped 22 Nov); the
FassBayar System Portal workbook was re-uploaded on 7 Dec (same name and folder, new ID `4E609F9B-DA7A-4B96-B224-F9935743EA08`).

| File / folder | Change |
|---|---|
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: `workbookUrl` sourcedoc `{3088B7ED-...}` -> `{4E609F9B-DA7A-4B96-B224-F9935743EA08}` |
| `execution-report-uat-fassbayar/`, `execution-report-uat-fassbayar-security/` | Rebuilt (`--list`, no test run): 298 / 9 links use the new ID, none the old; results unchanged |
| `Downloads\Test_Reports_FassBayar_2026-12-21.zip` | Rebuilt with the fixed links |

**Key code:**
```json
"workbookUrl": "https://softspace001.sharepoint.com/:x:/r/sites/MobilePOS/_layouts/15/Doc.aspx?sourcedoc=%7B4E609F9B-DA7A-4B96-B224-F9935743EA08%7D&file=FassBayar_System_Portal_Baseline_Test_Cases_v1.1.xlsx&action=default&mobileredirect=true"
```

**How to run / check:** open the report, click a Test Case ID: the workbook opens on that row.
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --list     # rebuild the report with the current links
```
If the workbook is re-uploaded again, its ID changes again: open it in Excel Online and copy the new address into `workbookUrl`.


### 2026-12-21 16:19: Merge Derrick 68b9593 + 0963c47: run-ids prints results; Security test category

**Why:** Derrick's two new commits (21 Dec 15:30 and 16:17). He confirmed TC-TRX-008 passes on FassBayar after 466c6fe (MID no longer flagged), and added a Security category taken from the baseline sheet's "Type" column, so the security cases can be run and filtered on their own, like Smoke.

| File | Change |
|---|---|
| `scripts/run-ids.js` | Changed: prints `[run-ids] RESULT on <ENV>:` with PASS / FAIL / SKIPPED and the note per asked ID |
| `common/utils/testCase.ts` | Changed: a test whose sheet Type is Security gets the `@security` tag |
| `common/testdata/sheetTypes.json` | New: sheet Type per test ID, per portal (made by `npm run sheet:types`) |
| `scripts/sheet-types.js`, `tools/workbook-results/export_types.py` | New: read the Type column from the workbooks (read-only) |
| `common/reporters/executionReport.ts`, `tools/report-generator/generate_report.py` | Changed: report category "Security"; a `--grep "@security"` run is a "Security run" |
| `package.json` | Changed: `test:security`, `test:aph:security`, `test:fassbayar:security`, `sheet:types` |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: FassBayar workbook re-uploaded 7 Dec, links use its new document ID |

Not taken: his CHANGELOG, `explore/`.

**Key code:**
```ts
tag: [...new Set([...(meta.suite ?? []).map((s) => `@${s}`), ...sheetTypeTags(meta.id)])],
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
npx playwright test --grep "@security" --list   # 9 tests on each portal
npm run test:aph:security
```

### 2026-12-21 16:10: "Security" test category from the sheet's Type column (run only Security; report Category filter)

**Why:** Derrick: scan the workbook's **Type** column, add a way to run only the **Security** cases, and show
"Security" as a category in the report like Smoke / Regression. The System Portal sheets of both portals mark 9 cases
as Type "Security" (all automated): TC-ADM-011, TC-AUTH-004, TC-AUTH-013, TC-AUTH-017, TC-TRX-006, TC-TRX-008,
TC-XCUT-005, TC-XCUT-006, TC-XCUT-007. (The FassBayar **Merchant** Portal workbook has 53 Security cases, none automated:
this project tests the System Portal only.)

| File / folder | Change |
|---|---|
| `tools/workbook-results/export_types.py` | New: reads the "Type" column of each linked case (Test Case Library, read-only) through `sheet_links.json` |
| `scripts/sheet-types.js` | New: `npm run sheet:types` writes `common/testdata/sheetTypes.json` for UAT-APH and UAT-FASSBAYAR from the synced workbooks |
| `common/testdata/sheetTypes.json` | New: Automation ID -> sheet Type(s) per portal (IDs and types only) |
| `common/utils/testCase.ts` | Changed: a test whose sheet Type is Security gets the tag `@security` (this portal's sheet) |
| `common/reporters/executionReport.ts` | Changed: `@security` -> category "Security"; a `--grep "@security"` run is labelled "Security run" |
| `tools/report-generator/generate_report.py` | Changed: Category filter order Smoke, Regression, Security, Full only |
| `package.json` | Changed: `test:security`, `test:aph:security`, `test:fassbayar:security`, `sheet:types` |
| `execution-report-uat-fassbayar/` | Rebuilt (`--list`, no test run): results unchanged; the 9 tests show category Security (TC-XCUT-005: Smoke, Security) |

**Key code:**
```ts
const TYPE_TAGS: Record<string, string> = { Security: '@security' };
tag: [...new Set([...(meta.suite ?? []).map((s) => `@${s}`), ...sheetTypeTags(meta.id)])],
```

**How to run / check:**
```powershell
npm run sheet:types                       # after the sheet's Type column changes
npm run test:fassbayar:security           # only the 9 Security tests (a new FassBayar report: back it up first)
node scripts/run-ids.js UAT-FASSBAYAR TC-ADM-011,TC-AUTH-004,TC-AUTH-013,TC-AUTH-017,TC-TRX-006,TC-TRX-008,TC-XCUT-005,TC-XCUT-006,TC-XCUT-007
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --list --grep "@security"    # 9 tests
```

### 2026-12-21 15:35: run-ids prints each test's result (PASS / FAIL / SKIPPED) at the end of the terminal

**Why:** Derrick: after `node scripts/run-ids.js ...` the terminal showed only the test list and the merge, not whether
the test passed; it should show the result in the terminal as well as in the report.

| File / folder | Change |
|---|---|
| `scripts/run-ids.js` | Changed: reads the asked tests' results before part2 is removed and prints them last: `[run-ids] RESULT on <ENV>:` then one line per ID (status in colour + the report note), then the counts |

**Key code:**
```js
const results = JSON.parse(fs.readFileSync(path.join(root, PART, 'data', 'last_execution_results.json'), 'utf8'))
  .filter((r) => ids.includes(String(r.id).toUpperCase()));
console.log(`  ${id.padEnd(14)} ${r ? label(r.status) : 'NO RESULT'}${r?.notes ? `  - ${r.notes...}` : ''}`);
```

**How to run / check:**
```powershell
node scripts/run-ids.js UAT-FASSBAYAR TC-TRX-008
```
21 Dec 15:3x: ends with `[run-ids] RESULT on UAT-FASSBAYAR:` / `TC-TRX-008  PASS - Finding: Transaction 18052397211226002268: PAN "462888******2533" ...` / `1 pass`.

### 2026-12-21 14:22: Merge Derrick 466c6fe: TC-TRX-008 skips the MID / TID in the PAN check; run-all takes --module

**Why:** Derrick's 466c6fe (21 Dec 14:15). Hazirah (19 Dec): TC-TRX-008 flagged the 15-digit MID `201805...0001` in the Transaction Details source as a full PAN. The page prints the MID there, so it is not a card number (R9 in the v1.4 QA report). Also: run one module across portals with `scripts/run-all.js --module=<tag>`.

| File | Change |
|---|---|
| `common/pages/TransactionDetailsPage.ts` | Changed: `fullCardNumbersInSource()` skips MID / TID values, numbers shown anywhere on the page, and numbers that only sit right after a MID / TID / Merchant ID / Terminal ID label in the source |
| `scripts/run-all.js` | Changed: `--module=<tag>` (AND with `--smoke`); a word that is not a portal is refused |

Not taken: his CHANGELOG, `explore/`. Our 7+ digit contact and portal-following TXN-011 rules stay (his 3ac220c not taken).

**Key code:**
```ts
.filter((d) => luhn(d) && !shown.some((s) => s.includes(d)) && !ids.some((s) => s.includes(d)) && !onlyAfterIdLabel(d))
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
node scripts/run-ids.js UAT-APH TC-TRX-008
npm run test:aph -- --smoke --module=administrator
```

### 2026-12-21 14:10: TC-TRX-008 no longer reports the MID / TID as an unmasked card number

**Why:** Hazirah (19 Dec 2026): TC-TRX-008 failed on both APH and FassBayar with "full card numbers in the page source:
201805...0001 (15 digits)". That number is the test company's MID (the page prints `${transaction.mid}`, detail.jsp:204),
not a PAN; the PAN itself is masked. The check must skip the MID and TID fields.

| File / folder | Change |
|---|---|
| `common/pages/TransactionDetailsPage.ts` | Changed: `fullCardNumbersInSource()` skips digit runs that are the page's MID / TID values (`values(['MID','TID','Merchant ID','Terminal ID'])`), digit runs shown anywhere on the page (whole body, not only the main content), and digit runs whose every place in the source sits right after a MID / TID / Merchant ID / Terminal ID label or attribute |

**Key code:**
```ts
const ids = Object.values(await this.values(['MID', 'TID', 'Merchant ID', 'Terminal ID', 'MID / TID']))
  .flatMap((v) => v.replace(/\s/g, '').match(/\d{6,}/g) ?? []);
const idLabel = /(?:\bm\s*id|\bt\s*id|merchant\s*id|terminal\s*id)\b[^\d]{0,80}$/i;
.filter((d) => luhn(d) && !shown.some((s) => s.includes(d)) && !ids.some((s) => s.includes(d)) && !onlyAfterIdLabel(d))
```

**How to run / check:** (needs an approved card sale today or yesterday, sheet TD-16; otherwise the test is skipped)
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRX-008
```
Run 21 Dec 14:06: skipped (no card sale on FassBayar today or yesterday). Run 21 Dec 15:21 on a new card sale
(transaction 18052397211226002268): **pass**, PAN `462888******2533`, no full card number in the source, MID no longer flagged.

### 2026-12-21 10:05: test:parallel / test:all take --module=<tag> (AND with --smoke); a portal name that does not exist is refused

**Why:** Derrick (demo): run only the Administrator smoke tests on APH (Edge) and FassBayar (Firefox) at the same time
from one terminal = 3 + 3 tests. `--smoke --administrator` OR-ed the tags, and `--smoke administrator` ran ~41 smoke
tests on a portal called "administrator" (a word without -- is a portal name).

| File / folder | Change |
|---|---|
| `scripts/run-all.js` | Changed: `--module=<tag>[,<tag>]` = only tests with that tag AND every `--<category>`; unknown portal names stop with a hint |

**Key code**
```js
const pattern = modules.length
  ? `(?=.*${anyOf(modules)}(?:\\s|$))${categories.length ? `(?=.*${anyOf(categories)}(?:\\s|$))` : ''}`
  : categories.length ? categories.map((c) => `@${c}`).join('|') : '';
```

**How to run / check** (checked with --list through the same shell spawn: APH 3, FassBayar 3)
```powershell
$env:DEMO='false'; npm run test:parallel -- --smoke --module=administrator   # 3 APH (Edge) + 3 FassBayar (Firefox)
npm run test:parallel -- --module=readers                                    # a whole module, both portals
```

---

### 2026-12-21 09:12: Merge Derrick 6e76efa: sheet links to the new Excel rows, newer report and workbook code

**Why:** Kai Wen 21 Dec: take Derrick's report linking part. Rows were added to the APH baseline sheet, so 153 of 276 APH test IDs linked to the wrong Excel row (e.g. TC-ADM-001 row 232, now 234). Derrick checked the links against the live SharePoint workbooks (278 APH / 306 FassBayar). Not taken: his CHANGELOG, explore/scan results, and the README line that drops `docs/workbook-sync.md`.

| File | Change |
|---|---|
| `report-notes/uat-aph/sheet_links.json` | Changed: 153 APH test IDs point to their new rows |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: same links, Derrick's file |
| `common/reporters/executionReport.ts` | Changed: workbook sync only with `WORKBOOK_SYNC=true`; Excel Online step; `\\u003c` escape in the gallery JSON; shareable copy skipped (not a crash) when screenshots are too big |
| `scripts/workbook-sync.js`, `tools/workbook-results/workbook.js`, `tools/workbook-results/update_workbook.py` | Changed: ledger of rows this PC wrote, `--emit` for Excel Online, `--excel-login` |
| `tools/workbook-results/excel-online-sync.js` | New: writes synced rows through Excel Online |
| `scripts/package-reports.js` | Changed: `PACKAGE_NAME` (used by `merge-report-parts.js`) |
| `.env.example`, `.gitignore`, `README.md` | Changed: sync off unless `WORKBOOK_SYNC=true`; report code tracked |

**Key code:**
```ts
if (process.env.WORKBOOK_SYNC !== 'true') {
  console.log(`[workbook] not synced: sync is off unless WORKBOOK_SYNC=true (to sync this run later: ${later})`);
  return;
}
```

**How to run / check:**
```powershell
npm run typecheck
$env:WORKBOOK_SYNC='true'   # only when this run's results should go into the Excel sheet
```
Checked: type check clean, scripts load, `update_workbook.py` compiles; a rebuilt copy of the TXN-011 report links TC-TRX-010 to row 211 of the APH sheet.

### 2026-12-21 09:10: Report code, workbook sync and sheet links back in the repo; workbook sync off unless WORKBOOK_SYNC=true

**Why:** Derrick: Kai Wen must get working test case links (Test Case ID -> its row in the Excel sheet) in the reports
he builds himself after a `git pull`, so push everything that was local only since 2 Dec. Checked first: no passwords /
keys in these files; the repo is public, so the 2 SharePoint workbook links in `sheet_links.json` are public now
(Derrick's decision; opening them still needs a Soft Space login). With the sync code in the repo, a colleague's run
would write into the shared workbook after every run, so the sync is now off unless asked.

Row numbers checked 21 Dec against the LIVE SharePoint workbooks: all 278 APH / 306 FassBayar links on the right row.
(The local OneDrive copies are from 8 / 9 Dec and are NOT up to date: do not check rows against them.)

| File / folder | Change |
|---|---|
| `.gitignore` | Changed: the "Local only (2 Dec 2026)" block removed |
| `common/reporters/executionReport.ts`, `reportNotes.ts` | New in repo; `updateWorkbook()` syncs only with `WORKBOOK_SYNC=true` |
| `common/utils/sheetExpected.ts`, `scripts/workbook-sync.js`, `scripts/package-reports.js` | New in repo |
| `tools/report-generator/`, `tools/workbook-results/` | New in repo |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | New in repo (Test Case ID -> workbook row) |
| `.env.example`, `README.md` | Changed: sync is opt-in (`WORKBOOK_SYNC=true` or `npm run workbook:sync`) |

**Key code**
```ts
// executionReport.ts updateWorkbook()
if (process.env.WORKBOOK_SYNC !== 'true') {
  console.log(`[workbook] not synced: sync is off unless WORKBOOK_SYNC=true (to sync this run later: ${later})`);
  return;
}
```

**How to run / check**
```powershell
git pull                                   # Kai Wen: report code + sheet links
npx playwright test --list                 # rebuilds the report: Test Case ID column links to the Excel row
$env:WORKBOOK_SYNC='true'                  # only when this run's results should go into the workbook
npm run workbook:sync -- UAT-FASSBAYAR     # or sync the last results afterwards
```

---

### 2026-12-21 08:30: Run tests by ID (scripts/run-ids.js from Derrick a4f4061)

**Why:** Kai Wen 21 Dec: run chosen test case IDs instead of test titles. Only the run-by-ID part of Derrick's a4f4061 is taken; his contact 8-digit and Settlement Date rules (3ac220c) are NOT taken (Kai Wen keeps 7+ digits and the portal-following TXN-011).

| File | Change |
|---|---|
| `scripts/run-ids.js` | New (Derrick): finds each ID's test, runs only those into `execution-report-part2`, then merges into the portal's report |
| `scripts/merge-report-parts.js` | New (Derrick): merges a part report into `execution-report-<env>`, rebuilds the report, `test_summary.html` and a zip in Downloads |
| `playwright.config.ts` | Changed: `RUN_ONLY_TITLES` (JSON list of titles) limits a run to those exact titles |

**Key code:**
```ts
...(process.env.RUN_ONLY_TITLES
  ? { grep: new RegExp((JSON.parse(process.env.RUN_ONLY_TITLES) as string[]).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')) }
  : {}),
```

**How to run / check:**
```powershell
$env:DEMO='false'; $env:WORKBOOK_SYNC='false'; $env:ADM_ALLOW_UAT_CHANGES='false'
node scripts/run-ids.js UAT-APH TC-ADM-031,TC-ADM-026
```
The results merge into `execution-report-uat-aph` (the `npm run test:aph` report), which must already exist. Checked: type check clean; `RUN_ONLY_TITLES` picks exactly the 2 asked tests (`--list`).

### 2026-12-20 22:06: Merge Kai Wen 7c9c803 (kaiwen/main); Derrick's contact 8-digit and Settlement Date rules kept

**Why:** Derrick: pull Kai Wen's code (https://github.com/ss-kaiwen/system-portal-automation, `kaiwen/main` 2876414 + 7c9c803)
and merge, but keep Derrick's rules where Kai Wen's "follow the portal" changes would pass tests that have open bugs:
MPOS-6447 (7-digit mobile user contact accepted) and MPOS-6452 (transaction CSV has no Settlement Date column).
Note: the portals differ (regex_contact_body APH 7-8 digits, FassBayar 0-12); the mobile user tests keep the QA Lead's
8-digit rule on BOTH portals, so a 7-digit contact still fails on both until the bug is fixed.

| File / folder | Change |
|---|---|
| `common/utils/searchStandardListing.ts` | Changed (conflict): Kai Wen's side taken - SR-02 middle part of only spaces expects "No record found"; SR-07 `opts.labelSentOk` notes (not fails) the label sent as search text. Derrick's logic is kept inside it |
| `CHANGELOG.md` | Changed (conflict): both sides' entries kept |
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | Kept Derrick's version: TC-MU-007 / TC-MU-014 Contact No. 7 digits must show "Please enter valid Contact" (Kai Wen's "7 or more digits accepted" NOT taken) |
| `common/tests/manageTransactions/transactionDetails.spec.ts` | Kept Derrick's version: TC-TRX-010 (TXN-011) the CSV must have a Settlement Date column (Kai Wen's "finding only" NOT taken) |
| `TransactionSummaryPage.ts`, `addCompanyValidation.spec.ts`, `searchStandard.spec.ts`, `mobileUserSearch.spec.ts`, `portals.config.ts` | Kai Wen's changes merged as they are: TXN-014 back to Transaction Summary first, CMP-040 rejected with no message, option-list failure picture, search plain-text rules, `linkCompaniesHidden` (APH) |

**Key code**
```ts
// mobileUsers.spec.ts (Derrick's rule kept)
expect.soft((await run('Contact 7 digits', { body: digits(7) })).contactError, 'contact 7 digits rejected').toBe('Please enter valid Contact');
// transactionDetails.spec.ts (Derrick's rule kept)
expect(date, `CSV column settlement date (header: ${header.join(' | ')})`).toBeGreaterThanOrEqual(0);
```

**How to run / check**
```powershell
npx tsc --noEmit -p .
node scripts/run-ids.js UAT-FASSBAYAR TC-MU-007,TC-MU-014,TC-TRX-010,TC-COMP-024
```

---

### 2026-12-18 22:55: FassBayar report = 18:18 run, its 26 failures re-run with circles; run-ids runs only the asked IDs

**Why:** Derrick: put the red circles on every failure in the report (circles are drawn only while a test runs, so
the failed tests were re-run), and keep the newest full run. The 18:18 full FassBayar run had gone to
`execution-report-part2` / `test_summary_part2.html` (left-over `REPORT_DIR` / `SUMMARY_FILE` in that terminal).
Then: `run-ids.js` must run only the IDs asked (it also ran TC-TRM-016..020, same loop line as TRM-015/021/029/030).

| File / folder | Change |
|---|---|
| `execution-report-uat-fassbayar/` | Changed: now the 18:18 full run; its 26 failed tests (+5 TRM of the same loop) re-run 22:28-22:45 and merged. Result: 303 cases, 209 pass / 25 fail / 2 blocked / 67 skipped (TC-ADM-028 now pass) |
| `execution-report-uat-fassbayar-backup-1410/` | New: the 14:10 report it replaced (+ the old `test_summary_part2_1818.html` and Playwright's raw 18:18 report), nothing deleted |
| `test_summary.html`, `Downloads/Test_Reports_FassBayar_2026-12-18.zip` (1022 MB) | Rebuilt by `merge-report-parts.js` |
| `scripts/run-ids.js` | Changed: collects the exact titles of the asked IDs and passes them as `RUN_ONLY_TITLES`; notes any other test whose title contains one |
| `playwright.config.ts` | Changed: `RUN_ONLY_TITLES` (JSON list) -> `grep` of those exact titles (by environment: Windows' shell breaks titles with `\|` `&` `"`) |

Not circled: failures where the expected message never appeared (e.g. TC-MU-014 "Please enter valid Contact": nothing on
screen to circle), list / count checks. The card says "No single element to circle".

**Key code**
```js
// run-ids.js
spawnSync('npx', ['playwright', 'test', ...where.values()], { env: { ...baseEnv, REPORT_DIR: PART, SUMMARY_FILE: SUMMARY,
  RUN_ONLY_TITLES: JSON.stringify([...titles]) } });
```

**How to run / check**
```powershell
# clear left-overs first, or a full run goes to part2 again
Remove-Item Env:REPORT_DIR, Env:SUMMARY_FILE -ErrorAction SilentlyContinue
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-TRM-015,TC-TRM-021,TC-TRM-029,TC-TRM-030   # runs 4 tests, not 9
```

---

### 2026-12-18 22:20: Failure screenshots circle the failing element in red

**Why:** Derrick: on the report's failure screenshot, circle the component that failed, so it is obvious which
element on the page made the test case fail.

| File / folder | Change |
|---|---|
| `common/utils/failTargets.ts` | New: wraps `expect`; when `expect(locator)` / `expect.soft(locator)` fails, remembers that locator. Results are not changed |
| `common/fixtures/base.ts` | Changed: exports the wrapped `expect`; `failureScreen` resets the failed elements per test and passes them to the failure card |
| `common/utils/screenMarks.ts` | Changed: `failureCardShot` draws a red ring + "1. THIS FAILED" tag on the element, lists it in an orange "Failing element" box, and shows the circled screen first |

How the element is found:
1. **Element check** (`expect(locator).toHaveValue(...)` etc.): that element, measured with `boundingBox()`.
2. **Value check** (`expect(text).toBe(...)`, no element): the text the portal showed (`"Testing"`, `portal has extra "X"`) is
   looked up on the screen by exact text and ringed, only if it is there 1..3 times (more = ambiguous, nothing circled).
3. Neither (lists, counts, "is missing"): the card says "No single element to circle".

The ring is drawn on the card (a separate tab) over the screenshot, in % of the page: the portal page is never changed.
Page objects that use Playwright's own `expect` (4 files in `aph/`, `fassbayar/pages/`) still get the text fallback only.

**Key code**
```ts
// fixtures/base.ts
const expect = trackFailTargets(playwrightExpect);
// failureScreen -> failureCardShot(page, { ..., targets: takeFailTargets() })
```

**How to run / check** (demo on TC-COMP-004 FassBayar, Authoriser "Testing" circled; own folders, real reports untouched)
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:DEMO='false'; $env:WORKBOOK_SYNC='false'
$env:REPORT_DIR='demo-report'; $env:RESULTS_DIR='demo-results'; $env:SUMMARY_FILE='demo-summary.html'
npx playwright test common/tests/allCompanies/companySummary.spec.ts --grep "Search the sync company by MID"
npm run typecheck
```

---

### 2026-12-18 15:58: TC-ADM-026 All Plan Code search placeholder is "Plan Code" on FassBayar

**Why:** Derrick: the All Plan Code search box placeholder should be "Plan Code", not "xxx". The portal shows "Plan Code";
the sheet's Field Registry (FR-ADM-S08-001) still says "xxx", so TC-ADM-026 failed. APH still shows "xxx", so the
expected placeholder is set per portal (tests never branch on the portal).

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `administrator.planCodeSearchPlaceholder` added to the profile type; APH `'xxx'` (FR-ADM-S12-002), FassBayar `'Plan Code'` |
| `common/tests/administrator/planCodes.spec.ts` | Changed: TC-ADM-026 checks the search box against `PORTAL_PROFILE.administrator.planCodeSearchPlaceholder` instead of a fixed "xxx" |
| `execution-report-uat-fassbayar/` | The 14:10 full run (left in execution-report-part2 by an old REPORT_DIR in the terminal) is now the FassBayar report; TC-ADM-026 re-run and merged: **pass** |

**Key code:**
```ts
const placeholder = PORTAL_PROFILE.administrator.planCodeSearchPlaceholder;
await expect(admin.searchBox).toHaveValue(placeholder);   // FassBayar 'Plan Code', APH 'xxx'
### 2026-12-18 15:52: TC-TRX-013 (TXN-014) opens each status from Transaction Summary

**Why:** Kai Wen 18 Dec: void applies only to Approved sales; Reversed / Voided cannot be voided (expected). TC-TRX-013 failed after the first status (Reversed, correctly no Void Payment Now): the next search ran on the Details page, which has no search box, and timed out.

| File | Change |
|---|---|
| `common/pages/TransactionSummaryPage.ts` | Changed: `openDetailsOf()` goes back to `/transaction/list` when the search box is not on the page |

**Key code:**
```ts
if (!(await this.searchInput.isVisible().catch(() => false))) {
  await this.page.goto('/transaction/list', { waitUntil: 'domcontentloaded' });
}
```

**How to run / check** (UAT changes OFF, so step 3 never voids):
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:ADM_ALLOW_UAT_CHANGES='false'; $env:REPORT_DIR='execution-report-aph-txn014'; $env:RESULTS_DIR='test-results-aph-txn014'; $env:SUMMARY_FILE='test_summary_txn014.html'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/manageTransactions/transactionDetails.spec.ts -g "Void not offered or refused"
```
Checked 15:52 on APH JDK8: step 1 passes (Approved: Void Payment Now shown; Reversed, Settled: not shown). Step 2 fails: the void URL opened directly for the Reversed sale shows Void Payment > Review & Confirm with Submit (not pressed) instead of a refusal. Open finding for the developers.

### 2026-12-18 15:47: TC-TRX-010 (TXN-011) follows the portal: CSV has no Settlement Date column

**Why:** Kai Wen 18 Dec chose option A for TC-APH-BP-TXN-011. The APH CSV export has "Is Settled" but no settlement date column, so the test failed with "expected >= 0, portal showed -1" (the column search, not a portal value).

| File | Change |
|---|---|
| `common/tests/manageTransactions/transactionDetails.spec.ts` | Changed: TC-TRX-010 step 3: with no settlement date column, every "Is Settled" must be Yes / No and the missing column is a finding; with the column, the sheet's rule (Yes only with a settlement date) is still checked. Clear message if "Is Settled" is missing |

**Key code:**
```ts
if (date < 0) {
  const bad = rows.filter((r) => !/^(y(es)?|no?)$/i.test(r[settled] ?? ''))
  test.info().annotations.push({ type: 'finding', description: `The CSV has no Settlement Date column ...` });
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-ADM-026
```

### 2026-12-18 11:35: TC-COMP-010 follows Hazirah's Card Scheme rule; TC-COMP-042 failure picture shows the wrong option

**Why:** Hazirah's Card Scheme fix (deployed 18 Dec 2026): Company Details shows the saved scheme, "-" when none is saved
but the MID needs one, and hides the row when the MID needs none. TPA MID 800019000000001 now has no Card Scheme row,
so TC-COMP-010 reported "Card Scheme :" as missing. Also: the TC-COMP-042 report only described the MCC "?" in text;
the failure picture now shows the field with the wrong option picked.

| File | Change |
|---|---|
| `common/tests/allCompanies/companyDetails.spec.ts` | Changed: "Card Scheme :" is not a required MID label; when shown it must have a value (not blank); hidden = finding |
| `common/utils/fieldRegistry.ts` | Changed: an options mismatch also returns the `<select>` id and the portal's option that differs |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: for each options mismatch, picks that option on screen (not submitted), outlines the field and attaches a FAILED picture |

**Key code**
```ts
const midLabels = [...DETAILS_MID_LABELS, ...rules.detailsMidLabels].filter((l) => l !== 'Card Scheme :');
if (block.includes('Card Scheme :')) expect.soft(scheme, '... needs a value or "-" (not blank)').not.toBe('');
```

**How to run / check**
```
$env:ENV_NAME='UAT-FASSBAYAR'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/allCompanies/companyDetails.spec.ts:91
npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts:271
```
18 Dec 2026: TC-COMP-010 no longer fails on Card Scheme; still fails on "Enable Bypass Confirm Void" and the
"Aeon Payment Hub" option (not in the sheet). MCC option 1520 reads "General Contractors ? Residential" (U+003F).

### 2026-12-18 11:06: TC-TRX-005 reads every line of "You are currently viewing" (MID and Mobile User ID)

**Why:** Hazirah's TC-TRX-005 fix (deployed 18 Dec 2026): the mobile user transaction view now shows two lines,
"MID: 800019000000001" and "Mobile User ID: fptest96". The test read only the first line and failed.

| File | Change |
|---|---|
| `common/pages/TransactionSummaryPage.ts` | Changed: `viewingText()` returns every "Label: value" line of the box, joined with " \| " |

**Key code**
```ts
for (let k = i + 2; k < leaves.length && /^[A-Za-z][\w ().\/-]*:\s*\S/.test(leaves[k]); k++) lines.push(leaves[k]);
return lines.filter(Boolean).join(' | ');
```

**How to run / check**
```
$env:ENV_NAME='UAT-FASSBAYAR'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/manageTransactions/transactionSummary.spec.ts:194
```
18 Dec 2026: passed, viewing "MID: 800019000000001 | Mobile User ID: fptest96".

### 2026-12-18 01:33: Search tests follow the developers' search standard (17 Dec 2026), name-part search, re-run tests by ID

**Why:** Derrick (18 Dec 2026): the search tests should act as Hazirah's "UAT Fassbayar Test Failure Cross-Check", section
"Search standard (17 Dec 2026)": % and _ are plain text, a blank search gives "No record found". Also search each name
by its parts (first, middle, last word; first + middle; middle + last). Re-run only the failed tests from the terminal,
without wiping the rest of today's report.

| File | Change |
|---|---|
| `common/utils/searchStandard.ts` | Changed: `nameParts()`; SR-02 name parts; SR-06 % _ * ? [ = plain text ("No record found", or only rows that contain it); SR-07 blank = "No record found" |
| `common/utils/searchStandardListing.ts` | Changed: SR-02 name parts per attribute; SR-06 % _ * ? [ = "No record found" or only rows that contain the text (Hazirah's rule, 18 Dec); SR-07 "No record found", label not searched |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | Changed: TC-TRM-037 % _ [ in the search / filter boxes = plain text |
| `common/tests/manageReaders/fasstap.spec.ts` | Changed: TC-FTP-006 % _ = plain text |
| `common/tests/allCompanies/searchStandard.spec.ts`, `settlementValidation.spec.ts` | Changed (18 Dec): SR-06 reads only the result rows (TC-COMP-096 rows with a Link drop-down, not the header; TC-CS-020 each company row; TC-FTP-006 the Fasstap rows), so records that really contain `_` pass |
| `scripts/run-ids.js` | New (local only): run only the given test IDs into part2, merge into the portal report, zip |
| `scripts/merge-report-parts.js` | Changed (local only): summary and zip of the merged portal only (`Test_Reports_FassBayar_<date>.zip`) |
| `scripts/package-reports.js` | Changed (local only): `PACKAGE_NAME` sets the zip name |

**Key code**
```ts
// searchStandard.ts
export function nameParts(value: string): [string, string][]   // first word, last word, middle word(s), first + middle, middle + last
await run('SR-06 % alone', '%', 'none', 'plain text');
await run('SR-07 blank', '', 'none', "the box's label is not searched");
```

**How to run / check** (new terminal):
```
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'
node scripts/run-ids.js UAT-FASSBAYAR TC-ADM-032,TC-COMP-083,TC-COMP-095,TC-CS-020,TC-FTP-006,TC-TRM-037,TC-TRM-038
```
Until the bank console build with the new search standard is on UAT, SR-06 / SR-07 still fail (the portal treats % as
a wildcard and lists every record for a blank search).

### 2026-12-17 11:30: SKIP_TESTS: leave chosen tests out of one run (the 15-minute session-timeout tests)

**Why**: Derrick: skip the timeout test cases in the FassBayar run, they take a long time. TC-AUTH-011 (29 min) and TC-AUTH-010 (16 min) wait out the 15-minute idle timeout: about 45 of the run's 183 minutes; both fail on the logout defect (Hazirah's defect 1).

| File / folder | Change | What |
|---|---|---|
| `common/fixtures/base.ts` | Changed | auto fixture `skipListedTests`: a test whose ID is in `SKIP_TESTS` (comma separated) is skipped before it starts, reason "Not run this time: left out of this run with SKIP_TESTS (<id>)" |

**Key code**:
```ts
const skip = (process.env.SKIP_TESTS ?? '').split(/[\s,;]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
if (id && skip.includes(id.toUpperCase())) testInfo.skip(true, `Not run this time: left out of this run with SKIP_TESTS (${id})`);
```

**How to run / check**:
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'; $env:SKIP_TESTS='TC-AUTH-010,TC-AUTH-011'; npm run test:fassbayar
Remove-Item Env:SKIP_TESTS   # before a full run in the same terminal
```

### 2026-12-17 09:40: TC-COMP-089 (CMP-100, re-activated parent: payments succeed again) also an APH case, listed as human action

**Why**: Derrick: TC-APH-BP-CMP-100 is part of the APH test cases; it needs a payment device, so it is shown in every run as human action and never run; under the company module.

| File / folder | Change | What |
|---|---|---|
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed | TC-COMP-089 moved here (group renamed "Parent company - payments on a device (HAR)", module All Companies), shared: skipped with "Human action required" on every portal whose sheet links it; names the suspend test parent and its linked companies when known |
| `common/tests/allCompanies/companyLogo.spec.ts` | Changed | TC-COMP-089 removed (it was in the logo group) |
| `common/testdata/sheetTests.ts` | Changed | UAT-APH list gains TC-COMP-089 |
| `report-notes/uat-aph/sheet_links.json` (local only) | Changed | TC-COMP-089 -> TC-APH-BP-CMP-100, row 102 |
| `execution-report-uat-aph` | Changed | TC-COMP-089 merged in (skipped, Human Action table): 280 results |
| SharePoint APH workbook | Changed | row 102 TC-APH-BP-CMP-100: Automation ID = TC-COMP-089 only (Status stays N/A, a QA decision). A wider sync was started by mistake and stopped; the 5 rows it had changed (AUTH-006..009, AUTH-014: Blocked -> N/A) were put back; checked after: the sheet differs from before only in that cell |
| SharePoint APH workbook | Changed | Derrick: HAR (human action required) = N/A, not Blocked. 33 rows Blocked -> N/A (AUTH-006..009, 014..017; CMP-047..050, 054, 065, 069..071, 093, 096, 099; MU-006, 018..021, 024; RDR-005, 011, 014; TXN-013, 015; ADM-017, 018), Status + Actual Result only; the 7 Blocked rows that are not HAR (CMP-027, 058, 073..075, 105, TXN-010) left as they are; checked after: only those 66 cells changed (169 Pass / 59 Fail / 37 N/A / 7 Blocked) |

**Key code**:
```ts
test.skip(!linked.has('TC-COMP-089'), `Applicable for the other portal only: ...`);
humanAction(`card sale and QR sale on a TD-19 device after the parent is re-activated; both must succeed ...`);
```

**How to run / check**:
```
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "Re-activated parent company"
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-txn011'; $env:RESULTS_DIR='test-results-aph-txn011'; $env:SUMMARY_FILE='test_summary_txn011.html'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/manageTransactions/transactionDetails.spec.ts -g "Export CSV of today's transactions"
```
Checked 15:47 on APH JDK8: pass, finding "no Settlement Date column; 0 Yes, 6 No".

### 2026-12-18 15:37: TC-COMP-024 (CMP-040) step 4 follows the portal: rejected with no message

**Why:** Kai Wen 18 Dec: TC-APH-BP-CMP-040 should follow the portal. A .js without the required method > Submit keeps the form (Review & Confirm does not open, nothing saved) but the portal shows no message; that is expected. Before, step 4 failed on "portal showed nothing".

| File | Change |
|---|---|
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: TC-COMP-024 step 4 passes when Submit is rejected (`submitExpectingRejection()` still fails if Review & Confirm opens); a message is optional and recorded as info |

**Key code:**
```ts
await form.submitExpectingRejection();   // fails if Review & Confirm opens
test.info().annotations.push({ type: 'info', description: `Step 4: ... ${shown ? `the portal shows "${shown}"` : 'the portal shows no message (expected, follows the portal)'}` });
```

**How to run / check:**
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-cmp040'; $env:RESULTS_DIR='test-results-aph-cmp040'; $env:SUMMARY_FILE='test_summary_cmp040.html'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts -g "Content Validator \(.js\) upload accepts only"
```
Checked 15:37 on APH JDK8: steps 1-4 pass; the test ends Skipped (human action) because step 5 needs the TD-15 valid .js (`common/testdata/contentValidator/valid.js`), not in the project.

### 2026-12-18 14:26: Merge Derrick 170ee08 (Hazirah's 18 Dec deploy: TRX-005, COMP-010, COMP-042)

**Why:** Kai Wen asked to merge Derrick's latest push (ss-derrick/BCP-project-progress-automation 170ee08, 18 Dec 14:21). Tests follow the fixes Hazirah deployed on 18 Dec.

| File | Change |
|---|---|
| `common/pages/TransactionSummaryPage.ts` | Changed: `viewingText()` reads every "Label: value" line of "You are currently viewing" (MID + new Mobile User ID line), joined with " \| " (TC-TRX-005) |
| `common/tests/allCompanies/companyDetails.spec.ts` | Changed: "Card Scheme :" may be hidden when the MID needs no card scheme (finding); when shown it needs a value or "-" (TC-COMP-010) |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: an option list that differs from the sheet picks the portal's differing option on screen (not saved) and attaches a FAILED picture of the field (TC-COMP-042) |
| `common/utils/fieldRegistry.ts` | Changed: `RegistryCheck` carries `elementId` / `showOption` for that picture |

Taken: all of Derrick's code in 170ee08. Not taken: his CHANGELOG and `reports/`. Structure unchanged (no portal branching).

**Key code:**
```ts
for (let k = i + 2; k < leaves.length && /^[A-Za-z][\w ().\/-]*:\s*\S/.test(leaves[k]); k++) lines.push(leaves[k]);
const midLabels = [...DETAILS_MID_LABELS, ...rules.detailsMidLabels].filter((l) => l !== 'Card Scheme :');
```

**How to run / check:**
```powershell
npx tsc --noEmit -p .
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-170ee08'; $env:RESULTS_DIR='test-results-aph-170ee08'; $env:SUMMARY_FILE='test_summary_170ee08.html'; $env:WORKBOOK_SYNC='false'
npx playwright test -g "Add a Company form shows every section|Company Details shows every section, label|Company and mobile user views list only"
```
Checked: tsc clean; APH 320 / Fassbayar 322 tests listed.

### 2026-12-18 11:18: Search cases CMP-118 / 120 / 121 / MU-031 follow the portal (empty search = "No record found"; Link Companies hidden on APH)

**Why:** the user reviewed the 4 failed search cases of the 10:55 run: CMP-118 (TC-COMP-094) and CMP-121 (TC-COMP-097) searched a single space (the middle character of "onn parent company"): an empty search, so "No record found. Please try again" is right and no record is expected. CMP-121 and MU-031 (TC-MU-031): a blank search answering "No record found" is expected (the portal sends the box's label, noted only). CMP-120 (TC-COMP-096): Link Companies is hidden on APH (not in the Quicklinks; a parent is never listed): skip.

| File / folder | Change |
|---|---|
| `common/utils/searchStandardListing.ts` | SR-02 "n characters from the middle": a part that is only spaces expects "No record found" (empty search) instead of the record. New option `labelSentOk`: SR-07 passes on "No record found" even when the portal sends the box's label; the label is added as a finding |
| `common/tests/allCompanies/searchStandard.spec.ts` | TC-COMP-097 passes `labelSentOk: true`; TC-COMP-096 skipped when `companyScreens.linkCompaniesHidden` |
| `common/tests/manageMobileUsers/mobileUserSearch.spec.ts` | TC-MU-031 passes `labelSentOk: true` |
| `portals.config.ts` | `CompanyScreenRules.linkCompaniesHidden`: APH `true`, Fassbayar `false` (unchanged behaviour there) |

Rerun APH JDK8 11:15 (`execution-report-aph-search3`): TC-COMP-094 pass, TC-COMP-097 pass (finding: label sent), TC-COMP-096 skipped (hidden). TC-MU-031 first hit an APH outage (`ERR_CONNECTION_REFUSED` 11:17-11:30); dry run 11:31 (same folder): TC-COMP-094 pass, TC-COMP-096 skipped, TC-COMP-097 pass, TC-MU-031 pass (finding: label sent).

**Key code**
```ts
if (!q.trim()) await expectNone('SR-02', `${attr}: ${n} character(s) from the middle = only spaces (an empty search: "No record found")`, q);
ok: !blank.error && blank.noRecord && (opts.labelSentOk || !searchedText.trim()),
test.skip(PORTAL_PROFILE.companyScreens.linkCompaniesHidden, `Not run: Link Companies is hidden on ${PORTAL_PROFILE.name} ...`);
```

**How to run / check** (read-only)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-search3'; $env:RESULTS_DIR='test-results-aph-search3'; $env:SUMMARY_FILE='test_summary_search3.html'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/allCompanies/searchStandard.spec.ts common/tests/manageMobileUsers/mobileUserSearch.spec.ts -g "Company Summary\): search|Company Link – company search|Switch Company \(search|Add a Mobile User – company search"
```

### 2026-12-18 10:45: Merge Derrick 2364ab5: SR-06 plain text also passes when every row contains the text (Hazirah's rule)

**Why:** the user asked to merge Derrick's newest push (2364ab5, 18 Dec 10:40; the monorepo PR #2 link given is Cherlynn's 7 Dec reports PR, already merged, nothing from Derrick there).

| File / folder | Change |
|---|---|
| `common/utils/searchStandard.ts`, `common/utils/searchStandardListing.ts` | SR-06 `%` `_` `*` `?` `[` pass on "No record found" OR when every result row really contains the text (e.g. `_` lists user IDs with an underscore); rows without it = searched as a wildcard |
| `common/tests/allCompanies/searchStandard.spec.ts` | TC-COMP-096 reads only result rows with a Link drop-down (`tr:has(select)`), not the header |
| `common/tests/manageCreditSettlements/settlementValidation.spec.ts` | TC-CS-020 gives each company row's text |
| `common/tests/manageMobileUsers/terminalActions.spec.ts`, `common/tests/manageReaders/fasstap.spec.ts` | TC-TRM-037 / TC-FTP-006: same rule in the search and filter boxes |

Derrick's CHANGELOG not taken. `tsc` clean; APH 320 / Fassbayar 322 tests; structure unchanged.

**Key code**
```ts
const ok = !r.errorPage && (expected === 'record' ? r.hasRecord : none || contain);
```

**How to run / check** (read-only)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-search2'; $env:RESULTS_DIR='test-results-aph-search2'; $env:SUMMARY_FILE='test_summary_search2.html'; $env:WORKBOOK_SYNC='false'
npx playwright test -g "search behaviour"
```

### 2026-12-18 10:06: Merge Derrick d2244e9: Search Standard of 17 Dec (dev), name-part search, SKIP_TESTS; our blankShows change dropped

**Why:** the user asked to merge Derrick's latest GitHub `main` (d2244e9, 18 Dec). It overlaps our uncommitted SR-07 change of 17 Dec (entries 11:17 and 15:03); the user chose Derrick's rules (the developers' "Search standard (17 Dec 2026)") for both portals. Those two 17 Dec entries are superseded: their `blankShows` option and its 14 call sites were never committed and are now removed.

| File / folder | Change |
|---|---|
| `common/utils/searchStandard.ts`, `common/utils/searchStandardListing.ts` | Taken whole from d2244e9: SR-06 `%` `_` `*` `?` `[` are plain text ("No record found"); SR-07 blank search = "No record found" and the box's label must not be sent as the search text; SR-02 also searches name parts (`nameParts`) |
| `common/tests/manageMobileUsers/terminalActions.spec.ts`, `common/tests/manageReaders/fasstap.spec.ts` | Taken from d2244e9: TC-TRM-037 / TC-FTP-006 `%` and `_` in the search / filter boxes are plain text |
| `common/fixtures/base.ts` | d2244e9 hunk only: `SKIP_TESTS` leaves chosen test IDs out of one run. Our direct `sheetExpected` import kept |
| 9 search spec files (TC-ADM-031/032/033, TC-COMP-094..097, TC-MU-030/031, TC-RDR-017, TC-TRM-038, TC-FTP-007, TC-CS-019/020) | Back to the committed version (our uncommitted `blankShows` edits removed) |

Kept: our TC-MU-007 / 014 contact change (18 Dec 09:40). Left out as before: Derrick's removal of the report / workbook-sync files and their workarounds, his `reports/` folder and CHANGELOG. Structure check clean (only drift #1), `tsc` clean, APH 320 / Fassbayar 322 tests.

Note for APH (17 Dec evidence): a blank search sends the box's label as the search text (e.g. `/admin/search?search=User+ID`) and `%` is a wildcard (Audit Trail 176,405 records), so the APH search tests are expected to fail SR-06 / SR-07 until the developers' fix reaches APH. The 17 Dec report's "Passed after debug" remark on TC-ADM-031 was made under the old rule.

**Key code**
```ts
await add({ rule: 'SR-07', what: 'blank search (click Search): "No record found"', ok: !blank.error && blank.noRecord && !searchedText.trim(), ... });
$env:SKIP_TESTS='TC-AUTH-010,TC-AUTH-011'   # leave these out of one run
```

**How to run / check** (read-only: only searches)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-search'; $env:RESULTS_DIR='test-results-aph-search'; $env:SUMMARY_FILE='test_summary_search.html'; $env:WORKBOOK_SYNC='false'
npx playwright test -g "search behaviour"
```

### 2026-12-18 09:40: Mobile user Contact No. accepts 7 or more digits (TC-MU-007, TC-MU-014)

**Why:** the user asked for the phone number check to be "7 digits or more", not "exactly 8" (QA Lead 19 Nov). On APH the portal accepts 7 and 8 digits (regex_contact_body 7-8, box max 8); TC-MU-007 and TC-MU-014 failed on 17 Dec only because they expected 7 digits to be rejected. Same rule as the company tests (TC-COMP-022, TC-COMP-511).

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | TC-MU-007 (Add a Mobile User) and TC-MU-014 (Edit): 7 digits accepted; 6 digits judged by the portal's own `form.contactBody` from `portals.config.ts` (APH: rejected; Fassbayar 0-12: accepted); 8 accepted and 9 cut to 8 unchanged. TC-MU-014 title now "contact 7 or more digits" |

Excel rows TC-APH-BP-MU-007 (row 130) and MU-014 (row 136) still say 8 digits: to amend in the workbook.

**Key code**
```ts
const SIX_DIGITS_OK = PORTAL_PROFILE.form.contactBody.test('123456');
expect.soft((await run('Contact 7 digits', { body: digits(7) })).contactError, 'contact 7 digits accepted').toBeUndefined();
```

**How to run / check** (Submit to Review & Confirm only, then Back: nothing saved)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-contact'; $env:RESULTS_DIR='test-results-aph-contact'; $env:SUMMARY_FILE='test_summary_contact.html'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/manageMobileUsers/mobileUsers.spec.ts -g "Registration validation messages|Edit validation: name max 20"
```

### 2026-12-17 15:03: Every Search Standard SR-07 follows the portal: blank search shows "No record found. Please try again"

**Why:** after the TC-ADM-031 fix (11:17) the user asked to change the same check on every module. On a blank search every Search Standard screen answers "No record found. Please try again" on both APH UATs (JDK8 17 Dec, JDK21 16 Dec runs: SR-07 failed with "expected every record" on all 11 other tests; screenshots show the message).

| File / folder | Change |
|---|---|
| `common/tests/administrator/logs.spec.ts` | TC-ADM-032 Audit Trail: `blankShows` |
| `common/tests/administrator/planCodes.spec.ts` | TC-ADM-033 All Plan Code: `blankShows` |
| `common/tests/allCompanies/searchStandard.spec.ts` | TC-COMP-094 All Companies, 095 Parent Companies, 096 Link Companies, 097 Switch Company: `blankShows` |
| `common/tests/manageMobileUsers/mobileUserSearch.spec.ts` | TC-MU-030 Mobile User Summary, TC-MU-031 Add a Mobile User company search: `blankShows` |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | TC-TRM-038 All Terminals: `blankShows` |
| `common/tests/manageReaders/readers.spec.ts` | TC-RDR-017 Reader Summary: `blankShows` |
| `common/utils/searchStandard.ts` | Changed (added only): the same optional `blankShows` for `runSearchStandard()` (the second Search Standard helper) |
| `common/tests/manageCreditSettlements/settlementValidation.spec.ts` | TC-CS-019 Batch No., TC-CS-020 Schedule Force Settlement company search: `blankShows` (both show the message; CS-020 failed only on SR-07) |
| `common/tests/manageReaders/fasstap.spec.ts` | TC-FTP-007 FassTap (Fassbayar only, not seen on the portal yet): `blankShows`, same as the others |

TC-TRX-016 (All Transactions) left as it is: its blank search answers "Archive data can only be viewed between 22:00 and 06:00", not this message. SR-01 .. SR-06 unchanged. Fassbayar not checked yet (its last run, 11 Dec, timed out at login).

**Key code**
```ts
await report(page, l, await runStandard(page, l, record, [['User ID', record]], { defaultTotal, blankShows: 'No record found. Please try again' }));
```

**How to run / check** (read-only: only searches)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-search'; $env:RESULTS_DIR='test-results-aph-search'; $env:WORKBOOK_SYNC='false'
npx playwright test -g "search behaviour"
```

### 2026-12-17 11:17: TC-ADM-031 SR-07 follows the portal: blank search shows "No record found. Please try again"

**Why:** the user asked for TC-ADM-031's blank-search check to follow the portal. On All Users (Manage Bank Users) a blank search answers "No record found. Please try again" on both APH UATs (JDK8 17 Dec, JDK21 16 Dec), so SR-07 failed with "expected every record (138)".

| File / folder | Change |
|---|---|
| `common/utils/searchStandardListing.ts` | Changed (added only): optional `blankShows` for `runStandard()`. Given = SR-07 expects that message on the screen; not given = every record, as before (the other 11 search tests are unchanged) |
| `common/tests/administrator/bankUsers.spec.ts` | Changed: TC-ADM-031 passes `blankShows: 'No record found. Please try again'` |

**Key code**
```ts
await report(page, l, await runStandard(page, l, record, [['User ID', record]], { defaultTotal, blankShows: 'No record found. Please try again' }));
```

**How to run / check** (read-only: only searches)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:REPORT_DIR='execution-report-aph-adm031'; $env:RESULTS_DIR='test-results-aph-adm031'; $env:WORKBOOK_SYNC='false'
npx playwright test common/tests/administrator/bankUsers.spec.ts -g "All Users \(Manage Bank Users\): search behaviour"
```

### 2026-12-17 09:02: Merge Derrick 3ca931d + f153369: TC-COMP-089 (CMP-100) also an APH human-action case, drop-down / Settle Credit / logo test fixes

**Why:** the user asked to merge Derrick's latest GitHub `main` (f153369, 17 Dec; with 3ca931d and his merge 40c8440 of our f5fc4e6) for the N/A case changes, keeping our structure.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (f153369): TC-COMP-089 "Re-activated parent company: linked companies' payments succeed again" moved here (group "payments on a device (HAR)"); human action on both portals, never run |
| `common/tests/allCompanies/companyLogo.spec.ts` | Changed: TC-COMP-089 removed from here (f153369); "in view" respects the sliding step panes, TC-COMP-087 (3ca931d) |
| `common/testdata/sheetTests.ts` | Changed (f153369): APH sheet list gains TC-COMP-089 |
| `report-notes/uat-aph/sheet_links.json` | Changed (ours, local only): TC-COMP-089 -> TC-APH-BP-CMP-100, row 102 (checked in the synced workbook; its Automation ID cell is still empty) |
| `common/pages/AddCompanyFormPage.ts`, `common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts` | Changed (3ca931d): `closeOpenLists()` closes every open drop-down before the next MID row / Pre Auth / NDPS fields (TC-COMP-009 / 014 / 501 / 508 / 509 / 091 / 092) |
| `common/pages/CreditSettlementPage.ts`, `common/tests/manageCreditSettlements/settlementActions.spec.ts` | Changed (3ca931d): TC-CS-010 reads the real "Settle Credit" link (not the pop-up of the same name; our 16 Dec P1 failure "href empty"), records "Settle Again", picks a Pending batch that offers Settle Credit |
| `explore/scan/midSettings.scan.ts`, `parentChildren.scan.ts`, `settleCreditLinks.scan.ts` | New (3ca931d): read-only scans |

Left out as before: his removal of the report / workbook-sync files (`common/reporters/executionReport.ts`, `tools/`, `scripts/workbook-sync.js`, `package-reports.js`, `sheet_links.json`, `sheetExpected.ts`, `docs/workbook-sync.md`) and the matching workarounds in `.gitignore`, `.env.example`, `README.md`, `package.json` (`workbook:excel-login`), `playwright.config.ts`, `base.ts`, `fieldRegistry.ts`, `receiptRegistry.ts`; his `reports/` folder and CHANGELOG; `ReinstateFormPage.ts` (comment only). Structure check: clean (only drift #1), `tsc` clean, TC-COMP-089 listed once on each portal (APH 320 / Fassbayar 322 tests).

**Key code**
```ts
// parentCompany.spec.ts
test.skip(!linked.has('TC-COMP-089'), `Applicable for the other portal only ...`);
humanAction(`card sale and QR sale on a TD-19 device after the parent is re-activated ...`);
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --list --reporter=list -g "Re-activated parent"
```


### 2026-12-16 17:10: Copied to the team monorepo softspace-my/qa-automation (branch + PR #4)

**Why:** the user asked to put the TRYOUTII code into the team monorepo under `domains/mpos/shared/portal/system_portal`, without changing our structure.

| File / folder | Change |
|---|---|
| (this repo) | Nothing changed. Commit `f5fc4e6` copied as a fresh copy (no history) |
| monorepo `domains/mpos/shared/portal/system_portal/aph_fassbayar/` | New: 252 files, byte-identical to `f5fc4e6` (same `common/` / `aph/` / `fassbayar/` structure). Left out: `.github/`, `explore/scan/results/`, git-ignored files |
| monorepo `README.md`, `docs/migration-notes.md` | Changed: components row, run steps, migration entry |

Branch `mpos/system-portal-aph-fassbayar` (commit `9753e10`), PR https://github.com/softspace-my/qa-automation/pull/4 to `main` (not merged; review by the manager). Baiduri `system_portal` files untouched.

**Key code**
```powershell
git archive f5fc4e6 -- . ':!.github' ':!explore/scan/results' | tar -x -C <monorepo>/domains/mpos/shared/portal/system_portal/aph_fassbayar
```

**How to run / check**
```powershell
cd domains/mpos/shared/portal/system_portal/aph_fassbayar   # in the monorepo
npm ci; npx playwright test

```

### 2026-12-16 16:35: FassBayar report and workbook updated with the re-run of the fixed tests

**Why**: Derrick: update the FassBayar test execution report after the re-run, update the workbook for the statuses that changed, and compile the remarks for Hazirah / the QA lead.

| File / folder | Change | What |
|---|---|---|
| `execution-report-fb-rerun` | New (local) | re-run of the 10 fixed tests: 9 pass, TC-CS-010 skipped (human action) |
| `execution-report-uat-fassbayar` | Changed | merged (`scripts/merge-report-parts.js`): 303 results, 181 pass / 55 fail / 65 skipped / 2 blocked (was 173 / 65 / 64 / 2) |
| `test_summary.html`, `test_summary_fassbayar.html`, Downloads zips | Changed | rebuilt; `Test_Reports_FassBayar_2026-12-16.zip` (FassBayar only) |
| SharePoint FassBayar workbook | Changed | 10 rows: CMP-009 / 012 / 013 / 028 / 029 / 030 / 076 / 089 / 101 Fail -> Pass, STL-004 Fail -> N/A; checked after on a fresh download: 276 rows match (171 Pass / 56 Fail / 47 N/A / 2 Blocked) |
| Claude doc "FassBayar UAT: QA Response to the Failure Cross-Check (16 Dec 2026)" | New | the remarks for Hazirah and the QA lead |

**Key code**: none (existing tools).

**How to run / check**:
```
node scripts/merge-report-parts.js UAT-FASSBAYAR execution-report-fb-rerun
```

### 2026-12-16 16:12: Merge Derrick fbf9534 + 088fea2: Test Summary boxes (Failed / Skipped / Blocked / Not run), failure card shows the last screen before the failure

**Why:** the user asked to merge Derrick's 15 Dec pushes to `common/` (repo ss-derrick/BCP-project-progress-automation, commits fbf9534 and 088fea2). Reviewed against the structure rules first: shared code only, no portal branching.

| File / folder | Change |
|---|---|
| `common/reporters/summaryReport.ts` | Changed: taken whole from 088fea2. "Not passed" = failed only (QA Lead 15 Dec); new boxes Skipped, Blocked (environment), Not run; pass rate = passed / (passed + failed); per-portal "Not run" list (test scripts with no result, and why); honours `SUMMARY_FOLDERS` (used by `run-all.js --parallel`) |
| `common/utils/screenMarks.ts` | Changed: taken whole from fbf9534. Failure card shows "1. Last screen before the failure" first, then the screen when it was recorded |
| `common/fixtures/base.ts` | Changed: adds `lastShot()` and passes it as `before` to the failure card. Kept TRYOUTII's direct `sheetExpected` import (Derrick's optional `require` is only for his repo, where that file is not committed) |
| `common/pages/ReinstateFormPage.ts`, `common/tests/allCompanies/companyStatusForms.spec.ts` | Not taken: same TC-COMP-037 behaviour as our 15 Dec 14:49 entry, comments only differ |

**Key code**
```ts
// summaryReport.ts: pass rate of what was checked
const checked = s.passed + failedCount;
// base.ts: the failure card gets the screen where the check was made
automationId, where: where(), checks, sheet, before: lastShot()
```

**How to run / check**
```powershell
npm run report:summary   # rebuilds test_summary.html from the report folders (no portal access)
```


### 2026-12-16 16:10: Script fixes from Hazirah's FassBayar failure cross-check (drop-down lists, Settle Credit link, logo step)

**Why**: Hazirah (developer) cross-checked the 65 FassBayar failures of 16 Dec ("UAT Fassbayar Test Failure Cross-Check"); she fixes the real defects, Derrick looks into the rest. Her "Test script" group (9 tests) checked and fixed; environment items checked.

| File / folder | Change | What |
|---|---|---|
| `common/pages/AddCompanyFormPage.ts` | Changed | new `closeOpenLists()`: a list counts as open when a list item is really on top on the screen (a list showed WITHOUT the `chosen-with-drop` class, so the old check never fired); always closes once (click on the header corner, blur, `chosen:close`, Escape). Called after each card scheme and before each extra MID row. TC-COMP-009 / 014 / 501 / 508 / 509 / 091 / 092 |
| `common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts` | Changed | its own close helper now uses the form's `closeOpenLists()` |
| `common/tests/allCompanies/companyLogo.spec.ts` | Changed | `inView` also requires the element inside every clipping box: the Review pane of the sliding steps counted as "in view" while the page stayed on the Company step (TC-COMP-087; the portal was right) |
| `common/pages/CreditSettlementPage.ts` | Changed | `settleCreditLink`: the visible `<a>` labelled exactly "Settle Credit" (not the pop-up title); `settleAgainLink` ("Settle Again" on Unsuccessful batches, a retry); `openFirstBatchOfferingSettle()`: first Pending batch that offers it (000059 does not) |
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | Changed | step 1 uses a Pending batch that offers Settle Credit; "Settle Again" recorded in the findings, not failed (TC-CS-010) |
| `explore/scan/settleCreditLinks.scan.ts`, `explore/scan/midSettings.scan.ts` | New | read-only checks: Settle Credit links per batch status; a MID's settings (TC-TRM-030: MID 261210121533133 = TPA, CashOut, PreAuth, no Retail, no QR) |

Re-runs on FassBayar UAT (separate folder, report not replaced, no sync): COMP-009, 014, 501, 508, 509, 091, 092, 087, 077 pass; CS-010 skipped (human action: step 2 settles a batch named in .env), steps 1 and 3 pass.

**Key code**:
```ts
const shown = () => this.page.locator('#step1 .chosen-container li.active-result').evaluateAll((items) => items.filter((li) => {
  const r = li.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !!top && (top === li || li.contains(top));
}).length);
```

**How to run / check**:
```
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/allCompanies/addCompany.spec.ts common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts
$env:ENV_NAME='UAT-FASSBAYAR'; $env:SCAN_MID='261210121533133'; npx playwright test --config explore/scan/scan.config.ts midSettings
```


### 2026-12-16 15:08: Add a Company waits for the card scheme reply, not 'networkidle' (JDK21 antivirus long-poll)

**Why:** on APH JDK21 (`uat-aph-mpos.fasspay.net:8090`) 30 of 32 Add a Company tests failed with "Service Provider X loads its card schemes / payment types". A read-only probe showed the portal loads the card schemes and payment types the same as JDK8, but the page never reaches `networkidle`: Kaspersky web scanning injects a long-poll to `kaspersky-labs.com` on the domain name (not on the JDK8 IP `10.0.1.30`). Each retry sat in the idle wait until the 60 s limit. The user picked the code fix over an antivirus exclusion.

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | Changed: `selectHost()` waits for the `/company/getCardSchemeSelection` reply (max 10 s) instead of `networkidle`; `submitExpectingRejection()` caps its `networkidle` wait at 3 s |

**Key code**
```ts
const schemesLoaded = this.page
  .waitForResponse((r) => r.url().includes('/company/getCardSchemeSelection'), { timeout: 10_000 })
  .catch(() => {});
await provider.selectOption(host.code);
await schemesLoaded;
```

**How to run / check** (JDK21; type the password yourself)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; $env:WORKBOOK_SYNC='false'; $env:BASE_URL='https://uat-aph-mpos.fasspay.net:8090'; $env:APP_USERNAME='<username>'; $env:APP_PASSWORD='<JDK21 password>'; $env:REPORT_DIR='execution-report-aph-jdk21-addcompany'; $env:RESULTS_DIR='test-results-aph-jdk21-addcompany'; npx playwright test common/tests/allCompanies/addCompany
```


### 2026-12-16 13:40: Workbook sync writes skipped tests as N/A; 16 Dec FassBayar report moved into place, old backups deleted

**Why**: Derrick: "anything skipped should be considered as N/A" in the workbook; sync the 16 Dec FassBayar run; "delete all the old folder, save today's report". Also the 6 FassBayar parent cases got test data from Cher Lynn (Master Auto Parent - Edit / HQ Auto Parent - Edit), but the Parent Company search gives "An error has occurred" (/issue/generalError) on FassBayar UAT, so they can't run yet.

| File / folder | Change | What |
|---|---|---|
| `tools/workbook-results/update_workbook.py` (local only) | Changed | `case_status`: Fail > Blocked (environment only) > **N/A (any skipped)** > Pass; result text "skipped, N/A (not executed)"; `qa_decision()`: an N/A this tool wrote (ledger Status N/A) is replaced by later results, any other N/A / Retired is still a QA decision and kept |
| `scripts/workbook-sync.js` (local only) | Changed | dry-run count also counts N/A rows |
| `explore/scan/parentChildren.scan.ts` | New | read-only: a parent's row, Quicklinks and linked companies (Unlink list); found the FassBayar parent search error |
| `execution-report-uat-fassbayar` | Changed | 16 Dec run (09:42-12:46, 304 results: 173 pass / 65 fail / 64 skipped / 2 blocked) moved in from `execution-report-part2` (old REPORT_DIR in the terminal); report, `test_summary.html` (APH + FassBayar) and `Downloads/Test_Reports_2026-12-16.zip` rebuilt |
| `execution-report-uat-fassbayar-*-backup*`, `test_summary_part2.html` | Removed | old 14 / 15 Dec backups (7.7 GB) |
| SharePoint FassBayar workbook | Changed | 276 rows: Pass 162 / Fail 66 / N/A 46 / Blocked 2 (CMP-073 / 074, environment); written 13:33-14:54 MYT (row 266 date re-written once), checked after: fresh SharePoint download, all 276 rows match |

**Key code**:
```python
def case_status(statuses):
    if "fail" in statuses: return "Fail"
    if "blocked-env" in statuses: return "Blocked"
    if "skipped" in statuses: return "N/A"     # Derrick 16 Dec 2026
    return "Pass"
```

**How to run / check**: same sync commands as 2026-12-15 23:55; a new terminal before a run (REPORT_DIR / SUMMARY_FILE stay set in an old one).
```
$env:ENV_NAME='UAT-FASSBAYAR'; $env:SCAN_PARENTS='HQ Auto Parent - Edit'; npx playwright test --config explore/scan/scan.config.ts parentChildren
```

### 2026-12-15 23:55: FassBayar workbook synced with the 15 Dec results

**Why**: Derrick asked to sync the current FassBayar results (15 Dec run + COMP-037 / ADM-003 re-runs) into the FassBayar baseline workbook on SharePoint.

| File / folder | Change | What |
|---|---|---|
| SharePoint `Baseline/FassBayar_System_Portal_Baseline_Test_Cases_v1.1.xlsx` (Test Case Library) | Changed | 276 rows written through Excel Online, row by row: Pass 162 / Fail 64 / Blocked 50 (N/A kept on CMP-100, FTP-005, TRM-036) |
| `.workbook-ledger/uat-fassbayar.json` | Changed | ledger of the written values (local only) |

No code changed. Only the cells that differed (569 of 1104) were typed; 21:40 to 23:55 MYT.

**Key code**: none (existing tools).

**How to run / check**:
```
python tools/workbook-results/update_workbook.py --workbook <copy> --mapping report-notes/uat-fassbayar/sheet_links.json --results execution-report-uat-fassbayar/data/last_execution_results.json --env UAT-FASSBAYAR --fresh --ledger .workbook-ledger/uat-fassbayar.json --emit emit.json
node tools/workbook-results/excel-online-sync.js --url "$UAT_FASSBAYAR_WORKBOOK_URL" --emit emit_fast.json --clear-filters
```
Checked after: fresh download from SharePoint, all 276 rows match (0 cells left).

### 2026-12-15 16:20: Test Summary page (summaryReport.ts) pushed to the repo

**Why:** Derrick: push the Test Summary changes of today (Not passed = Failed only, Skipped / Blocked boxes, Not run, pass rate of passed + failed) so Kai Wen can pull and use them.

| File / folder | Change | What |
|---|---|---|
| `.gitignore` | Changed | `/common/reporters/*` + `!/common/reporters/summaryReport.ts`: only the Test Summary page is shared; `executionReport.ts` / `reportNotes.ts` (Test Execution Report, workbook sync) stay local |
| `common/reporters/summaryReport.ts` | New in the repo | The Test Summary page (no workbook writes; reads `report-notes/<env>/sheet_links.json` only when it exists) |

**How to run / check:**
```powershell
npm run report:summary
```



### 2026-12-15 16:05: TC-COMP-084 (CMP-113) accepts "{Business Name} (N/A)" in the Link Companies sub company list

**Why**: Kai Wen's review of the 14 Dec APH report (CMP-113): companies with no MID are listed as "{Business Name} (N/A)" (e.g. "APH HQ 261117143123 (N/A)"); that is accepted. The blank Submit ("Please select a merchant") and the special-character filter (0 matches) already passed.

| File / folder | Change | What |
|---|---|---|
| `common/tests/allCompanies/parentLink.spec.ts` | Changed | TC-COMP-084: entry format accepts `(N/A)` as well as a 10-16 digit MID; the review step strips `(N/A)` too |

**Key code**:
```ts
const bad = all.filter((o) => !/^.+ \((\d{10,16}|N\/A)\)$/.test(o)).slice(0, 5);
```
TC-COMP-085 (Unlink Companies) keeps its MID-only check for now.

**How to run / check** (read only: Review > Back, never Confirm): APH passed 2026-12-15 16:05 MYT (TC-COMP-085 also matched the title filter and passed).
```
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-APH cmp113-na TC-COMP-084
```


### 2026-12-15 16:00: Test Summary: "Excluded" renamed "Not run"

**Why:** QA Lead (Cher Lynn): rename Excluded to NOT RUN, so the summary shows how many test cases are not executed.

| File / folder | Change | What |
|---|---|---|
| `common/reporters/summaryReport.ts` | Changed (local only) | Top row, system card box, chip and the list under the card: "Excluded" -> "Not run" (other portal's cases, or not run yet; the list still gives the reason per case) |
| `test_summary.html`, `Downloads/Test_Reports_2026-12-15.zip` | Changed | Rebuilt (Fassbayar only): Not run 18 (12 APH-only cases, 6 Fassbayar Parent Company cases without a Fassbayar parent test company) |

**How to run / check:**
```powershell
npm run report:summary
```



### 2026-12-15 15:55: Test Summary: "Not passed" = Failed only; Blocked has its own box; pass rate of passed + failed

**Why:** QA Lead: skipped must not count as not passed; Derrick: "Not passed" is failures only.

| File / folder | Change | What |
|---|---|---|
| `common/reporters/summaryReport.ts` | Changed (local only) | Top row and each system card: Passed / **Not passed (= Failed)** / Skipped / **Blocked (environment)** / Excluded; pass rate = Passed / (Passed + Failed); a card is green when nothing failed. Grid 7 columns. |
| `test_summary.html`, `Downloads/Test_Reports_2026-12-15.zip` | Changed | Rebuilt (Fassbayar only): 321 = 172 passed + 63 not passed + 66 skipped + 2 blocked + 18 excluded; pass rate 73% (of 235) |

**Key code:**
```ts
const failedCount = s.counts['fail'] ?? 0;
const checked = s.passed + failedCount;
const rate = checked ? Math.round((s.passed / checked) * 100) : 0;
```

**How to run / check:**
```powershell
npm run report:summary
```



### 2026-12-15 15:39: Test Summary: Skipped has its own box, "Not passed" = Failed + Blocked only

**Why:** Derrick: skipped tests were counted in "Not passed" (147 = 81 failed + 2 blocked + 64 skipped on 14 Dec); add a Skipped box so they are not.

| File / folder | Change | What |
|---|---|---|
| `common/reporters/summaryReport.ts` | Changed (local only) | Top row and each system card: new **Skipped** box; Not passed = Failed + Blocked (environment); card grid 6 columns. The table under the card still lists every non-passed case with its Result chip. |
| `test_summary.html`, `Downloads/Test_Reports_2026-12-15.zip` | Changed | Rebuilt (Fassbayar only): 321 cases, 172 passed, 65 not passed, 66 skipped, 18 excluded |

**Key code:**
```ts
const skipped = s.counts['skipped'] ?? 0;
<span class="num">${s.notPassed.length - skipped}</span><span>Not passed</span>
<span class="num">${skipped}</span><span>Skipped</span>
```

**How to run / check:**
```powershell
npm run report:summary
```



### 2026-12-15 15:30: Failure picture shows the last screen before the failure first (TC-ADM-003)

**Why:** the red "FAILED HERE" picture of TC-ADM-003 showed an empty Add a Bank User form: the soft check was recorded after the test had already reopened the form, so the screen with the error ("Please enter valid User ID" for a 3-character User ID) was only in the previous screenshot. Derrick: show the right screen.

| File / folder | Change | What |
|---|---|---|
| `common/fixtures/base.ts` | Changed | `failureScreen`: passes the test's last step screenshot (not an earlier failure card) to the card as `before` |
| `common/utils/screenMarks.ts` | Changed | `failureCardShot`: "1. Last screen before the failure (where the check was made)" first, then "2. Screen when the failure was recorded"; tests without step screenshots keep the single screen |
| `execution-report-uat-fassbayar/` | Changed | TC-ADM-003 re-run on Fassbayar (still Fail, real defect: 3-character User ID refused), merged: 172 pass / 63 fail / 66 skipped / 2 blocked |

**Key code:**
```ts
const a = [...testInfo.attachments].reverse()
  .find((x) => /^image\//.test(x.contentType) && x.name.startsWith('screen') && !x.name.startsWith('screen: FAILED'));
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:DEMO='false'; npx playwright test common/tests/administrator/bankUsers.spec.ts -g "Bank user validation"
```
Open the report, TC-ADM-003 > screenshots > the FAILED picture: the error screen is shown first.



### 2026-12-15 14:55: Suspend Authoriser reason follows the portal: "Resigned" (default) and "Others" (TC-COMP-037)

**Why:** TC-COMP-037 (APH TC-APH-BP-CMP-094, Fassbayar TC-FB-BP-CMP-094) failed on "Reason options - portal has extra Resigned" and "Reason default - expected Others, portal Resigned". Derrick: follow the portal, so the test passes on every run.

| File / folder | Change | What |
|---|---|---|
| `common/pages/ReinstateFormPage.ts` | Changed | `SUSPEND_REASONS['Suspend Authoriser']` = `['Resigned', 'Others']` (first = expected default) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed | TC-COMP-037 comment and step title: Resigned (default) / Others |
| `execution-report-uat-fassbayar/` | Changed | TC-COMP-037 re-run on Fassbayar (Edge, headless): Pass, merged into the 15 Dec report (172 pass / 63 fail / 66 skipped / 2 blocked, 303 cases; the duplicate TC-TRM-009 row collapsed to one) |

**Key code:**
```ts
'Suspend Authoriser': ['Resigned', 'Others']
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:DEMO='false'; npx playwright test common/tests/allCompanies/companyStatusForms.spec.ts -g "Suspend Authoriser form shows"
```


### 2026-12-15 14:49: TC-COMP-037 (CMP-094) follows the portal: Suspend Authoriser reasons Resigned / Others, default Resigned

**Why**: Kai Wen's review of the 14 Dec APH report: keep the portal behaviour for CMP-094. Both portals offer Resigned / Others on Suspend Authoriser, with Resigned selected (APH 14 Dec, Fassbayar 11 Dec); the sheet expects "Others" only (OQ-APH-23), so the test failed.

| File / folder | Change | What |
|---|---|---|
| `common/pages/ReinstateFormPage.ts` | Changed | `SUSPEND_REASONS['Suspend Authoriser']` = `['Resigned', 'Others']` (default = first) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed | TC-COMP-037 comment and step text only |

**Key code**:
```ts
'Suspend Authoriser': ['Resigned', 'Others']   // verifyFields: options toEqual(reasons), default toBe(reasons[0])
```
Same for both portals, so nothing in `portals.config.ts`. TC-COMP-038 still submits with "Others".

**How to run / check** (read only, nothing submitted): APH passed 2026-12-15 14:49 MYT.
```
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-APH cmp094-portal TC-COMP-037
```


### 2026-12-15 11:35: Read-only scan of 5 browser titles for TC-XCUT-003 (APH)

**Why**: Kai Wen checked the 5 screens TC-XCUT-003 fails on by hand and saw the Excel names. This scan reads, for each URL, the screen title on the page, the `<title>` in the HTML the server sent, and the browser title at load and 3 s later, to see which one the test compares. Test code not changed.

| File / folder | Change | What |
|---|---|---|
| `explore/scan/xcut003Titles.scan.ts` | New | Opens the 5 URLs only (no clicks); writes `explore/scan/results/xcut003Titles-<env>.json` and screenshots |

**Key code**: `htmlTitle` = `<title>` in the server's HTML; `heading` = `.barPaddTitle` on the page; `atLoad` / `later` = `page.title()`.

**Result (UAT-APH, 15 Dec 11:3x)**: the heading on the page matches the Excel on all 5; the browser tab title (`<title>` sent by the server, unchanged later) is the old one: All Companies / Add a Company / All Companies / Add IPP Plan code & Term / All Readers.

**How to run / check**:
```
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts xcut003Titles

### 2026-12-14 18:59: Continue a stopped run later and merge both parts into one report

**Why:** the FassBayar run was stopped at 16:55 (test 209 of 322) to continue from home; the second part must not wipe the first part's report, and both parts must end up in one Test Execution Report and one APH + FassBayar Test Summary.

| File / folder | Change | What |
|---|---|---|
| `scripts/merge-report-parts.js` | New (local only) | Merges part B (a run with `REPORT_DIR=<folder>`) into `execution-report-<env>`: results, library (duplicate ids collapsed), screenshots, evidence manifest; part B wins for every test it ran. Then rebuilds the portal report (`--list`), the combined Test Summary and the zip. |
| `scripts/merge-report-parts.js` | Changed (19:45) | Keeps only library entries with a result (part A listed TC-MU-020 / 022, TC-TRM-027 it never reached; part B left them out as APH-only, so they showed as "Not run"); the zip is built with the normal `test_summary.html`, not the part B one. |

**Key code:**
```js
const byId = (list) => [...new Map(list.map((x) => [x.id, x])).values()]   // part B after part A: B wins
delete baseEnv.REPORT_DIR; delete baseEnv.SUMMARY_FILE;                    // rebuild into the normal folders
run(['--reporter=./common/reporters/summaryReport.ts'], { SUMMARY_FOLDERS: 'execution-report-uat-aph,execution-report-uat-fassbayar' });
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge'; $env:ENV_NAME='UAT-FASSBAYAR'; $env:REPORT_DIR='execution-report-part2'; $env:SUMMARY_FILE='test_summary_part2.html'; npx playwright test manageMobileUsers/mobileUsers manageMobileUsers/terminal manageReaders manageTransactions; node scripts/merge-report-parts.js UAT-FASSBAYAR execution-report-part2

```

### 2026-12-14 11:49: Merge Derrick 29b2c5a: tests follow the portal (ADM-001 / 014, TRM-002 / 003), Terminals and Fasstap as report modules, other-portal tests left out

**Why:** Kai Wen asked to merge Derrick's latest push (origin/main 4477d67..29b2c5a, 14 Dec 11:46 AM) into TRYOUTII, keeping the agreed folder structure. Applied as `git diff 4477d67 29b2c5a` without `reports/` and `CHANGELOG.md`, as before; it applied cleanly on top of our uncommitted work (our `portals.config.ts` edits kept).

| File | Change |
|---|---|
| `common/pages/AdministratorPage.ts` | `ADMIN_QUICKLINKS` + "APH Failover Control" |
| `common/tests/administrator/bankUsers.spec.ts` | TC-ADM-001: that quicklink expected only where `features.aphFailoverControl` (Fassbayar) |
| `common/tests/administrator/planCodes.spec.ts` | TC-ADM-014: duplicate plan code message = portal's "Duplicated. Not Available"; blank Description goes to Review (Back, not saved). TC-ADM-030: `inThisSheet()` (Fassbayar sheet only) |
| `common/tests/manageMobileUsers/terminals.spec.ts` | TC-TRM-002: if page 1 has no terminal with a mobile user, picks one from Status = Active. MODULE = "Terminals" |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | TC-TRM-003 header wording; the TRM-009 letter-row test defined only where the template has MUID (Fassbayar). MODULE = "Terminals" |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | MODULE = "Terminals" |
| `common/tests/manageReaders/fasstap.spec.ts` | MODULE = "Fasstap" |
| `portals.config.ts` | `features.aphFailoverControl` (APH false, Fassbayar true); APH `terminals.register.sheetHeader` = `TID;MID;HOST;TIDTYPE;LEVEL` |

**Structure check (14 Dec):** clean. Files stay in their menu folders (`manageMobileUsers/`, `manageReaders/`); "Terminals" / "Fasstap" are report module labels only. No portal branches (skips by `inThisSheet()` / `PORTAL_PROFILE` flags); differences only in `portals.config.ts`; only drift #1. `tsc` clean.

**How to run / check:** not run yet. TC-ADM-030 has no APH link in our local `sheet_links.json`, so it skips on APH as Derrick intends.

### 2026-12-14 11:42: Terminals (TRM) is its own module; a test of the other portal's sheet is not shown (TRM-009 letter row, ADM-030)

**Why:** Derrick: TRM should not be under Manage Mobile Users; and a test that runs for one portal only must not be shown (or skipped) in the other portal's report.

| File | Change |
|---|---|
| `common/tests/manageMobileUsers/terminals.spec.ts`, `terminalRegister.spec.ts`, `terminalActions.spec.ts` | Changed: `MODULE = 'Terminals'` (both sheets: Module TRM, Screen Index "Terminals"); files stay under `manageMobileUsers/` (menu) |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed: the TRM-009 "8 characters with a letter" test is only defined where the template has MUID (FassBayar); on APH it added a Skipped copy of TC-TRM-009 |
| `common/tests/administrator/planCodes.spec.ts` | Changed: `inThisSheet('TC-ADM-030')` - Edit Plan Code is in the FassBayar sheet only; on APH it is skipped as "Applicable for the other portal only", which the reports leave out |
| `execution-report-uat-aph/`, `execution-report-uat-fassbayar/`, `test_summary.html` (local) | Rebuilt; APH: duplicate TRM-009 (Skipped) and TC-ADM-030 removed from the 11 Dec results -> 279 results, 170 pass |

**How to run / check:**
```bash
ENV_NAME=UAT-APH npx playwright test --list common/tests/manageMobileUsers/terminalRegister.spec.ts   # no "8 characters with a letter"
```

### 2026-12-14 11:36: Credit Settlement review: TC-CS-007 / 010 / 014 follow the portal, TC-CS-013 settles first, then downloads

**Why:** Kai Wen's review of the 11 Dec reports (14 Dec): TC-CS-007 (Fassbayar), TC-CS-010 (both) and TC-CS-014 (APH) are correct as the portal behaves; TC-CS-013 (both): the portal offers Download / Print Settlement Report only after the batch is settled, so the test must settle first, then download. TC-CS-020 waits for the manager (no change).

| File | Change |
|---|---|
| `common/tests/manageCreditSettlements/creditSettlement.spec.ts` | TC-CS-007: a Pending batch without "Settle Credit" is a finding, not a failure (Fassbayar batch 299, 11 Dec); Settle Credit on a portal without it still fails |
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | TC-CS-010 step 3: same (APH 000211, Fassbayar 299); Settle Credit on a non-Pending batch still fails. TC-CS-014: no batch on the older dates = finding (an error page still fails). TC-CS-013: uses a Successful batch that shows "Download Settlement Report"; if none, settles the batch named in `.env` `<ENV>_SETTLE_BATCH` first (only with `ADM_ALLOW_UAT_CHANGES=true`, `stopBeforeSaving` before Submit), else Human action |
| `common/pages/CreditSettlementPage.ts` | Added `openSettledBatchWithReport()` (read only) |

**How to run / check:** not run yet. Read-only (TC-CS-013 settles nothing without `ADM_ALLOW_UAT_CHANGES`); one portal at a time:
```bash
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-APH cs-14dec TC-CS-010 TC-CS-013 TC-CS-014
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-Fassbayar cs-14dec TC-CS-007 TC-CS-010 TC-CS-013
```

### 2026-12-14 11:32: TC-APH-BP-TRM-003 expects the APH template header with LEVEL

**Why:** Derrick: the portal is correct - the APH template has the extra, required LEVEL column (SSR-496); the sheet's TID;MID;HOST;TIDTYPE is out of date, so TC-APH-BP-TRM-003 must pass.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: APH `terminals.register.sheetHeader` = `TID;MID;HOST;TIDTYPE;LEVEL` |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | Changed: wording "as expected" (not "as the sheet") |
| `execution-report-uat-aph/`, `test_summary.html` (local) | TC-TRM-003 re-run (pass) merged; APH 171 pass |

**How to run / check:**
```bash
ENV_NAME=UAT-APH npx playwright test common/tests/manageMobileUsers/terminalRegister.spec.ts:31
```
To do: the sheet's Expected Result for TC-APH-BP-TRM-003 should say TID;MID;HOST;TIDTYPE;LEVEL.

### 2026-12-14 11:20: TC-TRM-002 finds a terminal with a mobile user via Status = Active; sheet_expected.json rebuilt from the live workbooks

**Why:** Derrick asked why TC-APH-BP-TRM-002 failed: the test only looked at page 1 of Terminal Summary for a terminal with a mobile user, and on 11 Dec page 1 held only the new Available TIDs that the Register New Terminal tests of the same run had uploaded. Its failure panel also said "no linked case in the Excel sheet" because the local sheet text cache was stale.

| File | Change |
|---|---|
| `common/tests/manageMobileUsers/terminals.spec.ts` | Changed: TC-TRM-002 picks a terminal with a mobile user from the default list, else from Status = Active |
| `report-notes/uat-aph/sheet_expected.json`, `report-notes/uat-fassbayar/sheet_expected.json` (local) | Rebuilt with `export_expected.py` from today's live workbooks (APH 200 -> 275, FB 207 -> 304 linked tests); the OneDrive copies stopped syncing on 8 / 9 Dec |
| `execution-report-uat-aph/`, `test_summary.html` (local) | TC-TRM-002 re-run (pass) merged; APH 170 pass |

**Key code:**
```ts
if (!pick) { await t.filterBy({ status: 'Active' }); pick = withUser(await t.readRows()); await t.open(); }
```

**How to run / check:**
```bash
ENV_NAME=UAT-APH npx playwright test common/tests/manageMobileUsers/terminals.spec.ts:106
```

### 2026-12-14 11:07: TC-TRX-018 (Fassbayar TXN-007) checks the listing columns on a day that has sales

**Why:** Kai Wen's review of the 11 Dec Fassbayar report: TXN-007 should follow the Fassbayar portal's existing behaviour. The run at 6:07 AM failed on "listing columns" because that day had no sale yet: Fassbayar then shows only "No record found", with no table and so no columns. The rest of the test passed.

| File | Change |
|---|---|
| `common/tests/manageTransactions/transactionSummary.spec.ts` | TC-TRX-018 step 1: the "Scheme Ref Id" column is checked on the first day (of the last 14) that lists rows, not on today's empty list |

**How to run / check:** not run yet. Fassbayar, read-only:
```bash
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-Fassbayar trx018-14dec TC-TRX-018
```

### 2026-12-14 10:18: Fasstap (FTP) is its own module in the report

**Why:** Derrick: FTP should be its own module, not under Manage Readers. The FassBayar sheet has Module FTP and Screen Index SCR-FTP-S01 / S02 "Fasstap".

| File | Change |
|---|---|
| `common/tests/manageReaders/fasstap.spec.ts` | Changed: `MODULE = 'Fasstap'` (was 'Manage Readers'); the file stays in `manageReaders/` (the menu the screen sits under) |
| `execution-report-uat-fassbayar/`, `test_summary.html` (local) | Rebuilt: TC-FTP-001 .. 007 listed under module Fasstap |

**How to run / check:**
```bash
ENV_NAME=UAT-FASSBAYAR WORKBOOK_SYNC=false SUMMARY_ENVS=UAT-APH,UAT-FASSBAYAR npx playwright test --list
```

### 2026-12-14 10:12: APH review of the 11 Dec report: TC-COMP-022 / 090 / 105 checks follow the portal, TC-COMP-098 commented out

**Why:** Kai Wen reviewed the failed APH cases of the 11 Dec report by hand (14 Dec): TC-COMP-021 really fails; TC-COMP-022, 090 and 105 are Pass (the portal does validate, the tests checked it the wrong way); TC-COMP-098 is not in the online workbook, so comment it out. Remarks were also added to the 11 Dec report and `Status_to_define_2026-12-11.xlsx` (Downloads, not in git).

| File | Change |
|---|---|
| `portals.config.ts` | APH `contactBodyExactly8: false` (was true): the portal accepts 7-8 digits; 6 / 9 digits still have to show "Please enter valid Contact" (`FORMAT_CASES`). TC-COMP-022 |
| `common/tests/allCompanies/addCompanyDuplicates.spec.ts` | TC-COMP-090 run 2: two UOB Retail rows with the **same** card scheme, expected "Duplicate card scheme in form" (was different schemes, expected "Duplicate service provider in form", a check the portal does not have) |
| same file | TC-COMP-105 steps 1 / 2: the duplicate rows count as flagged when "Duplicate Host Swing Priority in form" shows while typing (on-change) or after Submit; Review & Confirm still opening is a finding, not a failure. Confirm still never clicked on a duplicate |
| same file | TC-COMP-098 (Kai Wen's, 10 Dec, not a sheet case) commented out with a note; not deleted |

**How to run / check:** not run yet. APH, read-only except TC-COMP-105 step 3 (creates 1 company, needs `ADM_ALLOW_UAT_CHANGES`):
```bash
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-APH review-14dec TC-COMP-022 TC-COMP-090
```

### 2026-12-14 10:04: TC-ADM-014 (APH + FB) and TC-ADM-001 (FB) pass with the portal's behaviour; reports and Test Summary updated

**Why:** Derrick: the portal is correct for TC-APH-BP-ADM-014, TC-FB-BP-ADM-001 and TC-FB-BP-ADM-014, so they must pass on every run; update the Test Execution Reports and the Test Summary.

| File | Change |
|---|---|
| `portals.config.ts` | Changed: new feature `aphFailoverControl` (FassBayar true, APH false) |
| `common/pages/AdministratorPage.ts` | Changed: `ADMIN_QUICKLINKS` includes "APH Failover Control" |
| `common/tests/administrator/bankUsers.spec.ts` | Changed: TC-ADM-001 expects "APH Failover Control" where the portal has the feature (FassBayar BCP release 5.3.48) |
| `common/tests/administrator/planCodes.spec.ts` | Changed: TC-ADM-014 expects "Duplicated. Not Available" for an existing plan code; a blank Description is accepted (goes to Review, test goes Back, nothing saved) |
| `execution-report-uat-aph/`, `execution-report-uat-fassbayar/` (local) | Re-run of the three tests (all pass) merged into the 11 Dec full-run reports: results, screenshots, gaps removed; reports rebuilt |
| `test_summary.html` | Rebuilt: APH 169 pass (was 168), FassBayar 175 pass (was 173) |

**Key code:**
```ts
expect.soft(r.planCodeError, 'Duplicate plan code message').toBe('Duplicated. Not Available');
expect.soft(r.review, 'blank description reaches Review (description optional)').toBe(true);
```

**How to run / check:**
```bash
ENV_NAME=UAT-FASSBAYAR npx playwright test common/tests/administrator/planCodes.spec.ts:117 common/tests/administrator/bankUsers.spec.ts:121
```
Workbooks not synced (TC-*-ADM-001 / 014 rows still show the 11 Dec Fail until a sync).

### 2026-12-11 17:10: Merge Derrick 4477d67: nothing to apply (reports and CHANGELOG only); APH workbook renumbering noted

**Why:** Kai Wen asked to merge Derrick's latest push (origin/main 98e7dc2..4477d67) into TRYOUTII, keeping the agreed folder structure.

| File | Change |
|---|---|
| (none) | 4477d67 changes only `reports/` (APH / FassBayar Test Execution Reports and Test Summary of 11 Dec) and `CHANGELOG.md`. Both are left out of our merges as before, so no code, test or folder changed |
| `report-notes/uat-aph/sheet_links.json` | Not changed yet. Derrick's CHANGELOG says the live APH "Test Case Library" was renumbered (old ADM-030 removed, rows shifted; TC-TRX-016 -> TXN-023, TC-ADM-031/032/033 -> ADM-031/032/033). His committed APH report confirms the TRM rows moved down 2 (e.g. TC-TRM-003: row 156 -> 158). His fix to his own sheet_links.json is local only, so ours still points at the old rows: do not sync APH results to the workbook until it is re-pointed from the live Automation ID column |

**How to run / check:**
```bash
git diff --stat 98e7dc2 4477d67 -- . ':!reports' ':!CHANGELOG.md'   # empty
```

### 2026-12-11 17:02: reports/ for 11 Dec 2026 (full run, both portals, after the APH link fix)

**Why:** Derrick asked to commit and push to the BCP repo main (reports included, workbook auto-sync files left out).

| File | Change |
|---|---|
| `reports/APH_Test_Execution_Report_2026-12-11.html` | New: APH full run (Edge), 281 cases: 168 pass / 56 fail / 54 skipped / 3 blocked-env; sheet links point at the renumbered APH rows |
| `reports/FassBayar_Test_Execution_Report_2026-12-11.html` | New: FassBayar full run (Firefox), 305 cases: 173 pass / 64 fail / 66 skipped / 2 blocked-env |
| `reports/test_summary_2026-12-11.html` | New: Test Summary of both portals |

**How to run / check:** open the files in `reports/` (single-file reports, screenshots inside).

### 2026-12-11 16:49: 11 Dec full-run results synced to both workbooks (Excel Online, both at once); read-back retried once

**Why:** Derrick: "sync it to the workbook now", then "please work it fast".

| File | Change |
|---|---|
| APH workbook (SharePoint) | 268 rows written and verified (158 Pass / 55 Fail / 55 Blocked) |
| FassBayar workbook (SharePoint) | 276 rows written and verified (162 Pass / 65 Fail / 49 Blocked) |
| `tools/workbook-results/excel-online-sync.js` (local only) | Changed: a cell that does not read back as written is read once more after 2 s before the run stops (FB U6 read back cut off while Excel Online was still saving) |

**How it was made faster (no change to the safety checks):** rows prepared on a fresh download of each live workbook (the OneDrive copies were days old), cells that already held the value left out (APH 1072 -> 586 cells, FB 1104 -> 482), and the two workbooks written at the same time with a second signed-in Edge profile (`LOCALAPPDATA=<...>\spa-profile2`). Column A checked and every cell read back as before; both checked again on SharePoint afterwards.

**How to run / check:**
```bash
node tools/workbook-results/excel-online-sync.js --url <workbook link> --emit <rows.json> --clear-filters
```

### 2026-12-11 15:04: APH report links re-pointed to the renumbered APH workbook rows (local sheet_links.json)

**Why:** Derrick: the report's sheet link for an APH case did not open the right row. The live APH "Test Case Library" was renumbered (old ADM-030 removed, rows shifted), so `report-notes/uat-aph/sheet_links.json` pointed at old IDs / rows, and a sync would have written e.g. TC-ADM-032's result into the row now called TC-APH-BP-ADM-031.

| File | Change |
|---|---|
| `report-notes/uat-aph/sheet_links.json` (local only) | Changed: 120 links re-pointed from the live workbook's Automation ID column (4 sheet IDs: TC-TRX-016 -> TXN-023, TC-ADM-031/032/033 -> ADM-031/032/033; 116 rows moved). Backup in the session scratchpad |
| `execution-report-uat-aph/`, `test_summary.html` | Rebuilt from the last run (`--list`, WORKBOOK_SYNC=false); results unchanged (168 pass / 56 fail) |
| FassBayar | Checked against the live FB workbook: 0 differences, nothing changed |

**Key code:** for every test in the live sheet's `Automation ID` column: `sheetId = column A`, `row = that row`.

**How to run / check:**
```bash
ENV_NAME=UAT-APH WORKBOOK_SYNC=false SUMMARY_ENVS=UAT-APH,UAT-FASSBAYAR npx playwright test --list   # rebuild report + summary
```
Note: the download profile's Microsoft sign-in had expired (SharePoint sent a sign-in page); signed in again with `npm run workbook:excel-login -- UAT-FASSBAYAR`.

### 2026-12-11 14:54: Merge Derrick 98e7dc2: browser per portal (APH Edge, Fassbayar Firefox), own results folders, npm run test:parallel

**Why:** Kai Wen 11 Dec: Derrick pushed his latest code to GitHub main (98e7dc2, on top of his merge 5cf2f90 of our
e8d2619); merge it into TRYOUTII. Only his own new work was taken (`git diff 5cf2f90 98e7dc2`, his CHANGELOG edit left
out). No test or folder change: config and run script only, so the structure map's folders are unchanged.
**Local note:** this Playwright (1.65.1) needs Firefox build 1572, only 1538 is installed, so a Fassbayar run on
Firefox would not start. `.env` (local, never committed) gets `UAT_FASSBAYAR_BROWSER=edge`: Fassbayar keeps running on
Edge as before. To use Firefox: `npx playwright install firefox` (download), then remove that line.
**Team rule kept:** APH and Fassbayar are still run one at a time here; `npm run test:parallel` is merged but not used.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed (Derrick): `environments[...].browser` (UAT-APH edge, UAT-FASSBAYAR firefox), `BROWSER` = `BROWSER` > `<ENV>_BROWSER` (.env) > environment > edge |
| `playwright.config.ts` | Changed (Derrick): `browserName` / `channel` from `BROWSER`; Edge user agent only on Chromium; `outputDir` `test-results-<env>`, HTML report `playwright-report-<env>`; those folders and `execution-report*` ignored when looking for tests |
| `scripts/run-all.js` | Changed (Derrick): `--parallel` (each portal started once the previous listed its tests, `[APH]` / `[FB]` output, one combined summary, then the zip) |
| `package.json` | + `test:parallel` |
| `.gitignore` | + `/test-results-*/`, `/playwright-report-*/` |
| `.env` (local) | + `UAT_FASSBAYAR_BROWSER=edge` |

**Key code**
```ts
export const BROWSER: BrowserName =
  ((process.env.BROWSER ?? envValue('BROWSER') ?? envEntry?.browser ?? 'edge').toLowerCase() as BrowserName);
```

**How to run / check**
```powershell
npx tsc --noEmit -p .                     # clean, 11 Dec 14:54
# one portal at a time, as before (Fassbayar on Edge through .env):
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep "@smoke" --workers=1
```

### 2026-12-10 16:29: Browser per portal (APH Edge, FassBayar Firefox) + run both portals at the same time, one Test Summary

**Why:** Derrick asked to run APH in Edge and FassBayar in Firefox at the same time, with the Test Summary still one page consolidating both portals (same UI as before).

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `environments` gets `browser` (UAT-APH `edge`, UAT-FASSBAYAR `firefox`); new `BROWSER` export (BROWSER > `<ENV>_BROWSER` in .env > environment > edge) |
| `playwright.config.ts` | Changed: browserName / channel from `BROWSER`; own folders per portal: `test-results-<env>/` (outputDir) and `playwright-report-<env>/` (html), so two runs no longer wipe each other; Edge user agent only on Chromium; report system label ends with the browser (e.g. `UAT-FASSBAYAR - ... - Firefox`) |
| `scripts/run-all.js` | Changed: `--parallel` runs every portal at once, each output line prefixed `[APH]` / `[FB]`; when all finish it builds ONE `test_summary.html` of all portals, then the zip |
| `common/reporters/summaryReport.ts` (local only) | Changed: `SUMMARY_FOLDERS=a,b` picks the report folders when no `folders` option is given |
| `package.json` | Changed: `npm run test:parallel` |
| Playwright Firefox | Installed: `npx playwright install firefox` (v1572 for this Playwright version) |

**Key code:**
```ts
// portals.config.ts
'UAT-APH':       { portal: 'aph',       browser: 'edge' },
'UAT-FASSBAYAR': { portal: 'fassbayar', browser: 'firefox' }
// playwright.config.ts
outputDir: `test-results-${envFolder}`,  browserName,  channel,
```

```mermaid
flowchart LR
  A[npm run test:parallel] --> B["[APH] Edge -> execution-report-uat-aph"]
  A --> C["[FB] Firefox -> execution-report-uat-fassbayar"]
  B --> D[test_summary.html: both portals]
  C --> D --> E[Test_Reports_date.zip in Downloads]
```

**How to run / check:**
```powershell
$env:WORKBOOK_SYNC='false'; npm run test:parallel
$env:BROWSER='edge'; npm run test:parallel      # force one browser for both
npm run test:all                                # old way: one after the other
```
Fix (first parallel try): APH stopped at once with `ENOENT scandir test-results-uat-fassbayar` (its test-file scan walked into the folder FassBayar was clearing). `.gitignore` now ignores `/test-results-*/` and `/playwright-report-*/` (Playwright skips git-ignored folders when it looks for tests) and `testIgnore` lists the output folders too.

Fix 2 (same crash again: Playwright opens every folder before it applies the ignore rules): `run-all.js --parallel` now starts the next portal only after the previous one printed `Running N tests` (its test listing is done; at most 3 min wait). From then on both run side by side.

Not yet run against the portals: at 16:29 both URLs timed out from this PC (curl too), so the network / VPN must be up first.

### 2026-12-10 14:53: Merge Derrick f96725b: Fasstap FTP-001..007 (Fassbayar), Register New Terminal + Terminal Summary actions TRM-003..038 (both portals)

**Why:** Kai Wen 10 Dec: Derrick pushed his latest code to GitHub main (f96725b, on top of his merge fd4d535 of our
b9271c3); merge it into TRYOUTII without changing the agreed structure (structure map, section 2). Only his own new
work was taken: `git diff fd4d535 f96725b`, applied on top of our 10 Dec work. Committed with it and pushed to Kai Wen's private `main` (10 Dec, Kai Wen's request; no `.env`, no `test_summary.zip`, no `reports/`).
Left out, as in every earlier merge: his `reports/` folder (3 new 10 Dec HTML reports), his CHANGELOG edit, and
fd4d535 (his removal of the report / workbook-sync files). Structure check: all new tests in existing module folders
of `common/tests/` (Terminal Summary is in the Manage Mobile Users menu, Fasstap in Manage Readers), pages /
testdata / utils flat, portal differences only in `portals.config.ts` (`terminals.register`), no test branches on
the portal (`inThisSheet()` skips by the sheet links). Backup before the merge: git ref
`refs/backup/before-derrick-f96725b-2026-12-10` (snapshot of the uncommitted tracked files) + untracked files in
`../TRYOUTII-backup-2026-12-10-before-f96725b/`.

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | New (Derrick): TC-TRM-003 ... 016, 019 ... 021, 029 ... 036 Register New Terminal CSV upload (template, valid CSV, file / row errors, host matrix, MUID, MBB IPP). **Creates** companies / TIDs only with `ADM_ALLOW_UAT_CHANGES=true`; 034 / 035 / 036 can end as Human action |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | New (Derrick): TC-TRM-022 / 023 Delete (**022 deletes an Available TID**), 025 status, 027 Sync History (APH), 028 Export, 037 / 038 search validation |
| `common/tests/manageReaders/fasstap.spec.ts` | New (Derrick): TC-FTP-001 ... 007 Fasstap Summary / Details (Fassbayar sheet only); read-only except FTP-004 (suspends + reinstates a TD-07 mobile user, only when TD-07 has a Fasstap device); FTP-005 Human action |
| `common/pages/FasstapPage.ts`, `common/pages/TerminalRegisterPage.ts` | New (Derrick) |
| `common/testdata/terminalCompanies.ts`, `common/utils/terminalFlows.ts` | New (Derrick): test companies per host group, cached in the git-ignored `.cache/` |
| `common/fixtures/base.ts` | Changed (added): `fasstapPage`, `terminalRegisterPage` fixtures |
| `portals.config.ts` | Changed (added): `TerminalRules.register` (template columns, TIDTYPE spelling, expected row messages per portal) |
| `common/testdata/sheetTests.ts` | His list (+ TRM-003..038, FTP-001..007) with our TC-TRX-018 / 019 / 020 / 021, TC-BILL-002 kept |
| `.gitignore` | + his `fasstap-*`, `terminalRegister-*` scan results and `/.cache/` |
| `explore/scan/fasstap*.scan.ts`, `terminalRegister.scan.ts`, `terminalSummaryProbe.scan.ts` | New (Derrick): read-only dry-run scans |
| `report-notes/uat-aph/sheet_links.json` (local) | + 27 links: TC-TRM-003..016, 019..023, 025, 027..031, 037, 038 -> APH TRM rows 156 ... 182 (read from the synced workbook). Needed: `sheetTestsFor()` reads this file first |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | + 40 links: TC-FTP-001..007 -> rows 218 ... 224, TC-TRM-003..023, 025, 028..038 -> rows 168 ... 200 |

**Key code**
```ts
// terminalRegister.spec.ts (Derrick): portal differences come from portals.config.ts, never a branch in the test
const REG = () => PORTAL_PROFILE.terminals.register;   // APH TID;MID;HOST;TIDTYPE;LEVEL - Fassbayar ...;TENURE;MUID
```

**How to run / check**
```powershell
npx tsc --noEmit -p .        # clean, 10 Dec 14:53; no duplicate test IDs
# one module at a time, through the rerun script (UAT changes off unless RERUN_UAT_CHANGES is set):
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-Fassbayar ftp TC-FTP-001 TC-FTP-002 TC-FTP-003
```

### 2026-12-10 10:00: TC-TRX-020 / 021 (Fassbayar TXN-016 / 017) listed as Human action; TXN-007 / 018 / 022 results online; no voidable QR sale for TXN-015

**Why:** Kai Wen 10 Dec (answers to the 09:48 questions): 1. OK to void for TXN-015; 2. type the TXN-007 / 018 / 022
results into the online workbook; 3. keep TXN-016 / 017 N/A and comment them in the report as Human action required.

| File / folder | Change |
|---|---|
| `common/tests/manageTransactions/transactionDetails.spec.ts` | + TC-TRX-020 (FB TXN-016, AEON360 points) and TC-TRX-021 (FB TXN-017, Bypass Confirm Void / Bypass Void): `humanAction(...)`, Fassbayar sheet only (`inThisSheet`); TC-TRX-017 comment now names TXN-020 + "N/A in the sheet" |
| `common/testdata/sheetTests.ts` | + TC-TRX-020, TC-TRX-021 (UAT-FASSBAYAR) |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | + TRX-020 -> TXN-016 (240), TRX-021 -> TXN-017 (241) |
| `explore/scan/voidableQr.scan.ts` | New: read-only, lists QR sales of the last 7 days that could still be voided |
| `.gitignore` | + `/explore/scan/results/voidableQr-*` |
| Online Fassbayar workbook | Rows 231 / 242 / 246: Automation ID, **Pass**, Actual Result, Tester, Execution Date 2026-12-10; B240 / B241 = TC-TRX-020 / 021 (Status stays N/A) |

**TXN-015 (TC-TRX-014) not voided:** `voidableQr.scan.ts` (09:58): last 7 days on Fassbayar = Settled (QR) 38, Voided (QR) 3,
Settled (Retail) 13, Voided (Retail) 7, Reversed (Retail) 1: no unsettled QR sale, and a settled sale shows no
"Void Payment Now". Needs a new DuitNow / Fasspay QR sale (device, sheet TD-16c) named in `.env`
`UAT_FASSBAYAR_VOID_QR_TRX_ID`, then a run with `ADM_ALLOW_UAT_CHANGES=true` (Kai Wen's OK given 10 Dec).

**Workbook note:** typing into the Name Box while it still held the old address created a defined name
(`B244T242`); deleted at once in Name Manager (the workbook had no names before), Find showed no stray text.

**Key code:**
```ts
inThisSheet('TC-TRX-020');
humanAction('AEON360 sale that earned Superks points (device), void it from the portal, then check the partner log ...');
```

**How to run / check:**
```bash
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-FASSBAYAR txn-har TC-TRX-017 TC-TRX-020 TC-TRX-021
# 10 Dec: 3 skipped, all 3 in the report's Human Action table (execution-report-uat-fassbayar/reruns/2026-12-10-txn-har/)
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts voidableQr
```

### 2026-12-10 09:48: Fassbayar TXN-007 / 018 / 022: TC-TRX-018, TC-TRX-019, TC-BILL-002 (dry run + run); HAR TXN-016 / 017 / 020 set N/A

**Why:** Kai Wen 10 Dec: dry run the Fassbayar cases not done yet (TXN-007, 015, 016, 017, 018, 020, 022); HAR cases
-> N/A in the sheet. Read-only dry run first (`explore/scan/txnFbCases.scan.ts`), then tests in the structure-map places.
Nothing voided, saved or confirmed.

| Case (FB sheet row) | Tier | Result |
|---|---|---|
| TXN-007 (231) Scheme Ref Id shown, not a search criterion | Regression | New **TC-TRX-018**: Pass |
| TXN-015 (239) Void a QR wallet sale | Regression | TC-TRX-014 (exists): skipped, Human action (void needs an OK + QR sale in `.env`; no Maybank / WeChat / ShopeePay QR sale) |
| TXN-016 (240) Portal void withdraws AEON360 points | Regression | HAR -> **N/A** online |
| TXN-017 (241) Bypass Confirm Void / Bypass Void | Full | HAR -> **N/A** online |
| TXN-018 (242) Reporting (billing) | Regression | New **TC-TRX-019**: Pass ("There is no billing report") |
| TXN-020 (244) Void with host decline / timeout | Full | HAR (TC-TRX-017 humanAction) -> **N/A** online |
| TXN-022 (246) Bill Payment Report field validation | Regression | New **TC-BILL-002**: Pass |

| File / folder | Change |
|---|---|
| `explore/scan/txnFbCases.scan.ts` | New: read-only dry run (output `explore/scan/results/txnFbCases-*`, git-ignored) |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | + TC-TRX-018 (FB sheet only, `inThisSheet`) |
| `common/pages/BillingReportPage.ts` | New: Manage Transactions > Reporting (`/transaction/billingReport`), shared page |
| `common/tests/manageTransactions/billingReport.spec.ts` | New: TC-TRX-019 (FB sheet only) |
| `common/fixtures/base.ts` | + `billingReportPage` fixture (add only) |
| `fassbayar/tests/manageTransactions/billPaymentReport.spec.ts` | + TC-BILL-002, data-driven from Field Registry SCR-TXN-S05 |
| `common/testdata/sheetTests.ts` | + TC-TRX-018, TC-TRX-019, TC-BILL-002 (UAT-FASSBAYAR) |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | + TRX-018 -> TXN-007 (231), TRX-019 -> TXN-018 (242), BILL-002 -> TXN-022 (246) |
| `.gitignore` | + `/explore/scan/results/txnFbCases-*` |

**Findings (dry run):** Scheme Ref Id search gives "No record found" (as expected); the CSV has the "Scheme Ref Id" column
but Export to CSV after picking 09 Dec held only today's rows (noted in TC-TRX-018, not failed). Bill Payment Report:
Business Name / MID have no maxlength (take 256+), `' " < > %` give no error page; % lists every record of the period.
First run: 3 test-side fixes (title white space, collapsed details sections -> `textContent`, `fill` for 256 characters).

**Key code:**
```ts
expect.soft(await trx.rows.count(), `search "${ref}": rows listed`).toBe(0);            // TXN-007
expect.soft(empty || reports > 0, `billing reports listed or "${emptyText}"`).toBe(true); // TXN-018
const bad = await checkFormAgainstRegistry(content, reg!, rows);                          // TXN-022
```

**How to run / check:**
```bash
bash ~/Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-FASSBAYAR txn TC-TRX-018 TC-TRX-019 TC-BILL-002
# rerun 10 Dec: execution-report-uat-fassbayar/reruns/2026-12-10-txn-dryrun2/ (3 passed)
```

### 2026-12-10 07:22: Pulled Kai Wen e8d2619 (FB TXN-007 / 015..018 / 022: TC-TRX-018..021, TC-BILL-002) without the workbook-sync files

**Why:** Derrick asked to pull Kai Wen's latest main and merge it, keeping every test case (the summary showed 639) and the local workbook auto-sync untouched.

| File | Change |
|---|---|
| merge commit | New from Kai Wen: `common/pages/BillingReportPage.ts`, `manageTransactions/billingReport.spec.ts` (TC-BILL-002), TC-TRX-018 .. 021 in the transaction specs, `billPaymentReport.spec.ts` update, `portals.config.ts` additions, scans txnFbCases / voidableQr, his CHANGELOG entries (he had already merged Derrick's f96725b) |
| `.gitignore` | Kept ours (sync / report files stay local only), plus his 2 scan-results lines |
| `common/testdata/sheetTests.ts` | Both sides |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | Not tracked. His 5 new links added (TC-TRX-018 -> TXN-007 r231, TC-TRX-019 -> TXN-018 r242, TC-TRX-020 -> TXN-016 r240, TC-TRX-021 -> TXN-017 r241, TC-BILL-002 -> TXN-022 r246), all matching the online workbook |
| not changed | every local-only sync / report file: byte-identical to the backup taken before the merge; `base.ts` keeps the optional sheetExpected loader |

**Test count (playwright --list, test IDs):** APH 317 -> 321, FassBayar 317 -> 322. None lost.

**How to run / check:**
```bash
npx tsc --noEmit
npm run workbook:check   # Ready, Excel Online sync on
```

### 2026-12-10 06:10: TRM tests corrected after the first runs (HLB MIDs, TIDTYPE files, MBB plan codes, waits); results synced

**Why:** The first TRM runs showed several faults in the tests, which are fixed here. Two runs had also been run in parallel and wiped each other's `test-results/` folder, and others were cut short by "Auto Logged Out" when another session logged in with the same account. Clean runs: APH 13:31 and FassBayar 13:55. Results were synced to APH rows 158-184 and FassBayar rows 168-200.

| File | Change |
|---|---|
| `common/testdata/terminalCompanies.ts` | HLB: one MID per payment type on both portals (the APH form will not tick MyDebit + Pre Auth on one row). NDPS: Retail + VISA / MasterCard (NDPS Wallet alone gave the portal error page on save). AEON360: a DBA is given (required on the FassBayar form). `groupAvailable()`: an IPP role needs that host's IPP on the portal |
| `common/utils/terminalFlows.ts` | Rows can be `optional` (left out with a finding when their set-up company cannot be made). `findTerminal()` uses the filter list `/terminal/list?mid=` (the menu page / TID search once gave a General Error page on FassBayar). `newMobileUser()` waits up to 30 s for Review & Confirm |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | TRM-009: the letter row moved to its own FassBayar-only test. TRM-012: each bad TIDTYPE in its own file (APH rejects the whole file, "Invalid CSV format.", which the sheet allows). TRM-013: MBB IPP MID where present. TRM-034 / 035: check the MBB IPP plan codes first; if they are missing, go to Human Action (test data). Host-matrix cases: a set-up company that cannot be made goes to Human Action. No serial mode |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | `openSummary()` notes a General Error page from the menu and carries on from the list URL. TRM-022: Submit clicked from script (an overlay blocked it). TRM-027: columns read from the pop-up text. TRM-037: boxes filled in one go; the portal date format "10 Sep 2026" |

**How to run / check:** run the APH and FassBayar commands ONE AFTER THE OTHER, never in parallel (they share `test-results/`).

### 2026-12-10 03:32: APH + FB TRM-003 .. 038 (Register New Terminal, host matrix, delete, status, export, field validation, search): TC-TRM-003..038

**Why:** Derrick asked to automate the TRM cases of both sheets: APH TRM-003 .. 016, 019 .. 023, 025, 027 .. 031, 037, 038 and FassBayar TRM-003 .. 023, 025, 028 .. 038. Sheet tabs checked: Test Data (TD-10, TD-12 = the TRM_* files in APH_System_Portal_Test_Assets_v0.2.zip, not on this PC), Host Matrix (both), Field Registry SCR-TRM-S01 / S02 / S03, Search Standard (TRM-038: Terminal ID, Partial, TD-10), Validation Rules (regex_tenure), Open Questions OQ-APH-11 (delete only when Available), OQ-FB-18 (AMB pair text; FassBayar's only type-vs-host rule is Superks on AEON360). Read-only scan on 10 Dec (Upload only, never registered):
- **APH:** template `TID;MID;HOST;TIDTYPE;LEVEL`. LEVEL (Primary / Secondary) is required, "LEVEL is required - must be Primary or Secondary"; there is no TENURE column. An Active TID shows a Delete link.
- **FassBayar:** template `TID;MID;HOST;TIDTYPE;TENURE;MUID`.
- **Both:** the result shows Found / Approved / Rejected and a "Reason" table. When nothing is approved, there is no register button.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `terminals.register` per portal: template header, defaults (APH LEVEL = Primary), the sheet's expected header, TIDTYPE spellings (APH PreAuth / FassBayar Pre Auth ...), and this sheet's expected row messages |
| `common/pages/TerminalRegisterPage.ts` | New: open, template download, `upload()` (writes the file, reads Found / Approved / Rejected + reasons, alert = file error), `register()`; `terminalCsv()` writes rows in the template layout |
| `common/testdata/terminalCompanies.ts` | New: the automation's own TRM test companies, one small company per host group (ACS, AMB, HLB, MBB, GP, UOB, TPA, CIMB, FP; FassBayar also OCBC, NDPS 6-digit, AEON360), created on first use and cached in `.cache/trm-companies-<env>.json` |
| `common/utils/terminalFlows.ts` | New: `uploadAndCheck()` (each row approved / rejected with the expected message, marked screenshot, optional register + Terminal Summary check), `registerAvailable()`, `newMobileUser()`, `findTerminal()`, small `.cache` store |
| `common/tests/manageMobileUsers/terminalRegister.spec.ts` | New: TC-TRM-003 .. 021, 029 .. 036 (TC-TRM-036 = Human Action, sheet Automation N) |
| `common/tests/manageMobileUsers/terminalActions.spec.ts` | New: TC-TRM-022, 023 (only the automation's own Active TID is used for the direct delete request), 025, 027 (APH), 028, 037, 038 |
| `common/fixtures/base.ts` | Changed: `terminalRegisterPage` fixture |
| `common/testdata/sheetTests.ts`, `report-notes/*/sheet_links.json` (local) | Changed: TC-TRM-0nn -> TC-APH-BP-TRM-0nn rows 158-184, TC-FB-BP-TRM-0nn rows 168-200 |
| `explore/scan/terminalRegister.scan.ts`, `.gitignore` | New: read-only scan; its results and `/.cache/` ignored |

**Key code:**
```ts
await uploadAndCheck({ reg, form, terminals }, 'TRM-016 run 2: Retail 1972xxxx without its MyDebit pair',
  [{ tid: `1972${b}`, role: 'AMB', type: T('retail'), expect: E('ambPair') }]);
```

**How to run / check:**
```bash
WORKBOOK_SYNC=false ENV_NAME=UAT-APH npx playwright test common/tests/manageMobileUsers/terminalRegister.spec.ts common/tests/manageMobileUsers/terminalActions.spec.ts
WORKBOOK_SYNC=false ENV_NAME=UAT-FASSBAYAR npx playwright test common/tests/manageMobileUsers/terminalRegister.spec.ts common/tests/manageMobileUsers/terminalActions.spec.ts
```

### 2026-12-10 02:13: Test Execution Report: a caption with </script> no longer runs as script (alert "1" pop-up)

**Why:** Derrick: the FassBayar report kept showing a "This page says 1" pop-up. TC-FTP-006 types `<script>alert(1)</script>` into the Fasstap search boxes (special-character check), and its screenshot captions were placed in the report's screenshot JSON inside a `<script>` block. The `</script>` in a caption closed that block, and the browser then ran the payload. The escape meant to stop this did nothing: in TypeScript `'\u003c'` is the `<` character itself.

| File | Change |
|---|---|
| `common/reporters/executionReport.ts` (local only) | Changed: `.replace(/</g, '\\u003c')`, so `<` is written as the 6 characters `\u003c` (JSON reads them back as `<`) |
| `execution-report-uat-fassbayar/` | Rebuilt from the last run (no tests re-run). The 3 captions are now stored escaped and nothing runs |

**How to run / check:**
```bash
WORKBOOK_SYNC=false ENV_NAME=UAT-FASSBAYAR npx playwright test --grep NO_SUCH_TEST   # rebuilds the report from the last run
grep -c "<script>alert(1)" execution-report-uat-fassbayar/test_execution_report.html   # 0
```

### 2026-12-10 01:54: FB FTP-001 .. 007 Fasstap Summary / Details: TC-FTP-001..007, FasstapPage

**Why:** Derrick asked to automate FassBayar FTP-001 to FTP-007 (rows 218-224). Sheet tabs checked: Screen Index SCR-FTP-S01 / S02, Field Registry FR-FTP-S01-001..013 and S02-001..008, Search Standard (FTP-007 row: MID / Business Name, Partial, TD-07), Test Data TD-01 / TD-07, Open Questions OQ-FB-08 (titles "All Readers" / "Reader Details"), OQ-FB-27 (Terminated shows "Suspended Date"; Fasstap status = billing status, independent of the mobile user), Coverage Map, Change Log. The APH sheet has no FTP cases. A read-only scan on 10 Dec found:
- 262 devices: 245 Active, 5 Suspended, 12 Terminated.
- Two search forms: `/fasstap/search?search=` and `/fasstap/list?uuid=&muid=&status=`.
- The MID / Business Name box has a pre-filled value, not a placeholder.
- Export to CSV is `<a href="export">`.
- **TD-07 has no Fasstap device.**

| File / folder | Change |
|---|---|
| `common/pages/FasstapPage.ts` | New: open via Manage Readers > Quicklinks, `searchMid`, `filterBy`, `rowsData`, `result`, `exportFasstapCsv` (download + parse), `openDetailsOf` |
| `common/fixtures/base.ts` | Changed: `fasstapPage` fixture |
| `common/tests/manageReaders/fasstap.spec.ts` | New: TC-FTP-001 (Smoke) .. 007. Read-only except TC-FTP-004. TC-FTP-004: runs its 4 steps (suspend / reinstate a TD-07 mobile user) only when TD-07 has an Active Fasstap device; otherwise it goes to the Human Action table. TC-FTP-005: Human Action (sheet HAR). TC-FTP-007: shared Search Standard runner, known record TD-06 because TD-07 has no device |
| `common/testdata/sheetTests.ts`, `report-notes/uat-fassbayar/sheet_links.json` (local) | Changed: TC-FTP-00n -> TC-FB-BP-FTP-00n, rows 218-224 |
| `explore/scan/fasstap.scan.ts`, `.gitignore` | New: read-only scan; its results (real MIDs / device UUIDs) ignored |

**Key code:**
```ts
await ft.filterBy({ status: 'Suspended' });
const csv = await ft.exportFasstapCsv();   // CSV rows must equal the screen's Total Records
```

**How to run / check:**
```bash
WORKBOOK_SYNC=false ENV_NAME=UAT-FASSBAYAR npx playwright test common/tests/manageReaders/fasstap.spec.ts
```

### 2026-12-10 01:28: Pulled Kai Wen b9271c3 (TRM-001 / 002 Terminal Summary, XCUT-005..008 security / browsers) without the workbook-sync files

**Why:** Derrick asked to pull Kai Wen's latest code and merge it, without disturbing the local workbook auto-sync. Kai Wen's repo keeps the sync and report files tracked, and his `.gitignore` no longer ignores them, so they were kept out of this merge.

| File | Change |
|---|---|
| merge commit | New from Kai Wen: `common/pages/TerminalsPage.ts`, `terminals.spec.ts` (TC-TRM-001 / 002), `securityBrowser.spec.ts` (TC-XCUT-005..008), `screenIndexUrls.ts`, `maliciousUploads.ts`, `portals.config.ts` additions, read-only scans (terminals, securityBrowser, hostSwingPriority), README line, his CHANGELOG entries |
| `common/fixtures/base.ts` | Kept ours (the local-only `sheetExpected.ts` is loaded only when it is on the PC), plus his `terminalsPage` fixture |
| `.gitignore` | Kept ours (sync / report files stay local only), plus his 4 new scan-results lines |
| `common/testdata/sheetTests.ts` | Both sides: TC-XCUT-005..008 and TC-TRM-001 / 002 added to both lists |
| `package.json`, `playwright.config.ts`, `common/utils/receiptRegistry.ts`, `reports/` | Kept ours (he dropped the optional loading of the local reporters / workbook tools, the `workbook:excel-login` script, and deleted `reports/`) |
| `report-notes/*/sheet_links.json` (local) | Not tracked. His 6 new links per portal added. The APH rows of those 6 were corrected +2 to the online workbook (XCUT-005..008 = rows 270-273, TRM-001 / 002 = 156 / 157). Ours kept for ADM-031..033 (263-265, checked online) |
| not changed | every local-only sync / report file (tools/workbook-results, tools/report-generator, common/reporters, sheetExpected.ts, workbook-sync.js, package-reports.js, report-notes registries): byte-identical to the backup taken before the merge |

**How to run / check**
```powershell
npx tsc --noEmit
npm run workbook:check   # Ready, Excel Online sync on
```

### 2026-12-09 17:25: Merge Derrick 11f3787: APH CMP-122/123 Host Swing Priority, FB CMP-010..024, MU / RDR / ADM Search Standard (TC-COMP-099..106, MU-030/031, RDR-017, ADM-031..033)

**Why:** Kai Wen 9 Dec: Derrick pushed his latest code to GitHub main (11f3787, with 3a0158b and his merge dce5335 of our
8c827f1); merge it into TRYOUTII without changing the agreed structure (structure map). Done in a scratch git worktree
first (`git merge --no-commit origin/main` + our uncommitted work on top), checked, then copied in. Nothing committed.
Left out, as in every earlier merge: his removal of the report / workbook-sync files (reporters, tools/, scripts,
sheet_links, sheetExpected, docs/workbook-sync.md) and his edits that make them optional (`playwright.config.ts`,
`base.ts`, `fieldRegistry.ts`, `receiptRegistry.ts`, `package.json` workbook:excel-login), his `reports/` folder
(new top-level folder) and his CHANGELOG / README / .env.example edits. No test-ID clash (269 ids, `uniq -d` empty);
his 21 code files are byte-for-byte his main (line endings aside). Backup of our uncommitted files before the merge:
`%TEMP%/claude/.../scratchpad/tryoutii-uncommitted-before-derrick-11f3787/` (+ `uncommitted.patch`).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts`, `addCompanyValidation.spec.ts`, `addCompanyDuplicates.spec.ts`, `editCompany.spec.ts`, `companyDetails.spec.ts`, `searchStandard.spec.ts` | His: TC-COMP-014 / 015 extended (FB CMP-013 / 019), new TC-COMP-099..104 (FB CMP-010 / 017 / 020..024), TC-COMP-105 / 106 (APH CMP-122 / 123 duplicate Host Swing Priority), TC-COMP-059 + APH CMP-117 |
| `common/tests/manageMobileUsers/mobileUserSearch.spec.ts` | New (his): TC-MU-030 / 031 Search Standard |
| `common/tests/manageReaders/readers.spec.ts` | His: + TC-RDR-017 Search Standard |
| `common/tests/administrator/bankUsers.spec.ts`, `logs.spec.ts`, `planCodes.spec.ts` | His: + TC-ADM-031 / 032 / 033 Search Standard |
| `common/pages/AddCompanyFormPage.ts`, `CompanyDetailsPage.ts` | His changes (PAYMENT_TYPE_LABELS + DuitNow Static QR, Superks, NDPS Wallet; form helpers) |
| `common/utils/hostSwing.ts`, `common/utils/searchStandardListing.ts` | New (his): Host Swing helpers; shared Search Standard runner |
| `explore/scan/hostSwingDuplicate`, `hostSwingScripts`, `muSearchBox`, `parentMidProbe`, `readerTotals` `.scan.ts` | New (his): read-only scans |
| `common/testdata/sheetTests.ts` | His lists + our TC-XCUT-005..008, TC-TRM-001 / 002 |
| `report-notes/uat-aph/sheet_links.json` (local) | + his 9 links: ADM-031..033 -> APH ADM-030..032 (261-263), COMP-059 -> CMP-117 (119), COMP-105 / 106 -> CMP-122 / 123 (124 / 125, his rows: not in our synced copy yet), MU-030 / 031 (152 / 153), RDR-017 (199). Needed: `sheetTestsFor()` reads this file first, without them his tests skip as "other portal only" |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | + his 16 links: ADM-031..033 (291-293), COMP-014 -> CMP-013 (34), 015 -> CMP-019 (40), 069 -> CMP-065 (82), 070 -> CMP-099 (115), 099 -> CMP-017 (38), 100 -> CMP-010 (31), 101 -> CMP-021 (42), 102 -> CMP-022 (43), 103 -> CMP-024 (45), 104 -> CMP-020 (41), MU-030 / 031 (164 / 165), RDR-017 (217); sheet ids / rows read from the synced workbooks |
| `.gitignore` | + his `/explore/scan/results/hostSwingDuplicate-*` (his "local only" block for the report files NOT taken) |

**Committed and pushed (10 Dec, Kai Wen's request):** `b96d970` on `main`, pushed to the private `kaiwen/main` (fast-forward from 8c827f1), with the 9 Dec TRM / XCUT work; `.env` and `test_summary.zip` not included.

**Not run** (no UAT run asked). His new Add / Edit Company tests CREATE companies or press Submit / Confirm (TC-COMP-099,
100, 101, 103, 104, 105, 106); read only: TC-COMP-102, MU-030 / 031, RDR-017, ADM-031..033: run them only with an explicit OK, one portal at a time.

**How to run / check**
```powershell
npx tsc --noEmit
git diff --name-only 8c827f1 origin/main      # his changed files
# list only (inside the rerun script, never a bare --list):  Downloads/TRYOUTII-session-2026-12-08/rerun.sh
```

### 2026-12-09 16:31: ADM_ALLOW_UAT_CHANGES=true turned on in local .env

**Why:** Derrick asked to add `ADM_ALLOW_UAT_CHANGES=true` to `.env`, so data-changing tests run by default
instead of being skipped.

| File / folder | Change |
|---|---|
| `.env` (local, never committed) | Changed: added `ADM_ALLOW_UAT_CHANGES=true` under the Administrator test settings |

**Key code**
```ini
# Data-changing tests (create / edit / suspend / settle / void on UAT) run only when this is true
ADM_ALLOW_UAT_CHANGES=true
```
Read by `common/utils/uatChanges.ts` (`UAT_CHANGES_ALLOWED`), `CreditSettlementPage.submitSettle()` and
`TransactionDetailsPage.submitVoid()`. Settle / void still also need the batch / sale named in `.env`.

**How to run / check**
```powershell
# every run now creates / changes UAT data; --list first to see exactly what runs
npx playwright test --list
# to turn it off for one run only:
$env:ADM_ALLOW_UAT_CHANGES='false'; npx playwright test
```

---

### 2026-12-09 16:30: FB CMP-010 / 013 / 017 / 019 / 021 / 022 / 024 (Add a Company - MID & host, AEON360 / Superks): TC-COMP-014 / 015 extended, TC-COMP-099..103

**Why:** asked to go through these seven Fassbayar cases, add the tests to the existing CMP tests, run them; no workbook
sync until Derrick says so. Rows checked ONLINE (31, 34, 38, 40, 42, 43, 45; all Not Run, none linked). Page script
midCompanySettings.js (9 Dec): "IPP cannot be a primary MID" is ACTIVE, "Primary MID must be a retail MID only" is
commented out; AEON360 rows can tick Superks only, Superks is locked for every other provider; NDPS MIDs use regex_mid_ndps.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | TC-COMP-014: + Maybank IPP row where the portal's Maybank offers IPP (FB CMP-013); TC-COMP-015: + DuitNow Static QR where the FP host offers it (FB CMP-019); new TC-COMP-099 OCBC Retail (CMP-017), TC-COMP-100 first MID row IPP only / QR only (CMP-010), TC-COMP-102 AEON360 partner log (CMP-022, Automation N, human action); `inThisSheet` for sheet-only cases |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | New TC-COMP-101 AEON360 with nothing ticked / UOB with Superks forced (Confirm when the form lets it through) (CMP-021); TC-COMP-103 NDPS MID 5 / 6 / 15 / 16 / letter (CMP-024), Submit only |
| `common/pages/CompanyDetailsPage.ts` | PAYMENT_TYPE_LABELS + DuitNow Static QR, Superks, NDPS Wallet |
| `common/testdata/sheetTests.ts`, `report-notes/uat-fassbayar/sheet_links.json` (local) | The seven FB rows linked |

**Run (Fassbayar 16:05, sync off):** 014, 015, 099, 101, 103 pass; 100 Fail: Run 1 (first row Maybank IPP only) is refused
with "IPP cannot be a primary MID" (sheet / QA Lead 22 Nov: both companies save), Run 2 (first row QR only) saves;
102 human action. Companies created: Maybank (Retail + AMEX + IPP), Fasspay QR, OCBC, Aeon Credit QR-only.

**How to run / check**
```powershell
$env:WORKBOOK_SYNC='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Add an OCBC company|First MID row can be IPP or QR|AEON360 MID|NDPS MID accepts 6" --workers=1
```

### 2026-12-09 16:29: TC-TRM-001 / 002 Terminal Summary (page, searches) in common/tests/manageMobileUsers/

**Why:** Kai Wen asked to dry run baseline **TRM-001 / TRM-002** (APH TC-APH-BP-TRM-001 / 002, rows 154-155; also in the Fassbayar sheet, TC-FB-BP-TRM-001 / 002, rows 166-167) on APH, then code them following the structure map. Dry run first with a read-only scan (4:22 PM), then one shared test file. Terminal Summary is under the Manage Mobile Users menu, so the spec goes in `common/tests/manageMobileUsers/`; the only portal difference (APH's Fassbayar Sync History column) is in `portals.config.ts`.

| File / folder | Change |
|---|---|
| `explore/scan/terminals.scan.ts` | New: read-only dry run (page elements, Delete / Export / Sync History links read only, 5 searches) |
| `common/pages/TerminalsPage.ts` | New: Terminal Summary page (extends `AdministratorPage`, menu `/mobileUser`): `open()`, `readRows()`, `filterBy()`, `searchTid()`, Delete / Sync History / Export locators. No method clicks Delete |
| `common/tests/manageMobileUsers/terminals.spec.ts` | New: **TC-TRM-001** (Smoke) page vs Field Registry SCR-TRM-S01 + sheet Expected Result; **TC-TRM-002** (Smoke) searches by full TID, MID, Mobile User ID, Status = Available, Created Date range (values taken from the listing at run time) |
| `portals.config.ts` | Added only: `TerminalRules` + `terminals` per portal (screen, statuses, columns, `syncHistory`: APH true) |
| `common/fixtures/base.ts` | Added only: `terminalsPage` fixture |
| `common/testdata/sheetTests.ts`, `report-notes/<env>/sheet_links.json` | TC-TRM-001 / 002 linked to both sheets' TRM-001 / 002 |
| `.gitignore` | `/explore/scan/results/terminals-*` (real TIDs / MIDs) |

**Dry run (UAT-APH, 9 Dec 4:22 PM):** All Terminals (`/terminal` -> `/terminal/list`), title "All Terminals \| Soft Space"; search box `#search` hint "Terminal ID" (TID only: a MID there finds nothing); filters `mid`, `muid`, `status` (Select One / Active / Available / Deleted), `from` / `to` read-only pickers, default 09 Sep 2026 - 09 Dec 2026 (today - 3 months); columns TID, Status, Mobile User ID, MID(Business Name), Created Date, Quicklink, Fassbayar Sync History; 103 terminals. Quicklink = Delete link `deleteItem?item=<id>` (none on Active terminals: "-"); "View Sync History >>" pop-up on every row; Export to CSV link `export`. Searches: TID 10029660 -> 2 rows (same TID on two companies), MID filter 1, Mobile User ID 3, Available 24 (all Available), 25 Nov 2026 -> 3 (all that day).

**Run (rerun script, UAT-APH):** 4:27 PM both **pass**; TRM-001 again 4:28 PM after the Field Registry cache was filled (see note) **pass**. Finding: rows show status **"Active(New)"**, which the Status filter does not offer.

**Follow-up 9 Dec 4:40 - 5:05 PM:** (1) read-only scan of all 103 APH terminals (scan now also reads every page and the Active filter): 70 Active(New), 9 Active, 24 Available; the Active filter returns 79 = both kinds; only Active(New) rows have a Delete link; Active(New) is in neither sheet. Finding text in the spec made exact. (2) Fassbayar via the rerun script 4:34 PM: TC-TRM-001 / 002 **fail**: Terminal Summary opens `/issue/generalError` "An error has occurred." (same as XCUT-001 / 004 on 1 Dec). (3) Results typed into both online workbooks (Excel Online): APH rows 156-157 Pass, Fassbayar rows 166-167 Fail (Automation ID, Status, Actual Result, Tester, Execution Date; Build left empty). (4) New read-only scan `explore/scan/terminalsError.scan.ts` (Fassbayar, 4:57 - 5:10 PM): `/terminal` -> 302 `/terminal/list` -> 302 `/issue/generalError` whenever the list holds the **Active** terminal created **23 Nov 2026**: TID 11111116, mobile user bnpldevtest1, MID 123131243243243-FP (Testing Solutions Sdn Bhd 123123). Available / Deleted lists, the last 7 days and every other single day load; Mobile User ID filter bnpldevtest1 alone fails. `.gitignore`: `/explore/scan/results/terminalsError-*`. (5) `explore/scan/terminalsErrorDemo.scan.ts` (5:07 PM): the same steps slowly in a visible browser with a yellow step banner and a screenshot per step (`test-results/scan/terminalsErrorDemo-uat-fassbayar/01..09.png`); run with `--headed`. Reproduced again 5:07 PM as automationfb.

**Notes:**
- Under the rerun script (`WORKBOOK_SYNC=false`) `fieldRegistry()` cannot find the workbook, so a screen not yet in `report-notes/<env>/field_registry.json` is skipped. SCR-TRM-S01 was exported into both caches by hand (`export_field_registry.py`, git-ignored files).
- A plain `npx playwright test --list` rewrites `execution-report-uat-aph/test_execution_report.html` and `test_summary.html` (4:26 PM); both were put back from `Downloads/Test_Reports_2026-12-09.zip`. Use the rerun script, whose `--list` is inside its backup / restore.

**Key code:**
```ts
// portals.config.ts (APH; Fassbayar the same without the last column, syncHistory: false)
terminals: { screen: 'SCR-TRM-S01', statuses: ['Select One', 'Active', 'Available', 'Deleted'],
  columns: ['TID', 'Status', 'Mobile User ID', 'MID(Business Name)', 'Created Date', 'Quicklink', 'Fassbayar Sync History'], syncHistory: true }
// terminals.spec.ts: every row of a search must match, five columns filled
expectOnly(await resultRows(t, 'MID filter'), `MID ${known.mid}`, (r) => r.mid === known.mid);
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts terminals
```
```bash
bash Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-APH trm001-002 TC-TRM-001 TC-TRM-002
```

### 2026-12-09 16:01: Fassbayar dry run + run of XCUT-005 ... 007; security scan uses each sheet's URLs

**Why:** Kai Wen asked to check TC-FB-BP-XCUT-005, 006 and 007 on Fassbayar, dry run first, following the structure map. The tests already exist (shared `common/tests/crossCutting/securityBrowser.spec.ts`, 9 Dec 2:28 PM), so nothing new is coded: the read-only scan was made portal-neutral (its URL lists were the APH sheet's) and run on UAT-FASSBAYAR, then the three tests were run through the rerun script (workbook sync off; full Fassbayar run of 9 Dec 12:03 kept; the script's stale 7 Dec backup was replaced first).

| File / folder | Change |
|---|---|
| `explore/scan/securityBrowser.scan.ts` | Changed: 005 URLs = `screenIndexUrls()` of the environment (was the APH list hard-coded); 007 screens = `PORTAL_PROFILE.crossCutting.uploadScreens` + optional `XCUT007_EXTRA_UPLOADS` (comma-separated). Nothing else changed |
| `execution-report-uat-fassbayar/reruns/2026-12-09-xcut005-007/` | New (git-ignored): the run's report and evidence |

**Results (UAT-FASSBAYAR, 9 Dec 3:58 ... 4:01 PM):**

| Sheet case | Scan | Test |
|---|---|---|
| FB XCUT-005 Protected pages redirect to login (S) | 59 / 59 Screen Index URLs land on `/auth/login`, no data (no `/issue/generalError` as on APH) | TC-XCUT-005 **pass** |
| FB XCUT-006 CSRF / GET toggles (R, sheet manual) | `_csrf` on every POST form; JSESSIONID Secure, SameSite=Lax, **not HttpOnly** (as APH) | TC-XCUT-006 **pass** + finding; replay / cross-site = Human Action |
| FB XCUT-007 Uploads reject malicious files (R) | Bulk Company Upload (Create), Register New Terminal, Register New Readers: no `accept` filter, server check only. Upload Company Logo (SCR-CMP-S09, in the FB sheet): `accept="image/bmp, image/jpeg, image/png, image/gif, image/svg"`, "Only allowed to upload JPEG and PNG format" | TC-XCUT-007 **pass** (part 1: .exe / .jsp / .html refused with "Please upload a valid CSV" on the 3 CSV screens); part 2 (disguised .csv) not run (no ADM_ALLOW_UAT_CHANGES); logo screen not in the test (gap: TC-COMP-087) |

**Key code:**
```ts
const SCREEN_URLS = screenIndexUrls().map((s) => s.path);
const UPLOAD_URLS = [...PORTAL_PROFILE.crossCutting.uploadScreens.map((u) => u.path),
  ...(process.env.XCUT007_EXTRA_UPLOADS ?? '').split(',').map((u) => u.trim()).filter(Boolean)];
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:XCUT007_EXTRA_UPLOADS='/company/uploadCompanyLogo'; npx playwright test --config explore/scan/scan.config.ts securityBrowser
```
```bash
bash Downloads/TRYOUTII-session-2026-12-08/rerun.sh UAT-FASSBAYAR xcut005-007 TC-XCUT-005 TC-XCUT-006 TC-XCUT-007
```

### 2026-12-09 15:50: Dry run of CMP-122 / CMP-123 (duplicate Host Swing Priority): read-only scan

**Why:** Kai Wen asked to study and dry run TC-APH-BP-CMP-122 (Add a Company / Add a Parent Company: duplicate Host Swing Priority refused) and TC-APH-BP-CMP-123 (Edit Company Details: duplicate refused, existing and new MIDs), both added by the QA Lead on 9 Dec, before coding them, following the structure map. Read-only scan on UAT-APH 9 Dec 3:05 PM ... 3:48 PM: Submit only, **Confirm never clicked**, nothing created or saved. Only on the APH sheet (Fassbayar has no Host Swing Priority).

| File / folder | Change |
|---|---|
| `explore/scan/hostSwingPriority.scan.ts` | New: read-only scan. A: Add a Company, a fresh form per case (GP + HLB + UOB Retail rows): priorities 1/1, 1/2/2, 2/1/2, 1/2/3, Retail + TPA, Retail + Aeon Credit Member Info, each Submitted once. B: Add a Parent Company fields. C: Edit Company Details of TD-07: existing priorities, a new MID row ("Add another MID") with a used priority, then an unused one. `HSP_ONLY=edit` runs C only |
| `.gitignore` | Changed: + `/explore/scan/results/hostSwingPriority-*` |

**Results (UAT-APH):**

| Sheet step | Dry run |
|---|---|
| CMP-122 step 1: 2 Retail rows 1 / 1 | "Duplicate Host Swing Priority in form" under **both** rows as soon as the value is typed, but **Submit clears it and Review & Confirm opens** (Confirm button ready). Expected: stays on step 1. Would fail |
| CMP-122 step 2: 1 / 2 / 2 | On-change message under **row 1 only** (holds the 1, not a duplicate); 2 / 1 / 2: under **row 2 only**. The rows holding the duplicate are not marked (sheet's Automation Notes warned of this). Submit again opens the review |
| CMP-122 step 3: 1 / 2 / 3 | No message, review opens (not confirmed) |
| CMP-122 step 4: Retail + TPA / Member Info row | Priority box hidden on the TPA and Member Info rows, no duplicate message |
| CMP-122 step 5: Add a Parent Company | The form has `mid` / `serviceProvider` / `hostSwingPriority` fields but they are **hidden**, and there is no "Add another MID": no MID can be entered, so a duplicate cannot happen there |
| CMP-123 precondition | TD-07 testcreate888 has **one** MID (202610011060002, priority 1). Steps 1 and 4 need 2 Retail MIDs |
| CMP-123 step 2: new MID row with a used priority | Submit **refused**: "Duplicate Host Swing Priority in form" under the existing row and the new row, review does not open (only messages on the form). Same row with priority 2: review opens. Edit blocks correctly; Add does not |

**Key code:**
```ts
// every case on a fresh /company/register form: Submit slides to the review when it is not refused
const runCase = (label, shot, priorities, extra?) => step(label, async () => { ... form.fillCompany(d); form.fillExtraMids(d); ... return submitAndRecord(page, shot); });
// Edit Company new row: the hidden card scheme <select> (page JS errors on a scripted change)
await page.locator(`#step1 select[name="cardScheme${n}"]`).selectOption({ label: 'VISA' }, { force: true });
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts hostSwingPriority
$env:HSP_ONLY='edit'   # Edit Company part only
```

### 2026-12-09 14:28: TC-XCUT-005 ... 008 (protected pages, CSRF, bad uploads, Chrome / Edge) in common/tests/crossCutting/

**Why:** After the dry run (entry 14:18) Kai Wen decided: XCUT-005 "(POST)" screens that show the general error page with no data = pass + finding; XCUT-006 automate the read-only part, replay / cross-site stay a Human Action; XCUT-007 build our own bad files, real uploads only with `ADM_ALLOW_UAT_CHANGES=true`, never Confirm; XCUT-008 one test on Chrome and Edge, no `playwright.config.ts` change. Shared screens on both portals, so the tests go in `common/tests/crossCutting/` (structure map); per-portal data in `portals.config.ts` / `common/testdata/`.

| File / folder | Change |
|---|---|
| `common/tests/crossCutting/securityBrowser.spec.ts` | New: TC-XCUT-005 (Tier S, `@smoke`), 006 (R), 007 (R), 008 (F), tag `@cross-cutting` |
| `common/testdata/screenIndexUrls.ts` | New: each sheet's Screen Index URLs (APH 86, FassBayar 60), `post` flag for "(POST)" screens |
| `common/testdata/maliciousUploads.ts` | New: harmless stand-ins: `.exe` / `.jsp` / `.html` (refused by name when chosen) and a program renamed `.csv` + a CSV with `=cmd` / `@SUM` formulas (server check) |
| `portals.config.ts` | Changed (added only): `CrossCuttingRules.uploadScreens`; APH 4 screens (CMP-S03, TRM-S02, RDR-S07, MU-S13), Fassbayar 3 (CMP-S03, TRM-S02, RDR-S02; logo upload = TC-COMP-087) |
| `common/testdata/sheetTests.ts` | Changed: + TC-XCUT-005 ... 008 on both portals |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: + TC-XCUT-005 ... 008 (APH rows 268 ... 271, Fassbayar 298 ... 301) |
| `README.md` | Changed: cross-cutting row lists the new tests |

| Test | Sheet | Category | What it checks |
|---|---|---|---|
| TC-XCUT-005 | XCUT-005 | S (Smoke) | No session (fresh context): every Screen Index URL lands on Login and shows no signed-in screen; "(POST)" screens on `/issue/generalError` = finding |
| TC-XCUT-006 | XCUT-006 | R (Regression) | Logged in: every POST form on 5 screens has a `_csrf` value, no state-changing GET form; session cookie Secure + SameSite not None; not HttpOnly = finding. Replay / cross-site = Human Action card |
| TC-XCUT-007 | XCUT-007 | R (Regression) | Part 1 (read-only): `.exe` / `.jsp` / `.html` chosen on each upload screen -> "Please upload a valid CSV", Upload never clicked. Part 2 (only `ADM_ALLOW_UAT_CHANGES=true`): disguised `.csv` files uploaded -> rejected, nothing approved; later Submit / Confirm never clicked; without the switch: Human Action note, test keeps part 1's result |
| TC-XCUT-008 | XCUT-008 | F (Full) | Chrome and Edge: Login form, top menu, first 5 listings' Total Records the same; login footer without Edge = finding |

**Results (UAT-APH, 9 Dec 2:2x PM, UAT changes off):** 006, 007 (part 1), 008 pass; 005 first stopped at the 60 s default test timeout on the 80th URL, given 5 minutes, then pass (57 s). Workbook rows 268 ... 271 written by the normal sync (Pass x4, Automation IDs). Findings: 3 APH "(POST)" screens show the general error page; `JSESSIONID` not HttpOnly; login footer does not list Edge. Not run yet: Fassbayar; XCUT-007 part 2.

**Note:** these runs used plain `npx playwright test`, which replaced the morning's full APH report; the report HTML and evidence were put back from `Downloads/Test_Reports_2026-12-09.zip` (12:04), the XCUT runs saved in `execution-report-uat-aph/reruns/2026-12-09-xcut005-008/`. The morning run's `data/` JSON and dated `Test_Execution_Report_2026-12-09.html` are not in the zip (its results are in the workbook).

**Key code:**
```ts
// 005: no cookies at all
const ctx = await browser.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL });
if (u.post && /\/issue\//.test(landed)) { errorPages.push(`${u.path} -> ${landed}`); return; }   // pass + finding
// 007 part 2 only with the switch; part 1 result kept
if (!UAT_CHANGES_ALLOWED && !UAT_PREVIEW) { test.info().annotations.push({ type: 'human-action', ... }); return; }
// 008
for (const channel of ['chrome', 'msedge']) { const b = await chromium.launch({ channel, headless: true }); ... }
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/crossCutting/securityBrowser.spec.ts --list
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/crossCutting/securityBrowser.spec.ts --workers=1
# only XCUT-005 (Smoke)
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/crossCutting/securityBrowser.spec.ts -g "Protected pages redirect"
```

### 2026-12-09 14:25: Search Standard on Administrator lists, APH ADM-030..032 / FB ADM-031..033: TC-ADM-031 / 032 / 033

**Why:** asked to go through APH ADM-030 / 031 / 032 and FB ADM-031 / 032 / 033, add the tests to the existing ADM tests,
run them; no workbook sync until Derrick says so. Same three cases on both portals (APH rows 261-263 local; FB rows
291-293 read ONLINE): All Users (User ID, TD-04), Audit Trail (User ID, TD-01), All Plan Code (Plan code, TD-11).
APH sheet: the Test Case Library numbers them 030 / 031 / 032 while its Search Standard tab (and the FB sheet) use
031 / 032 / 033; APH ADM-031's Area reads "3.5 Add a Company – settings" (it is the Audit Trail). OQ-APH-24 (TD-04 on
APH) still open: test_email used, as the project already does.

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | New: TC-ADM-031 (known record = administrator.testBankUser) |
| `common/tests/administrator/logs.spec.ts` | New: TC-ADM-032 (known record = the logged-in TD-01 user: its activities are always in the 3-month default window) |
| `common/tests/administrator/planCodes.spec.ts` | New: TC-ADM-033 (TD-11 plan code 789, else the first listed plan code with a finding) |
| `common/testdata/sheetTests.ts`, `report-notes/*/sheet_links.json` (local) | APH 030 / 031 / 032 -> rows 261-263, FB 031 / 032 / 033 -> rows 291-293 |

**Run (sync off, 14:16 / 14:20):** all Fail. Both portals: SR-07 blank search ("No record found", the hint is searched)
on all three; Audit Trail also SR-06: "%" / "_" list 288,765 (FB) / 159,808 (APH) records while the default listing
(last 3 months) has 35,737 / 32,685 - the search box ignores the date filter. Everything else as the standard.

**How to run / check**
```powershell
$env:WORKBOOK_SYNC='false'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/administrator -g "search behaviour"
```

### 2026-12-09 14:18: Dry run of XCUT-005 ... 008 (security, browsers): read-only scan

**Why:** Kai Wen asked for a dry run of TC-APH-BP-XCUT-005 ... 008 (both sheets have them: FB XCUT-005 ... 008), following the structure map. As for XCUT-001 / 003 / 004 on 1 Dec, the dry run is a read-only scan first; no test is written yet. Nothing was submitted, no file was chosen or uploaded, no toggle clicked. Run on UAT-APH 9 Dec 2:17 PM (first try 2:00 PM stopped at the 15-minute limit: Company Details froze after login, so each check now has its own time limit).

| File / folder | Change |
|---|---|
| `explore/scan/securityBrowser.scan.ts` | New: read-only scan. 005 opens the 87 Screen Index URLs with no session; 006 looks for `_csrf` on forms and the session cookie flags; 007 reads the 4 upload screens' file inputs; 008 opens Login + Home + All Companies on Chrome and on Edge |
| `.gitignore` | Changed: + `/explore/scan/results/securityBrowser-*` (output has real company counts) |

**Results (UAT-APH):**

| Sheet case | Tier | Automation (sheet) | Dry run |
|---|---|---|---|
| XCUT-005 Protected pages redirect to login | S | Y | 84 / 87 URLs go to `/auth/login`, no data. 3 POST-only URLs (`/admin/updateDetails`, `/admin/updateCardBrandDetails`, `/admin/updateHostSettingDetails`) show `/issue/generalError` "An error has occurred" (no data, but no redirect) |
| XCUT-006 CSRF / GET toggles | R | N (manual by choice) | Every POST form checked has a hidden `_csrf`; Company Summary View Details is a GET form. Session cookie `JSESSIONID`: Secure, SameSite=Lax, **not HttpOnly** (finding). Replay / cross-site steps not done (they would change data) |
| XCUT-007 Uploads reject malicious files | R | Y | Bulk Company Upload, Register New Terminal, Register New Readers, Bulk Mobile User Upload: one `fileData` input each, **no `accept` filter, no type check in the page**: the server is the only check, so the test has to really upload the bad files. Asset pack `APH_System_Portal_Test_Assets_v0.2.zip` not on this PC |
| XCUT-008 Supported browsers | F | Y | Chrome 158 and Edge 158: Login, Home (7 top menus) and All Companies (Total Records) the same. Login footer lists Chrome, Firefox, IE and Safari, **not Edge** (finding); the suite itself runs on Edge |

**Key code:**
```ts
// every check has its own time limit; results saved after each section
async function step<T>(name: string, fn: () => Promise<T>, ms = 120_000): Promise<T | string>
// 005: fresh context, no cookies
const anon = await browser.newContext({ ignoreHTTPSErrors: IGNORE_HTTPS_ERRORS, userAgent: HEADLESS_USER_AGENT, baseURL: BASE_URL });
// 008: both installed channels
for (const channel of ['chrome', 'msedge']) { const b = await chromium.launch({ channel, headless: true }); ... }
```

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts securityBrowser
# output: explore/scan/results/securityBrowser-uat-aph.json, screenshots test-results/securityBrowser-uat-aph/
```

### 2026-12-09 11:50: Search Standard on Reader Summary, APH + FB RDR-017: TC-RDR-017 (in readers.spec.ts); MU tests: every check its own screenshot

**Why:** asked to go through TC-APH-BP-RDR-017 / TC-FB-BP-RDR-017 (5.1 List & search), add the test to the existing
reader tests, run it; no workbook sync until Derrick says so. Same case on both portals (APH row 199; FB row 217 read
ONLINE): Reader Summary searchable by Serial Number, known record TD-13 (reader CSV readers = the automation's QARDR
readers). Read: all columns, Field Registry FR-RDR-S01-001..016, Screen Index, Search Standard, Test Data TD-13,
Open Questions, Validation Rules.

| File / folder | Change |
|---|---|
| `common/tests/manageReaders/readers.spec.ts` | New: TC-RDR-017 (after TC-RDR-016): known reader = first QARDR reader on the Reader Summary; default listing total = "every record"; SR-01..07 on Serial Number with the shared runner |
| `common/utils/searchStandardListing.ts` | Changed: every check takes a captioned screenshot (the report lists screenshots, not passed steps); SR-06 / SR-07 compared with the default listing when given; SR-07 quotes "You are currently viewing", tries Enter (information only) |
| `common/tests/manageMobileUsers/mobileUserSearch.spec.ts` | Changed: known record / default total as steps |
| `common/testdata/sheetTests.ts`, `report-notes/*/sheet_links.json` (local) | TC-RDR-017 linked (APH 199, FB 217) |
| `explore/scan/readerTotals.scan.ts` | New read-only check: Reader Summary totals per status vs "%" |

**Run (sync off, 11:42):** Fassbayar: Fail on SR-07 only (blank search, 14 checks ok). APH: Fail on SR-07 and SR-06:
the default Reader Summary lists 360 readers (= Active 323 + Suspended 9 + Permanently Suspended 28), the search "%"
and "_" return 461 (101 readers the listing never shows under any status filter). MU-030 / 031 synced (APH 152 / 153 at
11:20 after a clean run; FB 164 / 165).

**How to run / check**
```powershell
$env:WORKBOOK_SYNC='false'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageReaders/readers.spec.ts -g "All Readers \(Reader Summary\): search behaviour"
```

### 2026-12-09 10:10: Search Standard on Manage Mobile Users, APH + FB MU-030 / 031: TC-MU-030 / 031; shared runner searchStandardListing.ts

**Why:** asked to go through TC-APH-BP-MU-030 / 031 and TC-FB-BP-MU-030 / 031 (4.1 List & search, 4.2 Register),
create and run the tests. No workbook sync until Derrick says so (9 Dec). Same cases on both portals (APH rows
152 / 153; FB rows 164 / 165 read ONLINE, the local FB copy is stale): Mobile User Summary searchable by Mobile User ID /
TID, Add a Mobile User company search by MID / Name / Authoriser, known record TD-07.

| File / folder | Change |
|---|---|
| `common/utils/searchStandardListing.ts` | New: the multi-attribute SR-01..07 runner moved out of searchStandard.spec.ts (used by TC-COMP-094..097 and TC-MU-030 / 031); Search link or Enter; page-load allowance; SR-04 accepts the record when it contains " value" itself |
| `common/tests/allCompanies/searchStandard.spec.ts` | Changed: imports the runner (no behaviour change) |
| `common/tests/manageMobileUsers/mobileUserSearch.spec.ts` | New: TC-MU-030 (known user from TD-07's company view; first summary user when TD-07 has none, finding), TC-MU-031 (TD-07 MID / name / authoriser) |
| `common/testdata/sheetTests.ts`, `report-notes/*/sheet_links.json` (local) | TC-MU-030 / 031 linked (APH 152 / 153, FB 164 / 165) |
| `explore/scan/muSearchBox.scan.ts` | New read-only check of the two search boxes |

**Run (sync off):** Fassbayar 10:02: both Fail on SR-07 only (blank search = the box's hint text is searched, "No record
found"); FB TD-07 has no mobile user (first summary user used). APH: blocked, the automation account was logged in
elsewhere ("Auto Logged Out", error=concurrent) at 09:55 and 10:07.

**How to run / check**
```powershell
$env:WORKBOOK_SYNC='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/manageMobileUsers/mobileUserSearch.spec.ts --workers=1
```

### 2026-12-09 09:45: Pulled Kai Wen 8c827f1 (Credit Settlements STL-003..015, Transactions TXN-020, team mailbox) without the workbook-sync files

**Why:** asked to pull Kai Wen's latest and merge it, without disturbing the local workbook auto-sync.

| File | Change |
|---|---|
| merge commit | New from Kai Wen: TC-CS-009..020 (STL-004..015), TC-TRX-002..017 (TXN-001..022), `searchStandard.ts`, `receiptRegistry.ts`, `testMailbox.ts` (team mailbox for new companies / parents / bulk uploads), settlement / transaction pages, read-only scans, his 12 CHANGELOG entries of 7-8 Dec |
| `common/utils/receiptRegistry.ts` | Adapted: loads `tools/workbook-results/workbook.js` only when it is on the PC (as fieldRegistry.ts), so a clone without the local tools does not crash |
| `report-notes/*/sheet_links.json` (local) | Kept ours + his 28 new links per portal; his row numbers taken for 85 APH / 83 FB entries (they match the current APH workbook, ours did not) |
| `tools/workbook-results/export_receipt_registry.py` | Kept on this PC, not in the repo (tools/ is local only) |
| not changed | every local-only sync / report file (workbook.js, update_workbook.py, excel-online-sync.js, reporters, workbook-sync.js, sheetExpected.ts): byte-identical to the backup taken before the merge |

**How to run / check**
```powershell
npx tsc --noEmit
npm run workbook:check   # Ready, Excel Online sync on (both workbooks)
```

### 2026-12-09 09:20: APH CMP-117 Switch Company search field validation linked to TC-COMP-059 (APH pass)

**Why:** asked to go through TC-APH-BP-CMP-117 (3.6 Company Details), analyse the portal, create / run the test, report
and sync the APH workbook. The case was added to APH on 7 Dec (OQ-APH-34: APH has the Switch Company search; screen
SCR-CMP-S28, FR-CMP-S28-001 "Search for a Company", maxlength 50, placeholder "MID / Name of Business / Authoriser",
copied from Fassbayar FR-CMP-S11-001, "verify on the first APH run"). Same case as FB CMP-117, already automated as the
shared TC-COMP-059: linked to the APH sheet instead of a new test.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companyDetails.spec.ts` | Changed: TC-COMP-059 comment names APH CMP-117 too |
| `common/testdata/sheetTests.ts` | Changed: TC-COMP-059 in the APH list |
| `report-notes/uat-aph/sheet_links.json` (local) | Changed: TC-COMP-059 -> TC-APH-BP-CMP-117 row 119 |

**Run (APH 09:15):** pass: maxlength 50 and the placeholder match the Field Registry (verified on APH), 51 typed -> 50
kept, blank search "No record found" with no error page (finding), TD-07 MID 202610011060002 found. Row 119 written
locally and through Excel Online, read back online (B = TC-COMP-059, T = Pass).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "Switch Company search: blank, max length and a valid search"
```

### 2026-12-09 08:59: APH CMP-122 / CMP-123 duplicate Host Swing Priority (Add a Company, Add a Parent Company, Edit Company): TC-COMP-105 / 106

**Why:** Derrick asked to automate APH TC-APH-BP-CMP-122 (row 124, area 3.3) and TC-APH-BP-CMP-123 (row 125, area 3.7), added by the QA Lead on 9 Dec: a duplicate Host Swing Priority must not be allowed on Add a Company, Add a Parent Company and Edit Company. Sheet tabs checked: Test Data TD-07 / TD-08, Field Registry FR-CMP-S02/S20/S05-029 and S05-072, Validation Rules regex_hostSwingPriority, Open Questions OQ-APH-35 (the check runs only in the browser, and the on-change check can mark the wrong row), Change Log v1.1 9 Dec. Read-only scans on 9 Dec found:
- APH TD-07 (testcreate888) has one Retail MID only, so CMP-123 creates its own company with two Retail MIDs; TD-07 is not touched.
- APH Add a Parent Company has no MID section, so step 5 of CMP-122 is recorded as a gap.
- The live midCompanySettings.js is the same as the 30 Nov copy (Add and Edit share it).

| File / folder | Change |
|---|---|
| `common/utils/hostSwing.ts` | New: `HSP_DUP`, `hspRows()` (each shown priority box: row, MID, provider, value, message under it), `setHsp()` (types like a user, so the on-change check runs), `describeHsp()` |
| `common/pages/AddCompanyFormPage.ts` | Changed: `fillExtraMids(data, firstRow = 1)`, so the first new row can start after the saved MIDs on Edit |
| `common/tests/allCompanies/addCompanyDuplicates.spec.ts` | Changed: new **TC-COMP-105** (CMP-122, steps 1-5; step 3 creates 1 company); TC-COMP-098 now uses the shared `HSP_DUP` |
| `common/tests/allCompanies/editCompany.spec.ts` | Changed: new **TC-COMP-106** (CMP-123, set-up + steps 1-4; creates 1 company and edits it) |
| `common/testdata/sheetTests.ts`, `report-notes/uat-aph/sheet_links.json` (local) | Changed: TC-COMP-105 -> CMP-122 row 124, TC-COMP-106 -> CMP-123 row 125 |
| `explore/scan/hostSwingScripts.scan.ts`, `explore/scan/parentMidProbe.scan.ts` | New: read-only scans (live page scripts, TD-07 MID rows, the MID section on Add a Parent Company) |

**Key code:**
```ts
// after Submit: the message must be under exactly the rows holding the duplicate, and Review & Confirm must not open
const flagged = (await hspRows(page)).filter((r) => r.error === HSP_DUP).map((r) => r.n);
await form.fillExtraMids({ ...base, extraMids: [added] }, 2);   // Edit: new row after the 2 saved MIDs
```

**How to run / check:**
```bash
WORKBOOK_SYNC=false ENV_NAME=UAT-APH npx playwright test common/tests/allCompanies/addCompanyDuplicates.spec.ts common/tests/allCompanies/editCompany.spec.ts --grep "duplicate Host Swing Priority is not allowed"
```

### 2026-12-09 08:47: FB CMP-020 (AEON360 MID: only Superks, DBA / card scheme / CVM hidden): TC-COMP-104 as a human-action case

**Why:** Derrick asked for a test script for TC-FB-BP-CMP-020 (row 41) even though it can't be automated: "whatever need human action we dont have to run the code, just the test case need to be created ... we label it human action we put it under the human action table". Workbook Status = **N/A** for this human-action case (Derrick's call).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: new **TC-COMP-104**. Runs only where the sheet links it; nothing is executed, it goes straight to the Human Action table with the tester steps |
| `common/testdata/sheetTests.ts` | Changed: TC-COMP-104 added to the UAT-FASSBAYAR list |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | Changed: TC-COMP-104 -> TC-FB-BP-CMP-020, row 41 |
| FassBayar workbook row 41 (Excel Online) | B = TC-COMP-104, T = **N/A**, U = human-action note, W / X / Y set |

**Key code:**
```ts
inThisSheet('TC-COMP-104');
humanAction('Add a Company > MID row: Service Provider = AEON360. Check: ... only Superks can be ticked. Tick Superks > Submit > Confirm ...');
```

**How to run / check:**
```bash
WORKBOOK_SYNC=false ENV_NAME=UAT-FASSBAYAR npx playwright test common/tests/allCompanies/addCompany.spec.ts --grep "AEON360 MID: only Superks"
# -> 1 skipped, Human action items: 1 (execution-report-uat-fassbayar/test_execution_report.html)
```

### 2026-12-08 16:57: Merge Derrick e732422: Company Logo, duplicates in one form, Pre-auth / NDPS, parent HAR, Search Standard (TC-COMP-086 ... 097)

**Why:** Kai Wen 8 Dec: Derrick pushed new cases to his GitHub main (commit e732422, 8 Dec 16:23); merge them, keeping the
agreed structure (structure map). Only e732422 is taken. Left out, as in every earlier merge: his reporting / workbook-sync
changes (reporters, tools/, scripts, `playwright.config.ts`, `base.ts`, `fieldRegistry.ts`, `package.json`, docs), his
`reports/` folder (af1114c) and his CHANGELOG / README / .env.example edits. Checked before merging: no test-ID clash
(his 086 ... 097 are new; TC-ADM-025 exists and he only changed it), his 5 changed shared files were identical to ours
before his edit, no sheet case already linked to another test. Backup:
`scratchpad/backup-before-derrick-e732422/`.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companyLogo.spec.ts` | New (Derrick): TC-COMP-086 upload logo (FB CMP-088, UAT changes), 087 Next without company / .txt file (CMP-089), 088 remove logo (CMP-090, UAT changes), 089 HAR (CMP-100). Fassbayar only |
| `common/tests/allCompanies/addCompanyDuplicates.spec.ts` | New (Derrick): TC-COMP-090 duplicate MID / provider / card scheme in one form (CMP-026, both) |
| `common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts` | New (Derrick): TC-COMP-091 Pre-auth Type CP / CNP saved (FB CMP-029), 092 NDPS Wallet only on an NDPS MID (FB CMP-030). **Press Confirm: create 2 companies each, no UAT-changes gate** |
| `common/tests/allCompanies/searchStandard.spec.ts` | New (Derrick): TC-COMP-094 ... 097 Search Standard SR-01 ... 07 on All Companies, Parent Company Summary, Link search, Switch Company (CMP-118 ... 121, both). Read-only |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (Derrick): + TC-COMP-093 (CMP-084, HAR) |
| `common/tests/administrator/logs.spec.ts` | Changed (Derrick): TC-ADM-025 compares the Audit Trail actions BY NAME with the APH sheet |
| `common/testdata/auditActions.ts` | New (Derrick): `APH_AUDIT_ACTIONS` (sheet Option Lists OPT_AUDIT_ACTION) |
| `portals.config.ts` | Changed (Derrick): `administrator.auditActionCount` -> `auditActions` (APH list, Fassbayar undefined) |
| `common/pages/AdministratorPage.ts` | Changed (Derrick): `captureOptions()` also lists sheet choices MISSING ON PORTAL; long lists in columns, saved as PNG |
| `common/testdata/knownCompanies.ts` | Changed (Derrick): + `logoCompanies` (Fassbayar: TEST COMPANY AUTOMATION 1 / 2) |
| `explore/scan/*` (7 files) | New (Derrick): companyLogo, linkSearchDom, ndpsPreAuth, parentFindB, preAuthDetails, searchStandard, uobSchemesProbe |
| `.gitignore` | Changed (added): his 5 scan result patterns |
| `common/testdata/sheetTests.ts` | Changed: our lists + his IDs (APH + 090, 093 ... 097; Fassbayar + 069, 070, 086 ... 097) |
| `report-notes/uat-aph/sheet_links.json` | Changed (added): TC-COMP-090 -> CMP-026 (row 41), 093 -> CMP-084 (89), 094 ... 097 -> CMP-118 ... 121 (120 ... 123). Needed: `sheetTestsFor()` reads this file first, so without it his tests skip as "other portal only" |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): 086 ... 088 -> CMP-088 ... 090 (104 ... 106), 089 -> CMP-100 (116), 090 -> CMP-026 (47), 091 / 092 -> CMP-029 / 030 (50 / 51), 093 -> CMP-084 (100), 094 ... 097 -> CMP-118 ... 121 (134 ... 137) |

Not changed (follow-up for Kai Wen / Derrick): his `searchStandard.spec.ts` has its own SR-01 ... 07 routine; ours is the
shared `common/utils/searchStandard.ts` (`runSearchStandard()`, TC-TRX-016 / TC-CS-019 / 020). Two copies of one rule set.

**Key code**
```ts
// portals.config.ts (APH)
administrator: { cardBrandLimitColumn: 'Contactless CVM Limit (MYR)', auditActions: APH_AUDIT_ACTIONS, auditRangeLimited: false, ... }
```

**How to run / check**
```powershell
npx tsc --noEmit -p .                                     # clean
$env:ENV_NAME='UAT-APH'; npx playwright test --list       # 255 tests, no duplicate IDs (UAT-Fassbayar: 255)
$env:ENV_NAME='UAT-Fassbayar'; $env:DEMO='false'; npx playwright test common/tests/allCompanies/searchStandard.spec.ts   # read-only
```

---

### 2026-12-08 16:55: TC-COMP-098 duplicate Host Swing Priority in one Add a Company form (APH, not a sheet case)

**Why:** the QA Lead's question on "Bunga Raya 261208101104"; Derrick asked for the result in the Test Execution Report
format, detailed, no workbook sync.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompanyDuplicates.spec.ts` | New: TC-COMP-098 (APH only: form.hostSwingPriorityRequired). Run 1: HLB + UOB Retail MIDs on priority 1; Run 2: TC-COMP-509's 12 MID rows (7 Retail rows on priority 1). Each: rows and priorities recorded, Submit, expects "Duplicate Host Swing Priority in form" and no Review; if Review opens, each MID's priority read from it, Back (never Confirm). Form filling retried once on a fresh form |

**Run (APH 16:47, WORKBOOK_SYNC=false):** Fail: both runs show no message and Review & Confirm opens. Report copy:
`Downloads/APH_Test_Execution_Report_Host_Swing_Priority_2026-12-08.html`.

**How to run / check**
```powershell
$env:WORKBOOK_SYNC='false'; $env:ENV_NAME='UAT-APH'; npx playwright test -g "Duplicate Host Swing Priority in one Add a Company form" --workers=1
```

### 2026-12-08 16:45: Dry run: duplicate Host Swing Priority on APH Add a Company (Cher Lynn, Bunga Raya 261208101104)

**Why:** the QA Lead asked whether merchant "Bunga Raya 261208101104" (APH, no duplicate-priority error) came from
create or edit. It was created by TC-COMP-509 at 10:11 through Add a Company, never edited. The same form entry was
repeated as a dry run to show the portal's answer at Submit.

| File / folder | Change |
|---|---|
| `explore/scan/hostSwingDuplicate.scan.ts`, `.gitignore` | New: TC-COMP-509's 12 MID rows (Host Swing Priority 1 on the 7 Retail rows), Submit only, Confirm never clicked; rows, messages and screenshots saved |

**Result (APH 16:37):** 7 MIDs with Host Swing Priority 1, no message after Submit, Review & Confirm opened (shows
"Host Swing Priority : 1" on all 7). Shareable report: `Downloads/Host_Swing_Priority_Duplicate_APH_2026-12-08.html`.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts hostSwingDuplicate
```

### 2026-12-08 16:40: reports/ folder: 8 Dec Test Execution Reports (APH, FassBayar) and Test Summary pushed

**Why:** Derrick asked to push the report changes with the code (repo stays public, his decision after the reminder that
the reports hold UAT MIDs, company / authoriser names and screenshots). The full execution-report folders (4.4 GB,
files up to 500 MB) cannot go to GitHub (100 MB limit), so the single-file copies of the last runs are pushed.

| File / folder | Change |
|---|---|
| `reports/APH_Test_Execution_Report_2026-12-08.html` | New: single-file report of the APH run 16:02 (64 MB) |
| `reports/FassBayar_Test_Execution_Report_2026-12-08.html` | New: single-file report of the FassBayar run 15:47 (79 MB) |
| `reports/test_summary_2026-12-08.html` | New: Test Summary (its links to the full report folders only work locally) |

**How to run / check:** open the files from GitHub (download) or the local `reports/` folder.

### 2026-12-08 16:30: New companies, parent companies and bulk uploads use the team mailbox softspace.automation@gmail.com

**Why:** Kai Wen 8 Dec: company 261208101104369 (TC-COMP-509, "Bunga Raya 261208101104") was created with the random
authoriser email lim.chee.keong.cyxs@example.com. Every new company or parent company that needs an email should use the
team mailbox softspace.automation@gmail.com as a constant, so its emails can be read.

| File / folder | Change |
|---|---|
| `common/testdata/testMailbox.ts` | New: `TEAM_MAILBOX` = softspace.automation@gmail.com; `CREATION_EMAIL` = .env `AUTHORISER_EMAIL`, else `ADM_TEST_EMAIL`, else `TEAM_MAILBOX` |
| `common/creation/hostCompanyData.ts` | Changed: `AUTHORISER_EMAIL = CREATION_EMAIL` (was .env `AUTHORISER_EMAIL` or a random @example.com): every Add a Company test |
| `common/creation/parentCompanyData.ts` | Changed: parent authoriser email = `CREATION_EMAIL` (was `ADM_TEST_EMAIL` or random) |
| `.env.example` | Changed (added): `AUTHORISER_EMAIL` line |
| `common/testdata/bulkCompanyCsv.ts` (Derrick's, Kai Wen OK 8 Dec) | Changed: column "Authoriser Email" = `CREATION_EMAIL` (was `bulk.auto.<id>@example.com`); "MU Email" unchanged |
| `uat-aph-mpos/.env` (other folder, not committed) | Added `AUTHORISER_EMAIL=softspace.automation@gmail.com` (its code is still da1b2cc: Add a Company only, not bulk) |

Kai Wen 8 Dec: if the portal refuses an authoriser email that is already used, switch to
`softspace.automation+<id>@gmail.com` (same inbox, unique address). Mobile users / bank users already use `ADM_TEST_EMAIL`.

**Key code**
```ts
export const TEAM_MAILBOX = 'softspace.automation@gmail.com';
export const CREATION_EMAIL = (process.env.AUTHORISER_EMAIL || process.env.ADM_TEST_EMAIL || TEAM_MAILBOX).trim();
```

**How to run / check**
```powershell
npx tsc --noEmit -p .
# next company creation (UAT changes): the Review page / Company Details show Email Address softspace.automation@gmail.com
```

### 2026-12-08 16:25: TC-TRX-017 (sheet TXN-020, HAR) + dry run of TC-TRX-001, TC-CS-001 ... 005, 008

**Why:** Kai Wen 8 Dec: check that every case of TXN-001 ... 022 and STL-001 ... 015 is covered. Only TXN-020 (void with
host decline / timeout, sheet Automation HAR, TD-17 host simulator) had no test: added as a Human action test. Then the
older tests of that list not run today were dry run: TXN-006 = TC-TRX-001, STL-001 = TC-CS-001, STL-002 = TC-CS-002 /
003 / 004 / 005 / 008 (Derrick's, unchanged).

| File / folder | Change |
|---|---|
| `common/tests/manageTransactions/transactionDetails.spec.ts` | Changed (added): TC-TRX-017 (TXN-020, Full, Human action) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-TRX-017 -> TXN-020 (APH row 214, FB row 244) |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-017 in both portals' lists |

**Key code**
```ts
async () => { humanAction('void while the TD-17 host simulator declines / times out: failure message, sale not Voided (sheet: HAR)'); }
```

**Dry run 8 Dec 2026 4:2x PM, UAT-APH** (workbook sync off, UAT changes off; `execution-report-uat-aph/reruns/2026-12-08-older-trx-cs`):
TC-CS-001, 002, 003, 004, 005, 008 pass; TC-TRX-001 skipped (no sale today; the known transaction is archived, viewable
22:00 - 06:00 only); TC-TRX-017 skipped (Human action). No other run on the account at the time.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions common/tests/manageCreditSettlements --workers=1
```

### 2026-12-08 16:15: Search Standard for 4 company listings, APH + FB CMP-118..121: TC-COMP-094..097

**Why:** asked to go through TC-APH-BP-CMP-118..121 and TC-FB-BP-CMP-118..121 (3.1 List & search, 3.10 Parent company,
3.11 Link / unlink, 3.6 Company Details), analyse the portal, create and run the tests, report and sync both workbooks.
Same cases on both portals, data-driven from each workbook's "Search Standard" tab (SR-01 .. SR-07, partial match from
1 character, case-insensitive, spaces not trimmed, % _ wildcards, * ? plain text, "No record found", blank = all).
The LOCAL Fassbayar workbook is stale (no CMP-118..121, no Search Standard tab: OneDrive has not refreshed it since
3 Dec); its rows and tab were read ONLINE (rows 134-137) with a read-only Excel for the web reader.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/searchStandard.spec.ts` | New: one SR-01..07 routine; TC-COMP-094 All Companies (MID / Name / Authoriser, TD-06), 095 Parent Company Summary (TD-09; first listed parent when TD-09 is not found), 096 Link search (lists PARENTS: TD-09 parent used, TD-07 finding), 097 Switch Company (pop-up search, TD-06). Results looked for on up to 5 pages (more = not verified) |
| `common/testdata/sheetTests.ts` | Changed: TC-COMP-094..097 in both lists |
| `report-notes/uat-aph|uat-fassbayar/sheet_links.json` (local) | Changed: APH rows 120-123, FB rows 134-137 (online row numbers) |
| `explore/scan/searchStandard.scan.ts`, `parentFindB.scan.ts`, `linkSearchDom.scan.ts`, `.gitignore` | New read-only scans |

**Results (both Fail):**
- Both portals, all listings: blank search shows "No record found" (the box keeps its hint as a value, so the hint text is searched).
- Parent Company Summary: APH matches the START of the value only (middle parts find nothing; the sheet's code note
  says so); Fassbayar often opens "An error has occurred" (/issue/generalError) and TD-09 "parent B" is not listed.
- APH Link search: "Total Records: 1" but the results table has no row (the record is never listed).
- Otherwise full / partial / case / leading space / no match / wildcards behave as the standard.

**Sync:** APH rows 120-123 (local + Excel Online), FB rows 134-137 (Excel Online only: not in the stale local copy);
all read back online (B = Automation ID, T = Fail).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/searchStandard.spec.ts --workers=1
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/searchStandard.spec.ts --workers=1
```

### 2026-12-08 15:21: TC-ADM-025 names the missing / extra Audit Trail actions in the failure note

**Why:** On the APH mpos server (`https://uat-aph-mpos.fasspay.net:8090`) TC-ADM-025 failed with only
"expected 117, portal showed 114", which did not say what was wrong. Asked to make the failure report clear.
Compared one by one: the portal lacks 3 options from the sheet's OPT_AUDIT_ACTION list
(Retry Fassbayar Mirror-Delete, Retrigger Fassbayar Sync, View Fassbayar Sync History). On `10.0.1.30:35190` all 117 are there.

| File / folder | Change | What |
|---|---|---|
| `common/testdata/auditActions.ts` | New | `APH_AUDIT_ACTIONS`: the 117 Action options from the APH workbook, Option Lists tab, OPT_AUDIT_ACTION (repeats kept) |
| `portals.config.ts` | Changed | `administrator.auditActionCount` (number) replaced by `auditActions` (list); APH = `APH_AUDIT_ACTIONS`, Fassbayar = undefined (sheet only says "60+") |
| `common/tests/administrator/logs.spec.ts` | Changed | TC-ADM-025: count check message now lists `missing on portal: ...` / `not in sheet: ...`; same count but different names also fails; screenshot of the Action choices before the check (`captureOptions`) |
| `common/pages/AdministratorPage.ts` | Changed | `captureOptions()`: header "choices on the portal: N \| Excel sheet lists: M"; red "MISSING ON PORTAL" box; lists > 20 numbered in 3 columns and saved as PNG; count-aware compare (sheet repeats) |

**Key code:**
```ts
const missing = expected.filter((e) => { const i = left.indexOf(e); if (i < 0) return true; left.splice(i, 1); return false; });
expect.soft(actions.length, `number of actions (sheet Option Lists OPT_AUDIT_ACTION: ${expected.length}; missing on portal: ...)`)
  .toBe(expected.length);
```
Report note now: `number of actions (sheet Option Lists OPT_AUDIT_ACTION: 117; missing on portal: Retry Fassbayar Mirror-Delete,
Retrigger Fassbayar Sync, View Fassbayar Sync History) - expected 117, portal showed 114`.

**How to run / check:**
```powershell
$env:ENV_NAME='UAT-APH'; $env:BASE_URL='https://uat-aph-mpos.fasspay.net:8090'; $env:WORKBOOK_SYNC='false'
npx playwright test --grep "Audit Trail \(User Activities\): search and filter"
```

---

### 2026-12-08 15:15: Credit Settlements sheet STL-003 ... 015: TC-CS-012 ... 020, dry run on UAT-APH

**Why:** Kai Wen 8 Dec: dry run TC-APH-BP-STL-003 ... 015 following the structure map. Already covered: STL-003 = TC-CS-007
and STL-005 = TC-CS-009 (Derrick's, unchanged), STL-004 = TC-CS-010, STL-006 = TC-CS-011. New: STL-007 ... 015 =
TC-CS-012 ... 020. Read-only scan first (`explore/scan/settlementScreens.scan.ts`). Also found: the Field Registry cache
had no SCR-STL screens, so the registry checks of TC-CS-010 / 011 had been skipped silently: the cache now has
SCR-STL-S01 / S03 / S04 / S05 / S06, and both tests ran with them. The scan hung once in `pdfTexts()` (runaway regex on
the settlement report PDF): fixed.

| File / folder | Change |
|---|---|
| `explore/scan/settlementScreens.scan.ts` | New: read-only scan (dates, list / batch filters, settlement report PDF, Schedule Force Settlement search and step 2; never Confirm / settle) |
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | Changed (added): TC-CS-012 (STL-007, HAR), TC-CS-013 (STL-008 settlement report vs Receipt Registry RPT-01), TC-CS-014 (STL-009 archived date); TC-CS-010 step 1 checks the stand-alone Settle Credit page (`body`) |
| `common/tests/manageCreditSettlements/settlementValidation.spec.ts` | New (`@settlement-validation`): TC-CS-015 (STL-010), 016 (STL-011), 017 (STL-012), 018 (STL-013), 019 (STL-014, Batch No. Search Standard = finding), 020 (STL-015, company search Search Standard) |
| `common/pages/CreditSettlementPage.ts` | Changed (added): `backFromScheduleReview()`, `content`, `listMessage(Text)()`, `isErrorPage()`, `searchBatchRaw()`, `filterRaw()`, `openBatchWithSales()`, `batchTransactions()`, `batchTotalAmount()`, `downloadSettlementReport`, `settlementReport()` (GET with the session), `searchScheduleCompany()` |
| `common/utils/receiptRegistry.ts` | Changed: `pdfTexts()` reads only text streams and its regex cannot backtrack for ever (hung on the settlement report) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-CS-009 -> STL-005; TC-CS-012 ... 020 -> STL-007 ... 015 (APH rows 221, 223 ... 231; FB 252, 254 ... 262) |
| `common/testdata/sheetTests.ts` | Changed: TC-CS-009, 012 ... 020 in both portals' lists |
| `.gitignore` | Changed (added): `/explore/scan/results/settlementScreens-*` |
| `report-notes/uat-aph/field_registry.json` (local, git-ignored) | Re-exported with SCR-STL-S01 / S03 / S04 / S05 / S06 |

**Key code**
```ts
// STL-008: the report opens in a new tab: fetched with the page's session, read with pdfTexts()
const rep = await cs.settlementReport();      // { file: 'receipt_000034.pdf', body }
// STL-013: a different hour -> Review & Confirm -> Back (Confirm never pressed), schedule unchanged
await cs.submitScheduleHour(other); expect(await cs.activeStep()).toBe('Review & Confirm'); await cs.backFromScheduleReview();
```

**Dry run 8 Dec 2026, UAT-APH** (workbook sync off, UAT changes off; `execution-report-uat-aph/reruns/2026-12-08-stl-*`):
TC-CS-007 pass; TC-CS-009 pass (step 1 only); TC-CS-010 skipped (steps 1 + 3 pass incl. SCR-STL-S06; settling needs a
new Pending batch); TC-CS-011 pass (now with SCR-STL-S05); TC-CS-012 skipped (HAR); TC-CS-013 pass (findings: footer
without "©"; report tables differ from RPT-01: Issuer / No. of Sales / Base / Tip / No. of Refund and No. / Date /
Acquirer / Authorization / Card No. / Verification / Total); TC-CS-014 skipped (archive only 22:00 - 06:00);
TC-CS-015 pass (no maxlength anywhere); TC-CS-016 pass; TC-CS-017 pass (blank search: "No record found", no mandatory
message); TC-CS-018 pass; TC-CS-019 pass with finding (Batch No. exact numeric match, 3/13 rules); TC-CS-020 FAIL:
blank search lists nothing (SR-07; the box sends its default text), every other rule OK.
First run: TC-CS-013 / 020 were logged out by another run on the same account (uat-aph-mpos, 3:00 - 3:06 PM); TC-CS-010
/ 016 had code fixes. All reran.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settlementScreens
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageCreditSettlements --grep "@settlement-actions|@settlement-validation" --workers=1
```

### 2026-12-08 14:30: Linked company payments while the parent is suspended, APH + FB CMP-084 (HAR): TC-COMP-093; N/A rows are never overwritten

**Why:** asked to go through TC-APH-BP-CMP-084 and TC-FB-BP-CMP-084 (area 3.10 Parent company), analyse the portal, create
and run the test, report and sync both workbooks. Same case on both portals, sheet Automation = HAR (card and QR sale on
a TD-19 device while the parent is suspended). The portal part (suspend the parent, linked companies stay Active) is
TC-COMP-513 (CMP-083). Read: rows APH 89 / FB 100, Test Data TD-09 / TD-19, Field Registry FR-CMP-S26-001..009 /
S05-015, README status values, Open Questions. The APH row was "N/A" (set by hand; 4 APH rows have it): Derrick chose
to keep it.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/parentCompany.spec.ts` | New: TC-COMP-093 (HAR): listed under Human Action with the data to use (APH: suspend parent testingparentcompany1, linked QA HLB Test 0113 / 0114; FB: no suspend parent recorded yet) |
| `common/testdata/sheetTests.ts` | Changed: TC-COMP-093 in both lists |
| `report-notes/uat-aph|uat-fassbayar/sheet_links.json` (local) | Changed: TC-COMP-093 -> APH CMP-084 r89, FB CMP-084 r100 |
| `tools/workbook-results/update_workbook.py` (local) | Changed: `QA_DECISIONS = {"N/A", "Retired"}`: a row with that Status keeps it (only Automation ID written); the ledger never re-applies over it |

**Key code**
```python
qa_status = str(ws.cell(r, cols["Status"]).value or "").strip()
if qa_status in QA_DECISIONS:
    kept.append((case_id, r, f"Status {qa_status} is a QA decision"))
    continue
```

**Run / sync:** FB row 100 = Blocked + the human-action reason; APH row 89 keeps N/A, Automation ID TC-COMP-093.
Both read back online (B, T).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Payments by a linked company fail while its parent is suspended"
npm run workbook:sync -- UAT-APH --dry-run   # shows "kept as it is (Status N/A is a QA decision)"
```

### 2026-12-08 14:10: Pre-auth Type saved (FB CMP-029): TC-COMP-091; NDPS Wallet only on an NDPS MID (FB CMP-030): TC-COMP-092

**Why:** asked to go through TC-FB-BP-CMP-029 and 030 (area 3.3 Add a Company - MID & host, every column and related
tab), analyse the portal, create and run the tests, report and sync the Fassbayar workbook. Neither row was linked.
Read: Test Case Library rows 50 / 51, Field Registry FR-CMP-S02-016, 020, 032..044, 051, Host Matrix HM-HLB-04 /
HM-NDPS-01, Validation Rules regex_mid_ndps, Option Lists, Open Questions (none), other NDPS / Pre-auth cases.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompanyPreAuthNdps.spec.ts` | New: TC-COMP-091 HLB Pre Auth MID (HLB VISA / MASTERCARD) with CP, then CNP: Review shows "Pre-auth Type : ..." (FR-CMP-S02-051), saved value read back on Edit Company Details; TC-COMP-092 UOB: NDPS Wallet disabled; NDPS MID: NDPS Wallet + 11 schemes shown, Boost / TNG / DuitNow QR ticked, Review and Company Details show them. !! creates 3 companies per run |
| `common/testdata/sheetTests.ts` | Changed: FB list + TC-COMP-091 / 092 |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | Changed: 091 -> CMP-029 r50, 092 -> CMP-030 r51 |
| `explore/scan/ndpsPreAuth.scan.ts`, `explore/scan/preAuthDetails.scan.ts`, `.gitignore` | New read-only scans (MID row controls per provider; where a saved Pre-auth Type shows) |

**Findings:** NDPS Wallet (#ndpsQrCheckbox{n}) is disabled for every provider except NDPS; its 11 schemes appear once
ticked. Pre-auth Type (#preAuthTypeEnable{n} CP / #preAuthTypeDisable{n} CNP, CNP default) shows after Pre Auth.
Company Details does not show Pre-auth Type (MID block: MID, DBA, Status, Service Provider, Payment Type; the "›"
reopens the same page): the Field Registry has "Pre-auth Type :" only on Add a Company, so the test reads the saved
value on Edit (finding on TC-COMP-091, not a failure). An open chosen list (#cvmSettingMain0) covers the boxes under
the card schemes: closed before ticking.

**Run (Fassbayar, 14:01, sync on):** TC-COMP-091 pass, TC-COMP-092 pass. Rows 50 and 51 written locally and through
Excel Online, read back online (B = Automation ID, T = Pass). (An earlier 13:53 run synced a Fail for row 51 from the
open-list script issue; overwritten by the 14:01 run.)

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Pre-auth Type choice is saved|NDPS Wallet and its 11 QR schemes" --workers=1
```

### 2026-12-08 14:05: STL-004 batch settled (Kai Wen OK), TXN-022 = finding, APH sheet ID fix

**Why:** Kai Wen 8 Dec, replies to the 12:26 questions: (1) TXN-022: record the exact-match search as a finding;
(2) settling a real batch is OK on UAT; (3) TD-06 for STL-006 OK (nothing saved, so no other test is affected);
(4) reorganise the sheet ID mismatch; (5) void OK (still needs the sales, see below).
Read-only scan first (`explore/scan/voidCandidates.scan.ts`): the only sale of today / yesterday on APH is the QR sale
10029642071226000224 (Approved, Void Payment Now shown); no card sale. Pending batches: 000061/00005536 (onn456, 0 sales),
000001/10029658 (abguat02, 4 sales), 000128/00000204 (onn456, 0 sales), 000001/00000018 (preauth, 2023).
TC-CS-010 then settled **batch 000061 / TID 00005536** (`ADM_ALLOW_UAT_CHANGES=true` for this one run only, `--list` = 1 test):
"The credit settlement for this batch was successful", MYR 0.00; after: status Successful, no Settle Credit,
"Download Settlement Report" shown (`explore/scan/settledBatchCheck.scan.ts`). The Settle Credit page and its result
page (`/creditSettlement/doSettle`) are stand-alone (no top menu, no `#rightMainContent`): two fixes below.

| File / folder | Change |
|---|---|
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | Changed: step 2 goes to `/creditSettlement/list` before `open()` (the Settle Credit page has no top menu); counts the batch's transactions (finding) and checks "transactions Settled" only when there are any; checks the Complete page text |
| `common/pages/CreditSettlementPage.ts` | Changed: `submitSettle()` reads the result page's `body` (stand-alone page) |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed: TC-TRX-016 (TXN-022) records the Search Standard differences as a finding (portal = exact match); fails only on an error page |
| `explore/scan/voidCandidates.scan.ts` | New: read-only scan of the sales of today / yesterday (void link) and the Pending batches |
| `explore/scan/settledBatchCheck.scan.ts` | New: read-only check of the batch named in `<ENV>_SETTLE_BATCH` |
| `.gitignore` | Changed (added): `/explore/scan/results/voidCandidates-*`, `/explore/scan/results/settledBatchCheck-*` |
| `.env` (not committed) | Added `UAT_APH_SETTLE_BATCH=000061/00005536` (now settled: the next run skips step 2 until a new Pending batch is named) |
| APH workbook (OneDrive), sheet Search Standard A23 | `TC-APH-BP-TXN-023` -> `TC-APH-BP-TXN-022` (the case's ID in the Test Case Library); only that cell changed, backup in the session scratchpad |

**Key code**
```ts
// TXN-022: rules the portal does not meet = finding; only an error page fails
expect(checks.filter((c) => c.actual === 'ERROR PAGE').map((c) => `${c.rule} ${c.value}`)).toEqual([]);
// STL-004 step 2: the Settle Credit page is stand-alone
await cs.page.goto('/creditSettlement/list');
```

**Runs 8 Dec 2026, UAT-APH** (`execution-report-uat-aph/reruns/2026-12-08-settle-stl004*`, `-search-std-finding`):
TC-CS-010 run 1 failed before Submit (top menu), run 2 SETTLED batch 000061 then failed reading the result page (fixed,
checked read-only after); TC-TRX-016 pass with finding (3/13 rules as the sheet). Note: workbook Open Questions OQ-APH-31
(QA Lead 7 Dec) says Transaction ID should match partial and "expect these cases to fail until changed".

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts voidCandidates
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settledBatchCheck
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-summary --workers=1
```

### 2026-12-08 12:55: Duplicates in one Add a Company form, APH + FB CMP-026: TC-COMP-090; Excel Online sync picks the sheet and clears session filters

**Why:** asked to go through TC-APH-BP-CMP-026 and TC-FB-BP-CMP-026 (area 3.3 Add a Company - MID & host, every column
and related tab), analyse the CMP module on both portals, create and run the test, report and sync both workbooks.
Neither row was linked (APH still showed a v1.0 "TC-COMP-003 pass"; TC-COMP-003 is CMP-091 now). Read: Field Registry
APH FR-CMP-S02-001 / 004, FB 145 / 146 / 147 / 052; Validation Rules (midCompanySettings.js); Host Matrix (both);
Test Data TD-06 (APH), HM-UOB-01 (FB); Option Lists OPT_SP / OPT_CS; Open Questions.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompanyDuplicates.spec.ts` | New: TC-COMP-090, three runs on a full valid company, Submit only (Confirm never clicked): 1 same MID twice (Hong Leong Retail + Pre Auth), 2 two UOB Retail MIDs (first two schemes UOB offers), 3 VISA on an Aeon Credit and a Global Payment MID |
| `common/testdata/sheetTests.ts` | Changed: TC-COMP-090 in both lists |
| `report-notes/uat-aph|uat-fassbayar/sheet_links.json` (local) | Changed: TC-COMP-090 -> TC-APH-BP-CMP-026 r41, TC-FB-BP-CMP-026 r47 |
| `explore/scan/uobSchemesProbe.scan.ts` | New read-only probe: UOB card scheme list on row 1 (APH holds all 27, incl. UOB VISA) |
| `tools/workbook-results/excel-online-sync.js` (local) | Changed: goes to `'Test Case Library'!A1` first (APH opened on another tab); `--clear-filters` = Sort & Filter > Clear when "Filters applied" (APH Status = "Not Run" filter hid row 41; session view only); debug line + screenshot with EXCEL_ONLINE_DEBUG |
| `tools/workbook-results/workbook.js` (local) | Changed: the sync passes `--clear-filters` |

**Page script midCompanySettings.js (fetched 8 Dec, both portals):** "Duplicate MID in form" = same MID + same
provider; every "Duplicate service provider in form" check is commented out; "Duplicate card scheme in form" on APH for
any two MIDs (not GP+GP, ACS+ACS, MyDebit), on Fassbayar for IPP MIDs only.

**Run (sync on):** both **Fail**. APH (12:37): Run 1 pass, Run 2 fail (no message, Review & Confirm opened), Run 3 pass.
Fassbayar (12:17): Run 1 pass, Runs 2 and 3 fail (no message, review opened). Nothing created. Workbooks: APH row 41 and
FB row 47 written locally and through Excel Online, read back online (B = TC-COMP-090, T = Fail).

```mermaid
flowchart LR
  A[Open workbook in Excel for the web] --> B["Name Box: 'Test Case Library'!A1"]
  B --> C{"Filters applied?"}
  C -- yes --> D["Sort & Filter > Clear (this session)"] --> E
  C -- no --> E[Each row: column A = TC ID? then type cells, read back]
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "Duplicate MID, duplicate service provider and duplicate card scheme" --workers=1
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Duplicate MID, duplicate service provider and duplicate card scheme" --workers=1
```

### 2026-12-08 12:26: TC-TRX-015 / 016, TC-CS-010 / 011 (sheet TXN-021 / 022, STL-004 / 006)

**Why:** Kai Wen 8 Dec: dry run TC-APH-BP-TXN-021, TXN-022, STL-004, STL-006 following the structure map, and note
what needs Kai Wen's confirmation. Read-only scan first (`explore/scan/settlementActions.scan.ts`): Settle Credit is
shown only on the Pending batch (href `settleCredit?itemid=<n>&withinRange=true`), not on Successful / Unsuccessful /
Processing; Schedule Force Settlement step 2 for TD-06 shows "Current Schedule Daily at 01:00" (and "Default daily
settlement at 11pm."); Submit with 01:00 is refused on step 2 ("Please select a different time if you wish to
reschedule"); Submit with 23:00 opens Review & Confirm (scan pressed "Back to Previous Page", never Confirm). The step
bar ids start at 0 here (`#info1` = Details).

| File / folder | Change |
|---|---|
| `explore/scan/settlementActions.scan.ts` | New: read-only scan (Settle Credit per batch status; schedule same time; never Confirm, never settles) |
| `.gitignore` | Changed (added): `/explore/scan/results/settlementActions-*` |
| `common/utils/searchStandard.ts` | New: `runSearchStandard()`: the Search Standard rules SR-01 ... SR-07 for ANY listing (sheet: "same function for every listing") |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed (added): TC-TRX-015 (TXN-021, Full), TC-TRX-016 (TXN-022, Full) |
| `common/pages/TransactionSummaryPage.ts` | Changed (added): `searchRaw()`, `isErrorPage()` |
| `common/tests/manageCreditSettlements/settlementActions.spec.ts` | New: TC-CS-010 (STL-004, Smoke; settling = UAT changes + named batch), TC-CS-011 (STL-006, Full); tag `@settlement-actions` |
| `common/pages/CreditSettlementPage.ts` | Changed (added): `openFirstBatchWithStatus()`, `settleCreditHref()`, `openSettleCreditReview()`, `submitSettle()` (the only settle click, throws unless `ADM_ALLOW_UAT_CHANGES=true`), `openScheduleFor()`, `currentSchedule()`, `activeStep()`, `submitScheduleHour()` |
| `common/testdata/settleBatches.ts` | New: the batch to settle, from `.env` `<ENV>_SETTLE_BATCH=<Batch No.>/<TID>` |
| `report-notes/uat-aph/sheet_links.json` | Changed (added): TC-TRX-015 / 016 -> TXN-021 / 022 (rows 215 / 216), TC-CS-010 / 011 -> STL-004 / 006 (rows 220 / 222) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-TRX-015 -> TXN-021 (245), TC-TRX-016 -> **TXN-023** (247: on the Fassbayar sheet TXN-022 is Bill Payment Report), TC-CS-010 / 011 -> STL-004 / 006 (251 / 253) |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-015 / 016, TC-CS-010 / 011 in both portals' lists |

**Key code**
```ts
// one Search Standard function for every listing
const checks = await runSearchStandard({ search: (v) => trx.searchRaw(v), read: async (rec) => ({ ... }) }, record);
// STL-006: the current time again -> refused on step 2, nothing changed
await cs.submitScheduleHour(current);
expect(await cs.activeStep(), 'still on step 2').toBe('Details');
```

**Dry run 8 Dec 2026, UAT-APH** (workbook sync off, `ADM_ALLOW_UAT_CHANGES` not set, nothing settled or rescheduled;
`execution-report-uat-aph/reruns/2026-12-08-search-stl*`, `-search-std`):
TC-TRX-015 pass (findings: no maxlength on the search box in the sheet or the page; no dropdown);
TC-TRX-016 FAIL: the Transaction ID search is exact match: SR-01 full value, SR-06 `*` / `?` OK; partial (SR-02),
wildcards % _ (SR-06) and blank (SR-07) list nothing, and SR-04 / SR-05 show "Archive data can only be viewed between
22:00 and 06:00..." instead of "No record found" (the sheet's own Search Standard notes "Exact match; not trimmed" for
this listing) -> Kai Wen to decide: sheet or portal;
TC-CS-010 skipped (step 3 passed: Settle Credit only on Pending; step 1 Review & Confirm opened, not submitted;
step 2 settling needs UAT changes + a named batch);
TC-CS-011 pass (after one fix: the step bar ids start at 0 on this page).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts settlementActions
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageCreditSettlements --grep @settlement-actions --workers=1
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-summary --workers=1
```

### 2026-12-08 11:57: TC-TRX-012 / 013 / 014 (sheet TXN-013 / 014 / 015: void)

**Why:** Kai Wen 8 Dec: dry run TC-APH-BP-TXN-013 / 014 / 015 and write them following the structure map. These void a
sale (Submit on the Void Payment page = `doVoid`), which cannot be undone, so: the void steps run ONLY with
`ADM_ALLOW_UAT_CHANGES=true` AND a sale named in `.env` for that purpose (never "the newest sale": it could be
someone else's); the read-only steps (who is offered "Void Payment Now", the void URL opened directly) always run.
Same cases on the Fassbayar sheet (TC-FB-BP-TXN-013 / 014 / 015): shared tests in the same spec, no portal branch.

| File / folder | Change |
|---|---|
| `common/tests/manageTransactions/transactionDetails.spec.ts` | Changed (added): TC-TRX-012 (TXN-013, Smoke, UAT changes), TC-TRX-013 (TXN-014, Smoke), TC-TRX-014 (TXN-015, Full), helper `voidSale()` |
| `common/testdata/voidTransactions.ts` | New: the sales to void, from `.env` per environment: `<ENV>_VOID_TRX_ID` (card, TXN-013), `<ENV>_DOUBLE_VOID_TRX_ID` (TXN-014 step 3), `<ENV>_VOID_QR_TRX_ID` (DuitNow / Fasspay QR, TXN-015) |
| `common/pages/TransactionDetailsPage.ts` | Changed (added): `itemId()`, `openVoidUrl()` (read only), `submitVoid()` = the ONLY void click, throws unless `ADM_ALLOW_UAT_CHANGES=true` |
| `common/pages/TransactionSummaryPage.ts` | Changed (added): `openDetailsOf(trxId)`, `rowsOfTodayAndYesterday()` |
| `report-notes/uat-aph/sheet_links.json` | Changed (added): TC-TRX-012..014 -> TC-APH-BP-TXN-013..015 (rows 211..213) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-TRX-012..014 -> TC-FB-BP-TXN-013..015 (rows 237..239) |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-012..014 in both portals' lists |

**Key code**
```ts
// the only void click in the framework
async submitVoid(twice = false): Promise<string> {
  if (process.env.ADM_ALLOW_UAT_CHANGES !== 'true') throw new Error('submitVoid() voids a sale: needs ADM_ALLOW_UAT_CHANGES=true');
  ...
}
// TXN-014 step 1 (read only): Void Payment Now shown <=> status Approved
if (offered !== (status === 'Approved')) bad.push(...);
```

**Dry run 8 Dec 2026 11:5x, UAT-APH** (workbook sync off, `ADM_ALLOW_UAT_CHANGES` not set, nothing voided,
`execution-report-uat-aph/reruns/2026-12-08-txn-void2`): 3 skipped (Human action).
TC-TRX-012: UAT changes not allowed. TC-TRX-013: step 1 checked yesterday's Approved sale 10029642071226000224 (Void
Payment Now shown = correct); no Settled / Voided / Declined / Refunded sale today or yesterday, so steps 1 (other
statuses) and 2 not done; step 3 needs UAT changes + a named sale. TC-TRX-014: step 1 needs UAT changes + a named QR
sale; step 2: the only QR sale is AEON QR (not a non-voidable wallet).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-details --workers=1
# void steps, only with an explicit OK: name the sales in .env (UAT_APH_VOID_TRX_ID=..., UAT_APH_DOUBLE_VOID_TRX_ID=...,
# UAT_APH_VOID_QR_TRX_ID=...), --list the exact filter first, then run with ADM_ALLOW_UAT_CHANGES=true
```

### 2026-12-08 11:49: TC-TRX-007 ... 011 (sheet TXN-008 ... 012: Transaction Details, receipts, Export CSV, Void page)

**Why:** Kai Wen 8 Dec: dry run TC-APH-BP-TXN-008 / 009 / 010 / 011 / 012 and write them following the structure map.
A read-only scan first (`explore/scan/transactionDetails.scan.ts`): Details sections and labels; "Void Payment Now" is
`a.fancybox#btnVoid` href `void?itemid=<n>` (a pop-up page); the Void Payment page is stand-alone (no
`#rightMainContent`), its Submit runs `doVoid` (never pressed); receipts download as `receipt_<trxId>.pdf`
(JasperReports, Helvetica / Arial, Flate: text readable with `node:zlib`, no PDF library); Export to CSV is shown only
when the day has rows. Same cases on the Fassbayar sheet (TC-FB-BP-TXN-008 ... 012): ONE shared spec, no portal branch.
Also: both workbooks gained rows, so 90 APH / 88 Fassbayar links in `sheet_links.json` pointed at old row numbers
(report links only: the workbook sync finds rows by TC ID). All re-matched by sheet ID.

| File / folder | Change |
|---|---|
| `explore/scan/transactionDetails.scan.ts` | New: read-only scan (details, receipts, Void Payment page opened but never submitted, Export to CSV) |
| `common/tests/manageTransactions/transactionDetails.spec.ts` | New: TC-TRX-007 (TXN-008, Smoke), 008 (TXN-009, Full), 009 (TXN-010, Full), 010 (TXN-011, Full), 011 (TXN-012, Smoke); tag `@transaction-details` |
| `common/pages/TransactionDetailsPage.ts` | Changed (added): `values()`, `voidPageHref()`, `voidPage`, `openVoidReview()` (no locator for Submit), `downloadReceipt()`, `fullCardNumbersInSource()` |
| `common/pages/TransactionSummaryPage.ts` | Changed (added): `openNewestDetails()` (today, else yesterday), `exportCsv()` |
| `common/utils/receiptRegistry.ts` | New: Receipt Registry cache reader, `receiptIdsFor()` (payment type / CVM -> RCP IDs), `pdfTexts()` |
| `tools/workbook-results/export_receipt_registry.py` | New: exports the workbook's Receipt Registry to `report-notes/<env>/receipt_registry.json` (local) |
| `.gitignore` | Changed (added): `/report-notes/*/receipt_registry.json`, `/explore/scan/results/transactionDetails-*` |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-TRX-007..011 -> TC-APH-BP-TXN-008..012 (rows 206..210); 90 row numbers updated |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-TRX-007..011 -> TC-FB-BP-TXN-008..012 (rows 232..236); 88 row numbers updated |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-007..011 in both portals' lists |

**Key code**
```ts
// test data: newest sale of today, else of yesterday (APH lists yesterday in the day)
const t = await transactionSummaryPage.openNewestDetails();
// TXN-010: receipt type from payment type / CVM, PDF text vs the Receipt Registry lines (QR sale -> RCP-11 / 12)
const ids = receiptIdsFor({ status, paymentType, verification });
const texts = pdfTexts(pdf);
// TXN-012: Void Payment page opened as a page, Submit (doVoid) never pressed
await transactionDetailsPage.openVoidReview();
```

**Dry run 8 Dec 2026, UAT-APH** (workbook sync off, `execution-report-uat-aph/reruns/2026-12-08-txn-details` and `-txn-void`),
on yesterday's QR sale 10029642071226000224 (no sale today):
TC-TRX-007 pass; TC-TRX-008 pass (PAN 888899******0561, expiry / cardholder blank: finding); TC-TRX-009 RCP-11 / 12
pass, then skipped (Human action: the other receipt types need TD-16g sales); TC-TRX-010 skipped (no sale today, so no
Export to CSV); TC-TRX-011 pass (findings: "Void Payment (Review & Confirm)" = heading + step; Invoice No. "224" vs
details "000224"; date format). First TC-TRX-011 run: logged out with `error=concurrent` (the account signed in
elsewhere), then two fixes (Void page has no `#rightMainContent`; Details values read with the full label list).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionDetails
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-details --workers=1
```

### 2026-12-08 11:45: TC-TRX-004 step 2 follows the portal (yesterday's rows = finding)

**Why:** Kai Wen 8 Dec: "Follow the portal" for sheet TXN-003 step 2. On APH, Date = yesterday (07 Dec 2026) lists
1 transaction during the day; the sheet expects no older data. Like step 3 (7 Dec), the rows are now a remark
(finding), not a fail. The rows must still all be yesterday's.

| File / folder | Change |
|---|---|
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed: TC-TRX-004 step 2 no longer expects 0 rows; rows dated yesterday only, count recorded as a finding |

**Key code**
```ts
expect(dates.filter((d) => d !== portalDaysAgo(1)), `rows not dated yesterday (${portalDaysAgo(1)})`).toEqual([]);
found.push(dates.length ? `Step 2: Date = yesterday (...) lists ${dates.length} transaction(s) ...; Kai Wen 8 Dec 2026: follow the portal` : ...);
```

**Dry run 8 Dec 2026 11:4x, UAT-APH** (workbook sync off, `execution-report-uat-aph/reruns/2026-12-08-txn004-portal`):
TC-TRX-004 pass, findings: step 2 yesterday lists 1 transaction; step 3 older ID found (7 Dec finding).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-summary --workers=1
```

### 2026-12-08 11:30: Company Logo CMP-088 / 089 / 090 (Fassbayar): TC-COMP-086..088; CMP-100 HAR: TC-COMP-089

**Why:** asked to go through FB sheet cases CMP-065, 088, 089, 090, 099, 100 (every column and the related tabs), analyse
the portal's CMP module, create and run the tests, build the report and sync the results to the Fassbayar workbook.
CMP-065 / 099 were already linked (TC-COMP-069 / 070, HAR). New: the three Company Logo cases (Automation Y) and
CMP-100 (HAR). Read: Test Case Library rows 82, 104-106, 115-116; Test Data (TD-01, 07, 09, 14, 15, 19), Screen Index
S05 / S09 / S10 / S15, Field Registry FR-CMP-S09-001..008 / S10-001..005, Open Questions OQ-FB-08; APH Test Data too.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companyLogo.spec.ts` | New: TC-COMP-086 upload a PNG (400x180, made per run) to TD-07 + TEST COMPANY AUTOMATION 2, both then on Remove Company Logo, logos removed again; 087 Run 1 "Please select a merchant", Run 2 .txt rejected; 088 remove a logo (precondition: uploads one), company no longer listed; 089 HAR |
| `common/testdata/knownCompanies.ts` | New: `logoCompanies` (FB: TEST COMPANY AUTOMATION 1 / 2, no logo before) |
| `common/testdata/sheetTests.ts` | Changed: FB list + TC-COMP-086..089 |
| `report-notes/uat-fassbayar/sheet_links.json` (local) | Changed: 086 -> CMP-088 r104, 087 -> CMP-089 r105, 088 -> CMP-090 r106, 089 -> CMP-100 r116 |
| `explore/scan/companyLogo.scan.ts`, `.gitignore` | New read-only scan of both logo screens (non-GET requests aborted); results git-ignored |

**Portal findings (scan + run 8 Dec)**
- Upload accepts bmp/jpeg/png/gif/svg in the file box although the hint says only JPEG and PNG.
- The page's own messages (select an image, invalid type / size, upload failed) are empty: a .txt is rejected with no message (finding on TC-COMP-087).
- A Next clicked while the upload is still finishing leaves every Next dead (`e.preventDefault()` with no `e`); the test waits for the upload and clicks again once.
- Remove Company Logo browser title "N/A" (OQ-FB-08).

**Run (Fassbayar, 11:10, ADM_ALLOW_UAT_CHANGES=true):** 086 / 087 / 088 pass; 069 / 070 / 089 Blocked (human action).
Workbook: rows 82, 104, 105, 106, 115, 116 written locally and through Excel Online, then read back online (A, B, T match).
Excel Online skipped 18 Automation-ID-only rows (column A not confirmed); no result row was skipped.

**How to run / check**
```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companyLogo.spec.ts --workers=1
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts companyLogo   # read only
```

### 2026-12-08 11:30: TC-TRX-005 / 006 (sheet TXN-004 / 005: company and mobile user views, no card data in the listing)

**Why:** Kai Wen 8 Dec: dry run TC-APH-BP-TXN-001..005 on UAT-APH, following the structure map. TXN-001..003 are
TC-TRX-002..004 (7 Dec); TXN-004 / 005 had no test. A read-only scan first (`explore/scan/transactionViews.scan.ts`):
Company Details -> "View Transactions" opens `/transaction/company?itemid=`, Mobile User Details -> "View Transactions"
opens `/transaction/mobileUser?itemid=`; both show "You are currently viewing" (company view: `Company: <name>`,
mobile user view: `MID: <mid>`, not the user) and the same one-day Date box. Same cases on the Fassbayar sheet
(TC-FB-BP-TXN-004 / 005), so ONE shared test each, no portal branch.

| File / folder | Change |
|---|---|
| `explore/scan/transactionViews.scan.ts` | New: read-only scan (TD-06 company view, one TD-06 mobile user view, today's listing page source) |
| `.gitignore` | Changed (added): `/explore/scan/results/transactionViews-*` |
| `common/pages/TransactionSummaryPage.ts` | Changed (added): `openViewTransactions()`, `viewingText()`, `headers()`, `columnValues()`, `cardDataInSource()` |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed (added): TC-TRX-005 (TXN-004, Full; sheet Tier R), TC-TRX-006 (TXN-005 PCI, Full; sheet Tier R) |
| `report-notes/uat-aph/sheet_links.json` | Changed (added): TC-TRX-005 / 006 -> TC-APH-BP-TXN-004 / 005 (rows 194 / 195) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-TRX-005 / 006 -> TC-FB-BP-TXN-004 / 005 (rows 219 / 220) |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-005 / 006 in both portals' lists |

**Key code**
```ts
// TXN-004: TD-06 (READ ONLY) company view names the company; with rows, column "TID(Mobile User ID)";
// mobile user view rows belong to that user only. No sale today -> skip (Human action), views still checked
await companyDetailsPage.openFor(ref.mid);
await transactionSummaryPage.openViewTransactions();
expect((await transactionSummaryPage.viewingText()).toLowerCase()).toContain(ref.name.toLowerCase());
// TXN-005: page SOURCE of today's listing: no Luhn-valid 13-19 digit number that is not a shown ID,
// no cardholder / expiry wording, no MM/YY value
expect(await transactionSummaryPage.cardDataInSource(), 'card data in the listing / page source').toEqual([]);
```

**Dry run 8 Dec 2026 11:12, UAT-APH** (workbook sync off, `execution-report-uat-aph/reruns/2026-12-08-txn-005`):
0 pass / 1 fail / 4 skip. No sale on APH today yet, so TC-TRX-002 / 003 / 005 / 006 skip (Human action: need a
transaction today). TC-TRX-004 FAILS: Date = yesterday (07 Dec 2026) lists 1 transaction (1002964207122 6000224,
11:10:16 AM, Approved 9.00); the sheet expects no older data (7 Dec it passed: 6 Dec had no sale). Kai Wen: follow the
portal (see 11:45).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionViews
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --grep @transaction-summary --workers=1
```

### 2026-12-08 10:30: Pulled Kai Wen da1b2cc (Add Company fixes for Fassbayar, multi-MID) without the workbook-sync files

**Why:** asked to scan Kai Wen's latest before merging, then merge it. One new commit (7 Dec): card scheme pick fixes and
Fassbayar differences on Add a Company. His comment-only edits to the workbook-sync / report files are left out: those
files are local only since 79c26dd (2 Dec), and a plain merge would overwrite them with his older copies (git treats
ignored files as replaceable).

| File | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | (Kai Wen) exact card scheme pick (VISA vs HSBC VISA), chosen list closed after each pick |
| `portals.config.ts` | (Kai Wen) Fassbayar TPA scheme "TPA Test MyDebit"; `form.gpSecondMidCardSchemes` HSBC VISA / HSBC Mastercard |
| `common/tests/allCompanies/addCompany.spec.ts` | (Kai Wen) TPA scheme from the portal profile; optional DBA line on Review (TC-COMP-508); second GP MID schemes + finding (TC-COMP-509) |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | (Kai Wen) TC-COMP-045 reads the countdown input box |
| `explore/scan/cardSchemeOptions.scan.ts`, `.gitignore` | (Kai Wen) new read-only scan, results git-ignored |
| `CHANGELOG.md` | His 4 entries (4 Dec 15:14 / 15:52 / 16:55, 7 Dec 14:30) copied below |
| not taken | `tools/workbook-results/workbook.js`, `update_workbook.py`, `common/reporters/executionReport.ts` (comment-only edits; local copies kept, checked byte-identical with a backup taken before the merge) |

**How it was merged**
```powershell
git merge --no-commit --no-ff kaiwen/main
git rm --cached common/reporters/executionReport.ts tools/workbook-results/update_workbook.py tools/workbook-results/workbook.js
# local copies restored from the backup, CHANGELOG = ours + his 4 entries
```

**How to run / check**
```powershell
npx tsc --noEmit
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Add a TPA company|MID status Disable saves|Create one company with a MID on every host" --workers=1
```

### 2026-12-07 16:16: TC-TRX-002 / 003 / 004 (sheet TXN-001 / 002 / 003, Transaction Summary date window)

**Why:** Kai Wen 7 Dec: dry run then write TC-APH-BP-TXN-001 / 002 / 003 (same cases TC-FB-BP-TXN-001 / 002 / 003),
following the structure map: ONE shared test per case in `common/tests/manageTransactions/`, portal differences from
each workbook's own Field Registry (SCR-TXN-S01), no portal branch. TXN-003 step 3: the portal finds an older
Transaction ID by the search box; Kai Wen: follow the portal, remark (finding).

| File / folder | Change |
|---|---|
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed (added): TC-TRX-002 (TXN-001, Smoke), TC-TRX-003 (TXN-002, Smoke), TC-TRX-004 (TXN-003, Full; sheet Tier R, no regression tag yet) |
| `common/pages/TransactionSummaryPage.ts` | Changed (added): `dateBox`, `searchDate()`, `rowDates()`, `listMessageText()`, `otherFilters()` |
| `report-notes/uat-aph/sheet_links.json` | Changed (added): TC-TRX-002..004 -> TC-APH-BP-TXN-001..003 (rows 191..193) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed (added): TC-TRX-002..004 -> TC-FB-BP-TXN-001..003 (rows 216..218) |
| `common/testdata/sheetTests.ts` | Changed: TC-TRX-002..004 in both portals' lists |

**Key code**
```ts
// TXN-001: every Field Registry row of SCR-TXN-S01 on the page; Date default = today; two-line header
// "Transaction Type / Status" (sheet) = "Transaction TypeStatus" (page text)
const bad = await checkFormAgainstRegistry(transactionSummaryPage.content, reg!, rows);
// TXN-003: 06:00-22:00 only (archive hours open older data at night: APH 22:00-06:00, Fassbayar 00:00-06:00)
await transactionSummaryPage.searchDate(new Date(Date.now() - 86_400_000));
expect(await transactionSummaryPage.rows.count(), 'rows listed for yesterday').toBe(0);
```

**Dry run 7 Dec 2026** (workbook sync off, evidence in `execution-report-uat-<env>/reruns/2026-12-07-txn*`):
APH 3 / 3 pass, Fassbayar 3 / 3 pass. Note: with `WORKBOOK_SYNC=false` the Field Registry cache is not refreshed
(`resolveWorkbook` returns no workbook), so SCR-TXN-S01 was put in the local cache once by
`export_field_registry.py`; a normal run refreshes it by itself.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageTransactions --workers=1
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/manageTransactions --workers=1
```

### 2026-12-07 15:40: Read-only scan: Transaction Summary date window (sheet TXN-001 / 002 / 003)

**Why:** Kai Wen asked for a dry run of TC-APH-BP-TXN-001 / 002 / 003 (same cases in the Fassbayar sheet) before they
are written. The page was scanned on 18 Nov, but not what happens for an older date or an older Transaction ID (TXN-003).
APH 7 Dec 2026: Date box `todate0` read-only, default today, datepicker allows any date from Feb 2010; today = 1 row;
yesterday (Sun 6 Dec) = "No record found. Please try again"; 18 Nov (date of the known transaction) = "Archive data can
only be viewed between 22:00 and 06:00. Please try again during that time."; searching that 18 Nov Transaction ID in the
search box DOES return it (1 row, Settled).
Fassbayar 7 Dec 2026 (same scan): Date box `singledate0` read-only, default today, datepicker back to 7 Dec 2021; today =
13 rows, all 07 Dec; yesterday = "No record found. Please try again"; 18 Nov = "Archive access is only allowed between
00:00 and 06:00. Please try again within that window."; the 18 Nov Transaction ID is found by the search box (1 row,
Settled). Header "Transaction Type" / "Status" is on two lines (sheet: "Transaction Type / Status").
Kai Wen 7 Dec: an older ID found by search = follow the portal, remark (TXN-003 step 3).

| File / folder | Change |
|---|---|
| `explore/scan/transactionDateWindow.scan.ts` | New: read-only scan (Date box + datepicker limits, today / yesterday / known-date Search, older ID search). Never Export / View Details |
| `.gitignore` | Changed: `/explore/scan/results/transactionDateWindow-*` (scan output has real transaction IDs) |

**Key code**
```ts
const kd = knownTrx && /^\d{8}(\d{2})(\d{2})(\d{2})/.exec(knownTrx.trxId);   // <TID 8><dd><MM><yy>...
await picker.locator('select.ui-datepicker-year').selectOption(String(yy));
await picker.locator('select.ui-datepicker-month').selectOption(String(mm - 1));
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts transactionDateWindow
```

### 2026-12-07 14:30: Card scheme list is closed after each pick (multi-MID Add Company tests)

**Why:** Fassbayar full run 7 Dec 2026: TC-COMP-009 / 014 / 501 / 508 / 509 failed at "Add another MID". When the card
scheme pick needed a retry, the chosen list of MID row 1 stayed open and covered the next row's MID box
(`<li class="active-result">HLB VISA</li> ... intercepts pointer events`). Our script, not the portal.

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | Changed: `chooseCardScheme` presses Escape if the list is still open and checks it is closed |

**Key code**
```ts
const dropdown = row.locator('.chosen-container.chosen-with-drop');
if (await dropdown.count()) await search.press('Escape');
await expect(dropdown, `Card scheme list of MID row ${n} closed`).toHaveCount(0, { timeout: 5_000 });
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --list -g "<titles of TC-COMP-009 / 014 / 501 / 508 / 509>"   # then run the same -g with --workers=1
```

### 2026-12-04 16:55: TC-COMP-045 reads the remark counter from its countdown box

**Why:** Fassbayar rerun of the full-run failures (Kai Wen: fix what is our script). The page shows
"Max characters: 500 [490] remaining" with 490 in an input box (`name="countdown"`); the test read only the page text,
which leaves input values out, so it always saw "500 remaining". The '#' check still fails: the portal accepts '#'.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: TC-COMP-045 `counter()` reads `#kernelOnBoardOptions [name="countdown"]` |

**Key code**
```ts
const counter = async () => `Max characters: ${(await form.page.locator('#kernelOnBoardOptions [name="countdown"]').inputValue()).trim()} remaining`;
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Remark: 500-character limit, live counter and allowed characters" --workers=1
```

### 2026-12-04 15:52: TC-COMP-509 on Fassbayar: second Global Payment MID uses HSBC VISA / HSBC Mastercard (follow the portal)

**Why:** with the exact card scheme pick (15:14), TC-COMP-509 showed that Fassbayar offers VISA / MasterCard on ONE
Global Payment MID only: after the Retail MID took them, the IPP MID lists only HSBC VISA / HSBC Mastercard. APH allows
both (Host Matrix HM-GP-01). Kai Wen (4 Dec): follow the portal, remark.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `FormRules.gpSecondMidCardSchemes?` (new, optional); Fassbayar `['HSBC VISA', 'HSBC Mastercard']`, APH not set |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-509 IPP row uses it when set, with a finding annotation |

**Key code**
```ts
const gpSecond = PORTAL_PROFILE.form.gpSecondMidCardSchemes;
add({ host: h('GP'), cardSchemes: gpSecond ?? ['VISA', 'MasterCard'], paymentTypes: ['ipp'] });   // HM-GP-01 IPP
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Create one company with a MID on every host" --workers=1
```

### 2026-12-04 15:14: Fassbayar Add a Company fixes: TPA scheme name, exact card scheme pick, DBA on Review (TC-COMP-503 / 508 / 509)

**Why:** Kai Wen asked to debug and fix the failures of the 3-4 Dec full runs. The Fassbayar rerun showed 3 failures in our code
(not the portal): Fassbayar calls the TPA scheme "TPA Test MyDebit" (APH "TPA MyDebit"); typing "VISA" highlights
"HSBC VISA" first on Fassbayar and the picker took it; Fassbayar's Review shows "DBA : ..." between Service Provider and Status.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: Fassbayar TPA host `onPortal(Tpa, { cardSchemes: ['TPA Test MyDebit'] })` |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-503 / 509 take the TPA scheme from the host profile; TC-COMP-508 Review check allows an optional DBA line (`OPTIONAL_DBA`) |
| `common/pages/AddCompanyFormPage.ts` | Changed: `chooseCardScheme` moves down to the EXACT scheme when several match, and fails with the offered list when it is not offered |
| `explore/scan/cardSchemeOptions.scan.ts` | New: read-only scan, the card schemes each host offers on Add a Company |
| `.gitignore` | Changed: `/explore/scan/results/cardSchemeOptions-*.json` (scan output, not committed) |

**Key code**
```ts
const OPTIONAL_DBA = '(?:\\s*DBA\\s*:\\s*[^:]*?)?';
// chooseCardScheme
expect(offered, `card scheme "${scheme}" offered in MID row ${n} (list shows: ...)`).toContain(scheme);
for (let i = 0; i < offered.length && (await highlighted.innerText()).trim() !== scheme; i++) await search.press('ArrowDown');
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --config explore/scan/scan.config.ts cardSchemeOptions   # read only
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test -g "Add a TPA company|MID status Disable saves|Create one company with a MID on every host" --workers=1
```

### 2026-12-03 14:30: Pulled Kai Wen 7f00dbf (TC-COMP-514..520) without the workbook-sync files

**Why:** asked to pull Kai Wen's latest, leave out anything of the workbook auto sync, rerun and rebuild the report (no sync).

| File | Change |
|---|---|
| merge commit `3fe8265` | New: TC-COMP-514..520 (parent field / edit / status form validation), AddParentCompanyFormPage, `portals.config.ts` parentScreens, `fieldRegistry.ts` Validation Rules (`ruleFor`), scans parentFieldValidation / parentEditStatusForms |
| left out | `docs/workbook-sync.md`, `tools/workbook-results/export_field_registry.py` (in git), both `sheet_links.json`, his CHANGELOG |
| `tools/workbook-results/export_field_registry.py` (local only) | New on this PC: read-only reader of the Field Registry + Validation Rules (TC-COMP-042, 514..520 skip without it); git-ignored |
| `report-notes/*/sheet_links.json` (local only) | Changed: TC-COMP-514..520 linked on both portals, rows checked against the workbook |

**Key code:** `fieldRegistry.ts` keeps the optional load: `fs.existsSync(workbookTools) ? require(workbookTools) : { resolveWorkbook: noTools, findPython: noTools }`

**How to run / check:** `$env:WORKBOOK_SYNC='false'; npx playwright test common/tests/allCompanies/parentCompany.spec.ts` (216 tests per portal in `--list`)

### 2026-12-03 14:20: docs/workbook-sync.md (how a run reaches the online baseline Excel)

**Why:** Kai Wen asked for a summary and a sequence of the workbook sync to explain it to others, kept in the repo on GitHub `main`.

| File / folder | Change |
|---|---|
| `docs/workbook-sync.md` | New: summary, sequence diagram (mermaid, shown by GitHub), failure points and fixes, habits, commands, files |
| `README.md` | Changed: `docs/` line mentions it |

No code changed.

**How to run / check**
```powershell
npm run md -- docs/workbook-sync.md   # open it in the browser (tables + diagram)
```

### 2026-12-03 11:46: TC-COMP-517..520 (CMP-111 / 112 Edit Parent validation, CMP-115 / 116 parent Suspend / Reinstate form validation)

**Why:** Kai Wen asked to dry run APH CMP-111, 112, 115, 116 and code them with the same settings as CMP-107..109 (Field Registry + Validation Rules decide; mandatory fields follow the portal, differences = finding), in the agreed structure. All four are Tier R on both sheets.

**Dry run** (`explore/scan/parentEditStatusForms.scan.ts`, APH; Edit -> Submit -> Back, Suspend form only opened):
- CMP-111 Edit Parent (S23), every field blank: Business Name, Short Name, Address, Name, Contact, Email flagged. The sheet's Field IDs also list BRN, Postcode, City, Business Contact (not mandatory on Edit); Address / Contact mandatory but not listed.
- CMP-112: Business Name, Short Name, BRN, Name, Contact, Email follow their Validation Rules on S23. **Postcode and City have no rule bound to S23** in the sheet (the Edit form accepts "AAAAA" / 50 characters: recorded, not judged). Contact box 12 vs rule 7-8: finding.
- CMP-115 Suspend form (S26): Reason High Risk / Others, Remarks 250 + counter as in the registry; blank remarks refused by the page.
- CMP-116 Reinstate form (S27) needs a suspended parent: reached in the test by suspending the suspend test parent first.

**Incident (3 Dec ~11:43, first test run of TC-COMP-519):** the test also submitted remarks of **only spaces**, expected to be refused by the page (its script checks for a non-space character). APH **sent it to the server** (`/company/doUpdateParentCompanyStatus`). Checked straight after (read only): **testingparentcompany1 still Active**, nothing suspended. The test now submits blank remarks only; the spaces case is a finding and is never submitted again.

| File / folder | Change |
|---|---|
| `explore/scan/parentEditStatusForms.scan.ts` | New: dry run |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (added): **TC-COMP-517** (CMP-111), **518** (CMP-112), **519** (CMP-115), **520** (CMP-116, UAT changes); helpers `judgeByValidationRules` (TC-COMP-516's loop, now shared with 518), `openEditParent`, `shownTextRows`, `mandatoryDifferences`, `checkStatusForm` |
| `portals.config.ts` | Changed (added): `parentScreens.edit / suspend / reinstate` (APH S23 / S26 / S27, Fassbayar S17 / S25 / S26), `parentEditMandatoryFieldIds`, `parentEditRequiredErrors` |
| `report-notes/*/sheet_links.json` | Changed: APH rows 113, 114, 117, 118; Fassbayar 127, 128, 131, 132 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

Checked on APH (list reporter, sync off): 516 (after the refactor), 517, 518, 519 passed. **520 not run** (suspends a parent; Kai Wen runs with ADM_ALLOW_UAT_CHANGES=true). Fassbayar: skipped "Not verified on" until its parent test data is given. Categories: all Tier R; no `@regression` tag yet (waiting for Kai Wen's OK to add it to `SUITES`).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Edit Parent Company Details: mandatory fields|Edit Parent Company Details: field format and length|Parent Suspend Company Access form: field validation" --workers=1
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test -g "Parent Reinstate Company Access form: field validation" --workers=1 --list
```

### 2026-12-03 11:11: TC-COMP-514 / 515 / 516 (CMP-107 parent search fields, CMP-108 parent mandatory fields, CMP-109 parent field format and length)

**Why:** Kai Wen asked to dry run APH CMP-107 / 108 / 109 and code them in the agreed structure. The sheet asks for data-driven tests ("loop over the Field IDs and read Max Length / Client Rule / Error Element id / Options from the Field Registry").

**Dry run** (`explore/scan/parentFieldValidation.scan.ts`, APH + Fassbayar, Submit only, nothing created):
- CMP-107: search hint, Status, Quicklink options as in the registry; `'"<>%`, 51 / 101 characters and a filter request with them: no error page, no rows. Dates = today - 10 years .. today (APH registry has the capture day 19 Nov, Fassbayar `{today ...}`). **Typing into the Date field crashed Chromium (3 of 3)**: read-only checked instead.
- CMP-108 (both portals the same): an empty Submit flags Business Name, Short Name, Address, Postcode, City, Name, Contact, Email, User ID Prefix; each clears once filled. The sheet's Field IDs also list BRN / Business Contact (not mandatory) and, on APH, MID / Service Provider / Host Swing Priority (MID block not on the parent form); Address / Contact are mandatory but not listed.
- CMP-109: each portal applies **its own workbook's Validation Rules** (APH Business Name 1-25, City 2-15, Name / User ID Prefix 3-20, Contact 7-8; Fassbayar Business Name 1-50, Name 2-50, Contact 0-12, Address 1-50). Where the box maxlength is longer the maximum is refused.

**Decisions (Kai Wen, 3 Dec):** CMP-108 follow the portal, the Field ID differences as a finding; CMP-109 the Validation Rules sheet decides (maxlength longer than the rule = finding; fields with no rule recorded, not judged).

| File / folder | Change |
|---|---|
| `explore/scan/parentFieldValidation.scan.ts` | New: dry run (SCAN_PART summary / add) |
| `tools/workbook-results/export_field_registry.py` | Changed (added): also exports the **Validation Rules** sheet (rule, regex, applied to, message) |
| `common/utils/fieldRegistry.ts` | Changed (added): `rules` in the registry, `ruleFor(reg, field, screen)`; the local cache keeps every screen already exported (S02 for TC-COMP-042 + the parent screens) |
| `common/pages/AddParentCompanyFormPage.ts` | Changed (added): `errorsById`, `errorText` |
| `portals.config.ts` | Changed (added): `companyScreens.parentScreens`, `parentMandatoryFieldIds`, `parentRequiredErrors` |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (added): **TC-COMP-514** (CMP-107), **515** (CMP-108), **516** (CMP-109), all Tier R |
| `report-notes/*/sheet_links.json` | Changed: APH rows 109-111, Fassbayar 123-125 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

Checked: all 3 passed on APH and on Fassbayar (list reporter, workbook sync off). First APH run of 516 failed on my own ordering (defaults compared after filling the form): fixed (defaults checked on the empty form).

**How to run / check** (read only / Submit only)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Parent Company Summary: search and filter field validation|Add a Parent Company: mandatory fields|Add a Parent Company: field format and length" --workers=1
```

### 2026-12-03 11:10: Test Summary counts every test script (418), with an Excluded list

**Why:** the summary showed 389 (tests with a result in each portal's sheet) while the code has 209 tests per portal
(418). Asked to show 418 and list what is excluded and why.

| File | Change |
|---|---|
| `common/reporters/summaryReport.ts` (local only) | Changed: lists every test of the portal (`playwright test --list --reporter=json` with that ENV_NAME, cached in `execution-report-<env>/data/test_inventory.json`); Test cases = all scripts; new Excluded stat + table (not in this portal's sheet / in the sheet but not run yet / known reason e.g. TC-COMP-507); "ran but no sheet row" listed; pass rate = of the tests with a result |
| `report-notes/*/sheet_links.json` (local only) | Changed: Kai Wen's 18 tests linked (TC-COMP-042, 500..513, TC-XCUT-001/003/004), rows checked against the workbook |

**Key code:**
```ts
total: own.length + excluded.length,   // 194 + 15 = 209 (APH), 195 + 14 = 209 (Fassbayar)
reason: KNOWN_REASONS[t.id] ?? (!sheetIds.has(t.id) ? 'Not in this portal\'s sheet ...' : 'In this portal\'s sheet, not run on this PC yet')
```

**How to run / check:** `$env:SUMMARY_ENVS='UAT-APH,UAT-FASSBAYAR'; npm run report:summary` then open `test_summary.html` (Test cases 418)

### 2026-12-03 09:32: Merge Derrick's 3b48e1b (Parent / child company link and unlink, TC-COMP-080..085), no reporting files

**Why:** Kai Wen asked to merge Derrick's latest `main` (3b48e1b) into TRYOUTII, **excluding anything of the reporting part**, keeping the agreed structure. Kai Wen's tests were moved to TC-COMP-500.. first (ac3e3b9).

**Taken from Derrick:**
- `common/tests/allCompanies/parentLink.spec.ts` (new, shared): Parent Child Company Link / Link / Unlink. TC-COMP-080 CMP-085 (creates a parent + 2 companies, links them; UAT changes), 081 CMP-086 (read only), 082 CMP-087 (creates, links, unlinks; UAT changes), 083 CMP-110, 084 CMP-113, 085 CMP-114 (read only, TD-09 reference parents)
- `common/testdata/knownCompanies.ts`: `referenceParentsFor` (TD-09 APH MM / HQ, Fassbayar "parent B" / "HQ HQ BHD"), kept next to Kai Wen's `parentTestData`
- `common/testdata/sheetTests.ts`: his per-portal list (+080..085)
- `explore/scan/parentFind / parentLink / parentLinkDom.scan.ts`; his 2 scan-output lines in `.gitignore`

**Not taken / unchanged:** no reporting or workbook-sync file was touched by his commit; `.gitignore` keeps Kai Wen's line instead of his "local only" reporting block (only his 2 scan lines added). `common/reporters`, `tools/`, `scripts/`, `playwright.config.ts`, `base.ts`, `sheetExpected.ts`: identical to before.

**Added:** sheet links for his tests (both portals): 080 CMP-085, 081 CMP-086, 082 CMP-087, 083 CMP-110, 084 CMP-113, 085 CMP-114 (APH rows 90, 91, 92, 112, 115, 116; Fassbayar 101, 102, 103, 126, 129, 130).

**Structure check:** specs only in module folders; no portal branching in `parentLink.spec.ts`; `common/` imports `aph/` / `fassbayar/` only in `common/fixtures/portal.ts`; no duplicate IDs. APH 209 / Fassbayar 209 tests (23 / 22 files); Smoke 27 / 28.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/parentLink.spec.ts --list   # 080 / 082 need ADM_ALLOW_UAT_CHANGES=true (create data)
```

### 2026-12-03 09:30: Kai Wen's tests get their own ID block TC-COMP-500.. (were 080..093; Derrick's 3b48e1b uses 080..085)

**Why:** Kai Wen asked to merge Derrick's latest `main` (3b48e1b, Parent / child link tests TC-COMP-080..085). Third clash in a row (Derrick numbers upward). Kai Wen's decision (3 Dec): **own block TC-COMP-500..**, so his upward numbering never reaches it; Kai Wen's next new test = **TC-COMP-514**. Older CHANGELOG entries keep the IDs of their day.

| Old (2 Dec) | New | Test |
|---|---|---|
| TC-COMP-080 | **TC-COMP-500** | AmBank (CMP-011) |
| TC-COMP-081 | **TC-COMP-501** | Hong Leong 2 MIDs (CMP-012) |
| TC-COMP-082 | **TC-COMP-502** | UOB (CMP-015) |
| TC-COMP-083 | **TC-COMP-503** | TPA (CMP-016) |
| TC-COMP-084 | **TC-COMP-504** | CIMB (CMP-018) |
| TC-COMP-085 | **TC-COMP-505** | MID length (CMP-023) |
| TC-COMP-086 | **TC-COMP-506** | MID row required (CMP-025) |
| TC-COMP-087 | **TC-COMP-507** | same MID other provider (CMP-027) |
| TC-COMP-088 | **TC-COMP-508** | disabled MID (CMP-028) |
| TC-COMP-089 | **TC-COMP-509** | MID on every host (CMP-101) |
| TC-COMP-090 | **TC-COMP-510** | Add a Parent Company (CMP-080) |
| TC-COMP-091 | **TC-COMP-511** | parent field rules (CMP-081) |
| TC-COMP-092 | **TC-COMP-512** | parent details + edit (CMP-082) |
| TC-COMP-093 | **TC-COMP-513** | suspend / reinstate a parent (CMP-083) |

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts`, `addCompanyValidation.spec.ts`, `parentCompany.spec.ts` | Changed: test IDs |
| `common/pages/AddCompanyFormPage.ts`, `common/testdata/knownCompanies.ts`, `explore/scan/parentDetailsActions.scan.ts` | Changed: IDs in comments |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: keys |
| `README.md` | Changed: module rows |
| (local, not in git) `execution-report-uat-aph/data/last_execution_results.json`, `evidence/TC-COMP-512 / 513` | Renamed so the next workbook sync writes the right rows |

**How to run / check**
```powershell
git grep -hoE "id: 'TC-[A-Z]+-[0-9]+" -- common aph fassbayar | sort | uniq -d   # nothing = no duplicate IDs
```

### 2026-12-03 02:45: Excel Online sync: 4-hour limit, stale cell reads retried

**Why:** after the 3 Dec full dry run the Fassbayar sync was killed at exactly 15 min (spawn timeout) and the APH sync
wrote 4 rows, then every column-A check read the last typed date (the Name Box had not moved), so 128 rows were skipped.

| File | Change |
|---|---|
| `tools/workbook-results/workbook.js` | Changed: Excel Online step timeout 15 min -> 4 h |
| `tools/workbook-results/excel-online-sync.js` | Changed: `read()` jumps again (Escape first) until the Name Box shows the cell, else returns ''; column-A ID check retried once before a row is skipped |

**Key code:**
```js
for (let k = 0; k < 3 && at !== cell; k++) { if (k) { Escape; Escape; wait 2 s } at = await goTo(cell); }
if (at !== cell) return '';
```

**How to run / check:** `npm run workbook:sync -- UAT-APH` (the log ends `written through Excel Online: N row(s)` with no skips)

### 2026-12-03 00:55: Parent / child link and unlink CMP-085, 086, 087, 110, 113, 114 (both): TC-COMP-080..085

**Why:** APH and FB CMP-085, 086, 087, 110, 113, 114 asked for (Link / unlink area); report and both workbooks synced.

| File / folder | Change | What |
|---|---|---|
| `common/tests/allCompanies/parentLink.spec.ts` | New | TC-COMP-080 (create parent + 2 companies, link, details), 081 (linked / parent company not offered, read-only), 082 (unlink from the parent and via the child's "Unlink Company" button + pop-up), 083 / 084 / 085 (field validation, read-only) |
| `common/testdata/knownCompanies.ts` | Changed | TD-09 reference parents (view only) |
| `common/testdata/sheetTests.ts` | Changed | TC-COMP-080..085 |
| `explore/scan/parentLink*.scan.ts`, `parentFind.scan.ts` | New | Read-only scans |

**Results (3 Dec 2026)** Pass: 081, 082, 085 (both), 083 (FB). Fail (portal vs sheet): 080 both - a linked company's
Company Details show no parent (the parent's "All Child Companies" lists them); APH also: the Parent Child Company Link
search says "Total Records: 1" but draws no row (083 APH too). 084 both: the sub company list has entries without a MID
("{name} (N/A)", e.g. HQ parents).

**How to run / check**

```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test common/tests/allCompanies/parentLink.spec.ts
```

### 2026-12-02 15:54: Merge Derrick's 79c26dd (Edit Company, Bulk Company Upload, CMP-102) without his report / workbook-sync removal

**Why:** Kai Wen asked to merge Derrick's latest `main` (276a774, 36086ec, 79c26dd), with **nothing of his merged that touches the reporting files**, and the agreed structure kept.

**Taken from Derrick:**
- `common/tests/allCompanies/editCompany.spec.ts`: Edit Company CMP-061..063, 103, APH 065 / 099, FB 064 (TC-COMP-065..071)
- `common/tests/allCompanies/bulkUpload.spec.ts` (new) + `common/testdata/bulkCompanyCsv.ts`: Bulk Company Upload CMP-072..078 (TC-COMP-073..079)
- `common/tests/allCompanies/companySummary.spec.ts`: search / filter validation CMP-102 (TC-COMP-072)
- `common/testdata/sheetTests.ts` (new): per-portal test list, used by his specs when `sheet_links.json` is not on the PC (here it is, so the links decide)
- `companyDetails.spec.ts`: `LINKED = sheetTestsFor(ENV_NAME)` (same result here: reads `sheet_links.json`)
- `portals.config.ts` (his additions), 4 scans in `explore/scan/`, his scan-output lines in `.gitignore`, his CHANGELOG entries (2 Dec 10:36, 11:16)

**Kept as Kai Wen's (his 79c26dd deletes / git-ignores them):** `common/reporters/*`, `tools/report-generator/*`, `tools/workbook-results/*`, `scripts/workbook-sync.js`, `scripts/package-reports.js`, `common/utils/sheetExpected.ts`, `report-notes/*/sheet_links.json`, and the report parts of `playwright.config.ts` / `common/fixtures/base.ts` (his optional-reporter versions not taken). His "local only" ignore block left out of `.gitignore`.

**Added for his tests** (his specs skip a test whose ID is not in this portal's `sheet_links.json`):

| Test | APH | Fassbayar |
|---|---|---|
| TC-COMP-065 .. 068 | CMP-061, 062, 063, 103 | same |
| TC-COMP-069 / 070 | CMP-065 / 099 | - |
| TC-COMP-071 | - | CMP-064 |
| TC-COMP-072 | CMP-102 | CMP-102 |
| TC-COMP-073 .. 075 | CMP-072, 073, 074 | same |
| TC-COMP-076 | CMP-075 | - |
| TC-COMP-077 | CMP-076 | CMP-076 |
| TC-COMP-078 / 079 | - | CMP-077 / 078 |

(065..071 from his last `sheet_links.json`, 36086ec; 072..079 from his spec comments + `sheetTests.ts`; rows looked up in the workbooks.)

**Structure check (after the merge):** specs only in module folders; no portal branching in his new specs; `common/` imports `aph/` / `fassbayar/` only in `common/fixtures/portal.ts`; no duplicate test IDs (Kai Wen's renumbered to 080..093 first). APH 203 / Fassbayar 203 tests (22 / 21 files); Smoke 27 / 28.

**How to run / check**
```powershell
npx tsc --noEmit
$env:ENV_NAME='UAT-APH'; npx playwright test --list --reporter=list
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/bulkUpload.spec.ts --list   # his new tests (some CREATE companies)
```

### 2026-12-02 15:52: Renumber TC-COMP-065..078 to 080..093 before merging Derrick 79c26dd (his 065..079 are published)

**Why:** Kai Wen asked to merge Derrick's latest `main` (276a774, 36086ec, 79c26dd). His published tests use TC-COMP-065..068 and 071..079; Kai Wen's tests used 065..078. As on 1 Dec (043..049 -> 065..071), Kai Wen's are renumbered: +15, same order. Older CHANGELOG entries keep the IDs of their day.

| Old | New |
|---|---|
| TC-COMP-065 | TC-COMP-080 |
| TC-COMP-066 | TC-COMP-081 |
| TC-COMP-067 | TC-COMP-082 |
| TC-COMP-068 | TC-COMP-083 |
| TC-COMP-069 | TC-COMP-084 |
| TC-COMP-070 | TC-COMP-085 |
| TC-COMP-071 | TC-COMP-086 |
| TC-COMP-072 | TC-COMP-087 |
| TC-COMP-073 | TC-COMP-088 |
| TC-COMP-074 | TC-COMP-089 |
| TC-COMP-075 | TC-COMP-090 |
| TC-COMP-076 | TC-COMP-091 |
| TC-COMP-077 | TC-COMP-092 |
| TC-COMP-078 | TC-COMP-093 |

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts`, `addCompanyValidation.spec.ts`, `parentCompany.spec.ts` | Changed: test IDs |
| `common/pages/AddCompanyFormPage.ts`, `common/testdata/knownCompanies.ts`, `explore/scan/parentDetailsActions.scan.ts` | Changed: IDs in comments |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: keys |
| `README.md` | Changed: module rows |

**How to run / check**
```powershell
git grep -hoE "id: 'TC-COMP-[0-9]+" -- common aph fassbayar | sort | uniq -d   # nothing = no duplicate IDs
```

### 2026-12-02 15:37: Bulk Company Upload CMP-072..076 (both) + FB Bulk Edit CMP-077 / 078: TC-COMP-073..079

**Why:** APH TC-APH-BP-CMP-072..076 and FB TC-FB-BP-CMP-072, 073, 074, 076, 077, 078 asked for (Bulk upload area);
report and both workbooks synced.

| File / folder | Change | What |
|---|---|---|
| `common/testdata/bulkCompanyCsv.ts` | New | Builds Bulk Company Upload CSVs from the portal's own template: sample row, host blocks emptied, one host filled, unique names / MIDs / TIDs / MUID / prefix / emails |
| `common/tests/allCompanies/bulkUpload.spec.ts` | New | TC-COMP-073 (page + template), 074 (valid rows), 075 (bad rows, all or nothing), 076 (APH CIMB), 077 (.xlsx / empty / over 5 MB), 078 / 079 (FB Bulk Edit: Upload check summary, then Apply Changes) |
| `portals.config.ts` | Changed | `bulkUpload` per portal: hosts, CIMB, the sheet's bad rows, edit |
| `explore/scan/bulkUpload*.scan.ts`, `bulkEditProbe.scan.ts` | New | Read-only page scan; diagnostics of the upload answers |
| `report-notes/*/sheet_links.json` | Changed | APH rows 79-83; FB rows 89-94 |

**Key code**

```ts
// UAT: every Create upload answers HTTP 200 + only this sentence (same as for an empty file) -> Blocked (environment)
const UPLOAD_BROKEN = 'File upload failed, please contact administrator.';
// Bulk Edit = Upload (check summary "TOTAL n Row(s) With Error(s) m") + Apply Changes
```

**Results (2 Dec 2026)** Both: CMP-072 and CMP-076 pass; CMP-073 / 074 (and APH CMP-075) Blocked: the portal answers
"File upload failed, please contact administrator." to every Create upload, even one clean valid row. FB CMP-077 pass
(TD-07 restored). FB CMP-078 fail: both bad rows are listed with reasons, but the portal refuses the whole file ("The file
has errors and cannot be applied until they are fixed. No changes have been made."); the sheet expects the valid row updated.

**How to run / check**

```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test common/tests/allCompanies/bulkUpload.spec.ts
```

### 2026-12-02 15:33: TC-COMP-077 / 078 (CMP-082 parent details + edit, CMP-083 suspend / reinstate a parent)

**Why:** Kai Wen asked to dry run APH CMP-082 / 083 and code them in the agreed structure (asking, not assuming).

**Dry run** (`explore/scan/parentDetailsActions.scan.ts`, APH; nothing saved: Edit to Review then Back, Suspend / Link only opened or Back):
- Parent Company Details (TD-09 "APH MM 261117160905" / "APH HQ 261117160916"): all S22 labels except **Application Identifier** (FR-CMP-S22-021, not on APH); Activation Date in the header; buttons Link Companies, Edit Company Details, Status History >>.
- Edit (`/company/editParentCompany`): Business Short Name changed -> Submit (`POST /company/checkItemsAvailabilityEdit`) -> Review shows it.
- Suspend Company Access (`/company/suspendParentCompany`): Effective Date, Reason High Risk / Others, Remarks 250 + counter; **Submit saves** (Details > Complete, no review).
- Link Companies: two-sided picker (~980 companies; p.AddOne "Add Selected") -> Submit -> Review -> Confirm. testingparentcompany1 had no linked company; QA HLB Test 0113 / 0114 Active and offered.
- Filtering Parent Company Summary by Suspended crashed the browser (3 tries): the Reinstate form was not seen; the test reaches it on its own suspended parent (Field Registry S27: Reason "Reinstate", Remarks).

**Decisions (Kai Wen, 2 Dec):** 083 parent = **testingparentcompany1**, link **QA HLB Test 0114** + **QA HLB Test 0113**; 082 may save an edit on a test-created parent; Application Identifier: follow the portal (finding).

| File / folder | Change |
|---|---|
| `explore/scan/parentDetailsActions.scan.ts` | New: dry run (SCAN_REFERENCE, SCAN_PARENT, SCAN_LINK, SCAN_LINK_ONLY, SCAN_SKIP_SUSPENDED) |
| `common/pages/LinkCompaniesPage.ts` | New (extends AddParentCompanyFormPage): expectOpened, availableNames, choose, submitAndConfirm |
| `common/pages/ParentCompanySummaryPage.ts` | Changed (added): `PARENT_DETAILS_LABELS`, detailsText, detailsLabels, quicklinkMatching |
| `common/pages/EditParentCompanyPage.ts` | Changed (added): confirmEdit |
| `common/testdata/knownCompanies.ts` | Changed (added): `parentTestData` (APH) |
| `portals.config.ts` | Changed (added): `companyScreens.parentDetailsNotShown` (APH Application Identifier) |
| `common/fixtures/base.ts` | Changed (added): fixture `linkCompaniesPage` |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (added): **TC-COMP-077** (Tier R), **TC-COMP-078** (Tier R); both `requireUatChanges`; Suspend / Reinstate through `ReinstateFormPage.submitWith` |
| `report-notes/*/sheet_links.json` | Changed: CMP-082 / 083 (APH rows 87 / 88, Fassbayar 98 / 99) |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

Not run (they change UAT data; Kai Wen runs). Fassbayar: skipped "Not verified on UAT-Fassbayar" until its parent test data is given.

**Key code**
```ts
requireUatChanges('links 2 companies to the suspend test parent, suspends and reinstates it');
await link.choose(missing); await link.submitAndConfirm(missing);
await rf.submitWith('Suspend Company Access', 'High Risk', 'QA baseline parent suspend (CMP-083)');
```

**How to run / check** (changes UAT data: list first)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test -g "Parent Company Details and Edit show|Suspend and reinstate a parent company" --workers=1 --list
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test -g "Parent Company Details and Edit show|Suspend and reinstate a parent company" --workers=1
```

### 2026-12-02 14:33: Company Summary search and filter field validation (CMP-102, both): TC-COMP-072

**Why:** APH TC-APH-BP-CMP-102 and FB TC-FB-BP-CMP-102 asked for, placed with the List & Search tests (CMP-001..006) as
asked; report and both workbooks synced.

| File / folder | Change | What |
|---|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed | TC-COMP-072: hint, maxlength, Status options + default, dates picker-only (defaults, typing refused), special characters ` ' " < > % ` in the search box and in a filter request, 51 / 101 characters, Quicklink options. Read-only |
| `report-notes/*/sheet_links.json` | Changed | APH row 104, FB row 118 |
| `tools/workbook-results/excel-online-sync.js` | Changed | Area filter funnel found from the selected D1 cell's box (column widths change) instead of a fixed position |

**Key code**

```js
const box = await frame.evaluate(() => Array.from(document.querySelectorAll('.ewr-selection-inner-border'))
  .map((e) => e.getBoundingClientRect()).find((r) => r.left >= 0 && r.width > 20));
await page.mouse.click(box.right - 10, (box.top + box.bottom) / 2);   // D1's filter funnel
```

**Results (2 Dec 2026)** APH and FB: pass. The search box has no maxlength (none in the Field Registry): 101 characters
are kept and searched without an error page.

**How to run / check**

```powershell
npx playwright test common/tests/allCompanies/companySummary.spec.ts --grep "search and filter field validation"
```

### 2026-12-02 14:32: TC-COMP-075 / 076 (CMP-080 Add a Parent Company, CMP-081 parent field rules)

**Why:** Kai Wen asked to dry run APH CMP-080 and CMP-081 and code them in the agreed structure, asking (not assuming) on anything unclear.

**Dry run** (`explore/scan/addParentCompany.scan.ts`, APH and Fassbayar, Submit / Back only, Confirm never clicked):
- Add a Parent Company (`/company/registerMasterMerchant`): Business + Authoriser details (same ids as Add a Company), Merchant Type radios **Master Merchant** (default) / **HQ Merchant**, no MID section. Fassbayar also has SST, TIN and SSO (optional). Submit asks `POST /company/checkParentMerchantItemsAvailability`.
- Both types reach Review & Confirm; Review shows the Merchant Type.
- Add: City 16, Postcode 4 refused ("Please enter valid City / Postcode"); contact box stops at 8; an existing parent name -> "Duplicated. Not Available".
- **Contact 7 digits is accepted** (Add + Edit, both portals). The first run typed `1234567`, the box's hint value, which the portal treats as empty.
- Edit Parent (`/company/editParentCompany`, from Parent Company Details > Edit Company Details): **City 16 accepted**; contact box maxlength 12; 9 digits refused on APH, **accepted on Fassbayar**. Reloading the (POSTed) edit page crashed the browser: every run opens it again.
- Parent Company Summary search -> `/company/searchParent?search=<name>`.

**Decisions (Kai Wen, 2 Dec):** 080 creates both parents, the email (NTF-04, TD-18 mailbox = `ADM_TEST_EMAIL`) is a human-action item; 081 follows the portal with a remark for contact 7, Edit City 16 and Fassbayar Edit contact 9; Edit contact checked by behaviour only (maxlength 12 noted); the Edit runs open the parent 080 created.

| File / folder | Change |
|---|---|
| `explore/scan/addParentCompany.scan.ts` | New: dry run (SCAN_STEP inventory / runs / search; SKIP_ADD, SCAN_ONLY) |
| `common/creation/parentCompanyData.ts` | New: `createParentCompany(merchantType)` (business / authoriser from the Add a Company generator, email `ADM_TEST_EMAIL`) |
| `common/pages/AddParentCompanyFormPage.ts` | New (extends AddCompanyFormPage): open, fillParent, setField, submitParent (messages or Review), reviewText, backToForm, confirmParent |
| `common/pages/EditParentCompanyPage.ts` | New (extends AddParentCompanyFormPage): openFromDetails, maxLength |
| `common/pages/ParentCompanySummaryPage.ts` | Changed (added): `searchParent(name)` |
| `common/fixtures/base.ts` | Changed (added): fixtures `addParentCompanyFormPage`, `editParentCompanyPage` |
| `portals.config.ts` | Changed (added): `companyScreens.parentEditContact9` (APH refused, Fassbayar accepted) |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed (added): **TC-COMP-075** (Tier S, Smoke, creates 2 parents), **TC-COMP-076** (Tier F, Submit only) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: CMP-080 / 081 (APH rows 85 / 86, Fassbayar 96 / 97) |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

Checked: TC-COMP-076 alone on APH passed (Add runs, 34 s; Edit runs need 075 in the same run). **TC-COMP-075 not run** (creates 2 parent companies; Kai Wen runs).

**Key code**
```ts
for (const type of PARENT_MERCHANT_TYPES) { ... await form.fillParent(d); const r = await form.submitParent(); ... await form.confirmParent(name);
  const row = await pc.searchParent(name); ... expect.soft(await pc.detailsMerchantType()).toBe(type); }
{ label: 'Contact 9 digits', ..., accepted: PORTAL_PROFILE.companyScreens.parentEditContact9 === 'accepted' }
```

**How to run / check** (075 creates 2 parent companies)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add a Parent Company as|Parent company field rules" --workers=1 --list
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add a Parent Company as|Parent company field rules" --workers=1
```

### 2026-12-02 11:35: Workbook sync keeps the SharePoint properties (APH stuck on Sync pending)

**Why:** Kai Wen ("fix and check", 2 Dec): the APH baseline workbook stayed on OneDrive "Sync pending". Cause found: openpyxl drops the workbook's SharePoint document properties (`customXml/` parts) when the sync saves it; SharePoint then rejects every upload ("missing or invalid required properties"). Every APH write since 10:47 had 0 parts (9 before). Derrick had fixed this on 30 Nov; it went out with his sync on 1 Dec (60b9e2e). Only this part comes back: no ledger, no Excel Online, Kai Wen's sync flow and report unchanged.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed (added, Derrick's code): `read_custom_xml` / `put_custom_xml`; the properties are read before writing and put back into the saved file; a file that already lost them gets them from the last copy seen (`.workbook-ledger/<workbook>.customXml.json`, git-ignored) |

The APH cache was refreshed from the 10:25 copy (the newest that still had the properties) and `npm run workbook:sync` wrote them back: APH file has 9 parts again, results kept.

**Key code**
```python
custom_xml = read_custom_xml(a.workbook)           # or the cache when the file has none
wb.save(tmp)
put_custom_xml(tmp, custom_xml)   # keep the SharePoint properties, or SharePoint rejects the upload
```

**How to run / check**
```powershell
npm run workbook:sync
python -c "import zipfile;print(len([n for n in zipfile.ZipFile(r'%USERPROFILE%\Soft Space Sdn Bhd\Mobile POS - Baseline\APH_System_Portal_Baseline_Test_Cases_v1.1.xlsx').namelist() if n.startswith('customXml')]))"   # 9
```

### 2026-12-02 11:16: Edit Company CMP-061, 062, 063, 103 (both), APH 065 / 099, FB 064: TC-COMP-065..071

**Why:** APH TC-APH-BP-CMP-061, 062, 063, 065, 099, 103 and FB TC-FB-BP-CMP-061, 062, 063, 064, 103 asked for, in the
same spec as CMP-060 (editCompany.spec.ts); report and both workbooks synced.

| File / folder | Change | What |
|---|---|---|
| `explore/scan/editCompany.scan.ts` | New | Read-only scan of Edit Company on TD-07: blank Submit, invalid values, duplicate name, review, Add another MID |
| `portals.config.ts` | Changed | `editCases` per portal: CMP-061 changes, review labels, CMP-103 mandatory fields (sheet Field IDs), CMP-062 host, Reference check |
| `common/tests/allCompanies/editCompany.spec.ts` | Changed | TC-COMP-065 (CMP-061, TD-07 edited and restored, audit), 066 (CMP-062 on a new company: add MID, disable it), 067 (CMP-063 read-only), 068 (CMP-103 read-only), 069 / 070 (APH HAR), 071 (FB CMP-064: references edited + restored; sale = HAR) |
| `report-notes/*/sheet_links.json` | Changed | APH rows 69-72, 101, 105; FB rows 78-81, 119 |
| `tools/workbook-results/workbook.js` | Changed | Excel Online sync always passes `--clear-area-filter` (session only) |

**Key code**

```ts
// CMP-062: APH needs a different Host Swing Priority per MID ("Duplicate Host Swing Priority in form")
data.extraMids![0].hostSwingPriority = base.hostSwingPriority + 1;
```

**Results (2 Dec 2026)** APH: 011, 066, 067 pass; 065 fail (review "Maximum Changed Amount per Day"); 068 fail (no error for blank
BRN, Business Contact No., Host Swing Priority); 069 / 070 Blocked (HAR). FB: 011, 066 pass; 065 fail (same label); 067 fail
(Reference 'a<b' reaches the review); 068 fail (no error for blank BRN, Business Contact No., Bank Account No.); 071 Blocked (sale).

**How to run / check**

```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test common/tests/allCompanies/editCompany.spec.ts
npx playwright test --config explore/scan/scan.config.ts editCompany
```

### 2026-12-02 10:55: Add a Company create tests keep a Company Details screenshot (proof of creation)

**Why:** Kai Wen (after the TC-COMP-074 pass, 2 Dec): the only screenshot (`screenshots: 'final'`) shows the read-only Edit Company Details page, which looks like a company not yet submitted. Add one more screenshot on Company Details to prove the expected result.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed (added): `createAndCheckMids` attaches a full-page **Company Details** screenshot (every MID checked) even in `screenshots: 'final'` mode; the final screenshot stays as it was |

Applies to every create test using `createAndCheckMids` (TC-COMP-009 / 014 / 015 / 065-069 / 073 / 074). No framework file changed (BasePage / fixtures untouched); a failed test still gets the red failure screens.

**Key code**
```ts
const body = await markedScreenshot(p.companyDetailsPage.page, { caption: `Company Details - ${name}: ${mids.length} MID(s) created` }, true);
if (body) await test.info().attach(`screen: Company Details - ${name} (${mids.length} MIDs)`, { body, contentType: 'image/png' });
```

**How to run / check** (creates another company)
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Create one company with a MID on every host" --workers=1
```
Evidence: `execution-report-uat-aph/evidence/TC-COMP-074/` = 01 Company Details, 02 Final result.

### 2026-12-02 10:44: TC-COMP-074 (CMP-101 one company, a MID on every host); card-scheme picker retries a missed Enter

**Why:** Kai Wen asked to dry run APH CMP-101 (both sheets, Tier R: one company with a MID on every host) and code it in the agreed structure. Kai Wen OK'd (2 Dec) fixing the shared card-scheme picker, which kept failing on a missed Enter.

**Dry run (APH, `explore/scan/addCompanyAllHosts.scan.ts`, no Confirm), what it found:**
- The "Add another MID" filler only knew MID 1's host: extra MID rows can now carry their own host.
- The card-scheme picker (`chooseCardScheme`) retried typing but not the Enter: a missed Enter failed 3 dry runs in a row (MBB AMEX, TPA MyDebit, ...), as it did TC-COMP-070 / 071 on 1 Dec.
- **Global Payment: ticking IPP clears the card scheme chosen before it** (the filler chooses schemes, then ticks types): MID 8 came to Submit with no scheme -> "Please choose one card scheme".
- With those fixed, all 12 MIDs reach Review & Confirm with no message; GP Retail and GP IPP may both have VISA + MasterCard (as HM-GP-01). The IPP row has no plan code / tenure fields on APH.

| File / folder | Change |
|---|---|
| `explore/scan/addCompanyAllHosts.scan.ts` | New: dry run (SCAN_VARIANT='split' = GP Retail VISA / IPP MasterCard) |
| `common/creation/hostCompanyData.ts` | Changed (added): optional `host` on an extra MID row; `withExtraMid` checks the MID against that host |
| `common/pages/AddCompanyFormPage.ts` | Changed: `chooseCardScheme` retries type -> highlight -> Enter -> selected together (never presses Enter again once selected); `fillMid` / `fillExtraMids` choose again a scheme cleared by ticking a payment type; `fillExtraMids`, `verifyReviewExtraMids`, `verifyListedActiveWithAllMids` use each row's own host |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed (added): **TC-COMP-074**; `createAndCheckMids` checks each MID on Company Details with its own host |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: APH row 103, Fassbayar row 117 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

Existing tests are unchanged in what they check (a row without its own host uses MID 1's; the picker change only adds retries). **Not run with Confirm yet** (creates a company; Kai Wen runs). Fassbayar not dry run (its DBA field is filled by the Fassbayar page as for the other create tests).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Create one company with a MID on every host" --workers=1
```

### 2026-12-02 10:36: Excel Online sync types values (no clipboard), Area-filter option, recovers from a covered Name Box

**Why:** the full runs of 1-2 Dec could not reach SharePoint: the clipboard is shared with the person using the PC (a
failed clipboard write pasted old text into FB rows 62 / 70 on 1 Dec), text inserted into Excel's editor without key
presses was silently dropped, and a co-author's Area filter hid most APH rows.

| File / folder | Change | What |
|---|---|---|
| `tools/workbook-results/excel-online-sync.js` | Changed | Values TYPED cell by cell with real key presses into the formula bar (focus checked first), each cell read back until stable; a mismatch stops the sync. `--clear-area-filter` (clears a co-author's Area filter for this session only), Escape + retry when the Name Box is covered, browser closed on errors, hidden column Y (Build) skipped (`EXCEL_ONLINE_SKIP_COLS`), optional `check` cells (read-only), `EXCEL_ONLINE_DEBUG` screenshots |
| `.gitignore` | Changed | New scan results ignored |

**Key code**

```js
await formula.click();                                   // focus must be in the formula bar of THIS cell
await page.keyboard.press('Control+A');
await page.keyboard.type(text, { delay: 5 });            // real key presses; insertText was dropped by Excel
await page.keyboard.press('Enter');
return same(await read(cell), want);                     // read back until two reads agree
```

**How to run / check**

```powershell
npm run workbook:sync -- UAT-APH            # local copy + Excel Online (about 30 s per row)
node tools/workbook-results/excel-online-sync.js --url <workbook link> --emit <rows.json> --clear-area-filter
```

### 2026-12-02 10:00: TC-COMP-072 (CMP-027 same MID, other provider) and TC-COMP-073 (CMP-028 disabled MID)

**Why:** Kai Wen asked to dry run APH CMP-027 and CMP-028 (both sheets, Tier F) and code them in the agreed structure. Decisions (Kai Wen, 2 Dec): CMP-027 **create once with the known MID** (`existingMids.ts`); CMP-028 **follow the portal**: Review shows "Status : **Disabled**" (the sheet says "Status : Disable").

**Dry run (APH, `explore/scan/addCompanyMidStatus.scan.ts`, no Confirm):** MID 261118112937535 (registered under Global Payment) entered under UOB: the server's check at Submit (`/company/checkItemsAvailability`) answers "success", Review opens; under Global Payment: "Duplicated. Not Available" (uniqueness = MID + service provider). MID Status radios `midStatus{n}` (#midStatusEnable{n} default / #midStatusDisable{n}); MID 2 set to Disable: Review "Status : Disabled", MID 1 "Status : Enabled".

| File / folder | Change |
|---|---|
| `explore/scan/addCompanyMidStatus.scan.ts` | New: dry run |
| `common/creation/hostCompanyData.ts` | Changed (added): optional `status: 'enable' \| 'disable'` on an extra MID row |
| `common/pages/AddCompanyFormPage.ts` | Changed (added): `fillExtraMids` ticks `#midStatusDisable{n}` when asked; `submitForAvailability()` ('accepted' / 'duplicate' from the server's check) |
| `common/pages/CompanyDetailsPage.ts` | Changed (added): `openForCompany(businessName)` (a MID number can belong to two companies), `midStatus(mid)` |
| `common/testdata/existingMids.ts` | Changed (added): `sameMidOtherProviders` (UOB, CIMB, AmBank, Hong Leong, Maybank) |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed (added): **TC-COMP-072** (tries the providers in order, Confirms under the first one the server accepts, checks list / Company Details / Edit; skips when all are used), **TC-COMP-073** (Hong Leong Retail + Pre Auth / HLB MyDebit, MID 2 Disable; Review "Enabled" / "Disabled"; Company Details MID 1 Active, MID 2 disabled). `createAndCheckMids()` gets an optional `onReview` check |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: APH rows 42 / 43, Fassbayar rows 48 / 49 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

**Not run with Confirm yet** (each creates a company; Kai Wen runs). How Company Details words a disabled MID is not known before the first real run: the test expects "Disable..." or "Inactive" and notes the exact text.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Same MID number under a different service provider|MID status Disable saves" --workers=1
```

### 2026-12-01 17:13: Workbook sync back to Kai Wen's pre-merge version (Derrick's Excel Online / self-healing sync taken out)

**Why:** Kai Wen asked to unmerge the workbook-sync files that the 16:14 merge took from Derrick (`workbook.js`, `update_workbook.py`, `excel-online-sync.js`), matching the report file (`executionReport.ts`), which was already kept as Kai Wen's. Derrick's sync parts were only reachable from his version of the report, so they were never used here.

| File / folder | Change |
|---|---|
| `tools/workbook-results/workbook.js` | Back to Kai Wen's pre-merge version (7c245f4) |
| `tools/workbook-results/update_workbook.py` | Back to Kai Wen's pre-merge version |
| `tools/workbook-results/excel-online-sync.js` | Removed (Derrick's Excel Online sync) |
| `scripts/workbook-sync.js` | Back to Kai Wen's pre-merge version: Derrick's version needs functions only his `workbook.js` has (`workbookLedger`, `excelOnlineOn`, `syncThroughExcelOnline`), so `npm run workbook:sync` / `workbook:check` would have failed |
| `package.json`, `.env.example` | Back to pre-merge: Derrick's `workbook:excel-login` command and Excel Online settings removed |
| `.gitignore` | Unchanged (Derrick's ignore lines for his scans / `.workbook-ledger/` are harmless) |

Everything else from Derrick's 42b1f3e stays (tests, pages, config, scans). `common/reporters/executionReport.ts`, `common/utils/sheetExpected.ts` and `common/utils/fieldRegistry.ts` only use functions the old `workbook.js` exports. Checked: typecheck clean; `npm run workbook:check` works ("Ready: results will sync after each run").

**How to run / check**
```powershell
npm run workbook:check
```

### 2026-12-01 16:14: Merged Derrick's 42b1f3e (Add a Company settings, Company Details actions, Excel Online sync); report kept as Kai Wen's; Kai Wen's TC-COMP-043..049 -> 065..071

**Why:** Kai Wen asked to merge Derrick's latest main (867527f self-healing workbook sync, b940713 merge of Kai Wen's efb829f, 42b1f3e Add a Company settings / Company Details actions / Excel Online sync) into TRYOUTII, **except the report format**: Kai Wen's report files stay as they are, and the agreed structure is kept.

| File / folder | Change |
|---|---|
| Derrick's files | Taken: `companyDetails.spec.ts` (TC-COMP-046..059: toggles, SSO, audit, API auth, Mobile App / Fasstap settings, quick actions, Switch Company, Status History), `addCompanyValidation.spec.ts` (TC-COMP-043..045, 060..064: Fassbayar MCC / references / rental / remark, settings at creation, FacePay rule, audit), `companySummary.spec.ts`, `knownCompanies.ts`, `portals.config.ts` (`companyValidation`, `companyDetailsCases`, `companySettings`, FB `csvInjectionCheck`), `excel-online-sync.js`, `update_workbook.py`, `workbook.js`, `workbook-sync.js`, `package.json`, `.env.example`, 4 new read-only scans |
| `common/reporters/executionReport.ts` | **Kai Wen's version kept** (Kai Wen 1 Dec: keep the report as mine). Derrick's 3 hooks there are NOT taken: `--fresh --ledger --emit` workbook options, the optional Excel Online step, and the guard that skips the single-file report when the screenshots are too big. His sync files still work with this report (the new options are optional; the functions it uses are still exported) |
| Kai Wen's tests | **Renumbered before the merge** (Derrick's 043..064 are published): TC-COMP-043 -> 065 (CMP-011 AmBank), 044 -> 066 (CMP-012 Hong Leong), 045 -> 067 (CMP-015 UOB), 046 -> 068 (CMP-016 TPA), 047 -> 069 (CMP-018 CIMB), 048 -> 070 (CMP-023), 049 -> 071 (CMP-025). TC-COMP-042 (CMP-007) unchanged. The older entries below keep the old numbers |
| `portals.config.ts` | Conflicts: both sides kept (Kai Wen's `crossCutting` + Derrick's `companyValidation` / `companyDetailsCases` / `companySettings`; Derrick's Fassbayar `companySummary` line) |
| `addCompanyValidation.spec.ts` | Conflict: both imports; one duplicate `NewHostCompany` import removed |
| `report-notes/*/sheet_links.json` | Merged as data: all of Derrick's links + Kai Wen's TC-COMP-042, 065..071, TC-XCUT-001 / 003 / 004; no key mapped differently |
| `README.md`, `CHANGELOG.md` | Both sides kept (changes newest first) |
| Stash | Kai Wen's folder had uncommitted changes to `executionReport.ts`, `workbook-sync.js`, `update_workbook.py`, `workbook.js` and a new `write_open_workbook.ps1` (not Kai Wen's / Derrick's committed versions): saved as `stash@{0}`, not merged. Bring back: `git stash show -p stash@{0}` / `git stash pop` |

**Checked:** typecheck clean; specs only in module folders (+ `common/tests/crossCutting/`, `aph/tests/`, `fassbayar/tests/`); no portal branching in shared tests; `common/` imports `aph/` / `fassbayar/` only in `fixtures/portal.ts`; no duplicate test IDs; `.env` not tracked. APH 181 tests, Fassbayar 181.

**How to run / check**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; npx playwright test --list
```

### 2026-12-01 15:59: TC-COMP-048 (CMP-023 MID length) and TC-COMP-049 (CMP-025 MID row required fields)

**Why:** Kai Wen asked to dry run APH CMP-023 and CMP-025 (both sheets, Tier R) and code them in the agreed structure, asking what is unclear. Decision (Kai Wen, 1 Dec, checked with the manager; Fassbayar the same): CMP-025 Run 1 shows **"Invalid payment type"**, the sheet says "Please choose one payment type": the **portal is correct**, with a remark.

**Dry run (APH, `explore/scan/addCompanyMidRules.scan.ts`, no Confirm):** Maybank AMEX 9 / 11 / 15 digits, Maybank Retail 10 digits, UOB Retail 14 digits, 15 characters with a letter: all "Please enter valid MID" (AMEX 15 digits only at Submit), Review not opened. 16 digits: the box keeps 15 (maxlength). AMEX 10 digits (valid control) reaches Review. No payment type: "Invalid payment type"; Retail without card scheme: "Please choose one card scheme"; Host Swing Priority blank (APH): "Please enter valid priority".

| File / folder | Change |
|---|---|
| `explore/scan/addCompanyMidRules.scan.ts` | New: dry run (SCAN_ONLY='...' repeats chosen runs) |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed (added): describe "Add a Company - MID row rules (shared)": **TC-COMP-048** (6 rejected MIDs + 16 digits kept to 15; 10-minute timeout), **TC-COMP-049** (3 runs; Run 3 only where `form.hostSwingPriorityRequired`, i.e. APH; finding remarks the sheet wording); helpers `freshCompany()` (fresh /company/register each run), `expectRefused()` |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: APH rows 39 / 40, Fassbayar rows 44 / 46 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

**Run (APH 1 Dec):** TC-COMP-049 **pass** (finding: the "Invalid payment type" remark). TC-COMP-048 first hit the 4-minute default, then a 60 s page load; with a 10-minute limit and a lighter page load it **passes** (6.7 min). Gap: "the server also rejects them" cannot be reached from the screen (the form refuses first).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "MID length: 15 digits|MID row requires a payment type" --workers=1
```

### 2026-12-01 15:07: TC-COMP-045 / 046 / 047: Add a Company with UOB, TPA, CIMB (CMP-015 / 016 / 018)

**Why:** Kai Wen asked to dry run APH CMP-015, 016, 018 (Tier R, area 3.3), ask what is unclear, then code them in the agreed structure. Decisions (Kai Wen, 1 Dec): TPA card scheme **TPA MyDebit** (the Host Matrix / an older TPA company use "MyDebit, JCB"); TPA, Pre Auth and Cash Out on **one MID**; CIMB card schemes **CIMB VISA + CIMB Mastercard**.

**Dry run (APH, no Confirm, `explore/scan/addCompanyUobTpaCimb.scan.ts`):** UOB and CIMB allow Retail only (everything else disabled); TPA allows TPA, Cash Out and Pre Auth together (others disabled). All three reached Review & Confirm with no form messages. Review / Company Details write "CashOut" and "PreAuth" without a space; a TPA MID has no Host Swing Priority (checked read only on the existing TPA company 800019000000004).

| File / folder | Change |
|---|---|
| `explore/scan/addCompanyUobTpaCimb.scan.ts` | New: dry run (payment-type probe per host + fill, Submit, Review, Back) |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed (added): **TC-COMP-045** UOB Retail (UOB VISA / UOB Mastercard), **TC-COMP-046** TPA + Pre Auth + Cash Out on one MID (TPA MyDebit), **TC-COMP-047** CIMB Retail (CIMB VISA / CIMB Mastercard); all via `createAndCheckMids()` |
| `common/pages/CompanyDetailsPage.ts` | Changed: the payment-type label check ignores spaces ("Cash Out" = "CashOut") |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: APH rows 35 / 36 / 37, Fassbayar rows 36 / 37 / 39 |
| `README.md`, `.gitignore` | Changed: module row; scan output ignored |

**Not run with Confirm yet** (each creates a company; Kai Wen runs). Typecheck clean.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add a UOB company|Add a TPA company|Add a CIMB company" --workers=1
```

### 2026-12-01 14:59: Add a Company settings CMP-041..044 (TC-COMP-061..064), FB CMP-050/052/053 linked; Excel Online paste verified

**Why:** APH TC-APH-BP-CMP-041..044 and FB TC-FB-BP-CMP-041, 042, 044, 050, 052, 053 asked for: scan the Add a Company
settings area on both portals, automate, run, report and sync both workbooks. During the sync a clipboard write that
failed silently pasted the previous row's text into FB rows 62 / 70; both rows were repaired cell by cell and verified
on SharePoint, and the sync now checks every paste.

| File / folder | Change | What |
|---|---|---|
| `explore/scan/addCompanySettings.scan.ts` | New | Read-only scan: setting checkboxes / selects of the form, defaults, what ticking reveals, review layout |
| `portals.config.ts` | Changed | `companySettings` per portal (host, boxes to tick -> Company Details toggle, select defaults / picks, FacePay rule); FB `humanActionCases` gets `'050'` |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed | New describe "Add a Company - settings (shared)": TC-COMP-061 (CMP-041), 062 (CMP-042), 063 (CMP-043, APH only), 064 (CMP-044) |
| `report-notes/uat-aph/sheet_links.json` | Changed | TC-COMP-061..064 -> rows 50-53 |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed | TC-COMP-061/062/064 -> rows 62-64; TC-COMP-050/052/053 -> rows 68/70/71 |
| `tools/workbook-results/excel-online-sync.js` | Changed | Clipboard read back before Ctrl+V, pasted cell read back after; any mismatch stops the sync |
| `common/reporters/executionReport.ts` | Changed | Shareable single-file copy skipped (with a message) when the screenshots exceed Node's string limit, instead of crashing (FB evidence ~474 MB) |

**Key code**

```ts
// portals.config.ts (APH): FacePay is greyed out until a MID has QR -> host ACS, Retail + QR
companySettings: { host: 'ACS', paymentTypes: ['retail', 'qr'], tick: [{ form: 'facepayCheckbox', label: 'Enable FacePay', details: 'facepayCheckbox' }, ...],
  applicationIdentifier: { default: 'AEON Bayar', pick: 'Fasspay Bayar' }, facepayNeedsQr: true }
// CMP-043: the form unticks + greys out FacePay when QR is taken off; that guard or the server message both pass
const ok = (!review && messages.some((m) => m.includes(FACEPAY_MESSAGE))) || (blockedOnForm && (!review || reviewFacepay === 'Disable FacePay'));
```

```js
// excel-online-sync.js: never paste a stale clipboard
if (clip !== text) return false;
...
return shown === want || /* date */ ...;
```

**Results (1 Dec 2026)**
- APH: TC-COMP-061, 062, 063, 064 pass (063: FacePay cannot be ticked without a QR MID; the form greys it out, so the
  sheet's message is not reachable from the screen). APH sheet rows 50-53 NOT yet in SharePoint: a shared "Area" filter
  hides rows 2-72, so the sync skipped them (never writes hidden rows).
- FB: 061 FAIL (portal defect: "Enable Bypass Confirm Void" ticked at creation and on Review & Confirm, but unticked on
  Company Details), 062 / 064 / 052 / 053 pass, 050 Blocked (human action). Synced and verified on SharePoint.

**How to run / check**

```powershell
$env:ENV_NAME='UAT-APH'; $env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts --grep "Add a Company - settings"
npx playwright test --config explore/scan/scan.config.ts addCompanySettings
npm run workbook:sync -- UAT-APH
```

### 2026-12-01 14:39: Company Details writes the Pre Auth payment type as "PreAuth" (TC-COMP-044)

**Why:** Kai Wen's 14:35 run of TC-COMP-044 created the Hong Leong company (MIDs 261201143537358 Retail, 261201143537868 Pre Auth) and failed only on the label: Company Details shows "Payment Type : PreAuth", the test expected "Pre Auth". Kai Wen's own company 261201150000001 shows "PreAuth" too (Review writes it the same way).

| File / folder | Change |
|---|---|
| `common/pages/CompanyDetailsPage.ts` | Fixed: `PAYMENT_TYPE_LABELS.preAuth` = "PreAuth" (only used by `verifyMid`) |

**Checked (read only, temporary script deleted):** TC-COMP-044's after-creation checks (`verifyMid` on Company Details, `verifyMidRow` on Edit Company Details, card schemes and payment types of both MIDs) all pass on Kai Wen's company 261201150000001 and on the company the 14:35 run created. To rerun TC-COMP-044 (creates a new company).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add a Hong Leong Bank company" --workers=1
```

### 2026-12-01 14:33: TC-COMP-044 (CMP-012): 2 Hong Leong MIDs, Pre Auth with HLB MyDebit; form messages fail the Submit step

**Why:** Kai Wen's run of TC-COMP-044 (14:00) failed with an empty Review & Confirm. A read-only probe and Kai Wen's own try showed why: the 3-MID data repeated HLB VISA / HLB MASTERCARD on the Pre Auth MID and the form refused it with **"Duplicate card scheme in form"** (a card scheme may not repeat across MIDs). Kai Wen: CMP-012 is **2 MIDs**; the company Kai Wen made by hand (MID 261201150000001) shows the meaning: MID 1 Retail (HLB VISA, HLB MASTERCARD), MID 2 **Pre Auth with card scheme HLB MyDebit** (the sheet's "MyDebit + Pre Auth"), Pre-auth Type CNP. This replaces the 13:57 3-MID version.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-044 = 2 MIDs (Retail; Pre Auth + HLB MyDebit), title "Add a Hong Leong Bank company: Retail MID and a Pre Auth MID with HLB MyDebit"; `createAndCheckMids()` now fails right after Submit when the form shows a message ("Duplicate card scheme in form", "Please choose one ...", ...) instead of on an empty Review (helps TC-COMP-009 / 014 / 015 / 043 too); `expect` imported |
| `explore/scan/addCompanyAmbHlb.scan.ts` | Changed: the HLB dry run uses the same 2 MIDs |
| `README.md` | Changed: module row |

**Dry run (APH 1 Dec, no Confirm):** Review shows MID 1 "HLB VISA, HLB MASTERCARD, Retail" and MID 2 "HLB MyDebit, PreAuth, Pre-auth Type : Card Not Present Completion"; no form messages. Not run with Confirm yet (creates a company; Kai Wen runs).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add a Hong Leong Bank company" --workers=1
```

### 2026-12-01 13:57: TC-COMP-043 (CMP-011 AmBank) and TC-COMP-044 (CMP-012 Hong Leong Bank) Add a Company

**Why:** after the 13:55 dry run Kai Wen chose to **follow the portal** for CMP-012: on a Hong Leong MID, Retail, MyDebit and Pre Auth exclude each other, so the sheet's "MyDebit + Pre Auth on one MID" becomes two MIDs (as the Fassbayar Host Matrix has it). CMP-011 AmBank as the sheet says.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | Changed (added): **TC-COMP-043** (CMP-011, Tier R): AmBank, one MID Retail + MyDebit, AmBank VISA / Mastercard. **TC-COMP-044** (CMP-012, Tier R): Hong Leong Bank, 3 MIDs: Retail (HLB VISA / HLB MASTERCARD), MyDebit (HLB MyDebit), Pre Auth (HLB VISA / HLB MASTERCARD); finding notes the decision. Both use `createAndCheckMids()` like TC-COMP-014 / 015 (fill, Review, **Confirm creates the company**, listed Active with every MID, Company Details, Edit read only) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: APH rows 31 / 32, Fassbayar rows 32 / 33 |
| `README.md` | Changed: module row |

**Key code**
```ts
const data = withExtraMid(withExtraMid(retail, { cardSchemes: ['HLB MyDebit'], paymentTypes: ['myDebit'] }),
  { cardSchemes: ['HLB VISA', 'HLB MASTERCARD'], paymentTypes: ['preAuth'] });
await createAndCheckMids(data, host!, { addCompanyFormPage, companyDetailsPage, editCompanyPage });
```

**Not run yet** (they create real companies; Kai Wen runs them). Typecheck clean. Counts: APH / Fassbayar 154 tests.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test -g "Add an AmBank company|Add a Hong Leong Bank company" --workers=1
```

### 2026-12-01 13:55: Dry run of CMP-011 (AmBank) and CMP-012 (Hong Leong Bank) Add a Company, no Confirm

**Why:** Kai Wen asked to dry run baseline CMP-011 and CMP-012 (both sheets, Tier R) like CMP-009 (TC-COMP-009, Aeon Credit), keeping the structure. Nothing coded yet.

| File / folder | Change |
|---|---|
| `explore/scan/addCompanyAmbHlb.scan.ts` | New: same page objects / data helpers as TC-COMP-009 (`createCompanyForHost`, `withExtraMid`, `fillCompany`, `fillExtraMids`); reads each MID row (ticked / disabled payment types, card schemes), Submits, reads Review & Confirm, then Back. **Confirm never clicked** |
| `.gitignore` | Changed: scan output ignored |

**Found (1 Dec, APH and Fassbayar the same):**
- **CMP-011 AmBank (HM-AMB-01):** works to Review & Confirm. Retail ticks MyDebit too; every other payment type disabled. Review: "Card Scheme : AmBank VISA, AmBank Mastercard, Payment Type : Retail & MyDebit" (Fassbayar adds DBA).
- **CMP-012 Hong Leong Bank:** MID 1 Retail (HLB VISA / HLB MASTERCARD) fine. MID 2 "MyDebit + Pre Auth" (APH HM-HLB-02) **cannot be entered**: on an HLB MID, Retail, MyDebit and Pre Auth exclude each other (ticking one disables the other two; probe with a temporary script, deleted). The Fassbayar Host Matrix already splits them ("One MID per payment type": HM-HLB-03 MyDebit, HM-HLB-04 PreAuth). Waiting for Kai Wen: follow the portal (separate MyDebit and Pre Auth MIDs) or keep the sheet.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyAmbHlb
```

### 2026-12-01 11:45: TC-COMP-042 (CMP-007): Card Scheme default follows the portal (Kai Wen's decision)

**Why:** Kai Wen, 1 Dec: on the APH Add a Company form the portal is right: Service Provider defaults to Aeon Credit and no Card Scheme is pre-selected. The Field Registry row FR-CMP-S02-005 says default "VISA", which made TC-COMP-042 fail.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed (added): `CompanyScreenRules.registryDecisions` (per Field ID: replaced registry values + reason). APH: FR-CMP-S02-005 `default: ''`; Fassbayar: none |
| `common/utils/fieldRegistry.ts` | Changed (added): `withDecisions(rows, decisions)` |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: TC-COMP-042 applies the portal's decisions and notes each one as a finding ("Portal correct (decision): ...") |

**Key code**
```ts
registryDecisions: { 'FR-CMP-S02-005': { default: '', why: 'the sheet says default "VISA"; Kai Wen 1 Dec 2026: the portal is correct ...' } }
const decided = withDecisions(formRows(reg!.rows), PORTAL_PROFILE.companyScreens.registryDecisions);
```

**Run (APH 1 Dec):** TC-COMP-042 **pass** (92 rows; finding: the Card Scheme decision). Workbook CMP-007 Pass. Fassbayar unchanged (fails on the MCC garbled dash).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "Add a Company form shows every section" --workers=1
```

### 2026-12-01 11:41: Excel Online sync (reaches SharePoint while a colleague has the workbook open); FB MCC test renumbered TC-COMP-060
**Why**: the APH results of 1 Dec sat on this PC for over an hour: Kai Wen had the APH workbook open in Excel and kept
saving it, so OneDrive's whole-file upload stayed "Sync pending" or was overwritten by his saves (FassBayar, which nobody
had open, uploaded at once). Writing through Excel Online is a co-authoring edit that Excel merges with other open
sessions. Lesson of the same day: a 13-row block paste into a filtered sheet landed in the wrong rows (12 rows, incl.
Kai Wen's CMP-060..071 - restored from the pre-sync backup and verified on SharePoint); so this step writes ONE ROW AT A
TIME and checks each row first. Also: Kai Wen's unpushed code uses TC-COMP-042 for APH CMP-007 (seen on the sheet), so
the FB MCC test (CMP-036) is renumbered.

| File | Change |
|---|---|
| `tools/workbook-results/excel-online-sync.js` | New: opens the workbook in Excel Online (signed-in Edge profile under %LOCALAPPDATA%), for each emitted row reads column A and writes only if it shows that row's TC ID (hidden / moved / unloaded rows are skipped and reported), then pastes the row's adjacent-column runs (Defect ID never written); `--login` for the one-time sign-in |
| `tools/workbook-results/update_workbook.py` | `--emit <json>`: the rows / cells it wrote (column letters), for the step above |
| `tools/workbook-results/workbook.js` | `workbookUrl(env)` (.env `<ENV>_WORKBOOK_URL`), `excelOnlineOn(env)` (`WORKBOOK_EXCEL_ONLINE=true`), `syncThroughExcelOnline()` |
| `common/reporters/executionReport.ts`, `scripts/workbook-sync.js` | after the file sync, the emitted rows go through Excel Online when on (`--excel-online` forces it); `npm run workbook:excel-login -- <ENV>`; `workbook:check` shows on / off |
| `package.json`, `.env.example` | `workbook:excel-login`; settings documented (links stay in the local .env) |
| `addCompanyValidation.spec.ts`, FB `sheet_links.json`, FB report data, README | TC-COMP-042 -> TC-COMP-060 (FB CMP-036 MCC) |

**Checked**: FB `workbook:sync` wrote TC-COMP-060 into this PC's copy; the Excel Online step read row 57's column A,
found it not visible (hidden in the shared view: formula bar empty, A1 reads "TC ID") and skipped it instead of guessing.
Earlier the same row-by-row method wrote APH rows 54-66 while Kai Wen had the workbook open (verified on SharePoint).

**How to run / check**: `npm run workbook:excel-login -- UAT-APH` (once), then runs / `npm run workbook:sync` use it;
`npm run workbook:check` shows "Excel Online sync: on"; off: remove `WORKBOOK_EXCEL_ONLINE=true` from .env.

### 2026-12-01 11:28: TC-COMP-042 (CMP-007): Add a Company form vs the workbook's Field Registry (data-driven)

**Why:** Kai Wen asked to dry run baseline CMP-007 (both sheets, row 28, Tier S Smoke: "Add a Company form shows every section, field label, hint and default as in the Field Registry", Automation note "Data-driven from Field Registry") and automate it. The two sheets have different registries (APH 141 rows, Fassbayar 148), so the test reads each portal's own registry instead of a hand-typed list.

| File / folder | Change |
|---|---|
| `tools/workbook-results/export_field_registry.py` | New: exports Field Registry rows of given screens + the Option Lists from the workbook to `report-notes/<env>/field_registry.json` (read-only; reads a temporary copy when the workbook is locked) |
| `common/utils/fieldRegistry.ts` | New: `fieldRegistry(screen)` (re-exports when the workbook is newer, like `sheetExpected.ts`), `formRows()` (step-1 rows only), `checkFormAgainstRegistry()` (texts, elements, maxlength, defaults, options, hints, read-only) |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed (added): **TC-COMP-042**, suite smoke |
| `explore/scan/addCompanyRegistry.scan.ts` | New: read-only dry run with the same code |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-COMP-042 -> CMP-007 row 28 |
| `.gitignore` | Changed: `report-notes/*/field_registry.json` stays LOCAL (sheet text, public repo), scan output |
| `README.md` | Changed: Add a Company row |

**Rules of the check** (both portals): rows of the Review & Confirm step / confirm-page value elements / validation messages are left to CMP-008 and CMP-031..034; a label of a part shown only after a tick (SSO identifier, API Client ID / Secret, CVM Limit) counts when it is in the page; a sheet list ending in "…" (MCC sample, Fassbayar hours) is compared up to the "…"; a hint with a number ("Max characters: 500 remaining") is compared without the number (counter box).

**Run (1 Dec):** APH 92 form rows: **fail on 1**: FR-CMP-S02-005 Card Scheme default "VISA" (nothing selected on the portal). Fassbayar 106 form rows: **fail on 1**: FR-CMP-S02-073 MCC options: the portal shows a garbled dash "ÔÇô" where the sheet has "–" (e.g. "1520 - General Contractors ÔÇô Residential..."). Workbook rows written (Automation ID + Fail). APH / Fassbayar 152 tests (Smoke 26 / 27).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "Add a Company form shows every section" --workers=1
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts addCompanyRegistry   # dry run, prints every mismatch
```

### 2026-12-01 10:53: CMP-105 (TC-COMP-026) runs on test_automation_suspended; CMP-069 dry run of a suspended-authoriser login

**Why:** Kai Wen gave an APH account with a suspended authoriser for CMP-069: **test_automation_suspended, MID 202611391011231**. Checked read only: company ACTIVE, authoriser **6243532464776001 Suspended** ("Reinstate Authoriser" shown). Kai Wen: use it for CMP-105 too ("sure for cmp105"); CMP-069 Kai Wen tries by hand.

| File / folder | Change |
|---|---|
| `common/testdata/knownCompanies.ts` | Changed: `reinstateAuthoriserCompanies` APH = test_automation_suspended (parent false), was testingparentcompany (authoriser never suspended) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed: TC-COMP-032 (CMP-069) tester steps name the account and the dry-run result |

**CMP-069 dry run (1 Dec, Kai Wen OK, temporary script deleted):** one login on the APH login page (`/auth/login`, "System Portal Login") as 6243532464776001 with a dummy password, and one as a User ID that does not exist: both answer **"Invalid User Name or Password"** (`?error=badCredentials`). The page cannot tell suspended from wrong password / unknown user, and it is the bank users' System Portal login (no merchant path on 35190: /merchant, /mp ... -> 404). So CMP-069 stays human action until the Merchant Portal address (+ the authoriser's password) is known.

**Run (APH 1 Dec):** TC-COMP-026 **pass** (blank remarks rejected, authoriser stays suspended; finding: spaces-only remarks pass the page check). Workbook CMP-105 Pass.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test -g "Reinstate Authoriser form: field validation" --workers=1
```

### 2026-12-01 10:05: Company Details CMP-046..058 (both portals) + FB CMP-117: TC-COMP-046..059
**Why**: request to automate APH rows 55-66 (TC-APH-BP-CMP-046..058, under CMP-045 = TC-COMP-010) and FB rows 66, 67, 69,
72-76, 122, 133 (TC-FB-BP-CMP-046, 047, 051, 054..058, 106, 117) after reading every tab and scanning Company Details on
both portals (read-only probes `explore/scan/companyDetailsActions.scan.ts`, `switchCompany.scan.ts`: every toggle's
pop-up read and CANCELLED). Most cases are the same on both sheets, so one shared test per case in
`companyDetails.spec.ts` next to CMP-045; a case runs only where its portal's sheet links it. FB CMP-106 = Kai Wen's
TC-COMP-027 (run).

| File | Change |
|---|---|
| `portals.config.ts` | `companyDetailsCases` per portal: toggles with the exact S18 pop-up texts (APH 8, FB 11; FB "Disable Signature" inverted), human-action cases (APH 047-050) |
| `common/testdata/knownCompanies.ts` | `workingCompanyFor`: TD-07 APH testcreate888 (202610011060002), FB TEST COMPANY AUTOMATION 1 (098821328347823) |
| `common/tests/allCompanies/companyDetails.spec.ts` | TC-COMP-046 toggles (pop-up text + Cancel; Confirm/restore with ADM_ALLOW_UAT_CHANGES), 047 SSO, 048-050 HAR, 051 audit, 052 schedule/identifier/QR (APH), 053 Client ID/Secret (APH), 054 Edit Mobile App Settings, 055 Edit Fasstap (FB), 056 quick actions, 057 Switch Company (pop-up search; results open in the main page), 058 Status History, 059 Switch Company search field (FB CMP-117) |
| `report-notes/*/sheet_links.json` | APH TC-COMP-046..054, 056..058 -> rows 55..66; FB TC-COMP-046, 047, 051, 054..059 -> rows 66..76, 133 |

**Result (synced)**: both portals - 046 Blocked (pop-ups match the sheet, Cancel keeps the setting; Confirm needs
ADM_ALLOW_UAT_CHANGES), 047 Blocked (APH human action / FB changes data), 051 Blocked (changes data), 054 Blocked (form +
Cancel OK; save needs the valid .js), 056 Pass, 057 Pass, 058 Blocked (TD-07 never suspended/reinstated: columns, order,
user format, Registration row OK). APH: 048-050 Blocked (HAR), 052 / 053 Blocked (change data). FB: 055 Blocked (pop-up +
Cancel OK; save changes data), 106 (TC-COMP-027) Pass, 117 (TC-COMP-059) Pass (blank search: "No record found. Please try again").
CMP-045 (TC-COMP-010) re-run: still Fail (APH Retrigger button missing; FB MID-block labels).

**How to run / check**: `$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test companyDetails` (and UAT-FASSBAYAR);
save steps: `ADM_ALLOW_UAT_CHANGES=true` in .env (TD-07 only, restored).

### 2026-12-01 09:53: TC-XCUT-001 / 003 / 004 (pagination, page titles, navigation) in new common/tests/crossCutting/

**Why:** after the 09:32 dry run Kai Wen chose a new folder `common/tests/crossCutting/` for the sheet's XCUT cases (shared by both portals, not one menu module). Fassbayar UAT is back (200), so the scan was also run on Fassbayar before coding.

| TC | Baseline | Tier | What |
|---|---|---|---|
| TC-XCUT-001 | XCUT-001 | R (Regression) | Each listing in `crossCutting.listings`: 15 rows a page, "Page x of y" = ceil(Total Records / 15), page 2, back to 1, last number; Total Records unchanged. Grouped listings (Card Brand Settings: 1 brand = 3 records) skip the row count |
| TC-XCUT-003 | XCUT-003 | R (Regression) | Every screen opened from the top menu, left panels, Home Quicklinks and the URL-only screens: browser title = "{screen title on the page} \| Soft Space" |
| TC-XCUT-004 | XCUT-004 | F (Full) | Every top-menu / left-panel / Home Quicklink opens a screen (no `/issue/` page, no error message); URL-only screens listed as findings (OQ-APH-09) |

| File / folder | Change |
|---|---|
| `common/tests/crossCutting/listingBehaviour.spec.ts` | New folder + spec, tag `@cross-cutting` |
| `common/pages/AdministratorPage.ts` | Changed (added only): `pager`, `recordCount()`, `pageOf()` (#pageInfo, same as `allRowCells`), `goToPage(n)`, `leftPanelLinks()` |
| `portals.config.ts` | Changed (added): `CrossCuttingRules` + `crossCutting` per portal (listings, `grouped`, `urlOnly`) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-XCUT-001 / 003 / 004 (APH rows 249 / 251 / 252, Fassbayar 279 / 281 / 282) |
| `README.md` | Changed: tree + module row |

**Key code**
```ts
expect.soft(await adm.pageOf()).toEqual({ page: 1, pages: Math.ceil(total / 15) });
await adm.goToPage(pages);                                        // last number in div#pagination
expect.soft(titleOf(await page.title())).toBe(`${heading} | Soft Space`);   // heading = .barPaddTitle
```

**Run (1 Dec):**
- APH 09:4x: **001 pass**, **003 fail** (titles: Parent Company Summary + Parent Child Company Link "All Companies", Add a Parent Company "Add a Company", Add a Plan Code page titled "Add IPP Plan code & Term", All Fasstap "All Readers"), **004 pass** (findings: 4 URL-only screens).
- Fassbayar 09:5x: **001 fail** and **004 fail** only on **Terminal Summary** (`/terminal` -> `/issue/generalError` "An error has occurred", Internal Error); **003 fail** (same parent / Fasstap titles, Remove Company Logo "N/A", +3 more in the report).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@cross-cutting"
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --grep "@cross-cutting"
```

### 2026-12-01 09:32: Dry run of XCUT-001 / 003 / 004 (pagination, page titles, navigation): read-only scan

**Why:** Kai Wen asked to dry run TC-APH-BP-XCUT-001, 003, 004 once (XCUT-002 is already TC-CS-006) and check whether they fit the framework and the agreed structure. Nothing coded yet. Both sheets have XCUT-001..004 (APH rows 249-252; Tier R, R, F for 001 / 003 / 004).

| File / folder | Change |
|---|---|
| `explore/scan/crossCutting.scan.ts` | New: read-only scan. Walks the top menu (`#topNavi`), Home Quicklinks (`.quicklinkBox`) and left panels (`#leftPanel`) with GET links only (never logout / suspend / void / settle / export ...), reads each page title, and pages through 13 listings (page 2 and the last page link) |
| `.gitignore` | Changed: scan output ignored |

**Found (APH, 1 Dec):**
- **XCUT-001 pagination:** 15 rows per page; pager `div#pagination` = numbered links "1 2 3 4 5 ... N" (no Next / Previous / Last buttons; the last number is the last page); page links are GET `?page=n`; "Total Records: n" and "Page x of y" shown and consistent on 11 listings (All Companies 946 / 64 pages, Parent 67 / 5, Mobile Users 1741 / 117, Terminals 103 / 7, Readers 354 / 24, All Fasstap 20 / 2, Bank Users 96 / 7, Error Log 293100 / 19540, Audit Trail 19404 / 1294, Plan Code 19 / 2, Card Brand 27 / 2). Transactions and Credit Settlements show no rows until searched.
- **XCUT-003 titles:** 26 pages reached from the UI, titles "{name} | Soft Space". Known mismatches confirmed (OQ-APH-06): Parent Company Summary and Parent Child Company Link read "All Companies", Add a Parent Company reads "Add a Company". List pages use the short name ("All Companies", not "All Companies (Company Summary)").
- **XCUT-004 navigation:** menu + Home + left panels reach every top-level list / add / report screen (26). The other Screen Index screens are reached from a row Quicklink or a details button (details, edit, suspend, pop-ups), or are URL-only as the sheet says (OQ-APH-09: Bulk Mobile User Upload, Replace Readers, Readers Replacement Report, All Fasstap).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts crossCutting
```

### 2026-12-01 00:25: FassBayar Add a Company field validation CMP-032..040: per-portal rules, TC-COMP-042..045
**Why**: request to analyse FB sheet rows 53-61 (TC-FB-BP-CMP-032..040) with every tab, scan the FB form and automate them in
the same spec as CMP-031 (TC-COMP-013). FB differs from APH: more fields in CMP-033 (SST, TIN, bank account 30 digits,
holder, Reference 1-5 = 100, Remark = 500), other CMP-034 Test Data, and 4 FB-only cases (036 MCC, 037 References,
038 Rental Per MUID, 039 Remark). Read-only scans: `explore/scan/companyValidation.scan.ts` (FB probes added) and the new
`companyValidationFb.scan.ts` (Fasstap section only appears after ticking "Enable PIN for Fasstap devices").

| File | Change |
|---|---|
| `portals.config.ts` | New `companyValidation` per portal (`lengthFields`, `formatCases` with `recordOnly`, `contactBodyExactly8` APH, `recordLimitOrder` FB) from each sheet; feature `fasstapSettings` (FB) |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | TC-COMP-021 / 022 / 023 read the portal's rules (APH behaviour unchanged); Fasstap PIN ticked when a field needs it; recorded-only cases (FB email A@B.COM / x@y.museum, limit order); new FB-only TC-COMP-042 (MCC, creates 2 companies: needs `ADM_ALLOW_UAT_CHANGES=true`), 043 (Reference 1-5), 044 (Rental Per MUID), 045 (Remark); they skip elsewhere as "Applicable for Fassbayar only"; `fieldError('')` = no error element |
| `report-notes/uat-fassbayar/sheet_links.json` | TC-COMP-020..024 -> rows 53..56, 61; TC-COMP-042..045 -> rows 57..60 |

**Result (UAT-FASSBAYAR, synced to the FB workbook)**: 53 CMP-032 Pass (portal message "Duplicated. Not Available"),
54 CMP-033 **Fail** (Address lines refuse > 50: OQ-FB-02, as the sheet predicts), 55 CMP-034 Pass (recorded: A@B.COM and
x@y.museum rejected), 56 CMP-035 Pass (recorded: Day / Month order not enforced), 57 CMP-036 Blocked (creates companies),
58 CMP-037 Pass (portal message also lists ' and $), 59 CMP-038 Pass, 60 CMP-039 **Fail** (counter stays "500 remaining";
'#' accepted), 61 CMP-040 Blocked (TD-15 valid .js).

**How to run / check**: `$env:ENV_NAME='UAT-FASSBAYAR'; $env:DEMO='false'; npx playwright test addCompanyValidation -g "unique|length limits|Format rules|Charged Amount|Content Validator|MCC: optional|Special fields Reference|Rental Per MUID|Remark: 500"`

### 2026-11-30 23:28: FassBayar CMP-001, 003..006 run; FB sheet rules (no "Disabled", CSV injection), SSO list e-mailed
**Why**: request to analyse FB sheet rows 22, 24-27 (TC-FB-BP-CMP-001, 003..006) with their tabs, scan the FB
Company list and run them. The tests already exist (shared, `companySummary.spec.ts`, same section as CMP-002):
TC-COMP-007, 016..019, linked to FB rows 22, 24..27. FB-specific points from the FB sheet:

| File | Change |
|---|---|
| `portals.config.ts` | FB `companySummary.statuses` keeps "Disabled" (Derrick 30 Nov: expected on FB, the sheet remark "no Disabled" is overruled); new `csvInjectionCheck` (FB only: CMP-006 remark "=HYPERLINK business name") |
| `common/tests/allCompanies/companySummary.spec.ts` | TC-COMP-019: CSV-injection check (cells starting `= + - @`, negative numbers excluded) in the CSV picture and a soft check; a page that shows the portal error page is boxed "PORTAL ERROR PAGE"; Export SSO List recognises the e-mail pop-up (drawn in an iframe) and fails with its text instead of a download time-out; "N pages" caption no longer hard-coded 63 |

**Result (UAT-FASSBAYAR, synced to the FB workbook)**: row 22 CMP-001 **Pass** (re-run 23:3x after Derrick's decision: "Disabled" IS expected on FB; FB `statuses` back to include it),
24 CMP-003 Pass, 25 CMP-004 Pass (portal wording), 26 CMP-005 Pass, 27 CMP-006 **Fail**: 1304 Active counted, 1217 listed
(many short pages, one page shows "An error has occurred."), CSV line 1047 `=HYPERLINK(` not neutralised (CSV
injection), no Status column, Export SSO List e-mails the list to the portal's mailbox instead of downloading a CSV
(each run sends one e-mail).

**How to run / check**: `$env:ENV_NAME='UAT-FASSBAYAR'; $env:DEMO='false'; npx playwright test companySummary -g "shows search, filters|Filter companies by Status|Search with no match|Quicklink actions open|Export to CSV downloads"`

### 2026-11-30 22:40: Human-action skips are written to the workbook as Blocked (with the reason)
**Why**: Derrick: a skipped case should show **Blocked** in the sheet, not stay Not Run (TC-COMP-024 / CMP-040:
steps 1-4 checked, step 5 needs the TD-15 valid .js).

| File | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: `NOT_APPLICABLE` no longer contains "Human action required": such skips are written as Status **Blocked**, Actual Result "... blocked (not executed) (Human action required: ...)". Skips that only mean "another portal" are still left out |
| APH workbook row 49 | CMP-040 -> Blocked (17:14 run) |

**Key code**:
```python
NOT_APPLICABLE = re.compile(r"^(Not verified on |Applicable for .+ only)|is not a host of")
```
Note: every other human-action case becomes Blocked the next time its test runs and syncs (until now they stayed Not Run).

**How to run / check**: `npm run workbook:sync -- UAT-APH --dry-run`.

### 2026-11-30 22:33: Root cause of "results not on SharePoint": the sync dropped the SharePoint properties; kept / restored now
**Why**: rows 45-48 (CMP-032..035) were written into the local workbook at 17:14 but SharePoint still showed the
16:47 version at 22:28. Opening the file in Excel showed **"UPLOAD FAILED: This file has missing or invalid required
properties"**. A workbook in a SharePoint library carries the library's content type and column values in
`customXml/` parts (item1..3, itemProps1..3 + rels); openpyxl drops them on save, so SharePoint rejected every
upload of the synced file and OneDrive left it on "sync pending" (also the cause Kai Wen saw at 15:50).

| File | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: `read_custom_xml()` before writing; `put_custom_xml()` after `wb.save()` puts the parts back with their `[Content_Types].xml` overrides and `xl/_rels/workbook.xml.rels` relationships; a file already stripped gets them from the last copy seen (`.workbook-ledger/<workbook>.customXml.json`, git-ignored) and is saved even with nothing else to write |
| `.workbook-ledger/*.customXml.json` (local) | Seeded: APH from the 17:02 Excel-saved copy, FassBayar from the current file |

**Key code**:
```python
custom_xml = read_custom_xml(a.workbook)            # else the cached copy -> restore = True
wb.save(tmp)
put_custom_xml(tmp, custom_xml)                      # keep the SharePoint properties, or SharePoint rejects the upload
```

**Checked**: Excel-saved copy synced -> 9 customXml parts, 3 content-type overrides, 3 workbook relationships,
opens in openpyxl; an already-stripped copy -> "restored from the last copy seen", 9 parts back.

**How to run / check**: `npm run workbook:sync -- UAT-APH` (workbook closed in Excel).

### 2026-11-30 17:07: Merged Kai Wen's main (efb829f): TC-COMP-025..041, Fassbayar Sync History; his Excel sync code not in his push
**Why**: request to pull Kai Wen's latest `main` (github.com/ss-kaiwen/system-portal-automation) and merge it.
Only his `main` branch. Nothing deleted.

| From Kai Wen (10 commits, 20 files) | |
|---|---|
| `common/tests/allCompanies/companyStatusForms.spec.ts`, `common/pages/ReinstateFormPage.ts`, `MobileAppSettingsPage.ts` | TC-COMP-025..027 (CMP-104/105/106), TC-COMP-029..041 (CMP-066..071, 092..098), Suspend form Submit fix |
| `aph/tests/allCompanies/companySyncHistory.spec.ts`, `aph/pages/FassbayarSyncHistoryPage.ts` | TC-COMP-028 (APH CMP-059), first APH-only spec |
| `common/pages/CompanyDetailsPage.ts`, `ParentCompanySummaryPage.ts`, `parentCompany.spec.ts`, `knownCompanies.ts`, `portals.config.ts`, fixtures | TC-COMP-010 / 012 updates, test data |
| `report-notes/*/sheet_links.json`, scans, README, CHANGELOG | links for the new cases |

Checks: Automation IDs do not clash (Kai Wen renumbered his Reinstate tests 016-018 -> 025-027 when he merged
7c4d232); `tsc` clean; `--list` 148 tests on both portals. Only CHANGELOG conflicted (both added entries): combined,
newest first.

**Open point**: Kai Wen's entries 15:13 / 15:20 / 15:50 describe an Excel-based workbook sync
(`tools/workbook-results/write_open_workbook.ps1`, `update_workbook.py --values-out`), but those files are NOT in his
`main` (not committed). When he pushes them they need to be merged with this PC's self-healing ledger
(`update_workbook.py --ledger`): his Excel route fixes the co-editing upload problem, the ledger keeps rows that
other uploads wiped.

**How to run / check**: `npx tsc --noEmit`; `$env:ENV_NAME='UAT-APH'; npx playwright test --list`.

### 2026-11-30 16:42: CMP-032..035 / 040 dry run; a Submit click that does nothing is clicked again
**Why**: re-run of APH rows 45-49 with report + workbook sync. TC-COMP-023 failed "review opens" for valid limits
(10, 999999999): every field valid, no message, no server call - the APH Submit click that never reaches the server
(known quirk, already handled by `submitExpectingRejection`). Re-run with the retry: Pass.

| File | Change |
|---|---|
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: `submitAndSettle()` clicks Submit again (up to 3) when a click changed nothing (no message, no POST /company/checkItemsAvailability, no review); once the server was asked, waits up to 60 s and does not click again |

**Key code**:
```ts
if (asked) break;   // the server was asked and never slid to the review: a real refusal, no more clicks
test.info().annotations.push({ type: 'info', description: `Submit click ${click} did nothing ...: clicked again` });
```

**Result (UAT-APH, synced by the runs)**: row 45 CMP-032 Pass, 46 CMP-033 Fail (max lengths refused), 47 CMP-034 Fail
(7-digit contact accepted), 48 CMP-035 Pass, 49 CMP-040 Not Run (human action). The sync also wrote back rows 27 and 44
("written again": wiped by another upload) and kept 3 rows a colleague had updated later (ADM-006, MU-016, RDR-012).

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test addCompanyValidation -g "unique|length limits|Format rules|Charged Amount|Content Validator"`

### 2026-11-30 16:34: TC-COMP-030 / 038 run with UAT changes (Kai Wen OK); Submit button fix on the Suspend forms

**Why:** Kai Wen said "030 and 038 go ahead": run the two data-changing cases once on APH with `ADM_ALLOW_UAT_CHANGES=true` (set for that command only, `.env` unchanged).

| File / folder | Change |
|---|---|
| `common/pages/ReinstateFormPage.ts` | Fixed: `submitButton` is the visible Submit inside `#rightMainContent` (page-wide `#submit` could pick a hidden "Submit" button in the page header: the Suspend Submit timed out without clicking); Submit clicks wait `Timeouts.pageLoad` (the form post took > 15 s) |

**Run log (APH, 30 Nov):**
- 16:19-16:22, by mistake: the filter "with reason and remarks, then reinstate" also matched TC-ADM-006 (bank user), TC-MU-016 (QA test mobile user) and TC-RDR-012 (QA test readers), which ran with real suspend / reinstate. Checked afterwards (read only): all reinstated (reader QARDR5186839397 Active). Their workbook rows got the same results as before (ADM-006 Pass, MU-016 Fail, RDR-012 Fail), with today's date. 030 / 038 failed on the header Submit (nothing saved).
- 16:24-16:28: 030 suspended test_create_aph and did its checks; the Reinstate Submit waited > 15 s and timed out; the `finally` cleanup reinstated the company ("Your request is successful", QA baseline cleanup). 038 as below.
- 16:29-16:33, filter checked first with `--list` (2 tests): **TC-COMP-030 pass** (High Risk and Others: Suspended, Suspended Date today, Reinstate button, Status History, list Status + Quicklink, reinstated). **TC-COMP-038 fail on one check**: the authoriser's suspend is not in the company's Status History (last row = the company's own Reinstate); suspend, Reinstate Authoriser button, company still Active, reinstate all fine. Waiting for Kai Wen: defect or wrong place. End state: test_create_aph Active, authoriser active.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $g='Suspend (Company Access|Authoriser) with reason and remarks, then reinstate'
npx playwright test --list -g $g                     # must say 2 tests
$env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test -g $g --workers=1; Remove-Item Env:ADM_ALLOW_UAT_CHANGES
```

### 2026-11-30 16:16: TC-COMP-029..041: Status & authoriser (CMP-066..071, 092..098), Suspend forms on ReinstateFormPage

**Why:** after the 16:02 dry run Kai Wen asked to code area 3.8 Status & authoriser in the agreed structure, with test data for CMP-067 on APH: **test_create_aph, MID 202611391010001** (checked read-only: ACTIVE, no parent, created 30 Nov). Kai Wen also asked to show each case's category (sheet Tier): Tier S cases get `suite: ['smoke']` (@smoke), every case's comment names its Tier.

| TC | Baseline | Tier | What / how |
|---|---|---|---|
| TC-COMP-029 | CMP-066 | S (Smoke) | Suspend Company Access form on TD-07, read only |
| TC-COMP-030 | CMP-067 | S (Smoke) | Suspend (High Risk, then Others) + reinstate test_create_aph; checks details, Status History, list; **ADM_ALLOW_UAT_CHANGES only**; reinstates in `finally` |
| TC-COMP-031 | CMP-068 | F (Full) | Counter on TD-07 (read only); blank Submit on the test company only with UAT changes |
| TC-COMP-032 | CMP-069 | R (Regression) | Human action: Merchant Portal (not in this framework) |
| TC-COMP-033 | CMP-070 | R (Regression) | Human action: Reset Password email (sheet HAR) |
| TC-COMP-034 | CMP-071 | R (Regression) | Human action: device (sheet HAR) |
| TC-COMP-035 | CMP-092 | F (Full) | As 031 for Suspend Authoriser |
| TC-COMP-036 | CMP-093 | R (Regression) | Human action: Merchant Portal |
| TC-COMP-037 | CMP-094 | S (Smoke) | Suspend Authoriser form on TD-07, read only; Reason "Others" only (OQ-APH-23) |
| TC-COMP-038 | CMP-095 | S (Smoke) | Suspend + reinstate the authoriser of test_create_aph; **ADM_ALLOW_UAT_CHANGES only** |
| TC-COMP-039 | CMP-096 | R (Regression) | Human action: device (sheet HAR) |
| TC-COMP-040 | CMP-097 | F (Full) | First Suspended company on the list, still searchable, read only |
| TC-COMP-041 | CMP-098 | R (Regression) | Already Suspended company (`suspendedCompanies`: APH 202610011010004, Fassbayar 112233445566778), read only |

| File / folder | Change |
|---|---|
| `common/pages/ReinstateFormPage.ts` | Changed (added): Suspend Company Access / Suspend Authoriser (`SuspendForm`, `StatusForm`, `SUSPEND_REASONS`), `verifyFields(form)`, `openForm(form)`, `submitWith(form, reason, remarks)` (stops before Submit in preview) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Changed (added): describe `@company-status-authoriser`, TC-COMP-029..041; Tier noted on CMP-104..106 too |
| `common/testdata/knownCompanies.ts` | Changed (added): `suspendTestCompanies` (APH test_create_aph; Fassbayar to be provided), `suspendedCompanies` |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-COMP-029..041 (APH rows 73-78, 94-100; Fassbayar 83-88, 108-114) |
| `README.md` | Changed: module row |

**Key code**
```ts
await rf.openForm('Suspend Company Access');          // details button (form POST) -> /company/suspend
await rf.verifyFields('Suspend Authoriser');          // Reason options = SUSPEND_REASONS[form]
requireUatChanges('suspends and reinstates the suspend test company');   // 030 / 038
await rf.submitWith('Suspend Company Access', reason, remarks);          // stopBeforeSaving in preview
```

**Run (APH 30 Nov 16:1x):** 5 pass (029, 031, 035, 040, 041), **1 fail: TC-COMP-037** (Reason offers "Resigned" / "Others", default Resigned; OQ-APH-23), 7 skipped (030 / 038 need ADM_ALLOW_UAT_CHANGES; 032 / 033 / 034 / 036 / 039 human action). Workbook: 13 Automation IDs + 8 results. Counts: APH 148 tests (Smoke 25), Fassbayar 148 (Smoke 26).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@company-status-authoriser"
# with real suspend / reinstate (only when the team allows it): ADM_ALLOW_UAT_CHANGES=true in .env
```

### 2026-11-30 16:02: Dry run of APH area 3.8 Status & authoriser (CMP-066..071, 092..098): read-only scan

**Why:** Kai Wen asked to dry run baseline CMP-066, 067, 068, 069, 070, 071, 092, 093, 094, 095, 096, 097, 098 (area 3.8 Status & authoriser) and review whether they can be coded in the agreed structure. Nothing coded yet; review given to Kai Wen.

| File / folder | Change |
|---|---|
| `explore/scan/companyStatusAuthoriser.scan.ts` | New: read-only scan. TD-07 details buttons; Suspend Company Access and Suspend Authoriser forms opened and read (fields, reasons, counter 10 / 250 / 251, page check); a Suspended company on All Companies (Status filter, Quicklink, Created Date), its details. Never clicks Submit, Reset Password, Suspend, Reinstate or Confirm |
| `.gitignore` | Changed: scan output ignored |

**Found (APH, 30 Nov 15:5x):**
- Suspend Company Access: `/company/suspend` (opened by a form POST from details), steps Details / Complete, Effective Date today, Reason **High Risk / Others** (default High Risk), remarks maxlength 250, counter 10 -> 240, 251 cut to 250. **No `validateInput1()` page check** on either Suspend form (the Reinstate forms have one): a blank-remarks Submit would reach the server, so CMP-068 / 092 can only submit blank with `ADM_ALLOW_UAT_CHANGES=true`.
- Suspend Authoriser: `/company/suspendAuthorizer`, Reason **Resigned / Others** (default Resigned). OQ-APH-23 (QA Lead 22 Nov) says Resigned is not valid: CMP-094 would fail on it.
- Reset Password is a link `resetPassword?itemid=<id>` (not clicked).
- Status filter Suspended: 8 companies; `112233445566778` (CMP-098 test data) is **not on APH** (Fassbayar data). A suspended company's Quicklink = View Details, View Mobile Users, View Readers, View Transactions, View Credit Settlements, Reinstate Company Access. Created Date column shows one date ("01 Oct 2026"), not "created / suspended". Details: "Suspended" in the header, "Suspended Date: ...", Reinstate Company Access, Suspend Authoriser (authoriser still active), no View Parent (no parent).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companyStatusAuthoriser
```

### 2026-11-30 15:52: Self-healing workbook sync: wiped rows written again, newer results never overwritten
**Why**: Derrick's rows 44-48 (synced 15:12) showed Not Run on SharePoint: a colleague's sync at 15:27 uploaded
his copy, made before Derrick's version reached his PC. OneDrive uploads whole files, not cells, so syncing
DIFFERENT test cases still wipes the other person's rows. No Azure / Excel API available, so the sync heals itself.

```mermaid
sequenceDiagram
  participant D as Derrick's PC
  participant S as SharePoint
  participant K as Colleague's PC
  D->>S: 15:12 rows 44-48 (upload slow)
  K->>S: 15:27 his copy (rows 44-48 still Not Run)
  S->>D: 15:46 newer file -> Derrick's rows gone
  Note over D: next sync: ledger says rows 44-48 are mine and the workbook holds older values -> written again
```

| File | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: `--ledger` (rows this PC wrote: values + run time) re-applied when wiped; `--fresh` (the run that just finished); a row with a NEWER result (later automation stamp, or a tester's entry dated later / same day) is kept and leaves the ledger; one save for both |
| `tools/workbook-results/workbook.js` | Changed: `workbookLedger(root, env)` = `.workbook-ledger/<env>.json` |
| `common/reporters/executionReport.ts` | Changed: run sync passes `--fresh --ledger` |
| `scripts/workbook-sync.js` | Changed: passes `--ledger` (not fresh: old results never beat newer ones); check shows "written again" / "kept" counts |
| `.gitignore` | Changed: `/.workbook-ledger/` |
| `README.md` | Changed: "Two people syncing (self-healing)" |

**Key code**:
```python
def may_write(ours, theirs, fresh):
    t_time, t_auto = theirs
    if t_time is None: return True                      # Not Run / empty
    if fresh and not t_auto: return True                # a run that just finished replaces a tester's older entry
    return ours[0] > t_time if not t_auto else ours[0] >= t_time   # never over a newer result
```

**Checked** on a copy of the APH workbook: a colleague's upload wiping rows 44-48 -> next sync "written again" x5
(his row untouched); his later run on row 46 and a tester's manual row 47 -> "kept as it is". Real workbooks:
`npm run workbook:check` -> FassBayar 80 rows kept (newer results than this PC's 26 Nov run: the old sync would
have overwritten them); APH row 27 (CMP-006) written back; APH ledger seeded (103 rows).

**How to run / check**: `npm run workbook:check`; `npm run workbook:sync -- UAT-APH`.

### 2026-11-30 15:50: Workbook sync always through Excel (closed workbook opened hidden, saved, closed)

**Why:** CMP-059 (TC-COMP-028, run 15:42) did not show in the workbook. The runs at 15:39 / 15:40 / 15:42 were
made with the workbook closed, so the sync wrote the .xlsx on disk (backups in workbook-backups/ prove it);
OneDrive left that file on "Sync pending" (Office keeps its own cached copy of Office files and uploads them
itself) and Excel, reopened, showed the SharePoint copy without the results. Writing the file on disk is not
reliable for a OneDrive / SharePoint workbook, open or closed.

```mermaid
flowchart LR
  P[update_workbook.py --values-out] --> Q{workbook open in Excel?}
  Q -- yes --> X[write into the open workbook, AutoSave uploads]
  Q -- no --> H[hidden Excel: open, write, save, close, Office uploads]
  Q -. Excel not installed .-> F[update_workbook.py writes the file]
```

| File / folder | Change |
|---|---|
| `tools/workbook-results/write_open_workbook.ps1` | Changed: workbook not open -> opened in a hidden Excel (`New-Object -ComObject Excel.Application`), written, saved, closed, Excel quit (also on any error / dry run); read-only open = not written (exit 2); exit 3 now only = Excel not available |
| `scripts/workbook-sync.js` | Changed: message only when the file fallback is used (Excel not available) |
| `CHANGELOG.md` | Changed: this entry |

**Key code**
```powershell
if (-not $wb) {
  $hidden = New-Object -ComObject Excel.Application
  $hidden.Visible = $false; $hidden.DisplayAlerts = $false
  $wb = $hidden.Workbooks.Open($Workbook, 0, $false)
}
...
if ($hidden) { Close-Hidden $true }   # $wb.Save(); $wb.Close(); $hidden.Quit()
```

**How to run / check**
```powershell
npm run workbook:sync -- UAT-APH   # "(opened in a hidden Excel, saved, closed: Office uploads it)" or "(open in Excel: ...)"
```
Checked 30 Nov: CMP-059 synced after a re-run of `aph/tests/allCompanies/companySyncHistory.spec.ts` (workbook
open) and with the workbook closed (hidden Excel); the SharePoint copy's README Execution Summary (CMP 17 Pass /
3 Fail / 1 Blocked / 76 Not Run) matches the local copy, including CMP-059 and CMP-104/105/106.

### 2026-11-30 15:39: TC-COMP-028 (APH CMP-059): Fassbayar Sync Status and Sync History, first APH-only spec

**Why:** Kai Wen asked to dry run baseline TC-APH-BP-CMP-059 once and build it in the agreed structure. CMP-059 (Tier R, AEON BCP SSR-496, test data TD-07): Company Details shows Last Sync Date / Status, and "View Sync History >>" shows the columns Date / Time, Action, Direction, Status, Triggered By, Reason, Request ID. The Fassbayar sheet has no such case (Fassbayar's own portal has no "Fassbayar Sync" section), so by the structure rule the screen goes in `aph/` (first spec in `aph/tests`, like Bill Payment Report in `fassbayar/`).

**Dry run (read-only scan, APH 30 Nov 15:1x):** "View Sync History >>" is `a#syncHistory.fancybox.iframe`: a **fancybox pop-up** over Company Details with the page `/company/syncHistory?itemid=<id>` in an iframe (not a new page). Title "Fassbayar Sync History"; the 7 column titles are laid out as text (no `<table>`); **no rows** on TD-07 (testcreate888) or TD-06; Last Sync Date / Status "-" on both (not synced; Fassbayar UAT 503 since 26 Nov). The pop-up also has a per-row `.retryMirrorDeleteBtn` (POST .../fassbayar-sync/retry-mirror-delete): never clicked.

| File / folder | Change |
|---|---|
| `explore/scan/companySyncHistory.scan.ts` | New: read-only scan (details sync section, pop-up element, iframe content) |
| `aph/pages/FassbayarSyncHistoryPage.ts` | New: the pop-up (`open`, `text`, `columnsInOrder`, `rowsText`, `close`); values on Company Details use the shared `CompanyDetailsPage.valueOf` |
| `aph/fixtures/pages.ts` | Changed (added): fixture `fassbayarSyncHistoryPage` |
| `aph/tests/allCompanies/companySyncHistory.spec.ts` | New: **TC-COMP-028**, tags `@aph @company-sync-history`; TD-07 from `knownCompanies.ts` `editViewCompanyFor` |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-COMP-028 -> TC-APH-BP-CMP-059 (row 67) |
| `README.md`, `.gitignore` | Changed: aph tree + module row; scan output ignored |

**Key code**
```ts
await sh.open();                                         // a#syncHistory -> .fancybox-wrap iframe
expect.soft(await sh.columnsInOrder()).toEqual(SYNC_HISTORY_COLUMNS);
if (!(await sh.rowsText())) annotations.push({ type: 'finding', ... 'no rows (company not synced yet)' });
```

**Run (APH 30 Nov 15:3x):** TC-COMP-028 **pass**, findings: Last Sync Date / Status "-", no history rows. APH 135 tests (Fassbayar unchanged 135).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@company-sync-history"
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts companySyncHistory   # read-only scan
```

### 2026-11-30 15:20: Workbook open in Excel (AutoSave): results written through Excel, not over the file

**Why:** after the 15:13 fix the results still did not reach the APH workbook: the sync wrote the local
OneDrive file while Excel desktop had it open with AutoSave on. Excel keeps its own copy, saved it over the
file at 15:15 (Status back to "Not Run") and OneDrive was left on "Sync pending" between the two versions.
Writing the file while Excel has it open can never work, so then the values now go in through Excel itself
and AutoSave uploads them to SharePoint. Re-synced with `npm run workbook:sync -- UAT-APH` (Excel closed):
CMP-104 Pass, CMP-105 Blocked, CMP-106 Pass, Automation IDs TC-COMP-025/026/027.

```mermaid
flowchart LR
  R[last_execution_results.json] --> P[update_workbook.py --values-out]
  P --> Q{workbook open in Excel desktop?}
  Q -- yes --> X[write_open_workbook.ps1: cells set through Excel COM] --> A[AutoSave uploads to SharePoint]
  Q -- no --> F[update_workbook.py writes the .xlsx, backup first] --> O[OneDrive uploads the file]
```

| File / folder | Change |
|---|---|
| `tools/workbook-results/write_open_workbook.ps1` | New: finds the workbook in the running Excel, finds the header / TC ID rows and writes Status, Actual Result, Tester, Execution Date, Build, Automation ID; exit 3 = not open in Excel; waits while Excel is busy; says "save it" when AutoSave is off. A range's 2-D `Value2` is returned with `,` + `Write-Output -NoEnumerate` (PowerShell would flatten it and the header row was "not found"). Tested 15:27 with the workbook open: rows 106-108 written, AutoSave saved (`Saved=True`) |
| `tools/workbook-results/update_workbook.py` | Changed: values worked out first (`values_by_case`); `--values-out <json>` saves them without opening the workbook |
| `tools/workbook-results/workbook.js` | Changed: new `syncWorkbook()`: through Excel when the workbook is open there, else the file write |
| `scripts/workbook-sync.js` | Changed: uses `syncWorkbook()` (npm run workbook:sync / workbook:check) |
| `common/reporters/executionReport.ts` | Changed: the sync after every run uses `syncWorkbook()` |
| `CHANGELOG.md` | Changed: this entry |

**Key code**
```js
// workbook.js syncWorkbook()
const calc = spawnSync(python.cmd, [...base, '--values-out', values], { encoding: 'utf8' });
const xl = spawnSync('powershell', [..., '-File', 'write_open_workbook.ps1', '-Workbook', workbook, '-Values', values]);
if (xl.status !== 3) return { ..., via: 'excel' };   // 3 = not open in Excel -> write the file
```
```powershell
# write_open_workbook.ps1
$xl = [Runtime.InteropServices.Marshal]::GetActiveObject('Excel.Application')
foreach ($w in $xl.Workbooks) { if ($w.Name -ieq $name) { $wb = $w } }
$ws.Cells.Item($row, $col).Value2 = $text
```

**How to run / check**
```powershell
npm run workbook:sync -- UAT-APH --dry-run   # workbook open in Excel: "! open in Excel desktop: written through Excel"
npm run workbook:sync -- UAT-APH
```

### 2026-11-30 15:13: Field validation run; Submit waits for the server's answer
**Why**: run of the whole "3.4 Add a Company - field validation" area (TC-COMP-013, 020..024, APH rows 44-49) with
report + workbook sync. TC-COMP-023 failed "review opens" for valid limits: the UAT server answered Submit
(POST /company/checkItemsAvailability) later than the fixed 2 s wait. TC-COMP-024 met the login page once
(session ended: one session per user); re-run.

| File | Change |
|---|---|
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: `submitAndSettle()` waits up to 60 s until the review slides in or a message shows, used by TC-COMP-021 / 023 instead of fixed waits |
| APH workbook row 49 | Reset to Not Run: the logged-out run had written Fail; the real result (human action) leaves it Not Run |

**Key code**:
```ts
while (Date.now() - start < 60_000) {
  if (await inViewport(form.confirmButton)) return true;                               // accepted
  if (Date.now() - start > 1_500 && (await form.visibleMessages()).length) return false; // refused
  await page.waitForTimeout(500);
}
```

**Result (UAT-APH, synced by the run itself)**: row 44 CMP-031 Pass, 45 CMP-032 Pass (finding: "Duplicated. Not Available"),
46 CMP-033 Fail (max lengths refused), 47 CMP-034 Fail (7-digit contact accepted), 48 CMP-035 Pass, 49 CMP-040 Not Run
(human action: TD-15 valid .js).

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test addCompanyValidation -g "empty form|unique|length limits|Format rules|Charged Amount|Content Validator"`

### 2026-11-30 15:13: Workbook sync waits for / explains a workbook open in Excel (no Python traceback)

**Why:** the 15:07 UAT-APH run (TC-COMP-025/026/027) never reached the APH workbook: the workbook was open in
Excel desktop (AutoSave on the OneDrive copy, so no `~$` lock file), even *reading* it was denied, and
`update_workbook.py` crashed in `load_workbook` with a raw `PermissionError` traceback instead of the
"close it in Excel" message. Results were then synced with `npm run workbook:sync -- UAT-APH`
(CMP-104 Pass, CMP-105 Blocked, CMP-106 Pass, Automation IDs filled).

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: opening the workbook retries up to ~1 minute on `PermissionError`, then prints a clear "open / locked, close it in Excel, then npm run workbook:sync -- <ENV>" line (exit 2) |
| `CHANGELOG.md` | Changed: this entry |

**Key code**
```python
for attempt in range(1, 7):
    try:
        wb = load_workbook(a.workbook)
        break
    except PermissionError:
        if attempt == 6:
            print(f"[workbook] {a.workbook} is open / locked (close it in Excel desktop, then: "
                  f"npm run workbook:sync -- {a.env}), results NOT written", file=sys.stderr)
            return 2
        time.sleep(10)
```

**How to run / check**
```powershell
npm run workbook:check -- UAT-APH   # dry run: Python, workbook, lock, rows that would be written
npm run workbook:sync -- UAT-APH    # write the last results (close the workbook in Excel desktop first)
```

### 2026-11-30 14:54: Merged Derrick's 7c4d232 (Add a Company validation TC-COMP-020..024, list tests TC-COMP-016..019, workbook sync on every PC); Kai Wen's CMP-104/105/106 renumbered TC-COMP-025/026/027

**Why:** Kai Wen asked to pull Derrick's latest code into TRYOUTII, keeping the agreed structure. Derrick's commit 7c4d232 (30 Nov 14:49, already contains Kai Wen's 69bc1d8) and Kai Wen's 5 local commits (86f9e12..369b826) both used **TC-COMP-016 / 017 / 018**: Derrick for the Company Summary list tests (CMP-003..005, published), Kai Wen for the Reinstate / Mobile App Settings forms (CMP-104..106, local only). Derrick's numbers stay; Kai Wen's move to the next free numbers.

| File / folder | Change |
|---|---|
| Derrick's files (studied before merging) | Taken as they are: `addCompanyValidation.spec.ts` TC-COMP-020..024 (CMP-032..035, 040), `companySummary.spec.ts` TC-COMP-016..019 (CMP-003..006), report viewer Prev / Next failure, `tools/workbook-results/workbook.js` + `scripts/workbook-sync.js` (`npm run workbook:check` / `workbook:sync`), `update_workbook.py` (keeps each result's real run time, retries a locked file), `sheetExpected.ts`, `playwright.config.ts`, `.env.example`, `package.json`, 5 read-only scans, `common/testdata/contentValidator/` |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | Renumbered: TC-COMP-016 -> **025** (CMP-104), 017 -> **026** (CMP-105), 018 -> **027** (CMP-106). Nothing else changed |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Both sides kept; Kai Wen's three links renamed to TC-COMP-025/026/027 (no duplicate keys) |
| `common/testdata/knownCompanies.ts` | Comment: CMP-105 = TC-COMP-026 |
| `README.md`, `.gitignore`, `CHANGELOG.md` | Conflicts: both sides kept (changes ordered newest first) |

**Workbook sync after the merge:** `.env` `UAT_APH_WORKBOOK` exists on this PC, so results keep going to `Soft Space Sdn Bhd\Mobile POS - Baseline\APH_...v1.1.xlsx`. Without it the automatic search could also find the renamed backup folders `Mobile POS - Baseline OLD-2026xxxx` (same file name, not an Archive folder), so keep the `.env` line.

**How to run / check**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies --list
npm run workbook:check
```

### 2026-11-30 14:48: Workbook sync works on every PC (finds the synced workbook itself; workbook:check / workbook:sync)
**Why**: a colleague (Kai Wen) who pulls the code could not sync results into the APH / FassBayar workbook: the
workbook path in `.env` holds one person's Windows user name (`C:\Users\<me>\Soft Space Sdn Bhd\...`), so on any
other PC the file "does not exist" and the sync was skipped with one easy-to-miss warning. Also: Python could be
`py` instead of `python`, openpyxl missing, or the workbook open in Excel.

| File | Change |
|---|---|
| `tools/workbook-results/workbook.js` | New: `resolveWorkbook(env)` (.env path if it exists here, `%USERPROFILE%` allowed; else the newest `<portal>_System_Portal_Baseline_Test_Cases_v*.xlsx` in the user's OneDrive / SharePoint folders, Archive folders never opened; OneDrive folders are reparse points, read via stat), `findPython()` (PYTHON, python, py -3, python3 with openpyxl), `lockOwner()` (Excel `~$` lock file) |
| `common/reporters/executionReport.ts` | Changed: `updateWorkbook` uses them; ends with "✔ synced to ..." or "✘ NOT synced: <reason> ... then: npm run workbook:sync -- <env>" |
| `playwright.config.ts` | Changed: no longer passes the raw .env path (the reporter resolves it) |
| `common/utils/sheetExpected.ts` | Changed: same workbook / Python lookup |
| `tools/workbook-results/update_workbook.py` | Changed: a locked workbook is retried 5 x 10 s before giving up |
| `scripts/workbook-sync.js` + `package.json` | New: `npm run workbook:sync [-- UAT-APH] [--dry-run]` (last results, no re-run), `npm run workbook:check` (Python, workbook, lock, last results, dry run) |
| `.env.example`, `README.md` | Changed: "Workbook sync (every PC)": no path needed; steps for a new PC |

**Key code**:
```js
if (set && fs.existsSync(set)) return { path: set, source: 'env' };          // .env path valid on THIS PC
const auto = findWorkbooks(env)[0];                                           // newest synced copy, Archive skipped
if (auto) return { path: auto, source: 'auto', note: `${name} in .env not found on this PC (...): found the synced workbook automatically` };
```

**Checked**: `npm run workbook:check` on this PC (both workbooks found, dry run 103 / 80 rows); a real run with
`UAT_APH_WORKBOOK=C:\Users\kaiwen\...` (another user's path) found and synced this PC's copy (TC-COMP-013 -> row 44 Pass).

**How to run / check**: `npm run workbook:check`; `npm run workbook:sync -- UAT-APH`; off: `$env:WORKBOOK_SYNC='false'`.

### 2026-11-30 14:33: Add a Company field validation: TC-COMP-020..024 (CMP-032..035, 040)
**Why**: request to automate APH sheet rows 45-49 (TC-APH-BP-CMP-032, 033, 034, 035, 040) under TC-APH-BP-CMP-031
(already automated as TC-COMP-013, row 44), following each row's Test Data, the Field Registry, Validation Rules and
Open Questions (OQ-APH-02/03/04: QA Lead "follow FassBayar limits", contact 8 digits), after a read-only scan of the form.
Submit only validates (POST /company/checkItemsAvailability); Confirm is never clicked, nothing is created.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: TC-COMP-020 duplicate Business Name (TD-06), 021 length limits max / max+1 + Submit, 022 format rules + 7-digit contact, 023 amounts 9 / 12.50 / 10.5 / -1 / abc / 10 digits / 10 / 999999999 / blank, 024 content validator (.js) steps 1-5; helpers `startValidCompany`, `typeField`, `fieldError`, `backToForm`, `shot` (red boxes + "FAILED - " screens) |
| `common/testdata/contentValidator/` | New: `not-javascript.txt`, `no-required-method.js` (TD-15 zip not available); `valid.js` = the TD-15 valid file, to be added |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-COMP-020..024 -> rows 45..49 |
| `explore/scan/companyValidation.scan.ts` | New: read-only probe (maxlength, ValidatorJS rules, each Test Data value after Tab) |
| `explore/scan/contentValidator.scan.ts` | New: Submit answers for duplicate name / .js files (no Confirm) |
| `explore/scan/contentValidatorFile.scan.ts` | New: looks for a company that already has a validator file (none in the latest 120) |
| `README.md` | Changed: "Add a Company field validation" row |

**Key code**:
```ts
const DUPLICATE_NAME_MESSAGES = ['Business name is already in use', 'Duplicated. Not Available'];   // sheet, portal (finding)
const LENGTH_FIELDS = [{ id: 'businessName', max: 50, error: 'businessNameError' }, ... { id: 'partnerPrefix', max: 50 }];
// CMP-040 step 5: without the TD-15 valid .js -> Human action (steps 1-4 still checked; a failure in them stays a Fail)
if (test.info().errors.length) return;
test.skip(true, `Human action required: steps 1-4 checked; step 5 needs the TD-15 valid .js ...`);
```

**Result (UAT-APH, 30 Nov)**: 020 Pass (finding: message "Duplicated. Not Available"), 021 Fail (Business Name > 25, Address > 50,
Name / User ID Prefix > 20 refused: OQ-APH-02/03), 022 Fail (7-digit contact accepted), 023 Pass (blank recorded), 024 Skipped:
human action (steps 1-4 match the sheet; workbook row 49 stays Not Run). Workbook rows 45-48 written.

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test addCompanyValidation -g "unique|length limits|Format rules|Charged Amount|Content Validator"`
(probes: `npx playwright test --config explore/scan/scan.config.ts companyValidation`).

### 2026-11-30 14:00: TC-COMP-019: the hidden-company screenshot says what the portal shows
**Why**: the screenshot of searching company 202304080000002 (TEST_A_B) said "finds nothing", but the portal
shows "Total Records: 1" with an empty table: it counts the company but does not draw its row.

| File | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: TC-COMP-019 reads the search's "Total Records" and the rows drawn; when the count is higher it boxes "PORTAL COUNTS n" and "BUT SHOWS m ROWS" |

**Key code**:
```ts
const counted = Number(... /Total Records:\s*([\d,]+)/ ...);
const drawn = await cs.rows.count();
counted > drawn ? [[Total Records, `PORTAL COUNTS ${counted}`], [#dataRow, `BUT SHOWS ${drawn} ROWS`]] : [[No record found, 'PORTAL CANNOT FIND IT']]
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test companySummary -g "Export to CSV"`
(re-run 30 Nov, merged into the APH report; APH sheet row 27 updated: still Fail for the same reasons).

### 2026-11-30 11:56: TC-COMP-016 / 017 / 018 (now TC-COMP-025 / 026 / 027, see the 30 Nov merge): Reinstate Company Access, Reinstate Authoriser, Edit Mobile App Settings (CMP-104 / 105 / 106)

**Why:** Kai Wen asked to automate baseline CMP-104, 105 and 106 (field validation, Tier R, Negative) after the dry run (11:26 scan), keeping the agreed structure. Decisions (Kai Wen, 30 Nov):
- Real Submit, with negative values only, so nothing changes on UAT.
- CMP-105 test data on APH is `testingparentcompany` (a parent company). Kai Wen suspends its authoriser first; until then the test skips with a note. Fassbayar: Kai Wen will provide a company if Fassbayar has the function (remark in `knownCompanies.ts`).

| File / folder | Change |
|---|---|
| `common/pages/ReinstateFormPage.ts` | New: shared Reinstate Company Access / Reinstate Authoriser form (Effective Date, Reason "Reinstate" only, Remarks maxlength 250 + counter, real Submit with blank remarks, spaces-only checked with the page's own `validateInput1()`), `openCompanyDetails()` for a company or parent by name. Extends AdministratorPage (reuses its form helpers) |
| `common/pages/MobileAppSettingsPage.ts` | New: Edit Mobile App Settings (radios, content validation, file box, Review & Confirm via `#submitThis`, Back; Confirm never clicked) |
| `common/tests/allCompanies/companyStatusForms.spec.ts` | New: **TC-COMP-016** (CMP-104), **TC-COMP-017** (CMP-105), **TC-COMP-018** (CMP-106), tag `@company-status-forms` |
| `common/testdata/knownCompanies.ts` | Changed (added): `reinstateAuthoriserCompanies` (APH testingparentcompany, parent; Fassbayar to be provided), `reinstateAuthoriserCompanyFor()` |
| `common/fixtures/base.ts` | Changed (added): fixtures `reinstateFormPage`, `mobileAppSettingsPage` |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-COMP-016/017/018 -> TC-APH-BP-CMP-104/105/106 (rows 106-108) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-COMP-016/017/018 -> TC-FB-BP-CMP-104/105/106 (rows 120-122) |
| `README.md` | Changed: allCompanies list + module table row |

**Key code**
```ts
const r = await rf.submitBlank(form);              // real Submit, blank remarks: rejected by the page
expect.soft(r.error).toBe('Please enter a short description');
expect.soft(await ma.chooseFile('not-a-validator.txt', ...)).toBe('');      // dropped: "Please upload a valid JavaScript file"
expect.soft(await ma.jsError()).toBe('Required method not found in Javascript file');   // .js without the method
```

**Found while coding (APH):** a .txt is refused as soon as it is chosen (box emptied, "Please upload a valid JavaScript file"). A .js is kept, but Submit checks its content: "Required method not found in Javascript file". The valid file is TD-15 JS_01 (`APH_System_Portal_Test_Assets_v0.2.zip`, not on this PC); it belongs to CMP-054, not here. Remarks of only spaces pass the Reinstate page check (finding, not submitted).

**Run (APH, 30 Nov 11:4x-11:55):** TC-COMP-016 **pass** (finding: spaces-only remarks pass the page check), TC-COMP-017 **skipped** (authoriser of testingparentcompany not suspended yet), TC-COMP-018 **pass**. Counts: APH 125 tests, Fassbayar 126 (Smoke unchanged 21 / 22). Fassbayar not run (UAT 503).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companyStatusForms.spec.ts
```

### 2026-11-30 11:52: Report viewer: jump between failed screens (Prev / Next failure)
**Why**: a test with several failures (TC-COMP-019: pages 50, 53, 57, 60, the missing company, the CSV table)
needed clicking through every screen to find failure 2, 3, … The viewer now jumps straight between failed screens.

| File | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: screenshot viewer gets "◀ Prev failure", "Failure k of n", "Next failure ▶" (shown when a test has 2+ failed screens); keys `[` and `]` do the same |

**Key code**:
```js
function failures() { /* indexes of every screen with failed = true */ }
function jumpFailure(step) { /* nearest failed screen before (-1) / after (+1) the current one */ }
failCount.textContent = 'Failure ' + (at + 1) + ' of ' + list.length;
if (event.key === '[') jumpFailure(-1);
if (event.key === ']') jumpFailure(1);
```

**How to run / check**: `npm run report:rebuild` (no tests run), open the report, TC-COMP-019 > screenshots >
"Go to first failure", then "Next failure ▶" or `]`.

### 2026-11-30 11:44: TC-COMP-019 screenshots show exactly where CMP-006 fails

**Why:** the user could not see from the screenshots where or why CMP-006 (APH row 27) fails. They also asked whether every
step had a screenshot: the Export to CSV click had none.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: TC-COMP-019 evidence (`evidence()`, `csvPicture()`); stops with a clear message if the login page appears (session ended) |

**Screenshots now:**
1. Step 1: "Total Records: 937" and "Page 1 of 63", boxed.
2. Step 2: the Export to CSV button boxed, with the file's row count.
3. Every short page, boxed "ONLY n ROWS HERE (should be 15)".
4. Each company in the CSV but not on the screen, searched and boxed "PORTAL CANNOT FIND IT".
5. A picture of the CSV as a table: counts, listing columns vs CSV columns (Status: NO COLUMN), and the rows not on the screen.

Problem screens are named "FAILED - …", so the viewer's "Go to first failure" jumps to them.

**Also fixed:** a run where another login ended the session at page 32 had counted the login page as "0 companies". The test now
checks it is still logged in on every page.

**Result (APH):** Fail, as before.
- Pages 50, 53, 57 and 60 are short: 931 listed vs 937 counted.
- Company 202304080000002 (TEST_A_B) is in the CSV but on no page and not findable.
- The CSV has no Status column.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts --grep "Export to CSV"`

### 2026-11-30 11:35: TC-COMP-019 compares every row of the screen with the CSV

**Why:** the user asked whether TC-COMP-019 really followed CMP-006 (APH row 27). It compared only the row count and page 1;
the Expected Result is "the same rows as the screen". It now reads every page of the filtered list (each page opened by its
address, `&page=N`) and compares the companies both ways. It also checks that no Suspended company is in the Active export.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: TC-COMP-019 compares all screen rows with the CSV, both ways, and checks for Suspended companies |
| `explore/scan/companyExportRows.scan.ts` | New: read-only probe (rows per page vs Total Records, a company missing from the screen) |

**Result (APH):** Fail, for two portal reasons.
- The list says "Total Records: 937" but its 63 pages show only 931 companies (pages 50, 53, 57 and 60 are short). The CSV has all 937.
- Company 202304080000002 is in the CSV, but not on any page, and searching for it finds nothing.
- The CSV still has no Status column.

Test Data: CMP-006 needs only TD-06 (Test Data tab: "view, search, export…"); the Coverage Map lists it as Merchant CSV export.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts --grep "Export to CSV"`
and `npx playwright test --config explore/scan/scan.config.ts companyExportRows`

### 2026-11-30 11:26: Read-only scan for CMP-104 / 105 / 106 (Reinstate Company / Authoriser, Edit Mobile App Settings)

**Why:** Kai Wen asked for a dry run of APH baseline TC-APH-BP-CMP-104, 105 and 106 before automating them, to find what makes them hard. No test is written yet; the scan only reads the live forms.

| File / folder | Change |
|---|---|
| `explore/scan/reinstateMobileApp.scan.ts` | New, read only: finds a Suspended company (Reinstate Company Access), a company with a suspended authoriser (Reinstate Authoriser) and opens TD-06 Edit Mobile App Settings. Reinstate forms are never submitted (blank remarks checked with the page's own `validateInput1()`, as in TC-MU-017 / 029); Edit Mobile App Settings goes to Review & Confirm at most, then Back. Confirm is never clicked |
| `.gitignore` | Changed: `/explore/scan/results/reinstate-mobileapp-*.json` |

**Found on APH (30 Nov 11:24):**
- Reinstate Company Access (`/company/activate`) on `202610011010004-ACS (suspended acc)`, and Reinstate Authoriser (`/company/activateAuthorizer`) on `800019000000501-TPA (Eighty8 Print Co)`. The two forms are the same: Reason = Reinstate only (default), Remarks maxlength 250 with counter 250 -> 240 -> 0, 251 cut to 250. Blank remarks: "Please enter a short description" (`remarksError`). Spaces only and special characters pass the page check. All match the Field Registry (FR-CMP-S09 / S11-006..008).
- Edit Mobile App Settings: "This Is Optional" checked, "This Is Mandatory" unchecked, content validation unchecked (as the Registry). As is -> Review & Confirm ("No Content Validator"). Content validation ticked without a file -> stays on the form, "Please upload a JavaScript file". The .txt upload did not register in this run (file box stayed empty), to try again.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts reinstateMobileApp
```

### 2026-11-30 11:18: TC-COMP-017 accepts the portal's no-match message

**Why:** the user decided the portal's wording for a search with no match is correct. CMP-004 (APH row 25) should pass.
The sheet's "No record found. Please try again." differs, so the report notes it as a finding instead of failing.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: TC-COMP-017 expects "No record found. Please key in the correct MID / Name of Business / Authoriser" and "Your search entry (ZZNOMATCH999) does not exist.", plus a finding about the sheet wording |

**Key code**

```ts
for (const message of NO_RECORD_MESSAGES) expect.soft(text, `message "${message}"`).toContain(message);
```

**Result:** APH TC-COMP-017 Pass; sheet row 25 Pass.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts --grep "no match"`

### 2026-11-30 11:11: Company Summary list & search: TC-COMP-016..019 (CMP-003..006)

**Why:** the user asked for APH sheet rows 24-27 (TC-APH-BP-CMP-003..006, "3.1 List & search") to be automated under CMP-001 / 002,
checked against every related tab and the portal, then run. CMP-001 (TC-COMP-007) and CMP-002 (TC-COMP-004, TC-COMP-008) were
already in `companySummary.spec.ts` (Kai Wen); CMP-003..006 were not in the code. The four tests go right after them in the same file
and group. The Fassbayar sheet has the same four cases at rows 24-27 (its CMP-006 adds Export SSO List), so both sheets are linked.
IDs continue the All Companies numbering (Kai Wen's go to TC-COMP-015).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: TC-COMP-016..019 after TC-COMP-008 |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-COMP-016..019 -> CMP-003..006, rows 24-27 (checked against both workbooks) |
| `explore/scan/companyList.scan.ts` | New: read-only scan (Status / date filters, no-match search, every Quicklink of TD-06, Export to CSV) |
| `README.md`, `.gitignore` | Changed: Company Summary row; scan results ignored |

| Test | Sheet case | What it checks |
|---|---|---|
| TC-COMP-016 | CMP-003 | Status = Suspended lists only Suspended; Active + a one-day Created Date range (a known company's date, read from the list) lists only Active companies created that day |
| TC-COMP-017 | CMP-004 | ZZNOMATCH999: no rows, no error, message "No record found. Please try again." |
| TC-COMP-018 | CMP-005 | TD-06: every Quicklink except Suspend opens that company's page; readers / settlements / mobile users listed belong to it |
| TC-COMP-019 | CMP-006 | Status = Active, Export to CSV: same row count and MIDs as the screen, a CSV column per listing column; Fassbayar also Export SSO List |

**Key code**

```ts
const [file] = await Promise.all([cs.page.waitForEvent('download', { timeout: 300_000 }), cs.button(button).click({ noWaitAfter: true })]);
// screen "{MID}-{HOST}" vs CSV "{MID}({HOST})": compare the MID numbers
```

**Result (APH, 30 Nov):**
- TC-COMP-016 and 018: Pass.
- TC-COMP-017: Fail. The message reads "No record found. Please key in the correct MID / Name of Business / Authoriser ... does not exist".
- TC-COMP-019: Fail. The CSV has the same 937 rows, but no Status column; the authoriser is in "Full Name".
- APH sheet rows 24-27 written.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts`

### 2026-11-30 11:01: APH full run (dry run) after the Kai Wen merge; workbook keeps each result's real run date

**Why:** the user asked for a full APH run (dry run: no ADM_ALLOW_UAT_CHANGES) after merging Kai Wen's main, an updated report,
and the APH sheet synced with it.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: Actual Result, Execution Date and Build use each result's own run time (`last_executed`), not the time of the write. Results kept from an earlier run (data-changing tests the dry run skips) now show their real date instead of today's |

**Key code**

```python
stamps = [t.get("last_executed") for t in tests if t.get("last_executed")]
ran = max(datetime.fromisoformat(s) for s in stamps).astimezone(MYT) if stamps else now
```

**Result (APH, 30 Nov 09:56-10:58, 122 tests):**
- This run: 70 pass, 13 fail, 36 skipped, after the TC-ADM-003 re-run (it passed; the first try hit a 60 s page load).
- Report and sheet with the 18 earlier real results added: 83 pass, 18 fail, 18 skipped (119 cases).
- 18 data-changing tests the dry run skipped show their last real result in the report and sheet: Admin and Readers from 25 Nov, MU-005 / 010 / 013 / 016 from 26 Nov.
- All 97 linked sheet rows match the report.
- TC-AUTH-011 passes with real waits ("No, sign me out" reaches the login page). The earlier Fail came from the fast-forwarded clock run, which was not valid.
- New fails:
  - TC-MU-012 and TC-RDR-006: APH no longer shows the "Retrigger FassBayar Sync" button on Mobile User or Reader Details (it was there on 26 Nov).
  - TC-COMP-010 (Kai Wen): the MID block has no "Card Scheme" / "Host Swing Priority" labels, and the button casing differs.
  - TC-COMP-012 (Kai Wen): 17 Parent Company rows have an empty Merchant Type.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; $env:DEMO='false'; npx playwright test` (about 1 hour, with the real-wait AUTH-010 / 011)

### 2026-11-30 11:00: TC-COMP-012 (APH CMP-079): Merchant Type checked on the parent's View Details, not in the list

**Why:** Kai Wen decided (30 Nov) that the APH portal is correct: the Parent Company Summary list leaves the Merchant Type column blank, and each parent's View Details shows it. The expected result now follows the portal. Fassbayar's list does show Master / HQ Merchant, so it keeps the list check. The difference sits in `portals.config.ts`, so the test has no portal check of its own.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `CompanyScreenRules.parentListMerchantType`; APH `false` (blank in the list, reason in a comment), Fassbayar `true` |
| `common/pages/ParentCompanySummaryPage.ts` | Changed (added): `detailsMerchantType()` reads "Business Configurations > Merchant Type" on Parent Company Details (`/company/viewParentCompanyDetails`) |
| `common/tests/allCompanies/parentCompany.spec.ts` | Changed: list Merchant Type check only when `parentListMerchantType`; last step opens the Active parent's Quicklink **View Details** (read only) and checks Merchant Type = Master / HQ Merchant on both portals |

**Key code**
```ts
if (listShowsType) { /* every listed row is Master / HQ Merchant */ }
await pc.quicklinkGo(row, 'View Details');
expect.soft(await pc.detailsMerchantType(), 'View Details: Merchant Type ...').toMatch(/^(Master Merchant|HQ Merchant)$/);
```

**Run (APH, 30 Nov 10:5x):** first try stopped with `auth/login?error=concurrent` (someone else logged in with the same UAT user during the run; the second "no Active company" failure came from that too). After the fix: TC-COMP-012 **pass** (17 s), written as Pass to the APH workbook (CMP-079, row 84). Fassbayar not run (UAT 503).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/parentCompany.spec.ts
```

### 2026-11-30 10:50: TC-COMP-010: missing "Retrigger FassBayar Sync" stays a failure, with a remark

**Why:** Kai Wen decided (30 Nov) that the "Retrigger FassBayar Sync" button must be on Company Details, so the expected result stays. The failure now carries a remark so the report and the workbook say why: on 30 Nov the button was missing while Fassbayar UAT returned 503 (Last Sync Date / Status "-").

| File / folder | Change |
|---|---|
| `common/pages/CompanyDetailsPage.ts` | Changed (added): `DETAILS_MISSING_BUTTON_REMARKS`; `expectButton()` adds the remark to the failure message only when the button is missing. A button with different text is still handled by `DETAILS_EXISTING_ISSUES` (OQ-APH-05) as before |

**Key code**
```ts
const remark = !like && DETAILS_MISSING_BUTTON_REMARKS[expected];
expect.soft(like?.text ?? '(no such button)', `button "${expected}"${remark ? ` (${remark})` : ''}`).toBe(expected);
```

**Run (APH, 30 Nov 10:4x):** TC-COMP-010 **fails** on that button only, note: `Failed: button "Retrigger FassBayar Sync" (Remark: expected on Company Details (Kai Wen 30 Nov); missing while Fassbayar UAT was down / company not synced) - expected ..., portal showed "(no such button)"`. Written as Fail to the APH workbook (CMP-045, row 54).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companyDetails.spec.ts
```

### 2026-11-30 09:56: TC-COMP-010 (APH CMP-045): Card Scheme / Host Swing Priority not expected on Company Details

**Why:** Kai Wen decided (30 Nov) that the APH portal is correct: each MID block on Company Details shows only MID, Status, Service Provider and Payment Type. Card Scheme and Host Swing Priority appear only on Edit Company Details, which TC-COMP-009 and TC-COMP-011 already check. The expected result now follows the portal.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: APH `companyScreens.detailsMidLabels` `['Card Scheme :', 'Host Swing Priority :']` -> `[]`, with the reason in a comment. Fassbayar unchanged (`['DBA :', 'Card Scheme :']`, no decision yet) |

**Key code**
```ts
// Card Scheme / Host Swing Priority (FR-CMP-S04-033 / 034) are shown on Edit Company Details only, not on
// Company Details: Kai Wen confirmed the portal is correct (30 Nov 2026, CMP-045). Checked in TC-COMP-009 / 011.
detailsMidLabels: [],
```

**Run (APH, 30 Nov 9:5x):** the MID-label check now passes. TC-COMP-010 still **fails** on the second point: the "Retrigger FassBayar Sync" button is not on the TD-06 company (Last Sync Date / Status "-"). On 25 Nov it showed as "Retrigger Fassbayar Sync" (existing issue OQ-APH-05). Fassbayar UAT returns 503 since 26 Nov, which may hide the button. To re-check once Fassbayar is back; no change made for it yet.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companyDetails.spec.ts
```

### 2026-11-30 09:52: Merged Kai Wen's main (69bc1d8): All Companies TC-COMP-007..015; FB sheet links fixed

**Why:** the user asked to pull Kai Wen's latest changes from his repo (ss-kaiwen/system-portal-automation) and merge them
with this code, without deleting anything unannounced, and to check the structure against the project structure document.

**What was merged:** his `main` branch (12 commits, 24 – 26 Nov). It already contained all of this repo's commits
(he had merged e0e5d77), so the merge was a **fast-forward** to 69bc1d8 with **no conflicts and no files deleted or renamed**.
His other branch, `kaiwen/tryout`, is an old 20 Nov snapshot with unrelated history, so it was **not merged**.

| Kai Wen commit | What it adds |
|---|---|
| d7e868d, ac5128e (24 Nov) | Company Summary TC-COMP-007 / 008, CMP-008 review checks, TC-COMP-009; @smoke on TC-COMP-001 / 009 |
| 973a2e3 (25 Nov) | TC-COMP-010..013 (CMP-045 / 060 / 079 / 031): company details, edit company, parent company; TC-COMP-009 fix (Host Swing Priority on a Retail MID, card schemes on Edit); read-only scans |
| f733a94 (25 Nov) | Area "3.3 Add a Company - MID & host": final result screenshot only (`testCase({ screenshots: 'final' })`) |
| 5a5fb92 (25 Nov) | TC-COMP-014 Maybank (CMP-013), TC-COMP-015 Fasspay QR Host (CMP-019), APH; QR schemes and 10-digit MID support |
| 8c62191, 89e5fb5, 3bf18d8, 924620c (25 – 26 Nov) | README module table and CHANGELOG entries |
| de7343c, 23801c0, 69bc1d8 | His merges of Derrick's 945aafa, d809005, e0e5d77 |

Files: 29 changed (+2,473 / -19). New: `common/pages/CompanyDetailsPage.ts`, `EditCompanyPage.ts`, `ParentCompanySummaryPage.ts`;
`common/tests/allCompanies/companyDetails.spec.ts`, `editCompany.spec.ts`, `parentCompany.spec.ts`; six `explore/scan/*.scan.ts`.
Changed: `AddCompanyFormPage.ts`, `CompanySummaryPage.ts`, `BasePage.ts`, `AphAddCompanyFormPage.ts`, `hostCompanyData.ts`,
`knownCompanies.ts`, `base.ts`, `testCase.ts`, `portals.config.ts`, both `sheet_links.json`, README, `.gitignore`.

**Structure check (project structure document):**

| Rule | Result |
|---|---|
| Specs only in module folders | ✅ all in `common/tests/allCompanies/` |
| No portal branching in tests | ✅ no `if (portal …)` / ENV_NAME checks in any changed spec |
| IDs in `testCase()`, not in titles | ✅ TC-COMP-007..015 |
| `pages/`, `testdata/` flat; portal differences in `portals.config.ts` | ✅ |
| Scans read-only in `explore/scan/` | ✅ |
| Cross-portal imports in `common/` | Only `common/fixtures/portal.ts` (already listed as known drift #1) |

**Fixed after the merge** (this repo):

| File | Change |
|---|---|
| `report-notes/uat-fassbayar/sheet_links.json` | TC-COMP-007 → CMP-001 row 21→22, TC-COMP-008 → CMP-002 row 22→23, TC-COMP-009 → CMP-009 row 29→30 (rows moved down when the QA Lead inserted HOME-003 at row 21 on 25 Nov). All other links checked against both workbooks: correct |

**Checks:** typecheck passes; the suite lists 122 tests on APH and 123 on Fassbayar (18 spec files).

**Note for Kai Wen:** `kaiwen/tryout` commit c710031 (20 Nov) contains a `.env` with the UAT URLs, usernames and passwords. 3677fc8 removes
the file but it stays in that branch's history. His repo is private, but the passwords are readable by anyone with access to it, so
the history should be cleaned (or the branch deleted) and the UAT passwords changed. It was not merged here.

**How to run / check:**

```powershell
git log --oneline -3                      # 69bc1d8 on top
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies --list
```

### 2026-11-26 10:56: Merged Derrick's e0e5d77 (Manage Mobile Users TC-MU-001..029)

**Why:** Kai Wen asked to merge Derrick's latest commit (`ss-derrick/BCP-project-progress-automation` main, e0e5d77) into TryOut, keeping the agreed structure. Studied before merging: every new file sits in its agreed place (`common/pages/MobileUsersPage.ts`, `common/tests/manageMobileUsers/mobileUsers.spec.ts`, `explore/scan/`), the portal differences are in `portals.config.ts` (`mobileUsers`), with no portal checks in the code, data-changing cases are behind `ADM_ALLOW_UAT_CHANGES`, and no shared account gets a wrong password. Backup branch: `backup-before-derrick-e0e5d77-2026-11-26`.

| File / folder | Change |
|---|---|
| everything in e0e5d77 | Taken as Derrick wrote it (see his 01:21 entry below) |
| `common/fixtures/base.ts` | Conflict: kept both, i.e. Kai Wen's `companyDetailsPage`, `editCompanyPage`, `parentCompanySummaryPage` and Derrick's `mobileUsersPage` |
| `.gitignore` | Conflict: kept both sets of scan-result patterns |
| `CHANGELOG.md` | Conflict: kept both; Derrick's 26 Nov 01:21 entry sits above Kai Wen's 25 Nov entries (newest first) |
| `README.md` | Changed: tree `manageMobileUsers/ mobileUsers.spec.ts`; module table row "Manage Mobile Users" |

**Checks after the merge:** `tsc --noEmit` clean. Test count: APH 122 (Smoke 21), Fassbayar 123 (Smoke 22); the Mobile Users spec adds 29 on each portal. Every sheet link is valid JSON with no new shared rows. Not run on UAT.

**How to run / check**
```powershell
npx tsc --noEmit -p .
$env:ENV_NAME='UAT-APH'; npx playwright test --list
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageMobileUsers
```

### 2026-11-26 01:21: Manage Mobile Users tests TC-MU-001..029 for both portals

**Why:** the user asked for test cases from APH sheet rows 119-146 (TC-APH-BP-MU-001..029) and Fassbayar rows 134-159
(TC-FB-BP-MU-001..029), built from every related tab and the portal, then run, with results synced to both workbooks and
reports. Both sheets have mostly the same cases (APH has no MU-009; Fassbayar has no MU-011, 020, 022), so one shared
spec covers both, and the IDs follow the sheet numbers.

| File / folder | Change |
|---|---|
| `common/tests/manageMobileUsers/mobileUsers.spec.ts` | New: TC-MU-001..029 |
| `common/tests/manageMobileUsers/README.md` | Changed: case table, test data, how the cases are run |
| `common/pages/MobileUsersPage.ts` | New: page object (list, search, register form, flags, company finder) |
| `common/pages/AdministratorPage.ts`, `common/pages/ReadersPage.ts` | Changed: `statusHistory()` / `exportCsv()` moved up to the shared admin page |
| `common/fixtures/base.ts` | Changed: `mobileUsersPage` fixture; `/mobileUser` pages are shot by the page object |
| `portals.config.ts` | Changed: `MobileUserRules` (sheet cases, TD-06 / TD-07 companies, failover / Counter No / Fasstap per portal) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-MU-0xx -> rows 119-146 / 134-159 |
| `explore/scan/mobileUsers.scan.ts`, `muUsers.scan.ts`, `muDate.scan.ts` | New: read-only exploration and probes |
| `.env` (local, not in git) | Workbook paths set back to the OneDrive files (they had been changed to SharePoint web links) |

**Key code**

```ts
// a case only in the other portal's sheet: skipped as "Applicable for ... only", left out of this portal's report
const inSheet = (n: string) => test.skip(!MU.sheetCases.includes(n), `Applicable for ${OTHER} only: ...`);
// data-changing cases only touch the automation's own users (qamu + 6 digits) on the TD-07 working company
```

**Result (26 Nov):**

| Portal | Pass | Fail | Skipped |
|---|---|---|---|
| APH | 18 | 4 | 6 |
| Fassbayar | 14 | 2 | 10 |

- Fails on both portals:
  - MU-007: no MID gives "Please select at least one MID"; an existing ID gives "Duplicated. Not Available" (sheet: "Mobile User ID already exists"); a 7-digit contact is accepted. Fassbayar also rejects a 3-character ID (needs 4, OQ-FB-22).
  - MU-014: a 7-digit contact is accepted on Edit.
- Fails on APH only:
  - MU-016: the Reinstate form has no "Suspended" badge.
  - MU-022: Status History lists the oldest entry first.
- Fassbayar register, edit and suspend cases are blocked: TD-07 TEST COMPANY AUTOMATION 1 has no Available TID.

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageMobileUsers` (add `$env:ADM_ALLOW_UAT_CHANGES='true'` for 005, 010, 013, 016)
### 2026-11-25 17:41: TC-COMP-014 Maybank (CMP-013) and TC-COMP-015 Fasspay QR Host (CMP-019), APH

**Why:** Kai Wen asked to code APH baseline CMP-013 and CMP-019 (Smoke, area 3.3 Add a Company - MID & host), keeping the agreed structure. The open questions were answered from the live APH form first (read-only `explore/scan/addCompanyHosts.scan.ts`, `editQrMid.scan.ts`):
- Maybank: the form offers every card scheme in the case's steps (MBB VISA / MBB Mastercard / JCB / UPI, and MBB AMEX); Retail OR AMEX per MID row; AMEX MID = exactly 10 digits (`regex_mid_mbb_amex`); Host Swing Priority only on the Retail row.
- Fasspay QR Host: only Fasspay Wallet; ticking it shows 11 QR scheme boxes. The sheet says "tick 4" without naming them: DuitNow, TnG, Boost (Host Matrix HM-FP-01) + GrabPay (Kai Wen to confirm).
- Company Details shows neither card schemes nor QR schemes: both checked on Edit Company Details (read only), like TC-COMP-009.

| File / folder | Change |
|---|---|
| `common/creation/hostCompanyData.ts` | Changed (added): `qrSchemes` on a company / extra MID, `QR_SCHEMES` (11 keys + labels), `withExtraMid` accepts its own `mid` / `midPattern`, `tenDigitMid()` |
| `common/pages/AddCompanyFormPage.ts` | Changed (added): `tickQrSchemes()` after the payment types, on row 0 and extra rows |
| `common/pages/EditCompanyPage.ts` | Changed (added): `verifyMidRow` checks exactly the ticked QR schemes |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: local helper `createAndCheckMids()` (fill, review, Confirm, listed Active, Company Details, Edit page); **TC-COMP-014** (Maybank Retail 15 digits + AMEX 10 digits) and **TC-COMP-015** (Fasspay Wallet + 4 QR schemes), `suite: ['smoke']`, `screenshots: 'final'` |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-COMP-014 -> TC-APH-BP-CMP-013 (row 33), TC-COMP-015 -> TC-APH-BP-CMP-019 (row 38). Fassbayar not linked: its CMP-013 adds an IPP MID (plan code / tenure not given) and CMP-019 adds DuitNow Static QR |
| `explore/scan/addCompanyHosts.scan.ts` · `editQrMid.scan.ts` · `.gitignore` | New read-only scans; output git-ignored |

**Key code**
```ts
const data = withExtraMid(retail, { mid: tenDigitMid(retail), midPattern: MAYBANK_AMEX_MID, cardSchemes: ['MBB AMEX'], paymentTypes: ['amex'] });
const fp: NewHostCompany = { ...createCompanyForHost(host), cardSchemes: [], paymentTypes: ['fasspayWallet'], qrSchemes: ['duitNow', 'tng', 'boost', 'grabpay'] };
```

**Run (APH, 17:37-17:40):** both **pass** (2 companies created), written as Pass to the online workbook (CMP-013 row 33, CMP-019 row 38). One "Final result" screenshot each.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompany.spec.ts -g "Maybank company|Fasspay QR Host company"
```

### 2026-11-25 17:32: Area "3.3 Add a Company - MID & host": final result screenshot only

**Why:** Kai Wen: for the 3.3 cases one screenshot of the final result is enough; a screenshot of every step made those results confusing.

| File / folder | Change |
|---|---|
| `common/utils/testCase.ts` | Changed (added): option `screenshots: 'final'` + `finalScreenshotOnly()` |
| `common/pages/BasePage.ts` | Changed (added): `captureScreen` / `captureStep` / `captureFullBox` skip a final-only test |
| `common/fixtures/base.ts` | Changed (added): `screenEveryPage` skips a final-only test; new auto fixture `finalScreen` takes ONE "Final result" screenshot when the test ends without a failure. Failure screens unchanged |
| `common/tests/allCompanies/addCompany.spec.ts`, `addCompanyValidation.spec.ts` | Changed: `screenshots: 'final'` on the 3.3 tests TC-COMP-001 (CMP-014), 002 (CMP-014), 003 (CMP-091), 009 (CMP-009) |

Every other test keeps all its step screenshots (default unchanged).

**Key code**
```ts
testCase({ id: 'TC-COMP-009', ..., screenshots: 'final' })   // -> annotation { type: 'screenshots', description: 'final' }
if (finalScreenshotOnly(test.info().annotations)) return;   // BasePage capture helpers
```

**Checked (APH):** TC-COMP-002 passed with one screenshot (`evidence/TC-COMP-002/01-final-result.png`); TC-COMP-013 (not 3.3) still has its 5 step screenshots.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts -g "only Retail or IPP"
# then: execution-report-uat-aph\evidence\TC-COMP-002\ holds only 01-final-result.png
```

### 2026-11-25 17:23: README lists TC-COMP-010..013 (entry added 26 Nov)

**Why:** The README module table did not list the 25 Nov company-screen cases. The commit (8c62191) had no CHANGELOG entry; added on 26 Nov 9:55 during the structure check, so every change is recorded.

| File / folder | Change |
|---|---|
| `README.md` | Changed: tree line `allCompanies/` + companyDetails, editCompany, parentCompany; module table row "Company Details / Edit Company / Parent Company Summary" (TC-COMP-010..013) |

**How to run / check**
```powershell
npm run md   # README.html
```

### 2026-11-25 16:23: Merged Derrick's d809005 (Login AUTH tests, Home in sheet order, Failover Operator ignored)

**Why:** Kai Wen asked to merge Derrick's latest `main` into TRYOUTII, keeping the agreed structure. Studied first: everything fits the map (tests in module folders, shared flow in `common/flows/`, portal data in `portals.config.ts`, no test branches on the portal).

| File / folder | Change (Derrick's, unless marked) |
|---|---|
| `common/tests/login/auth.spec.ts` | New: TC-AUTH-001..017 = sheet AUTH-001..017 on both portals; replaces `login.spec.ts` (TC-APH-001, removed). Smoke: TC-AUTH-001, 002 |
| `common/flows/bankUserFlow.ts` | New: find / suspend / reinstate a bank user (Administrator + AUTH-006) |
| `common/tests/home/home.spec.ts`, `common/tests/administrator/bankUsers.spec.ts` | Changed: Home in sheet order (Fassbayar TC-HOME-006); "Failover Operator" left out of Role checks |
| `common/tests/login/README.md`, `common/tests/home/README.md` | New: case list per module folder |
| `portals.config.ts` | Changed: `auth` users (TD-02 / TD-03) + `home.quicklinkCase / quicklinkId`. **Conflict kept both:** Kai Wen's `companyScreens` + Derrick's `auth` |
| `README.md`, `CHANGELOG.md` | **Conflicts kept both**: Login (AUTH) row + Add a Company row; entries interleaved newest first |
| `report-notes/uat-*/sheet_links.json` | Auto-merged: AUTH links + TC-COMP-010..013 both kept |
| `explore/scan/auth*.scan.ts`, `buid.scan.ts`, `.gitignore` | New read-only scans; output ignored |

Local commits only (973a2e3 Kai Wen's work, 23801c0 merge); not pushed. Backup branch: `backup-before-derrick-d809005-2026-11-25`. After the merge: types OK; APH 91 tests (Smoke 18), Fassbayar 92 (Smoke 19).

**Before running the AUTH tests (not Smoke):** TC-AUTH-010 / 011 wait the real idle timeout (about 16 and 30 min per portal). Fassbayar TC-AUTH-003 types a wrong password on the main user `automationfb` (its sheet's Test Data is TD-01). TC-AUTH-006 suspends the lockout user only with `ADM_ALLOW_UAT_CHANGES=true`.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --list --grep "@smoke"
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/login -g "Login page shows|valid bank user"
```

### 2026-11-25 16:20: TC-COMP-009 fixed: Host Swing Priority only on a Retail MID; card schemes checked on Edit Company Details

**Why:** Kai Wen is fixing the APH cases one by one, starting with TC-COMP-009 (CMP-009), and chose option A. Two problems from the 14:21 Smoke run:
1. The 2nd MID's Host Swing Priority box could not be filled. The read-only scan (`explore/scan/addCompanyMidRow2.scan.ts`) shows APH shows that box **only when Retail is ticked** on the row. The 2nd MID is Member Info only, so the box is hidden (the sheet says "Host Swing Priority *where the form has them*").
2. Company Details does not show Card Scheme / Host Swing Priority in its MID blocks (both portals). Option A: check them on **Edit Company Details** (opened and read, never submitted). Parent Company Summary and "test_create_company" were looked at first (`explore/scan/parentDetails.scan.ts`, `findCompany.scan.ts`): a parent record has no MIDs, and the child's View Details is the same Company Details page.

| File / folder | Change |
|---|---|
| `aph/pages/AphAddCompanyFormPage.ts` | Changed: Host Swing Priority filled only when the row shows it |
| `common/pages/CompanyDetailsPage.ts` | Changed: `verifyMid` checks what the page shows (service provider, payment types, Fassbayar DBA); card scheme / Host Swing Priority checks moved to the Edit page |
| `common/pages/EditCompanyPage.ts` | Changed (added): `midRowIndex()`, `verifyMidRow()`: chosen card schemes, Host Swing Priority (Retail MID) or hidden (no Retail), Fassbayar DBA |
| `common/tests/allCompanies/addCompany.spec.ts` | Changed: TC-COMP-009 last step "Edit Company Details (read only)" |
| `explore/scan/addCompanyMidRow2.scan.ts` · `parentDetails.scan.ts` · `findCompany.scan.ts` · `.gitignore` | New read-only scans; their output git-ignored |

**Key code**
```ts
// AphAddCompanyFormPage: the box exists on every row but is shown only for Retail
const box = row.locator(`[name="hostSwingPriority${n}"]`);
if (!(await box.isVisible())) return;
// TC-COMP-009
await companyDetailsPage.openEdit();
for (const m of mids) await editCompanyPage.verifyMidRow(m, PORTAL_PROFILE.form.midRowExtraFields);
```

**Runs:** APH 16:1x in fast mode (`DEMO=false`): failed at the first card scheme pick (Enter before the list was ready), before Submit, so nothing was created. APH in normal mode: **pass** (2.1 min, 1 company created), CMP-009 written as Pass to the online workbook.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompany.spec.ts -g "Aeon Credit company"
```

### 2026-11-25 15:30: TC-AUTH-010 waits the real 15 minutes

**Why:** the user asked whether TC-FB-BP-AUTH-010 (row 11) was run as the sheet says. It was not. The test fast-forwarded only
the page's clock, so the server session was still fresh, and that run cannot show a 15-minute sign-out. Its Fail was not valid.
The test now follows the steps in real time.

| File / folder | Change |
|---|---|
| `common/tests/login/auth.spec.ts` | Changed: TC-AUTH-010 stays idle for real. It checks that the dialog appears before 15 minutes with both buttons, then clicks a menu item at 15.5 minutes and expects the login page. Timeout 22 minutes |
| `common/tests/login/README.md` | Changed: AUTH-010 row (real wait, about 16 minutes per portal) |

**Result (both portals, real time):** the dialog appears at 14.5 minutes with both buttons. At 15:00 the page goes to `/auth/logout`,
which only redirects to Home. The menu click at 15.5 minutes opens All Companies, still logged in, so the case fails (workbook row 11).
TC-AUTH-011 still fast-forwards the page clock: its Yes / No checks are clicks, which do not depend on the expiry.

**How to run / check:** `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/login --grep "Idle session"` (about 16 minutes;
don't log in as the main user meanwhile)

### 2026-11-25 14:53: TC-AUTH-003 uses each sheet's Test Data (Fassbayar TD-01)

**Why:** the user pointed out that TC-FB-BP-AUTH-003 (Fassbayar row 4) says Test Data TD-01, with the precondition "Active bank
user, 0 failed attempts". The test used the TD-03 lockout user on both portals; on Fassbayar that user is locked ("Your account
is suspended"), so the case failed for a reason that is not part of it. Each portal now follows its own sheet.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `AuthRules.wrongPasswordUser` (APH `TD-03`, Fassbayar `TD-01`) |
| `common/tests/login/auth.spec.ts` | Changed: TC-AUTH-003 uses that user; a correct login straight after the wrong password resets the counter to 0 |

**Result:** Fassbayar TC-AUTH-003 Pass (workbook row 4). APH is unchanged (TD-03 test180).

**How to run / check:** `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/login --grep "Wrong password"`

### 2026-11-25 14:47: AUTH tests shown as module "Login (AUTH)"

**Why:** the user looked for the AUTH tests in the report's module filter and did not find them under "Login". The label now
names the sheet's module too.

| File / folder | Change |
|---|---|
| `common/tests/login/auth.spec.ts` | Changed: `MODULE = 'Login (AUTH)'` |

**How to run / check:** `$env:ENV_NAME='UAT-APH'; npx playwright test --list` (rebuilds the report), then pick "Login (AUTH)" in the module filter.

### 2026-11-25 14:42: TC-ADM-003 note explains the Fassbayar 3-character User ID failure

**Why:** the user asked whether TC-FB-BP-ADM-003 really fails and whether the test follows the scenario. A check by hand
(Submit and Back only, never Confirm) shows that Fassbayar refuses every 3-character User ID and accepts 4; APH accepts 3.
On Submit, the page validates the User ID with `regex_muid` (Mobile User ID rule, min 4) instead of `regex_buid` (min 3).
The sheet and the QA Lead (OQ-FB-05) say 3-20, so this is a real failure; the report and workbook now say why.

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed: TC-ADM-003 adds a finding with the cause, and the check is named "(page validates with the Mobile User ID rule, min 4)" |
| `explore/scan/buid.scan.ts` | New: read-only check of 3/4/5-character User IDs and the page's User ID rule |

**Key code:** `return successValidateField($("#userId").val(),regex_muid,"#userIdError",error_buid);` (portal page: the rule used on Submit)

**How to run / check:** `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts buid`

### 2026-11-25 14:35: Results written to the online APH workbook; workbook write-back switched on (local .env)

**Why:** Kai Wen asked for the 14:21 APH Smoke run in the online Excel, and for future runs to update it by themselves.

| File / folder | Change |
|---|---|
| `.env` (local only, git-ignored) | Changed: `UAT_APH_WORKBOOK` / `UAT_FASSBAYAR_WORKBOOK` now point at the OneDrive-synced copies of the SharePoint workbooks (were SharePoint links = no write). Old file kept as `.env.sharepoint-links-20261125` |
| APH baseline workbook v1.1 (SharePoint) | Changed: 18 rows written from the 14:21 run (15 Pass, 3 Fail: CMP-009, 045, 079) + Automation IDs of TC-COMP-010..013. Backup in `execution-report-uat-aph/workbook-backups/`. Online copy checked: 0 differences from the local file |

**Key code**
```powershell
# what the reporter runs after every real run when <ENV>_WORKBOOK is set
python tools/workbook-results/update_workbook.py --workbook <synced xlsx> --mapping report-notes/uat-aph/sheet_links.json --results execution-report-uat-aph/data/last_execution_results.json --env UAT-APH
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@smoke"   # workbook updated at the end; OneDrive uploads in ~5 s
```
Only one PC should write the workbook at a time: the whole file is replaced, so the last upload wins.

### 2026-11-25 14:30: "Failover Operator" no longer fails TC-ADM-001 / 002

**Why:** the user decided that "Failover Operator" (a Fassbayar-only role) does not affect the bank-user cases.
TC-ADM-001 and TC-ADM-002 should pass, as TC-ADM-020 already does.

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed: `withoutFailover()` leaves "Failover Operator" out of the Role list comparisons in ADM-001, 002, 020 and 022, and adds a finding note instead |

**Key code**

```ts
expect.soft(withoutFailover(await admin.options('role'), 'Role filter'), 'Role filter (OPT_ROLE_FILTER)').toEqual(ROLE_FILTER);
```

**Result:** on Fassbayar, TC-ADM-001 and 002 now Pass (workbook rows 251, 252). TC-ADM-002 ran with the UAT-changes switch, which
created 5 bank users. APH TC-ADM-001 still passes.

**How to run / check:** `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator/bankUsers.spec.ts --grep "Manage Bank Users shows search"`

### 2026-11-25 14:20: Login (AUTH) tests TC-AUTH-001..017 for both portals

**Why:** the user asked for test cases from APH and Fassbayar sheet rows 2-18 (TC-APH-BP-AUTH-001..017,
TC-FB-BP-AUTH-001..017). Both sheets have the same 17 cases, so one shared spec covers both portals, with IDs
that follow the sheet numbers. The old TC-APH-001 (login + logout only) is replaced by TC-AUTH-002 and TC-AUTH-012.

| File / folder | Change |
|---|---|
| `common/tests/login/auth.spec.ts` | New: TC-AUTH-001..017 (no 008: AUTH-008 = TC-ADM-018) |
| `common/tests/login/login.spec.ts` | Removed (TC-APH-001) |
| `common/tests/login/README.md` | New: case table, test users, passwords |
| `common/flows/bankUserFlow.ts` | New: `bankUserRow`, `bankUserStatus`, `setBankUserAccess` (moved from bankUsers.spec.ts, shared with AUTH-003/006) |
| `common/tests/administrator/bankUsers.spec.ts` | Changed: uses the shared flow (no behaviour change) |
| `portals.config.ts` | Changed: `AuthRules` (`lockoutUser`, `viewerUser` from the Test Data sheets), `LOCKOUT_USER_PASSWORD`, `VIEWER_PASSWORD` |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-AUTH-0xx -> rows 2-18; TC-ADM-018 also -> AUTH-008 (row 9); TC-APH-001 removed |
| `explore/scan/auth.scan.ts`, `explore/scan/authLogout.scan.ts` | New: read-only exploration (login page, messages, timeout script, logout, error pages) |
| `README.md`, `docs/portal-module-map.md` | Changed: Login row |

**Key code**

```ts
// idle dialog: the page's own timer, fast-forwarded (dialog at 14:30, sign-out at 15:00)
await page.clock.install(); await page.goto('/console');
await page.clock.fastForward('14:00'); await page.clock.fastForward('00:31');   // two jumps: script loader first
// sign-out by the dialog / timer goes to GET /auth/logout: check the session really ended
await expectSignedOut(page, () => dialog.locator('.btnNo').click(), 'After "No, sign me out"');
```

**Result (25 Nov), both portals:**
- Pass: 001, 002, 004, 005, 012, 013; also 003 on APH.
- Fail: 010 and 011. "No, sign me out" and the 15-minute idle sign-out go to GET /auth/logout, which only redirects to Home: the user stays logged in. The LOGOUT button (POST /logout) works.
- FB 003: Fail. Lockout user ZifvhxMD is "Active" in Manage Bank Users, but login says "Your account is suspended".
- Skipped:
  - 006: needs `ADM_ALLOW_UAT_CHANGES=true`.
  - 006, 007: need `<ENV>_LOCKOUT_USER_PASSWORD`.
  - 017: needs `<ENV>_VIEWER_PASSWORD`.
  - 009, 014, 015, 016: mailbox, Human Action.

**How to run / check**

```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/login
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts auth   # exploration
```

### 2026-11-25 14:10: Four read-only baseline cases on both portals: Company Details, Edit form, Parent Company Summary, empty form (TC-COMP-010..013, Smoke)

**Why:** Kai Wen asked to code the Smoke cases with no open questions first and run them: baseline CMP-045, CMP-060, CMP-079 and CMP-031 (APH + Fassbayar). All are read-only: nothing is saved, toggled or created. The screens were learned first with a read-only scan (`explore/scan/companyScreens.scan.ts`). Structure as in the map: shared tests in `common/tests/allCompanies/`, shared pages in `common/pages/`, portal differences in `portals.config.ts` (`companyScreens`), test data in `common/testdata/knownCompanies.ts`.

| Automation ID | Sheet case (APH / Fassbayar) | What it checks |
|---|---|---|
| TC-COMP-010 | CMP-045 (row 54 / 65) | Company Details of TD-06: labels, MID-block labels, toggles, dropdown options, buttons (never clicked) |
| TC-COMP-011 | CMP-060 (row 68 / 77) | Edit Company Details of APH TD-07 / Fassbayar TD-06: fields + maxlength, pre-filled = Company Details values, MID read-only, status / card scheme editable. Never submitted |
| TC-COMP-012 | CMP-079 (row 84 / 95) | Parent Company Summary: search hint, section, Status options, dates, columns, only Master / HQ merchants, Quicklink, Export to CSV |
| TC-COMP-013 | CMP-031 (row 44 / 52) | Add a Company submitted empty: stays on step 1, review does not open, one message per mandatory field |

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: new `CompanyScreenRules` / `companyScreens` per portal (labels, MID labels, toggles, dropdowns, buttons, currency, edit fields, empty-submit messages, parent statuses) |
| `common/pages/CompanyDetailsPage.ts` | Changed (added only): `DETAILS_*` constants, `text()`, `valueOf()`, `address()`, `button()`, `expectButton()` (existing issue → finding), `openEdit()` |
| `common/pages/EditCompanyPage.ts` | New: Edit Company Details form (fields, values, existing MID row) |
| `common/pages/ParentCompanySummaryPage.ts` | New: extends `CompanySummaryPage`; opens the visible "Parent Company Summary" link |
| `common/pages/AddCompanyFormPage.ts` | Changed (added only): `visibleMessages()`, `submitExpectingErrors()` |
| `common/fixtures/base.ts` | Changed: `editCompanyPage`, `parentCompanySummaryPage` fixtures |
| `common/testdata/knownCompanies.ts` | Changed: TD-06 MID per portal; `editViewCompanies` (APH TD-07 testcreate888, Fassbayar TD-06 SS FP Test) |
| `common/tests/allCompanies/companyDetails.spec.ts` · `editCompany.spec.ts` · `parentCompany.spec.ts` | New: TC-COMP-010, 011, 012 |
| `common/tests/allCompanies/addCompanyValidation.spec.ts` | Changed: TC-COMP-013 added |
| `report-notes/uat-*/sheet_links.json` | Changed: the 4 new IDs linked to their sheet rows |
| `explore/scan/companyScreens.scan.ts` · `.gitignore` | New read-only scan; its output (real MIDs, client secrets) git-ignored |

**Key code**
```ts
// portals.config.ts (Fassbayar): only the differences
companyScreens: { detailsMidLabels: ['DBA :', 'Card Scheme :'], limitCurrency: 'RM', parentStatuses: [..., 'Disabled'], ... }
// CompanyDetailsPage: the sheet's button text differs only in case / "_" -> existing issue, not failed (OQ-APH-05)
test.info().annotations.push({ type: 'finding', description: `Existing issue ${issue}: button shows "${like.text}" ...` });
```

**First runs (25 Nov, 13:5x–14:05 MYT)**

| Test | APH | Fassbayar |
|---|---|---|
| TC-COMP-010 | Fail: MID blocks show no "Card Scheme :" / "Host Swing Priority :" (FR-CMP-S04-033 / 034) | Fail: no "Enable Bypass Confirm Void" (FR-CMP-S12-043); no "Card Scheme :" in MID blocks (038); Application Identifier also has "Aeon Payment Hub" (051) |
| TC-COMP-011 | Pass | Pass |
| TC-COMP-012 | Fail: Merchant Type column empty for every parent | Pass |
| TC-COMP-013 | Pass | Pass |

Remaining failures are portal-vs-sheet differences waiting for a decision (follow the portal or the sheet), not code errors.
CMP-031 messages were recorded from the portal on the first run, as the Fassbayar remark asks. The sheet's Fassbayar list names BRN, Business Contact and Card Scheme, which the portal does not flag. The portal does flag Short Name, Address, User ID Prefix and payment type.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companyDetails.spec.ts common/tests/allCompanies/editCompany.spec.ts common/tests/allCompanies/parentCompany.spec.ts
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompanyValidation.spec.ts -g "empty form"
$env:ENV_NAME='UAT-APH'; npx playwright test --grep @smoke      # all Smoke cases
```

### 2026-11-25 10:00: Home runs in sheet order; Fassbayar Quicklink case = TC-HOME-006

**Why:** the user asked for Fassbayar Home to follow the sheet, including the Automation ID: rows 19, 20, 21 = TC-HOME-004, 005, 006.
This applies to the Home module only.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `HomeRules.quicklinkId` (APH `TC-HOME-002`, Fassbayar `TC-HOME-006`) |
| `common/tests/home/home.spec.ts` | Changed: groups reordered (snapshot, header, Quicklinks, last login), so each portal runs in its sheet order. The Quicklink test uses `id: HOME.quicklinkId` |
| `common/tests/home/README.md` | Changed: TC-HOME-006 row |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: `TC-HOME-002` -> `TC-HOME-006` (TC-FB-BP-HOME-003, row 21) |

**Key code:** `testCase({ id: HOME.quicklinkId, module: MODULE, priority: 'Low' })`

**How to run / check:** `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/home`. The workbook row 21 Automation ID is now TC-HOME-006.

### 2026-11-25 09:30: Fassbayar runs TC-HOME-002 (new sheet case TC-FB-BP-HOME-003)

**Why:** the QA Lead added TC-FB-BP-HOME-003 "Each Quicklink opens the right page" (Fassbayar row 21), the same case
as APH TC-APH-BP-HOME-004. TC-HOME-002 now runs on both portals and is linked to both rows. Results are written to the workbook.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `HomeRules.quicklinkCase` (APH true, Fassbayar true) |
| `common/tests/home/home.spec.ts` | Changed: TC-HOME-002 moved to its own group, gated by `quicklinkCase`. A portal error page fails only that link (soft), and the other Quicklinks are still checked. Slow pages get up to 60 s. Browser-tab title mismatch is now a finding (it is checked by XCUT-003), not a failure |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: `TC-HOME-002` -> TC-FB-BP-HOME-003, row 21 |

**Key code**

```ts
const errorPage = new URL(home.page.url()).pathname.startsWith('/issue/') || (await home.page.getByText('An error has occurred').count()) > 0;
expect.soft(errorPage ? `the portal error page "An error has occurred" (...)` : `the "${link.heading}" page`, `"${link.text}" opens`)
  .toBe(`the "${link.heading}" page`);
if (errorPage) { await home.captureStep(`${link.text} -> portal error page`); return; }
```

**Result (25 Nov):** Fassbayar 33 of 34 Quicklinks open the right page. **Terminal Summary** (`/terminal`) opens the
portal error page "An error has occurred" from Home, from Manage Mobile Users and by its address. This is a portal issue, so
TC-FB-BP-HOME-003 = Fail. APH TC-HOME-001..003 still pass.

**How to run / check**

```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:REPORT_DIR="$env:TEMP\home-only-UAT-FASSBAYAR"; npx playwright test common/tests/home
```

### 2026-11-25 09:05: TC-ADM-020 leaves "Failover Operator" to TC-ADM-001; Fassbayar sheet links re-aligned
**Why:** Decision: Fassbayar TC-ADM-020 (search and filter field validation) must pass and ignore "Failover
Operator", because another case covers it: TC-FB-BP-ADM-001's Expected Result lists the Role filter values;
ADM-020's Expected Result is about lengths, special characters, options / defaults. ADM-020 now leaves "Failover
Operator" out of its Role-list comparison and notes it as a finding. Fassbayar workbook row updated (Pass).
While checking, the Fassbayar sheet had one row inserted after row 20 (overnight edit): the 59 links from
CMP-002 on were one row off; `sheet_links.json` re-aligned (the workbook writer finds rows by TC ID, so results were never affected).

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed: ADM-020 Role filter compared without "Failover Operator" (finding) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: 59 rows +1 (e.g. TC-FB-BP-ADM-020 268 -> 269, CMP-014 34 -> 35) |

**Key code**
```ts
expect.soft(roles.filter((r) => r !== 'Failover Operator'), 'Role filter (OPT_ROLE_FILTER)').toEqual(ROLE_FILTER);
```

**How to run / check**: `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator/bankUsers.spec.ts -g "All Users \(Manage Bank Users\): search and filter"` -> Pass
### 2026-11-24 16:25: Smoke tag on every case added today (TC-COMP-001 with CMP-008, TC-COMP-009)
**Why:** Request (Kai Wen): every case added today is a Smoke case. Baseline Tier S: CMP-001 / 002 (TC-COMP-007 / 008,
already `@smoke`), CMP-008 (checked in TC-COMP-001) and CMP-009 (TC-COMP-009) were not tagged yet.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | TC-COMP-001 and TC-COMP-009: `suite: ['smoke']` |
| `README.md` | "creates real data" note: also in a Smoke run |

**Note:** a Smoke run now **creates 2 companies** per portal (TC-COMP-001 Global Payment, TC-COMP-009 Aeon Credit);
until now Smoke was read-only. On APH, TC-COMP-001 can still fail at Confirm ("Access Denied" after Back, 24 Nov 15:34).

**Key code**
```ts
id: 'TC-COMP-009', module: 'Add a Company', priority: 'High', suite: ['smoke'],   // baseline CMP-009 = Tier S
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@smoke"         # 13 tests (was 11)
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep "@smoke"   # 14 tests (was 12)
```
`tsc --noEmit` OK; `--list --grep @smoke` = APH 13, Fassbayar 14.

### 2026-11-24 16:10: Merged Derrick's 945aafa (Home tests, failure cards, report sharing fixes)
**Why:** Request (Kai Wen): study Derrick's latest push (github ss-derrick/BCP-project-progress-automation main,
commit 945aafa, 24 Nov) and merge it into this folder, keeping the agreed structure (map artifact). His entries are
listed above / below by time (12:30 .. 15:40). Checked against the structure rules before merging: Home tests in
`common/tests/home/`, HomePage in `common/pages/`, portal differences in `portals.config.ts` (`home` per portal),
helpers in `common/utils/`, scan in `explore/scan/`, IDs TC-HOME-xxx, smoke via `testCase({ suite })`, no import of
`aph/` / `fassbayar/` from `common/`, no `.env`. Small note: Home is tagged `@home` in the describe title (not the
`{ tag }` option); `--grep @home` works the same, left as he wrote it.

| File / folder | Change |
|---|---|
| (his) `common/tests/home/home.spec.ts`, `common/pages/HomePage.ts`, `explore/scan/home.scan.ts` | New: TC-HOME-001..005 (APH 001-003, Fassbayar 004-005) |
| (his) `common/utils/sheetExpected.ts`, `screenMarks.ts`, `explainFailure.ts`, `tools/workbook-results/export_expected.py` | New / changed: failure cards with the Excel's Expected Result |
| (his) `common/reporters/*`, `scripts/package-reports.js`, `.gitignore` | Report: only the portal's own cases; zip short paths; summary checks |
| `common/fixtures/base.ts` | Conflict resolved: his failure-card imports + my `CompanyDetailsPage` import / fixture |
| `portals.config.ts` | Conflict resolved: both `companySummary` (mine) and `home` (his) in the profile and both portals |
| `CHANGELOG.md` | Conflict resolved: both sides' entries, newest first |
| `report-notes/*/sheet_links.json` | Merged automatically: TC-COMP-009 (mine) + TC-HOME-001..005 (his) |

Before the merge: my work committed locally (d7e868d) + branch `backup-before-derrick-945aafa-2026-11-24`. Nothing pushed.

**How to run / check**
```powershell
npx tsc --noEmit
$env:ENV_NAME='UAT-APH'; npx playwright test --list            # 72 tests (smoke 11)
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --list      # 73 tests (smoke 12)
npx playwright test common/tests/home                          # his Home tests (read-only)
```
Checked 16:10: `tsc --noEmit` OK; APH 72 / Fassbayar 73 tests, smoke 11 / 12. Not run on UAT.

### 2026-11-24 15:53: TC-COMP-009 Aeon Credit company with two MIDs (baseline CMP-009)
**Why:** Request (Kai Wen): write TC-APH-BP-CMP-009 / TC-FB-BP-CMP-009 (Tier S): "Create a company with an
ACS - Aeon Credit MID: Retail + QR on one MID; Member Info on its own MID", then open Company Details.
Host Matrix HM-ACS-01 (Retail + QR, Aeon VISA / Aeon Mastercard) and HM-ACS-02 (Member Info, card scheme "—").
Fassbayar follows the APH ACS set-up (QA Lead 22 Nov). Same screens on both portals -> shared code in `common/`;
the portal's extra MID field (APH Host Swing Priority, Fassbayar DBA) comes from `portals.config.ts`.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/addCompany.spec.ts` | New test **TC-COMP-009** (2nd test in the file, Confirm creates a company) |
| `common/creation/hostCompanyData.ts` | New `ExtraMid`, `NewHostCompany.extraMids?`, `withExtraMid(data, row)` (unique MID = row 0 stamp + 3 other digits) |
| `common/pages/AddCompanyFormPage.ts` | New `addAnotherMidLink`, `fillExtraMids()` (also: only the host's payment types enabled on the new row), `verifyReviewExtraMids()`, `verifyListedActiveWithAllMids()` |
| `common/pages/CompanyDetailsPage.ts` | **New** shared page (SCR-CMP-S12): `openFor(mid)` (Quicklink View Details + Go), `midBlock(mid)`, `verifyMid(host, mid)` |
| `common/fixtures/base.ts` | New fixture `companyDetailsPage` |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | TC-COMP-009 -> TC-APH-BP-CMP-009 (row 30) / TC-FB-BP-CMP-009 (row 29) |
| `README.md` | TC-COMP-009 in the Add a Company row and the "creates real data" note |

| CMP-009 expected result | Checked by |
|---|---|
| Company created and listed Active on All Companies | `confirm()`, `verifyListedActiveWithAllMids()` (both MIDs with -ACS, Status Active) |
| Company Details > MID Settings: service provider, payment types, card schemes as entered (+ DBA / Host Swing Priority) | `CompanyDetailsPage.verifyMid()` for each MID |
| Payment types not allowed for the host are disabled on the form | `fillExtraMids()`: enabled boxes on the new row = Aeon Credit's (retail, qr, member, ipp) |

**Assumption to confirm on the first run:** the Member Info MID gets no card scheme (Host Matrix "—"). If the
form requires one, Submit shows it and nothing is created.

**Key code**
```ts
const data = withExtraMid(
  { ...createCompanyForHost(host!), cardSchemes: host!.cardSchemes, paymentTypes: ['retail', 'qr'] },   // HM-ACS-01
  { cardSchemes: [], paymentTypes: ['member'] });                                                     // HM-ACS-02
await addCompanyFormPage.fillExtraMids(data);
for (const m of mids) await companyDetailsPage.verifyMid(host!, m);
```

**How to run / check** (Confirm CREATES a real company; `-g` runs only this test)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/addCompany.spec.ts -g "Aeon Credit"
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompany.spec.ts -g "Aeon Credit"
```
`tsc --noEmit` OK; `--list` = 2 tests in addCompany.spec.ts on both portals. Not run on UAT.

### 2026-11-24 15:40: Failure cards: Excel's Expected Result next to what the portal shows, on every failed screen
**Why:** Request: a failed screenshot should not only show the error but also say it should not be like this
and what the Excel sheet expects instead, with more detail for every failed test. Each failed check (at the
moment it fails, and where a test stops) now gets a "failure card" picture:
- red header: FAILED HERE, test title, Automation ID;
- green box: the linked Excel case (TC ID, row, title, Expected Result word for word, Steps);
- red box: each failed check "Should be ... / Portal shows ..." (yes / no checks in words);
- page and time; the real screen under it (error messages boxed in red).
The card is drawn in a separate blank tab from a plain screenshot, so the portal page is never touched.
The Excel text comes from `report-notes/<env>/sheet_expected.json`, exported from the workbook (refreshed when the
workbook is newer) and git-ignored (internal sheet text; public repo).

```mermaid
flowchart LR
  W[(Excel workbook)] -->|export_expected.py| J[sheet_expected.json local]
  F[check fails] --> S[plain screenshot] --> C[failure card tab: Excel expects / portal shows / screen] --> R[report gallery]
  J --> C
```

| File / folder | Change |
|---|---|
| `tools/workbook-results/export_expected.py` | New: linked cases' title / steps / Expected Result -> JSON (read-only) |
| `common/utils/sheetExpected.ts` | New: `sheetCases(automationId)` (loads / refreshes the JSON) |
| `common/utils/screenMarks.ts` | Changed: `failureCardShot()` |
| `common/utils/explainFailure.ts` | Changed: `failureParts()` (check / should / actual) |
| `common/fixtures/base.ts` | Changed: `failureScreen` attaches failure cards |
| `.gitignore` | Changed: `/report-notes/*/sheet_expected.json` |

**Key code**
```ts
const body = await failureCardShot(page, { testTitle, automationId, where: where(), checks: lines.map(failureParts), sheet: sheetCases(automationId) });
```

**How to run / check**: run a failing test (e.g. `-g "IPP plan code validation"` on UAT-APH), open the report,
"screenshots (N) ❌ fails at #k" -> "Go to first failure".

### 2026-11-24 15:27: "Maximum Changed Amount per Day / Month" marked as an existing issue (TC-COMP-001)
**Why:** Request (Kai Wen, 24 Nov 15:20): "remark this as existing issue". Both portals show "Maximum **Changed**
Amount per Day / per Month" on the Add a Company review (APH OQ-APH-01, Fassbayar OQ-FB-01). TC-COMP-001 no
longer fails on it; the report notes it instead (same `finding` annotation as e.g. `bankUsers.spec.ts` OQ-APH-23).

| Portal shows | Result |
|---|---|
| "Maximum Changed Amount per Day / Month" (today) | **Pass**, report note `Finding: Existing issue OQ-APH-01 / OQ-FB-01: review shows "Maximum Changed Amount per Day / per Month" (expected "Charged"); not failed until the portal is fixed` |
| "Maximum Charged Amount ..." (portal fixed) | Pass, no note |
| Any other label (e.g. "Charge", missing) | **Fail**, as before |

The limit values under the labels are still checked.

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | New `REVIEW_EXISTING_ISSUE`; `verifyReviewLabels()` notes the existing issue as a `finding`; imports `test` |

**Key code**
```ts
export const REVIEW_EXISTING_ISSUE = { id: 'OQ-APH-01 / OQ-FB-01', expected: 'Charged', shown: 'Changed' };
if (labelShown !== label && labelShown === label.replace(REVIEW_EXISTING_ISSUE.expected, REVIEW_EXISTING_ISSUE.shown)) existing.push(...);
test.info().annotations.push({ type: 'finding', description: `Existing issue ${REVIEW_EXISTING_ISSUE.id}: ...` });
```

**How to run / check** (Confirm CREATES a real company)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
```
`tsc --noEmit` OK. Logic checked on the page text of the Fassbayar run (today: no failure + finding; fixed: no
finding; another wrong label: fails). Expected on UAT: TC-COMP-001 passes with the finding note.
**Workbook:** with write-back on, CMP-008 would get **Pass**; its Remarks already describe the issue.

### 2026-11-24 15:20: Home: each portal runs only its own sheet's cases
**Why:** Request: the Fassbayar sheet has only HOME-001 / 002, so the APH sheet's header / Quicklinks / last-login
cases (TC-HOME-001..003) must not run on Fassbayar nor show in its report ("must follow the test scenario").
The Home tests are now two groups, each skipped as a whole (no login, no run) on the portal whose sheet does not
have them; the reporter leaves "Applicable for <portal> only" cases out of that portal's report and summary.

| File / folder | Change |
|---|---|
| `common/tests/home/home.spec.ts` | Changed: group "header, Quicklinks, last login (APH sheet)" (`home.headerCases`) and group "Daily Transaction Snapshot (Fassbayar sheet)" (`home.dailySnapshot`) |
| `portals.config.ts` | Changed: `home.headerCases` (APH true, Fassbayar false) |

**Key code**
```ts
test.describe('Home @home - header, Quicklinks, last login (APH sheet)', () => {
  test.skip(!HOME.headerCases, `Applicable for APH only: not a case of the ${PORTAL_PROFILE.name} baseline sheet`);
```

**How to run / check**: `npx playwright test common/tests/home` -> APH report: TC-HOME-001..003; Fassbayar report: TC-HOME-004..005.
Main reports, summary and zip rebuilt with these results.

### 2026-11-24 15:16: TC-COMP-001 review label failure shows the label the portal shows
**Why:** Fassbayar run 24 Nov 15:00 (Kai Wen): every locator worked (Back, values kept, Confirm, company listed:
screenshots 11-16); TC-COMP-001 failed only on the portal defect "Maximum **Changed** Amount per Day / per Month"
(OQ-FB-01). But the report printed `portal showed "�����` (the whole review page), so it looked like a locator
problem. The check now compares the label the portal shows, so the report reads e.g.
`expected "Maximum Charged Amount per Day", portal showed "Maximum Changed Amount per Day"`. Same pass / fail result.

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | `verifyReviewLabels()`: finds "Maximum <word> Amount per Transaction / Day / Month" in the review text and compares it to the expected label |

**Key code**
```ts
const shownLabel = reviewText.match(new RegExp(`Maximum\\s*\\S+\\s*Amount\\s*${ending}`))?.[0] ?? '(no ... label on the review)';
expect.soft(shownLabel.replace(/Amount\s*per/, 'Amount per'), `Review label "${label}"`).toBe(label);
```

**How to run / check** (Confirm CREATES a real company)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
```
`tsc --noEmit` OK. Checked on the page text of the 14:53 run: Transaction PASS, Day / Month FAIL with
"portal showed: Maximum Changed Amount per Day / Month". Expected on UAT: the same 2 failures until the portal is fixed.

### 2026-11-24 15:10: TC-HOME-001: a clock that does not tick is a finding, not a failure
**Why:** Review of TC-APH-BP-HOME-003 (APH row 19) column by column: its Expected Result is the Quicklinks
panel groups with their registry links; it does not ask for a ticking clock. Only the Field Registry note of
FR-XCUT-S01-013 says "Live clock" (its label is just "{weekday}, {dd Mon yyyy}, {hh:mm:ss}", which matches). The
test failed the case on that note; now the frozen clock is a finding in Notes / Actual Result and the case passes.
APH workbook row 19 updated (Pass), main APH report, summary and zip refreshed.

| File / folder | Change |
|---|---|
| `common/tests/home/home.spec.ts` | Changed: clock tick -> `finding` annotation instead of a soft check |

**Key code**
```ts
if (later?.[0] === first![0]) test.info().annotations.push({ type: 'finding', description: 'Header clock shows the page-load time, it does not tick ...' });
```

**How to run / check**: `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/home` -> TC-HOME-001..003 Pass

### 2026-11-24 15:00: TC-COMP-001 review checks fixed after the first Fassbayar run (label spacing, Back)
**Why:** First Fassbayar run of the CMP-008 checks (Kai Wen, 24 Nov 14:53): TC-COMP-001 failed on 4 points.
Two were the test, one is the known portal defect. The run stopped at Back, before Confirm: **no company was created**.

| Failure | Cause | Done |
|---|---|---|
| "Maximum Charged Amount per Transaction" not found | Test: "per Transaction" is its own element, the page text reads "Maximum Charged Amount**per** Transaction" | Label check accepts any spacing between the words |
| Back not found | Test: Back is plain text beside Confirm, not a link / button to the browser | `backButton` = the text "Back" inside `#step2` |
| "Maximum Charged Amount per Day / per Month" | **Portal**: shows "Maximum **Changed** Amount per Day / Month" (OQ-FB-01, sheet: fail until fixed) | Kept: expected fail |

Passed in that run: the 3 limit values (999999999), "Partner Prefix" and its value.

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | `verifyReviewLabels()`: label regex with `\s*` between words; `backButton` locator |

**Key code**
```ts
await expect.soft(this.step2, `Review label "${label}"`).toContainText(new RegExp(label.split(' ').join('\\s*')));
readonly backButton = this.page.locator('#step2').getByText('Back', { exact: true }).first();
```

**How to run / check** (Confirm CREATES a real company)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
```
`tsc --noEmit` OK. Expected: fails only on "Maximum Charged Amount per Day / per Month" (portal "Changed");
Back, the values and Confirm run; a company is created.

### 2026-11-24 15:00: Each portal's report lists only the cases that apply to it
**Why:** The APH report showed TC-HOME-004 / 005 (Fassbayar's Daily Transaction Snapshot; APH's Home has none)
as "Skipped", which looked like missing APH testing; the APH Excel has no such cases. Request: follow the
Excel sheet's cases. A case skipped as belonging to another portal ("Applicable for <portal> only",
"Not verified on ...") is now left out of that portal's report altogether (as the test summary already did).
Cases skipped for other reasons (human action, data changes off, host not on the portal) still show.

| File / folder | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: `OTHER_PORTAL` rule; such cases are not written to the report data (library, results, screenshots) |

**Key code**
```ts
const own = result ? this.toStatus(test, result, annotation) : null;
if (own && own.status === 'skipped' && OTHER_PORTAL.test(own.notes)) continue;
```

**How to run / check**: APH report: TC-HOME-001..003 only (no TC-HOME-004 / 005); Fassbayar report: TC-HOME-001..005.

### 2026-11-24 14:52: TC-COMP-001 checks the Review & Confirm labels and Back (baseline CMP-008)
**Why:** Request (Kai Wen): add the validation points of TC-APH-BP-CMP-008 / TC-FB-BP-CMP-008 (Tier S, linked
to TC-COMP-001). TC-COMP-001 checked the entered values on the review but not the labels, so it passed while the
sheets' Remarks say it should fail ("Changed" instead of "Charged", OQ-APH-01 / OQ-FB-01). Same on both portals,
so the code is in the common page (new methods; `verifyReview()` unchanged, the card-scheme tests use it too).

| File / folder | Change |
|---|---|
| `common/pages/AddCompanyFormPage.ts` | New `REVIEW_LIMITS`, `REVIEW_PREFIX_LABEL`, `verifyReviewLabels(data)` (labels "Maximum Charged Amount per Transaction / Day / Month" + their values, "Partner Prefix" + its value), `backButton`, `backKeepsValues(data)` (Back returns to the form, business name / BRN / authoriser name / e-mail / prefix / MID kept) |
| `common/tests/allCompanies/addCompany.spec.ts` | TC-COMP-001: 2 new steps after the review: labels, then Back + Submit again + review again, then Confirm as before |

| Expected result (CMP-008) | Field IDs |
|---|---|
| "Maximum Charged Amount per Transaction / per Day / per Month" | APH FR-CMP-S02-118..120, FB 127..129 |
| "Partner Prefix" | APH FR-CMP-S02-114, FB 121 |
| Back returns to the form with values kept | APH FR-CMP-S02-140, FB 138 |

**Expected result now:** TC-COMP-001 **fails** on both portals on "Maximum Charged Amount per Day / per Month"
(portal shows "Changed") until the portal is fixed. Soft checks: the run still goes on to Confirm, so the
company is still created and every other check still runs.

**Key code**
```ts
await expect.soft(this.step2, `Review label "${label}"`).toContainText(label);   // 'Maximum Charged Amount per Day'
await addCompanyFormPage.backKeepsValues(data); await addCompanyFormPage.submit();
```

**How to run / check** (Confirm CREATES a real company)
```powershell
$env:DEMO='false'; $env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
$env:DEMO='false'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/addCompany.spec.ts
```
`tsc --noEmit` OK; `--list` = 1 test on both portals. Not run on UAT.

### 2026-11-24 14:45: Home results in the main reports, workbooks and zip; not-applicable skips kept out of Human Action
**Why:** Request: the Home cases must be linked in the test execution report and the workbooks, with their
status. The Home tests were run into separate reports; the main reports (full run of 09:22) did not have them.
- Workbooks: TC-HOME-001..003 written to APH rows 19-21 and TC-HOME-004..005 to Fassbayar rows 19-20
  (Automation ID, Status, Actual Result, date); every link checked against both workbooks first.
- Main reports: the Home results, library entries and screenshots were added to `execution-report-uat-*`
  and the reports rebuilt without re-running (`npx playwright test --list`), then the summary and the zip.
- The Notes of a not-applicable skip started with "Skipped: ", so "Applicable for Fassbayar only" was listed in the
  APH Human Action table. Notes now keep not-applicable reasons as they are (report and workbook rules match them).

| File / folder | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: `skipNote()` keeps "Not verified on / Applicable for ... only / is not a host of" unprefixed |

**Key code**
```ts
if (/^(Not verified on |Applicable for .+ only)|is not a host of/.test(reason)) return reason;
```

**How to run / check**: open `execution-report-uat-aph/test_execution_report.html`: TC-HOME-001..003 link to
TC-APH-BP-HOME-003..005; Human Action table without TC-HOME-004/005.

### 2026-11-24 14:34: Suspended company Created Date follows the portal (one date)
**Why:** TC-COMP-007 failed on both portals (APH 12:13 "01 Oct 2026", Fassbayar 14:15 "09 Jul 2026") because
Field Registry FR-CMP-S01-018 expects "{created} /{suspended}" for a suspended company. Every suspended company
on both portals shows only the created date. Request (Kai Wen): follow the portal's behaviour. Same on both
portals, so the change is in the common test (not `portals.config.ts`).

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | TC-COMP-007 suspended-company step: Created Date = one date `DD Mon YYYY` (was `{created} /{suspended}`) |

**Sheet:** FR-CMP-S01-018 in both v1.1 workbooks still says "{created} /{suspended}" (not changed here).

**Key code**
```ts
expect.soft(shown.date.replace(/\s+/g, ' '), 'Created Date = created date only "DD Mon YYYY"').toMatch(/\d{2}\s[A-Za-z]{3}\s\d{4}/);   // pattern given by Kai Wen 14:38
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
```
`tsc --noEmit` OK. Expected: TC-COMP-004 / 007 / 008 all pass on both portals.

### 2026-11-24 14:20: Home: 5 test cases (TC-HOME-001..005) on both portals
**Why:** Request: analyse APH rows 19-21 (TC-APH-BP-HOME-003..005) and Fassbayar rows 19-20
(TC-FB-BP-HOME-001..002) with every tab (Field Registry, Screen Index, Test Data) and the Home page of both
portals, then create the test cases. The sheets test different parts of the same screen: APH the header, the
Quicklinks panel and the last login; Fassbayar the Daily Transaction Snapshot (APH's Home has no snapshot: the
chart script is there with empty values). One shared spec runs all 5 on both portals; the snapshot cases are
"Applicable for Fassbayar only".

| File / folder | Change |
|---|---|
| `common/tests/home/home.spec.ts` | New: TC-HOME-001..005 |
| `common/pages/HomePage.ts` | Changed: header, Quicklinks `panels()`, snapshot locators, `snapshotAmounts()` (from the chart's sliceLabels) |
| `portals.config.ts` | Changed: `home` per portal (boxes, links, target headings; `dailySnapshot`) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-HOME-001..003 -> APH rows 19-21, TC-HOME-004..005 -> Fassbayar rows 19-20 |
| `explore/scan/home.scan.ts` | New: read-only scan of Home (results local, `.gitignore`) |
| `common/tests/home/README.md`, `.gitignore` | Changed |

**Key code**
```ts
expect(total, 'Total Amount = Settled + Unsettled (Voided not counted)').toBeCloseTo(a.Settled + a.Unsettled, 2);
expect(r.snap[s], `${s} amount`).toBeCloseTo(r.sums[s], 2);   // vs today's Transaction Summary by status
```

**Results 24 Nov (workbooks off)**
- APH: 001 Fail (header clock does not tick: FR-XCUT-S01-013 says "Live clock"), 002 Pass (18 links), 003 Pass, 004 / 005 not applicable.
- Fassbayar: 001 Fail (same clock), 002 Fail (34 links open the right page, but browser titles: Parent Company
  Summary "All Companies", Add a Parent Company "Add a Company", Remove Company Logo "N/A", Fasstap Summary "All
  Readers", Bill Payment Report "All Transactions"; OQ-FB-08: titles in scope, mismatches are defects), 003 / 004 / 005 Pass.

**How to run / check**: `npx playwright test common/tests/home/home.spec.ts` (read-only)

### 2026-11-24 14:04: Company Summary Status options per portal (Fassbayar has "Disabled")
**Why:** Fassbayar re-run (24 Nov 13:46) failed TC-COMP-007 on the extra Status option "Disabled". Kai Wen
confirmed the Fassbayar portal does have it and updated the Fassbayar sheet (Field Registry FR-CMP-S01-002 =
"Select One / Active / Suspended / Disabled", 14:03). APH stays without it. A portal difference, so it goes in
`portals.config.ts` (no portal branching in the test).

| File / folder | Change |
|---|---|
| `portals.config.ts` | `CompanySummaryRules` new `statuses`; APH `Select One / Active / Suspended`, Fassbayar adds `Disabled` |
| `common/pages/CompanySummaryPage.ts` | Removed `COMPANY_STATUSES` (now per portal) |
| `common/tests/allCompanies/companySummary.spec.ts` | TC-COMP-007 checks `PORTAL_PROFILE.companySummary.statuses` |

**Still open (QA Lead / sheet):** suspended company 112233445566778-HLB shows Created Date "09 Jul 2026" only;
FR-CMP-S01-018 expects "{created} /{suspended}". TC-COMP-007 keeps failing on that one check until decided.

**Key code**
```ts
companySummary: { exportButtons: ['Export SSO List', 'Export to CSV'], statuses: ['Select One', 'Active', 'Suspended', 'Disabled'] },
const statuses = PORTAL_PROFILE.companySummary.statuses;
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
```
`tsc --noEmit` OK. Expected on Fassbayar: TC-COMP-004 / 008 pass; TC-COMP-007 fails only on the Created Date check.

### 2026-11-24 13:15: Report zip: short paths (Windows 260-character limit); in-zip warning only for real zip paths
**Why:** Colleagues could not extract the zip ("tak boleh extract"), and earlier one got APH but not FassBayar.
The zip itself extracts fully with Explorer here, so the cause is the full path length on their PC: files opened
from a Teams chat sit in "...\OneDrive - <company>\Microsoft Teams Chat Files\<zip name>\" (~110 characters)
and the deepest file in the zip was 142 characters, over Windows' 260 limit; FassBayar's paths are a little longer
than APH's, so its files were the ones skipped. Now the package copies each screenshot as
`evidence/<TC-ID>/<NN>.<ext>` and rewrites the references in the report and summary (captions unchanged):
longest path in the zip 85 characters. Also: the "opened inside the zip" warning matched any `\Temp\` folder,
so an extracted copy under Temp was wrongly blocked; it now matches only Windows' in-zip folder `...zip.<n>\`.

| File / folder | Change |
|---|---|
| `scripts/package-reports.js` | Changed: short screenshot names in the package + reference rewrite (report and summary probes) |
| `common/reporters/summaryReport.ts` | Changed: in-zip check `/\.zip(\.\d+)?[\/]/` only |

**Key code**
```js
const short = file.replace(/^(\d+)-.*(\.\w+)$/, '$1$2');   // "04-screen-....jpg" -> "04.jpg"
report = report.split(`evidence/${tc}/${file}`).join(`evidence/${tc}/${short}`);
```

**How to run / check**: `npm run report:summary; npm run report:package`; Explorer "Extract All" of the zip:
1,429 files, 0 missing screenshot references, both "Open full report" buttons open.

### 2026-11-24 12:50: Summary checks each report folder; zip with standard "/" paths
**Why:** A colleague's APH report opened from the summary but FassBayar showed "File not found": the zip
holds both reports (checked), so the FassBayar folder was not next to the summary on that PC (partial extract /
copy). Now:
- the summary loads one screenshot of each report when it opens; if it cannot, that system's button becomes
  "Report folder missing" with a red note saying to extract the whole zip again (instead of a dead link);
- the zip is built with Windows' own `tar.exe` (standard "/" paths); PowerShell 5.1 Compress-Archive wrote "\"
  inside the zip, which some unzip tools turn into flat file names.

| File / folder | Change |
|---|---|
| `common/reporters/summaryReport.ts` | Changed: `probe` (first screenshot from evidence/manifest.json) on each button + check script + `.missing-note` |
| `scripts/package-reports.js` | Changed: zip with `%SystemRoot%\System32\tar.exe -a` (Compress-Archive only as fallback) |

**Key code**
```js
var img = new Image(); img.onerror = function () { /* button -> "Report folder missing" + note */ }; img.src = btn.dataset.probe;
spawnSync(winTar, ['-a', '-c', '-f', zip, '-C', path.dirname(stage), path.basename(stage)]);
```

**How to run / check**: `npm run report:summary; npm run report:package`; extract the zip: both buttons open their
report; delete one execution-report-* folder: its button says "Report folder missing".

### 2026-11-24 12:30: Summary warns when opened inside the zip or as a single file
**Why:** Colleagues got "File not found" / "404" from "Open full report": one opened test_summary.html
INSIDE the zip without extracting (Windows copies only that file to `Temp\...zip.NNN\`), the QA Lead opened the
single HTML file sent earlier (Teams). The links themselves are correct: checked by clicking both buttons from an
extracted zip (both reports open). Now the summary shows a red full-page warning with the steps when it is
opened from a web page or from inside a zip / Temp folder.

| File / folder | Change |
|---|---|
| `common/reporters/summaryReport.ts` | Changed: `#open-warning` overlay + script (detects non-file URL, `.zip...\` or `\Temp\` in the path) |

**Key code**
```js
if (location.protocol !== 'file:') why = 'opened from a web page ...';
else if (/\.zip[^\/]*[\/]/i.test(p) || /[\/]Temp[\/]/i.test(p)) why = 'opened from inside the zip ...';
```

**How to run / check**: `npm run report:summary; npm run report:package`, then open test_summary.html once from the
extracted zip (no warning, both buttons open the reports) and once by double-clicking it inside the zip (warning).
### 2026-11-24 12:18: Company Summary fixes after the first Fassbayar run (labels, results on every page)
**Why:** First run of the Company Summary tests on UAT-Fassbayar (Kai Wen, 24 Nov 12:14-12:15):
TC-COMP-004 pass, TC-COMP-007 fail, TC-COMP-008 fail. Three of the failures were the test, two are real
differences between the portal and the baseline sheet.

| Failure | Cause | Done |
|---|---|---|
| TC-COMP-007 label "Status" read as "Select One", "Date" as "to" | Test: the label is its own element before the field's wrapper; the helper read the styled dropdown box / the "to" text | `labelOf()` now reads the previous sibling of the field's wrapper |
| TC-COMP-008 "SS FP TEST" not found by authoriser | Test: authoriser "Tester" matches 71 companies on 5 pages; only page 1 was read | New `findRow()` looks through every page (page links `...&page=N`); used for the name and authoriser searches |
| TC-COMP-007 Status has an extra option **"Disabled"** | **Portal vs sheet**: Fassbayar shows Select One / Active / Suspended / Disabled; sheet (QA Lead 22 Nov) = same as APH | Kept: finding for the QA Lead |
| TC-COMP-007 suspended company Created Date shows only "09 Jul 2026" (112233445566778-HLB) | **Portal vs sheet**: Field Registry FR-CMP-S01-018 expects "{created} /{suspended}" | Kept: finding for the QA Lead / sheet |

| File / folder | Change |
|---|---|
| `common/pages/CompanySummaryPage.ts` | Changed `labelOf()`; new `findRow(match)` |
| `common/tests/allCompanies/companySummary.spec.ts` | TC-COMP-008 uses `findRow()` for the name and authoriser searches |

**Key code**
```ts
const prev = el.previousElementSibling;   // <div>Status</div> <div>[box] <select name=status></div>
const row = await cs.findRow((r) => isRef(r.businessName));   // every page of the results
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
```
Expected on Fassbayar after the fix: TC-COMP-004 and 008 pass; TC-COMP-007 still fails on the two portal
differences above (Disabled, Created Date) until the QA Lead decides. `tsc --noEmit` OK.

### 2026-11-24 12:12: TC-COMP-007 / 008 check every expected result of CMP-001 / CMP-002
**Why:** Request (Kai Wen): make sure every expected result of baseline CMP-001 / CMP-002 (and every Field
ID they list) is verified. A line-by-line check against the v1.1 sheets found these not checked yet; added
(read-only, same files, same structure):

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | TC-COMP-007: section label "All Companies" (FR-003); labels "Status" / "Date" next to the filters; Date from / to are picker only (read-only, FR-005 / 006); a **Suspended** company shows **Reinstate Company Access** instead of Suspend and its Created Date "{created} /{suspended}" (FR-017 / 018, Status filter only). TC-COMP-008: "{MID}-{HOST}" on the first line and the business name on its own line, checked after **each** of the 3 searches (was: first search only) |
| `common/pages/CompanySummaryPage.ts` | New: `COMPANY_QUICKLINKS_SUSPENDED`, `COMPANY_SECTION`, `COMPANY_FILTER_LABELS`, `labelOf(name)` (text label of a filter field, never the result table's column header), `midCellLines(row)` |

**Still open:** CMP-002 "Authoriser column shows the authoriser name": the Test Data sheet gives only TD-06's
company name, so the test reads the authoriser from the list and checks that the authoriser search returns it.
A real value check needs TD-06's authoriser per portal (to add to `referenceCompanies` in `knownCompanies.ts`).

**Key code**
```ts
export const COMPANY_QUICKLINKS_SUSPENDED = [...COMPANY_QUICKLINKS.slice(0, -1), 'Reinstate Company Access'];
await expect.soft(cs.input('from'), 'Date from: picker only (read-only)').not.toBeEditable();
expect.soft(await cs.labelOf('status'), 'label next to the status field').toMatch(/\bStatus\b/);
await expectMidCellLayout(cs, row, ref.businessName);   // after every search in TC-COMP-008
```

**How to run / check** (not run on UAT yet)
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
```
Checked: `tsc --noEmit` OK; `--list` = 3 Company Summary tests on both portals.

### 2026-11-24 12:00: Pushed to GitHub on branch readers-admin-report-highlights; local scan results ignored
**Why:** Request: push the code to the repo (public). Committed on a new branch (not straight onto `main`);
merge it on GitHub with a pull request. Before the commit every file was checked for passwords, the test
mailbox, personal email and the Windows user name (none found). The read-only scan outputs of the portal
(account names, MIDs) stay local.

| File / folder | Change |
|---|---|
| `.gitignore` | Changed: `/explore/scan/results/readers-*.json`, `/explore/scan/results/readerUpload-*.json`, `__pycache__/` |

**Key code**
```
/explore/scan/results/readers-*.json
/explore/scan/results/readerUpload-*.json
__pycache__/
```

**How to run / check**: `git status` (no scan results, no __pycache__); GitHub: branch `readers-admin-report-highlights` -> Compare & pull request -> Merge.

### 2026-11-24 11:48: Company Summary: page check (TC-COMP-007) and search by MID / name / authoriser (TC-COMP-008)
**Why:** Request (Kai Wen): automate baseline cases **TC-APH-BP-CMP-001** and **TC-APH-BP-CMP-002**
(All Companies > Company Summary, Tier **S**), the same cases as TC-FB-BP-CMP-001 / 002, following the agreed
structure (structure map). Expected content comes from the v1.1 workbooks (Field Registry SCR-CMP-S01, Test
Data TD-06). Both are read-only (search, filter, read the list); nothing is created or changed.

| File / folder | Change |
|---|---|
| `common/tests/allCompanies/companySummary.spec.ts` | Changed: **TC-COMP-007** (CMP-001: search box hint, Status options + default, Date from/to defaults, columns, Quicklink options of an Active company in order + Go, export buttons) and **TC-COMP-008** (CMP-002: search the reference company by part of its name, then by its full MID and its authoriser read from the list). Both `suite: ['smoke']` |
| `common/pages/CompanySummaryPage.ts` | Changed: now extends `AdministratorPage` (reuses its list helpers: columns, dropdown options + screenshot, Quicklink options, buttons, as `ReadersPage` does); its own `search()` kept for TC-COMP-004. New: `COMPANY_SEARCH_HINT`, `COMPANY_STATUSES`, `COMPANY_COLUMNS`, `COMPANY_QUICKLINKS`, `searchHint()`, `firstRowWithStatus()`, `filterSearchButton` |
| `common/testdata/knownCompanies.ts` | Changed: `referenceCompanies` per environment = Test Data **TD-06** (APH "onn parent company", Fassbayar "SS FP TEST"), `referenceCompanyFor()` |
| `portals.config.ts` | Changed: `companySummary.exportButtons` per portal (Fassbayar adds **Export SSO List**, FR-CMP-S01-020) |
| `report-notes/uat-aph/sheet_links.json`, `uat-fassbayar/sheet_links.json` | Changed: TC-COMP-007 -> CMP-001, TC-COMP-008 -> CMP-002 (v1.1 rows) |
| `README.md` | Changed: Company Summary row |

**Known:** Fassbayar's 19 Nov crawl showed an extra Status option **"Disabled"**; the QA Lead (22 Nov) says it
should match APH, so TC-COMP-007 fails on Fassbayar until that is fixed or confirmed (the sheet notes it too).
TC-COMP-004 (sync company, MID only) stays as it was.

**Key code**
```ts
export const COMPANY_STATUSES = ['Select One', 'Active', 'Suspended'];
export const COMPANY_QUICKLINKS = ['View Details', 'View Mobile Users', 'View Readers', 'View Transactions',
  'View Credit Settlements', 'Suspend Company Access'];
// portals.config.ts
companySummary: { exportButtons: ['Export SSO List', 'Export to CSV'] },   // Fassbayar (APH: Export to CSV)
// TC-COMP-008: the sheet names only the company -> find it by part of its name, read MID + authoriser
await cs.search(ref.partialName);  ...  await cs.search(mid);  ...  await cs.search(authoriser);
```

**How to run / check** (not run on UAT yet)
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test common/tests/allCompanies/companySummary.spec.ts
npm run test:aph:smoke     # Smoke now: APH 10, Fassbayar 11
```
Checked: `tsc --noEmit` OK; `--list` shows the 3 Company Summary tests on both portals.

### 2026-11-24 11:25: Report: failed screens highlighted red in the screenshot flow; "starts failing here"
**Why:** Request: keep the screen-by-screen flow, but make it obvious in the report on which screen a test
starts failing, highlighted in red. The red "FAILED HERE" screenshots (taken where each check fails) are now
also marked by the report itself:
- test list: the screenshots link says "❌ fails at #N";
- viewer: a failed screen gets a red bar and a red frame; the first one is badged "⚠ STARTS FAILING HERE",
  the others "❌ FAILED"; a "Go to first failure" button jumps there (the flow still opens at screen 1);
- Notes (and the workbook's Actual Result): "[Starts failing at screenshot N of M]".

| File / folder | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: first failed screenshot per test (notes + gallery flags), viewer styles, badge, "Go to first failure" |

**Key code**
```ts
const firstFail = shots.findIndex((s) => s.caption.startsWith('FAILED'));
notes: `${notes} [Starts failing at screenshot ${firstFail + 1} of ${shots.length}]`
```

**How to run / check**: run any failing test, open the report, click "screenshots (N) ❌ fails at #k", then "Go to first failure".

### 2026-11-24 11:10: TC-RDR-016: each kind of blank remarks tried separately
**Why:** Request: not only spaces; check blank remarks properly so it is clear why the case fails. The
Reinstate form is now submitted with (1) completely empty, (2) only spaces, (3) only a tab + new line; each must
show the remarks error and leave the reader Suspended. Screenshot before / after each Submit; when the portal
wrongly reinstates, it is recorded and the reader is suspended again for the next try.
Result 24 Nov, both portals the same: empty -> "Please enter a short description" (correct); only spaces and
only tab / new line -> no error, "Your request is successful", reader Active (bug).

| File / folder | Change |
|---|---|
| `common/tests/manageReaders/readers.spec.ts` | Changed: RDR-016 loops over 3 kinds of blank remarks |

**Key code**
```ts
for (const b of [{ label: 'completely empty', text: '' }, { label: 'only spaces "   "', text: '   ' }, { label: 'only a tab and a new line', text: '\t\n' }])
```

**How to run / check**: `$env:ADM_ALLOW_UAT_CHANGES='true'; npx playwright test common/tests/manageReaders -g "Reinstate Reader form: field validation"`

### 2026-11-24 10:55: TC-ADM-019: Fassbayar also has no Audit Trail date limit by design
**Why:** Confirmed for Fassbayar too (24 Nov 2026): no Audit Trail date limit is expected, same as APH.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: Fassbayar `administrator.auditRangeLimited: false` |
| `common/tests/administrator/logs.spec.ts` | Changed: comment only (both portals: no limit) |

**Key code**: `auditRangeLimited: false,  // no limit: QA Lead 24 Nov`

**How to run / check**: `$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator/logs.spec.ts -g "date range"`
Result 24 Nov: Fassbayar Pass (1 year = 72,720 records).

### 2026-11-24 10:45: TC-ADM-019: APH has no Audit Trail date limit by design (QA Lead)
**Why:** QA Lead decision (24 Nov 2026): on APH a long Audit Trail date range (1 year, no message) is the
expected behaviour, so TC-ADM-019 must pass there. Now a per-portal setting: APH expects no limit (a 1-year
search lists the records, no error page, no range message, the start date kept); Fassbayar unchanged (a range
beyond the limit must be refused) until the QA Lead decides for it too.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `administrator.auditRangeLimited` (APH false, Fassbayar true) |
| `common/tests/administrator/logs.spec.ts` | Changed: ADM-019 checks per that setting; APH records a finding "no limit, as expected" |

**Key code**
```ts
if (limited) expect(message).not.toBe('');
else { await expect(admin.errorPage).toHaveCount(0); expect(message).toBe(''); expect(records).toBeGreaterThan(0); }
```

**How to run / check** (read-only): `$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/administrator/logs.spec.ts -g "date range"`
Result 24 Nov: APH Pass (1 year = 20,758 records); Fassbayar still Fail (72,717 records, no message).

### 2026-11-24 10:30: Reader upload CSVs as files in common/testdata (RDR_01..08 with placeholders)
**Why:** Request: keep the RDR-004 upload files under test data instead of building them in code. Fixed values
would be used up (a registered serial becomes "existing" next run; a "unknown" MID can start to exist, e.g.
999999999999999 = "Ma Inc" on APH), so the files hold placeholders filled per run, as the sheet's TD-06 / TD-13
"RDR_* with placeholders". Same rows and checks as before: results unchanged (24 Nov, both portals: RDR-003 Pass,
RDR-004 Fail for the same reasons, RDR-005 Human action). RDR_90/91/92 (sheet) not added: their content is not
known (asset zip not available).

| File / folder | Change |
|---|---|
| `common/testdata/RDR_01-valid.csv` .. `RDR_06-duplicate-in-csv.csv`, `RDR_08-reassign.csv` | New: upload files with `{NEW_SERIAL}`, `{WORKING_MID}`, `{PROVIDER}`, ... |
| `common/testdata/RDR_07-not-a-csv.xlsx` | New: fixed non-CSV file |
| `common/testdata/readerCsvFiles.ts` | New: `readerCsv(file, values)` fills the placeholders (error on a missing one), CRLF |
| `common/tests/manageReaders/readers.spec.ts` | Changed: RDR-003 / 004 / 005 upload these files |
| `README.md`, `common/tests/manageReaders/README.md` | Changed: structure / files |

**Key code**
```ts
const sum = await rdr.upload('RDR_03-unknown-mid.csv', readerCsv('RDR_03-unknown-mid.csv', { NEW_SERIAL, UNKNOWN_MID, PROVIDER }));
```

**How to run / check**
```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageReaders -g "Register readers by CSV|row errors|reassigned"
```

### 2026-11-24 10:00: Report screenshots mark the problem: captions, red boxes on error messages, "FAILED HERE" where a check fails
**Why:** Request: in the report it was not always clear from a screenshot where the error / bug is. Now:
1. every step screenshot has a caption bar (which step, e.g. "After Submit (...): went to Review & Confirm");
2. every error / validation message on screen is boxed in red with an "ERROR SHOWN" tag, listed in the caption;
3. the moment a check fails (soft checks too), a screenshot of THAT screen gets a red "FAILED HERE" banner with
   the failed check in plain words (same text as the Notes); a test that stops on a failure gets one more where it
   stopped. These replace Playwright's plain final screenshot in the report.

```mermaid
flowchart LR
  A[step screenshot] -->|caption bar + red boxes| R[report]
  C[check fails] -->|within 0.2 s: screenshot of the same screen + red FAILED HERE banner| R
  E[test stops] -->|remaining failures, error messages boxed| R
```

| File / folder | Change |
|---|---|
| `common/utils/screenMarks.ts` | New: `markedScreenshot()` (DOM marks, used at fixed points), `cssMarks()` / `cssFailMarks()` (screenshot-only CSS, safe while the test acts) |
| `common/utils/explainFailure.ts` | New: plain-words failure text (moved from the reporter), shared by Notes and the FAILED banner |
| `common/pages/BasePage.ts` | Changed: `captureScreen` / `captureStep` take marked screenshots |
| `common/fixtures/base.ts` | Changed: `screenEveryPage` uses CSS marks (skips /console too); new auto fixture `failureScreen` |
| `common/reporters/executionReport.ts` | Changed: uses explainFailure; no plain final screenshot when a FAILED one exists |

**Key code**
```ts
// failureScreen: watch for new failed checks while the test runs
setInterval(() => { if (testInfo.errors.length > seen) /* screenshot with style: cssFailMarks(where, lines) */ }, 200);
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator/bankUsers.spec.ts -g "TC-ADM-022"
# report > TC-ADM-022 screenshots: 08-10 "FAILED - ..." on the Review page with Name / Email empty
```

### 2026-11-24 09:30: TC-ADM-014: Service Provider check only where the field exists (no test-wide skip)
**Why:** Question: is APH TC-ADM-014 failing because APH has no Service Provider field, and can that check be
bypassed when the field does not exist? It was not the cause (the failures are the duplicate wording and the
blank Description reaching Review), but the step used `test.skip()`, which can turn the WHOLE test into
"skipped" and hide its other results. Now: no field (APH) -> note + screenshot, carry on; field (Fassbayar) -> tested.

| File / folder | Change |
|---|---|
| `common/tests/administrator/planCodes.spec.ts` | Changed: ADM-014 "Service Provider required" step: `if (!field) { annotate; screenshot; return }` instead of `test.skip` |

**Key code**
```ts
if (!(await admin.input('serviceProvider').count())) {
  test.info().annotations.push({ type: 'info', description: 'No Service Provider field ... not applicable' });
  return;
}
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/administrator/planCodes.spec.ts -g "IPP plan code validation"
```
Result 24 Nov: both portals still Fail for the same 2 reasons (wording; blank Description accepted), Service Provider not among them.

### 2026-11-23 16:40: Shareable report zip; summary explains why "Open full report" can show 404
**Why:** Business readers got test_summary.html alone; its "Open full report" buttons are relative links to
`execution-report-<env>/test_execution_report.html` (which load screenshots from `evidence/`), so without those
folders they open a 404. The single-file reports (screenshots inside) are 168 / 205 MB: too big to send.
Now every full run also builds ONE zip (summary + both report folders + screenshots) outside the project, and the
summary says how to open it.

| File / folder | Change |
|---|---|
| `scripts/package-reports.js` | New: builds `<Downloads>/Test_Reports_<date>.zip` (REPORT_PACKAGE_DIR overrides) |
| `scripts/run-all.js` | Changed: runs package-reports.js at the end |
| `package.json` | Changed: `npm run report:package` |
| `common/reporters/summaryReport.ts` | Changed: yellow note "Opening the full reports" + button tooltip |

**Key code**
```js
const folders = [...new Set([...html.matchAll(/href="(execution-report-[^/"]+)\//g)].map((m) => m[1]))];
// copy summary + each folder's test_execution_report.html + evidence/, then Compress-Archive
```

**How to run / check**
```powershell
npm run report:package          # -> C:\Users\<you>\Downloads\Test_Reports_<date>.zip ; send the zip, Extract All, open test_summary.html
```

### 2026-11-23 16:00: Sheet links checked: TC-CS-008 linked; every link matches its sheet row
**Why:** Request: the report's sheet links must point to the right test case rows. Checked every test in the
code against `report-notes/<env>/sheet_links.json` and every linked row against column A of the v1.1
workbooks (Test Case Library): all rows match. TC-CS-008 (company view of credit settlements) was not linked:
now linked to STL-002 ("... company view"), like CS-003..005.
Still without a link on purpose (no matching case in that sheet, so no false "Pass" in it): APH TC-ADM-030,
TC-COMP-005, TC-CS-009; Fassbayar TC-COMP-005, TC-CS-009, TC-ADM-016 / 029 (Host Settings: APH only).

| File / folder | Change |
|---|---|
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-CS-008 -> TC-APH-BP-STL-002 (row 208) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-CS-008 -> TC-FB-BP-STL-002 (row 238) |

**Key code**
```json
"TC-CS-008": [{"sheetId": "TC-APH-BP-STL-002", "row": 208}]
```

**How to run / check**: run any test; the report's "All test cases" table shows the sheet ID as a link to its row.

### 2026-11-23 15:55: Report: a screenshot of every page in every module
**Why:** Full run request: every screen must be in the report so each failure can be traced. Administrator and
Manage Readers already shot every screen (page objects); the other modules only had a few screenshots.
Now every page a test lands on gets a step screenshot automatically (JPEG, like the step screenshots).

| File / folder | Change |
|---|---|
| `common/fixtures/base.ts` | Changed: new auto fixture `screenEveryPage` (on each main-frame navigation: wait for load, full-page JPEG, attached as "screen: <page title>"); skips /admin, /reader, login (shot by their page objects) |

**Key code**
```ts
page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) /* load -> screenshot -> attach */ });
```

**How to run / check**
```powershell
$env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; node scripts/run-all.js     # both portals + test_summary.html
$env:STEP_SCREENSHOTS='false'                                                       # turns step screenshots off
```

### 2026-11-23 15:50: TC-RDR-010: valid remarks "sss" check (proves the remarks rule typo)
**Why:** RDR-016 showed remarks of only spaces are accepted. The page's rule is `/([^\\s])/` (double
backslash): it means "a character that is not \ or s" instead of "a non-space character". If so, valid remarks
"sss" must be wrongly rejected. Checked on both portals: "sss" -> "Please enter a short description", not
suspended (screenshots 15 / 16 of TC-RDR-010). Same rule on the Suspend and Reinstate Reader forms.

| File / folder | Change |
|---|---|
| `common/tests/manageReaders/readers.spec.ts` | Changed: RDR-010 step: Suspend with remarks "sss" must be accepted (reinstates the test reader after) |

**Key code**
```ts
await rdr.fillCounted('description', 'sss');
expect.soft(rejected, `valid remarks "sss" rejected with "${message}"`).toBe(false);
```

**How to run / check**
```powershell
$env:ADM_ALLOW_UAT_CHANGES='true'; $env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageReaders -g "remarks limit and counter"
```

### 2026-11-23 15:45: Report: every "Human action required" case is listed in the Human Action table
**Why:** The reader reports showed "No human action required" although RDR-005 / 011 / 014 were skipped as
"Human action required": the report's not-applicable filter dropped them. Rule (user): anything that needs a
person must be in the Human Action table, with what to do. The human-action reader cases now also open and
screenshot the screens the tester will use before they stop.

| File / folder | Change |
|---|---|
| `common/reporters/reportNotes.ts` | Changed: "Human action required" no longer filtered out; handling text for human action, "Changes UAT data" and preview skips |
| `common/tests/manageReaders/readers.spec.ts` | Changed: RDR-005 / 011 / 014 screenshot the related screens (working company readers, Suspended / Active readers) before stopping |

The workbook writer (`tools/workbook-results/update_workbook.py`) is unchanged: HAR cases stay Not Run in the sheet for a tester.

**Key code**
```ts
const NOT_APPLICABLE = /^(Not verified on |Applicable for .+ only)|is not a host of/;   // no "Human action required"
{ match: /Human action required:?\s*(.*)$/i, handling: (m) => `A person must do this: ${m[1]}. Record the result in the workbook (Actual Result).` }
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/manageReaders -g "reassigned|cannot take a payment|take payments again"
# report: Human Action table lists TC-RDR-005, 011, 014
```

### 2026-11-23 15:15: Manage Readers: 16 test cases (TC-RDR-001..016) on both portals
**Why:** Request: analyse APH rows 175-190 (TC-APH-BP-RDR-001..016) and Fassbayar rows 193-208
(TC-FB-BP-RDR-001..016) with every tab (Field Registry, Option Lists, Screen Index, Open Questions and the
**Test Data** sheet, read online for APH because the synced copy was older), explore Manage Readers on both
portals and create the test cases. Both sheets have the same 16 cases; the portals differ only in the
quicklinks (APH 2, Fassbayar 5) and APH's extra Fassbayar-sync buttons on Reader Details.

```mermaid
flowchart LR
  T[TD-07 working company] -->|Register CSV: QARDR + 10 digits| R[own test readers]
  R --> S1[Suspend Lost / Not functioning / Others] --> RE[Reinstate] --> R
  R -->|2 NEW readers| P[Deactivate - Reassignment / Terminate: Permanently Suspended]
```

| File / folder | Change |
|---|---|
| `common/tests/manageReaders/readers.spec.ts` | New: TC-RDR-001..016 |
| `common/pages/ReadersPage.ts` | New: Reader Summary / Details / Status History / Suspend / Reinstate / Register (2-step upload), Export |
| `common/pages/AdministratorPage.ts` | Changed: top menu configurable (`menuPath`, reused by ReadersPage); Quicklink Go waits for the next page |
| `common/fixtures/base.ts` | Changed: `readersPage` fixture |
| `portals.config.ts` | Changed: `readers` rules per portal (quicklinks, details buttons, TD-07 working company, company B) |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Changed: TC-RDR-001..016 -> rows 175-190 / 193-208 |
| `explore/scan/readers.scan.ts`, `explore/scan/readerUpload.scan.ts` | New: read-only exploration; upload probe (never Submits) |
| `common/tests/manageReaders/README.md` | Changed |

**Key code**
```ts
// own test readers only; registered on the TD-07 working company when there are not enough
const [serial] = await testReaders(rdr, 1, 'RDR-008');
await rdr.setStatus('Suspend', serial, 'Lost', 'QA RDR-008 suspend Lost');   // screenshot before + after Submit
const rows = (await rdr.statusHistory()).rows;                               // div "table" in the pop-up
```

**Results 23 Nov (workbooks off), both portals the same: 10 passed, 3 failed, 3 skipped**
- RDR-004: a serial with spaces / `#!` is approved and registered (no "Invalid Serial No."); a .xlsx shows
  "Please select a file to upload" (sheet: "Please upload a valid CSV"). A serial repeated in one CSV: both rows rejected.
- RDR-012: the Reinstate form shows no "Suspended" label (sheet expects one).
- RDR-016: remarks of only spaces are accepted and the reader is reinstated (the page's rule `/([^\\s])/` is double-escaped).
- Skipped: 011 / 014 human action (device + card); 005 waits for "company B" in the Test Data sheet.

**How to run / check**
```powershell
# read-only cases only
npx playwright test common/tests/manageReaders/readers.spec.ts
# all cases (registers / suspends the automation's own test readers)
$env:ADM_ALLOW_UAT_CHANGES='true'; $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/manageReaders/readers.spec.ts
```

### 2026-11-23 14:15: TC-ADM-018: screenshots of every suspend / reinstate / login step
**Why:** To show Fassbayar's defect evidence: after Reinstate the user's status is Active in the list,
but logging in as that user still gives "Your account is suspended". The login in the separate browser
and the Suspend / Reinstate forms had no step screenshots.

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed: `setAccess()` shoots the filled form, the page after Submit and the user's list row; ADM-018 shoots the test user's screen after Login (LOGGED IN / REFUSED) |

**Key code**
```ts
await admin.captureStep(`${action} form for ${user} filled, before Submit`);
await admin.captureStep(`Manage Bank Users: ${user} status after ${action}`);
await login.captureStep(`Log in as ${label} ${user}: ${ok ? 'LOGGED IN' : 'REFUSED'}`);
```

**How to run / check** (changes data: suspends then reinstates the Test Data user)
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:ADM_ALLOW_UAT_CHANGES='true'; $env:REPORT_DIR="$env:TEMP\adm018-FB"
npx playwright test common/tests/administrator/bankUsers.spec.ts -g "Suspended bank user cannot log in"
```

### 2026-11-23 14:10: TC-ADM-022: screenshots of the form before each Submit
**Why:** To show what was submitted when Fassbayar's Edit Bank User Details accepts a blank Name / Email
(the screenshot after Submit only shows the result).

| File / folder | Change |
|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed: ADM-022 `captureStep` after blanking Name / Email and after typing "ab" / "bad@" |

**Key code**
```ts
await admin.clear(['name', 'email']);
await admin.captureStep('Name and Email blanked, before Submit');
```

**How to run / check** (own account; Submit then Back, never confirmed)
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:REPORT_DIR="$env:TEMP\adm022-FB"
npx playwright test common/tests/administrator/bankUsers.spec.ts -g "TC-ADM-022"
```

### 2026-11-23 13:55: Report Notes explain why a test failed or was skipped
**Why:** The Notes column showed only the first line of the error (e.g. "Error: User ID 3 chars accepted"),
which reads as the opposite of what happened and hides the other failed checks. Notes now say, briefly,
what was checked, what was expected and what the portal showed, for EVERY failed check (soft ones too, max 4).
Skips start with "Skipped:" (or "Human action required ..." / "Preview: ...").

| File / folder | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: `explainErrors()` / `explainError()` / `skipNote()` build the Notes text |
| `common/tests/administrator/planCodes.spec.ts` | Changed: ADM-014 duplicate check label "Duplicate plan code message (sheet wording)" |

**Key code** (examples of the new Notes)
```text
Failed: User ID 3 chars accepted - expected no error message, portal showed "Please enter valid User ID"
Failed: Role list (OPT_ROLE_ASSIGN) - portal has extra "Failover Operator"
Failed: 1) Duplicate plan code message (sheet wording) - expected "Duplicate plan code in form", portal showed "Duplicated. Not Available" 2) ...
```
List differences: "portal has extra x" / "portal is missing x"; timeouts: "the page did not show what was expected in time".

**How to run / check**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:ADM_PREVIEW_CHANGES='true'; $env:REPORT_DIR="$env:TEMP\cherlynn-FB"
npx playwright test common/tests/administrator -g "Bank user validation: User ID 3-20|IPP plan code validation|Audit Trail date range limit"
```

### 2026-11-23 13:25: TC-ADM-014: Service Provider "required" check only where a blank choice exists
**Why:** Re-running Fassbayar ADM-003 / 014 / 019 with step screenshots showed that the Fassbayar
Service Provider dropdown has no blank / "Select One" choice: it always starts on the first provider
(Aeon Credit), so it cannot be left empty. The step "Service Provider required" therefore went to
Review & Confirm and failed wrongly (a test fault, not a portal fault). It now records a finding and
moves on when there is no blank choice. A screenshot of the dropdown's choices is added.

| File / folder | Change |
|---|---|
| `common/tests/administrator/planCodes.spec.ts` | Changed: ADM-014 Service Provider step checks for a blank choice first |

**Key code**
```ts
const providers = await admin.options('serviceProvider');
await admin.captureOptions('serviceProvider', 'Service Provider (Add a Plan Code)');
if (!providers.some((o) => o === '' || /select/i.test(o))) { /* finding: always pre-selected */ return; }
```

**How to run / check** (workbook off, separate report; nothing is saved)
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:REPORT_DIR="$env:TEMP\cherlynn-FB"
npx playwright test common/tests/administrator -g "Bank user validation: User ID 3-20|IPP plan code validation|Audit Trail date range limit"
```

### 2026-11-23 13:10: Report: dropdown choices shown in screenshots (Failover Operator)
**Why:** Fassbayar TC-ADM-001 / 002 / 020 fail because the Role dropdown has an extra choice, "Failover Operator",
that the sheet does not list. The screenshots showed the dropdown closed, so the extra choice could not be seen.
The portal hides the real dropdown behind a styled box, so a panel listing every choice is drawn under the box
for the screenshot and removed again. Choices the sheet does not list are marked red "NOT IN SHEET".

| File / folder | Change |
|---|---|
| `common/pages/AdministratorPage.ts` | Changed: new `captureOptions(name, label, expected)` |
| `common/tests/administrator/bankUsers.spec.ts` | Changed: ADM-001 / 020 shoot the Role and Status filters; ADM-002 shoots the Role list (first role only) |

**Key code**
```ts
await admin.captureOptions('role', 'Role (Add a Bank User)', ROLE_ASSIGN);
// panel under the styled box; a choice not in `expected` -> red "<choice> <- NOT IN SHEET"
```

**How to run / check** (workbook off, separate report; ADM-002 in preview so no new users are created)
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:ADM_PREVIEW_CHANGES='true'; $env:REPORT_DIR="$env:TEMP\failover-FB"
npx playwright test common/tests/administrator/bankUsers.spec.ts -g "Manage Bank Users shows|Add a bank user for each|search and filter field validation"
```

### 2026-11-23 11:52: TC-TRX-001 uses today's newest transaction (APH archive hours)

**Why:** TC-TRX-001 failed on APH: the fixed test transaction (18 Nov) is now archived, and APH shows archived
transaction details only 22:00 - 06:00 ("Archive data can only be viewed between 22:00 and 06:00"). Not a portal defect.

| File / folder | Change | What |
|---|---|---|
| `common/pages/TransactionSummaryPage.ts` | Changed | `newestTransactionId()` (first row of the list, which opens on today; APH column "Transaction ID", Fassbayar "Transaction ID (Business Name)"); `openDetails()` returns `'archive'` when the archive-hours message shows |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed | Uses today's newest transaction; status read from the search result; no transaction today -> the known one; archived -> Human action required (time window) |

**Result (23 Nov):** Pass on APH (`11071342231126002477`) and Fassbayar (`0001440411332695515008314`).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@transaction-summary"
```

---

### 2026-11-23 11:40: Report: a screenshot of every Administrator screen and every Submit result

**Why:** Asked that the report shows every screen, so it is clear which screen is OK and where a check fails.

| File / folder | Change | What |
|---|---|---|
| `common/pages/BasePage.ts` | Changed | `captureStep(label)`: full-page JPEG (quality 70) attached like `captureScreen`; off with `STEP_SCREENSHOTS=false` |
| `common/pages/AdministratorPage.ts` | Changed | step screenshot after `openQuicklink`, `quicklinkGo`, `clickButton`, `openPopup`, and after every `submit()` named by its outcome: "went to Review & Confirm", "errors: ...", "no error shown"; `screenName()` |
| `common/reporters/executionReport.ts` | Changed | evidence accepts JPEG (`.jpg`, data URI `image/jpeg`); file names cut to 60 characters |

**Why JPEG:** the APH report already had 176 PNG screenshots (62 MB; single-file report 85 MB). JPEG step shots are about 5x smaller.

Example (APH, ADM-021): `Screen: Add a Bank User` -> `After Submit: errors: Please enter valid User ID` (all blank) ->
`After Submit: went to Review & Confirm` (blank Name = the defect) -> `... went to Review & Confirm` (blank Email).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:REPORT_DIR="$env:TEMP\blank-fields-aph"; npx playwright test common/tests/administrator -g "Add a Bank User: mandatory fields"
```

---

### 2026-11-23 10:38: Administrator test data from the workbooks' Test Data sheets (QA Lead update)

**Why:** The QA Lead filled in the Test Data sheet of both v1.1 workbooks (23 Nov, online). The Administrator tests now
use the users and plan code named there; the automation's own dummy users are only the fallback.

| Purpose | APH (Test Data) | Fassbayar (Test Data) |
|---|---|---|
| Disposable user: edit / suspend / reinstate (ADM-004, 006) | TD-04 `test_email` | TD-01 `hGtkMDzs` |
| Reset Password (ADM-009) | TD-04 `test_email` | not given -> dummy `qaautotest02` |
| Log in while suspended (ADM-018) | TD-02 = `qaautotest01` (QA Lead 10:46: "can use qaautotest01"; set in `portals.config.ts`) | TD-01 `hGtkMDzs` (password needed in `.env`) |
| Test IPP plan code (ADM-013) | TD-11 `789` | TD-05 `789`, Maybank (`MBB`) |

| File / folder | Change | What |
|---|---|---|
| `portals.config.ts` | Changed | `AdministratorRules`: `testBankUser`, `resetUser`, `loginTestUser`, `testPlanCode`, `testPlanProvider` per portal |
| `common/tests/administrator/bankUsers.spec.ts` | Changed | `sheetUser()` (must exist, used as it is), `caseUser()` (sheet user else dummy); ADM-009 reads the email from the pop-up for a sheet user; ADM-018 uses the sheet's login user |
| `common/tests/administrator/planCodes.spec.ts` | Changed | ADM-013 uses the sheet's code + provider; deletes it first if a stopped run left it Active; shared `openActivePlanCode()` / `deletePlanCode()`; the search result has no Service Provider column (the full list has) |

**Sync note:** the full run started 10:2x was STOPPED before it wrote any workbook: the APH workbook on this PC was older
(10:02) than the online file the QA Lead had edited (10:26). Writing would have risked a OneDrive conflict / losing her edit.
Check runs since then: workbook writing off. FB 789 (MBB) left Active by one check run was deleted by the next run.

**Check run (workbook off):** APH ADM-004, 006, 009, 013 Pass; Fassbayar ADM-004, 006, 009, 013 Pass; ADM-018 needs the password.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; $env:ADM_ALLOW_UAT_CHANGES='true'; $env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'
npx playwright test common/tests/administrator -g "Bank User Details and Edit|Suspend Bank User Access with reason|Reset Password pop-up|Suspended bank user cannot log in|Add, edit and delete a test IPP"
```

---

### 2026-11-23 10:04: Team test mailbox: ADM-009 automated, ADM-018 ready (two dummy bank users)

**Why:** QA Lead (Cher Lynn, 23 Nov) gave a team test mailbox for the dummy users' emails and confirmed
`automationaph` must not be suspended. The mailbox address is only in the local `.env` (`ADM_TEST_EMAIL`).

| Dummy user (both portals) | Used by | Email |
|---|---|---|
| `qaautotest01` | ADM-004 edit, ADM-006 suspend / reinstate, ADM-018 log in as it | test mailbox (moved from example.com automatically) |
| `qaautotest02` | ADM-009 Reset Password (a reset forces a new password, so it is kept apart from 01) | test mailbox |

| File / folder | Change | What |
|---|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed | `ensureUser()` (create once / move email to the mailbox), `setAccess()` (suspend / reinstate); ADM-009 automated (pop-up text, Continue, "Email has been sent to ..."); ADM-018 automated: suspend -> log in refused (separate browser) -> reinstate -> log in allowed. Needs the password, else Human action |
| `common/utils/uatChanges.ts` | Changed | `TEST_EMAIL` (ADM_TEST_EMAIL) |
| `portals.config.ts` | Changed | `TEST_BANK_USER_PASSWORD` (<ENV>_TEST_BANK_USER_PASSWORD) |
| `.env.example` | Changed | placeholders for the three settings |

**Done on UAT (23 Nov):** ADM-004 and ADM-009 Pass on both portals; `qaautotest02` reset email sent; one-off: reset email
sent for `qaautotest01` on APH and Fassbayar so its password can be set from the mailbox.

**Human action left:** set `qaautotest01`'s password from the two emails, then fill `UAT_APH_TEST_BANK_USER_PASSWORD` /
`UAT_FASSBAYAR_TEST_BANK_USER_PASSWORD` in `.env` -> ADM-018 runs. ADM-009: check the email arrived. ADM-017 stays manual (device).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:ADM_ALLOW_UAT_CHANGES='true'
npx playwright test common/tests/administrator/bankUsers.spec.ts -g "Bank User Details and Edit|Reset Password pop-up|Suspended bank user cannot log in"
```

---

### 2026-11-23 09:57: Resigned no longer tested (OQ-APH-23); findings shown on passed tests

**Why:** Asked to get failures to pass where possible. Only changes backed by a QA Lead decision were made:
OQ-APH-23 (closed 22 Nov, "remove resign test cases"). The other failures are sheet-vs-portal differences or likely
defects and stay failing until the QA Lead decides or the portal is fixed.

| File / folder | Change | What |
|---|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed | `withoutResigned()`: "Resigned" left out of the Status filter / Suspend reason checks (ADM-001, 005, 020) and noted as a finding |
| `common/reporters/executionReport.ts` | Changed | A passed test with a `finding` annotation gets notes "Finding: ..." |
| `tools/workbook-results/update_workbook.py` | Changed | Actual Result shows a pass's "Finding: ..." note |

**Result (23 Nov):** APH ADM-001, 005, 020 Pass; Fassbayar ADM-005 Pass, ADM-001 / 020 still fail on "Failover Operator".
APH credit settlement tests: all Pass, Actual Result notes the Date filter finding.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test common/tests/administrator/bankUsers.spec.ts -g "Manage Bank Users shows search|Suspend Bank User Access form shows|All Users"
```

---

### 2026-11-23 09:38: Fixes after the first full run with changes on; APH credit settlement Date filter finding

**Why:** The full run with `ADM_ALLOW_UAT_CHANGES=true` showed test bugs, and the credit settlement tests still skipped on APH.

**Finding (APH, possible defect):** Manage Credit Settlements > Date filter returns "No record" for every day searched
(today and 30 days back), although the list without a date has 147 settlements, newest 20 Nov 2026
(e.g. TID 10029595 settled 19 Nov, but TID 10029595 + Date 19 Nov = 0). Fassbayar's Date filter works.

| File / folder | Change | What |
|---|---|---|
| `common/utils/portalDate.ts` | Changed | Node writes September as "Sept"; the portal only reads "Sep" and ignores an unreadable date (shows every settlement). Fixed |
| `common/pages/AdministratorPage.ts` | Changed | `portalDate` "Sep" fix; new `allRowCells()` reads every page of a list (`#pageInfo`, `a[href*="page=N"]`) |
| `common/pages/CreditSettlementPage.ts` | Changed | `searchAllDates()` (date the list cannot read = every settlement) |
| `common/tests/manageCreditSettlements/creditSettlement.spec.ts` | Changed | Look back 7 days, then the full list as test data + a "finding" annotation about the Date filter |
| `common/tests/administrator/planCodes.spec.ts` | Changed | `listedPlanCodes` reads every page (Fassbayar has 52 plan codes, 15 a page; 097 is a REAL Fassbayar plan code) |
| `common/tests/administrator/bankUsers.spec.ts` | Changed | ADM-002: Super Admin must not be offered (hard), role list = sheet (soft: Fassbayar adds Failover Operator); ADM-003: retries a random ID that already exists; ADM-004: checks the new name on Bank User Details (Complete page shows only User ID / Role) |

**How to run / check**
```powershell
$env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; node scripts/run-all.js
```

---

### 2026-11-23 09:17: Skipped tests made runnable: dummy bank user, reusable plan codes, credit settlement look-back

**Why:** Asked that every skipped test either runs or is marked Human action required. Decided to save changes on
UAT without waiting for the QA lead (test environment), and to let ADM-002 create its 5 users on every run.

| Skipped before | Now |
|---|---|
| ADM-002 add bank users | Runs with `ADM_ALLOW_UAT_CHANGES=true`; creates 5 permanent users every run |
| ADM-004 / 006 edit, suspend + reinstate | Use the automation's dummy user `qaautotest01` (created once, reused; `ADM_TEST_BANK_USER` overrides). Left Suspended by a crashed run -> reinstated first |
| ADM-013 plan code | Reuses test codes 097..093 that are not Active (a deleted code can be added again: checked 23 Nov, no save) |
| ADM-015 / 016 | Run (restore themselves) |
| TC-CS-003/004/005/007/008 | No settlement today -> go back a day at a time (up to 30 days) and use the newest day with settlements |
| TC-CS-005 batch in archive (APH 22:00-06:00 only) | Human action required (time window) |
| ADM-009 / 017 / 018 | Stay Human action required (mailbox / device / user's password) |

| File / folder | Change | What |
|---|---|---|
| `common/tests/administrator/bankUsers.spec.ts` | Changed | `DUMMY_USER`, `dummyUserRow()`, `testBankUser()` creates the dummy once; ADM-006 reinstates a left-suspended dummy first |
| `common/tests/administrator/planCodes.spec.ts` | Changed | `listedPlanCodes` joins several rows of one code (a deleted code can be listed again); ADM-013 picks a test code that is not Active, opens the Active row, checks "24 \| Active" and "not Active" after delete |
| `common/tests/manageCreditSettlements/creditSettlement.spec.ts` | Changed | `firstRowOrSkip` looks back `LOOKBACK_DAYS = 30`; CS-008 sets the same day on the company list; CS-005 archive window -> Human action |
| `common/pages/CreditSettlementPage.ts` | Changed | `searchDate(date)` (read-only date field set like the picker, then Search) |
| `common/utils/portalDate.ts` | Changed | `portalDaysAgo(n)` |

**How to run / check**
```powershell
$env:DEMO='false'; $env:ADM_ALLOW_UAT_CHANGES='true'; node scripts/run-all.js     # both portals, workbooks + test_summary.html
```

---

### 2026-11-23 09:10: First real run of the self-undoing Administrator changes; plan code delete is a form

**Why:** Decided to run the data-changing tests that undo themselves (ADM-013, 015, 016) on APH UAT
(`ADM_ALLOW_UAT_CHANGES=true`). Bank user ones (ADM-002, 004, 006) held back: they need a permanent dummy user.

| File / folder | Change | What |
|---|---|---|
| `common/tests/administrator/planCodes.spec.ts` | Changed | TC-ADM-013 delete step: "Delete Plan Code" opens a FORM (Reason Incorrect create / Others, remarks `description`, Submit), not a yes/no pop-up. Now fills it and Submits; preview stops before that Submit |

**What happened on APH UAT (23 Nov 2026)**
- 1st run: ADM-015 (MyDebit 250 -> 251 -> 250) and ADM-016 (host period, restored) passed. ADM-013 added 097, edited it
  (Term 24) and then failed at the delete (form not submitted) -> 097 was left Active.
- Cleanup: 097 deleted by hand-written one-off script (Reason Incorrect create, remarks "QA automation cleanup").
- 2nd run (fixed): all 3 passed; plan code 096 added, edited, deleted.
- Workbook NOT written for these runs (`--reporter=list` replaces the reporter that writes it).

**Note:** deleted plan codes stay on the list (Deleted), so each ADM-013 run uses up one of 097..093; 095, 094, 093 are left.

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; $env:ADM_ALLOW_UAT_CHANGES='true'
npx playwright test common/tests/administrator -g "Edit contactless CVM|Edit Host Downtime|Add, edit and delete a test IPP"   # no --reporter flag, so the workbook is written
```

---

### 2026-11-23 08:42: Preview mode for the data-changing Administrator tests (ADM_PREVIEW_CHANGES)

**Why:** Asked to see the skipped Administrator tests run in the browser. They change UAT data, so a preview walks
through the real screens up to the save point, takes a screenshot, and stops with nothing saved.

| File / folder | Change | What |
|---|---|---|
| `common/utils/uatChanges.ts` | Changed | `UAT_PREVIEW` (ADM_PREVIEW_CHANGES=true and changes not allowed); `requireUatChanges` lets preview through; new `stopBeforeSaving(page, what)` |
| `common/pages/AdministratorPage.ts` | Changed | `confirm()` calls `stopBeforeSaving` first (preview: screenshot of Review & Confirm, test stops) |
| `common/tests/administrator/bankUsers.spec.ts` | Changed | ADM-004 / 006 use `testBankUser()` (ADM_TEST_BANK_USER, or in preview any other active user); ADM-006 stops before the Suspend Submit (it saves at once) |
| `.env.example` | Changed | `ADM_PREVIEW_CHANGES` note |

**Key code**
```ts
export const UAT_PREVIEW = !UAT_CHANGES_ALLOWED && process.env.ADM_PREVIEW_CHANGES === 'true';
export async function stopBeforeSaving(page: BasePage, what: string) {
  if (!UAT_PREVIEW) return;
  await page.captureScreen(`Preview: ${what} (not saved)`);
  test.skip(true, `Preview: stopped before ${what}; nothing saved`);
}
```
A preview ends as **Skipped** on purpose: the save and the check of the saved result are not done.

APH preview (23 Nov 2026): ADM-002, 004, 006, 013, 015, 016 each stopped at their save point; nothing saved.

**How to run / check** (workbook off so preview results are not written)
```powershell
$env:ENV_NAME='UAT-APH'; $env:ADM_PREVIEW_CHANGES='true'; $env:UAT_APH_WORKBOOK='C:\nowhere\off.xlsx'
npx playwright test common/tests/administrator -g "Add a bank user for each|Bank User Details and Edit|Suspend Bank User Access with reason|Add, edit and delete a test IPP|Edit contactless CVM|Edit Host Downtime"
```

---

### 2026-11-23 01:20: Administrator on Fassbayar (FassBayar baseline rows 250-277) + TC-ADM-030

**Why:** Asked to explore the Fassbayar Administrator module, compare it with APH, and automate FassBayar sheet rows 250-277.
The shared Administrator specs now run on both portals. Differences are kept in `portals.config.ts`.

| Screen / rule | APH | Fassbayar |
|---|---|---|
| Quicklinks | 8 | 7 (no Host Settings, `/admin/getHostSettingDetails` is 404) |
| Bank user roles | sheet list | + "Failover Operator" (filter and Add / Edit) |
| Plan code list / form | no Service Provider | + Service Provider (12 hosts) |
| Card brand limit column | Contactless CVM Limit (MYR) | Contactless CVM Limit (RM) |
| Audit Trail actions | 117 | longer list (sheet "60+", count not checked) |
| Sheet cases | ADM-001..029 (rows 220-248) | ADM-001..015, 017..028, 030 (rows 250-277, no Host Settings 016 / 029) |

| File / folder | Change | What |
|---|---|---|
| `portals.config.ts` | Changed | features `bankUsers`, `cardBrandSettings`, `hostSettings` (Fassbayar: no Host Settings); new `administrator` rules (`cardBrandLimitColumn`, `auditActionCount`) |
| `common/tests/administrator/planCodes.spec.ts` | Changed | TC-ADM-030 Edit Plan Code Details validation; Service Provider step only where the field exists; list rows read in full (Fassbayar's extra Service Provider column hid Status, so ADM-014 skipped); the duplicate check picks the existing code's own provider by option value (list shows `HLB`, dropdown text is "Hong Leong Bank") |
| `common/tests/administrator/bankUsers.spec.ts` | Changed | ADM-003 accepted-length checks are soft (Fassbayar rejects a 3-character User ID) |
| `common/pages/AdministratorPage.ts` | Changed | `reviewShown()` waits up to 3 s for the Review slide; `filter()` waits for load and gives Search 45 s (Fassbayar error log is large) |
| `report-notes/uat-fassbayar/sheet_links.json` | Changed | TC-ADM-001..015, 017..028, 030 -> TC-FB-BP-ADM-0NN, rows 250-277 (checked on the synced v1.1 file) |

**Key code**
```ts
// portals.config.ts (Fassbayar)
features: { ..., bankUsers: true, cardBrandSettings: true, hostSettings: false },
administrator: { cardBrandLimitColumn: 'Contactless CVM Limit (RM)', auditActionCount: undefined },
```

**Fassbayar run (written into FassBayar v1.1 rows 250-277, 28 Automation IDs): 13 passed, 8 skipped / Blocked (gated / manual), 7 failed.** Every failure is a difference between the sheet and the portal:
- ADM-001, 020: Role filter has "Failover Operator"; Status filter has "Resigned"
- ADM-003: a 3-character User ID is rejected ("Please enter valid User ID"); the sheet says 3-20
- ADM-005: Suspend Reason has "Resigned" (sheet: Others)
- ADM-019: Audit Trail accepts a 1-year range with no message
- ADM-022: blank Name / Email on Edit Bank User reaches Review
- ADM-014: duplicate plan code message is "Duplicated. Not Available" (sheet: "Duplicate plan code in form"); blank Description reaches Review (same as APH)

**How to run / check**
```powershell
npm run test:fassbayar                                     # all Fassbayar tests; writes FassBayar v1.1 (incl. rows 250-277)
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator   # Administrator only
$env:UAT_FASSBAYAR_WORKBOOK='C:\nowhere\off.xlsx'; $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test common/tests/administrator   # check only, no workbook write
```

---

### 2026-11-23 01:15: New module: Administrator (TC-ADM-001 to 029, APH baseline rows 220-248)

**By:** Derrick. **Why:** automate the ADM cases of `APH_System_Portal_Baseline_Test_Cases_v1.1.xlsx`
(Test Case Library rows 220-248), after exploring APH > Administrator with the automation account.

| File / folder | Change |
|---|---|
| `explore/scan/administrator.scan.ts` | **New**: read-only exploration of Administrator (pages, forms, pop-ups; never confirms) |
| `common/pages/AdministratorPage.ts` | **New**: shared page object (lists, Quicklink + Go, forms Submit / Back, pop-ups, validation without Submit) |
| `common/tests/administrator/bankUsers.spec.ts` | **New**: TC-ADM-001 to 009, 018, 020 to 023 (APH: `features.bankUsers`) |
| `common/tests/administrator/logs.spec.ts` | **New**: TC-ADM-010, 011, 012, 019, 024, 025 (both portals) |
| `common/tests/administrator/planCodes.spec.ts` | **New**: TC-ADM-013, 014, 026 (both portals) |
| `common/tests/administrator/cardBrands.spec.ts` | **New**: TC-ADM-015, 017, 027, 028 (APH: `features.cardBrandSettings`) |
| `common/tests/administrator/hostSettings.spec.ts` | **New**: TC-ADM-016, 029 (APH: `features.hostSettings`) |
| `common/utils/uatChanges.ts` | **New**: `requireUatChanges()` (runs only with `ADM_ALLOW_UAT_CHANGES=true`), `humanAction()` (HAR) |
| `portals.config.ts` | Changed: features `bankUsers`, `cardBrandSettings`, `hostSettings` (APH true, Fassbayar false) |
| `common/fixtures/base.ts` | Changed: `administratorPage` fixture |
| `report-notes/uat-aph/sheet_links.json` | Changed: TC-ADM-0NN -> TC-APH-BP-ADM-0NN (rows 220-248) |
| `tools/workbook-results/update_workbook.py`, `common/reporters/reportNotes.ts` | Changed: HAR skips ("Human action required") keep the workbook row Not Run and are listed once |

| Group | Cases | How |
|---|---|---|
| Automated, read-only | 001, 003, 005, 007, 008, 010, 011, 012, 014, 019, 020-029 | Forms Submitted (validation / Review) and left with Back; Suspend / Reinstate checked with the page's validateInput1() without Submit |
| Change UAT data (off by default) | 002, 004, 006, 013, 015, 016 | Run only with `ADM_ALLOW_UAT_CHANGES=true` (004 / 006 also need `ADM_TEST_BANK_USER`); team to decide |
| Manual (HAR) | 009, 017, 018 | Human Action; workbook stays Not Run |

Pop-ups found (opened and closed, nothing confirmed): Reset Password ("Are you sure you want to reset password?
Yes, an activation email will be sent to {email}", Cancel / Continue), Status History >> (bank user, plan code),
Switch Bank User, System Error Details (View Details).

Portal vs sheet differences (the tests fail on them, soft checks): Status filter has "Resigned" (sheet Active /
Suspended); Suspend Reason has "Resigned" (sheet Others); Audit Trail accepts a 1-year range (sheet: range limit);
blank fields reach Review on Add a Bank User (Name, Email), Edit Bank User (Name, Email), Edit Card Brand (CVM),
Edit Host Setting (period), Add Plan Code (Description); duplicate plan code says "Duplicated. Not Available"
(sheet "Duplicate plan code in form"). Own account: no Suspend, Role not editable.

```mermaid
flowchart LR
  ADM[Administrator] --> BU[Manage Bank Users] --> UD[Bank User Details]
  UD -.pop-up.-> SH[Status History] & RP[Reset Password] & SW[Switch Bank User]
  UD --> ED[Edit] & SU[Suspend] & RE[Reinstate]
  ADM --> EL[System Error Log] -.pop-up.-> EDT[Error Details: Save to File]
  ADM --> AT[Audit Trail: search, export]
  ADM --> PC[IPP Plan codes] --> PD[Details: Edit / Delete / Status History]
  ADM --> CB[Card Brand Settings] --> CE[Edit CVM limit]
  ADM --> HS[Host Settings] --> HE[Edit downtime period]
```

**How to run / check**
```powershell
npx playwright test common/tests/administrator          # APH: 29 tests (Fassbayar: 9)
npx playwright test --grep @administrator
$env:ENV_NAME='UAT-APH'; npx playwright test --config explore/scan/scan.config.ts administrator   # exploration
```

---

### 2026-11-22 23:20: Workbook "Automation ID" column filled from the mapping

**By:** Derrick. **Why:** the v1.1 workbooks have a new column B "Automation ID"; it should show which
automated test(s) cover each case, with the same IDs as the report.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: every case linked in `sheet_links.json` gets all its automated tests in "Automation ID" (e.g. `TC-CS-002, TC-CS-003, TC-CS-004, TC-CS-005`), on every run, even if the tests did not run (the column shows the link, not the result). Skipped when the sheet has no such column |

Written now (no results changed): APH v1.1 11 cases, FassBayar v1.1 12 cases, e.g. APH STL-002 =
`TC-CS-002, TC-CS-003, TC-CS-004, TC-CS-005`, FassBayar TXN-019 = `TC-BILL-001`. Cells of cases that are not
linked are left as they are.

Also today: OneDrive did not upload the 22:43 / 22:45 writes until it was quit and reopened (then it merged
them, no conflict copy). If the sync arrows stay on the files, quit and reopen OneDrive.

**How to run / check**
```powershell
npm run test:all     # results + Automation ID written into the v1.1 workbooks
```

---

### 2026-11-22 23:00: Relinked to the v1.1 baseline workbooks (v1.0 archived)

**By:** Derrick. **Why:** the lead published `APH_System_Portal_Baseline_Test_Cases_v1.1.xlsx` and
`FassBayar_System_Portal_Baseline_Test_Cases_v1.1.xlsx` in Baseline and moved v1.0 to `Baseline/Archive`
(Archive is not used and not touched).

| File / folder | Change |
|---|---|
| `report-notes/uat-aph/sheet_links.json` | v1.1 link, name, column "Test Case ID (APH Baseline v1.1)"; 13 tests linked |
| `report-notes/uat-fassbayar/sheet_links.json` | v1.1 link, name, column "Test Case ID (FassBayar Baseline v1.1)"; 14 tests linked |
| `.env` (local only) | `UAT_APH_WORKBOOK` / `UAT_FASSBAYAR_WORKBOOK` -> the v1.1 files in Baseline (synced, kept on this device) |

| Test | APH v1.1 | FassBayar v1.1 | vs v1.0 |
|---|---|---|---|
| TC-APH-001 | AUTH-002 (3), AUTH-012 (13) | AUTH-002 (3), AUTH-012 (13) | logout case renumbered |
| TC-COMP-001 | CMP-014 (34), CMP-008 (29) | CMP-014 (34), CMP-008 (28) | APH renumbered |
| TC-COMP-002 | CMP-014 (34) | CMP-014 (34) | new on FassBayar (case now checks disabled payment types) |
| TC-COMP-003 | CMP-091 (93) | CMP-091 (106) | APH: the "MID used by another company" case |
| TC-COMP-004 | CMP-002 (23) | CMP-002 (22) | same ID (case widened: also name / authoriser search) |
| TC-TRX-001 | TXN-006 (196) | TXN-006 (220) | one number now (case adds a partial-ID step) |
| TC-BILL-001 | - | TXN-019 (233) | renumbered |
| TC-CS-001 / 002-005 / 007 | STL-001 / 002 / 003 (207-209) | STL-001 / 002 / 003 (237-239) | same IDs |
| TC-CS-006 | XCUT-002 (250) | XCUT-002 (279) | same ID |

Still unmapped: TC-COMP-005, TC-COMP-006-xx, TC-CS-008, TC-CS-009 (no matching case in v1.1).
Checked: every row on the synced v1.1 files (24 links, 0 mismatches); both reports link only to v1.1;
workbook update dry run finds every case. Columns unchanged (Status V, Actual Result W, Tester Y, Execution
Date Z, Build AA; new column B "Automation ID", empty).

Open: v1.1 carries over automation results from v1.0; three no longer match a linked test (APH CMP-026,
APH STL-005, FassBayar STL-005 show "Pass"). Left as they are until the team decides.

**How to run / check**
```powershell
npm run test:all     # writes into the v1.1 workbooks
```

---

### 2026-11-22 22:30: Workbook: skipped tests -> Blocked with the reason; mapping re-checked

**By:** Derrick. **Why:** a skipped test (e.g. no credit settlement today) should show **Blocked** with its
reason in the workbook, and every automated test must be linked to the right test case.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Changed: a **skipped** test makes its case **Blocked**; Actual Result gives the reason, e.g. `TC-CS-003 blocked (not executed) (No credit settlement on UAT-APH for 22 Nov 2026: ...)`. Order: Fail > Blocked > Pass. Skips that only mean "not this portal" are ignored |
| `report-notes/uat-aph/sheet_links.json`, `report-notes/uat-fassbayar/sheet_links.json` | Re-checked against both workbooks (all rows confirmed); changes below |
| `common/pages/TransactionSummaryPage.ts` | Changed: when View Details answers with the portal's "An error has occurred" page, the test fails with that message (was a 60 s timeout) |

Mapping changes:

| Test | APH | FassBayar | Why |
|---|---|---|---|
| TC-COMP-004 Company Summary | + CMP-002 (row 25) | + CMP-002 (row 3) | "Search companies by MID" |
| TC-TRX-001 Transaction Summary | + TXN-007 (row 170) | + TXN-005 (row 153) | search by exact Transaction ID |
| TC-BILL-001 Bill Payment Report | - | + TXN-017 (row 165) | "Bill Payment Report search" |
| TC-CS-009 Schedule Force Settlement | - STL-007 | - STL-006 | those cases expect a schedule to be **saved**; the test only opens step 1 |
| TC-CS-006 Batch No. not found | - STL-004 | | STL-004 is an archived batch, not a missing one |

Still unmapped (no matching case): TC-COMP-005 / 006-xx (card schemes), TC-CS-008 (View all credit settlements),
TC-CS-009, FassBayar TC-COMP-002. The removed links' rows (APH STL-004, STL-007; FassBayar STL-006) were put back
to their state before automation (Not Run) from the first backups.

Written from the 22 Nov 22:25 run: APH 11 cases (STL-002, STL-003 **Blocked**: no settlement today; TXN-007 **Fail**:
APH portal error page on View Details), FassBayar 12 cases (STL-002, STL-003 Blocked; the rest Pass).

Partial links (the test checks the main point, not every step of the case): AUTH-013 / AUTH-010, CMP-013 /
CMP-014 (Retail only), CMP-002 (MID search only), APH TXN-007, APH CMP-020, STL-002, STL-003, XCUT-002,
FassBayar CMP-008. Their Status still follows the test, as agreed.

**How to run / check**
```powershell
npm run test:all     # run output ends with "[workbook] ... Pass / Blocked / Fail" lines
```

---

### 2026-11-22 22:15: Merged Kai Wen's main (Smoke categories); TC-CS-001 on a day with no settlement

**By:** Derrick. **Why:** take Kai Wen's latest `main` (commit 4975bb7, Smoke test category) into Derrick's
repo, following the "TryOut Structure Map" (20 Nov, 5:01 PM: categories are tags in the test, not folders).

| From | Taken |
|---|---|
| Kai Wen (4975bb7) | `testCase({ suite: ['smoke'] })` -> `@smoke`; Smoke = TC-APH-001, TC-COMP-004, TC-TRX-001, TC-CS-001 (+ TC-BILL-001 on Fassbayar); report **Category** column + "Smoke run" label; `npm run test:smoke`, `test:aph:smoke`, `test:fassbayar:smoke` (see his 15:55 entry below) |
| Not taken | His force-added `.env` (logins): his repo is private, this one is public. Applied as one commit without `.env`, not with his history |
| Derrick | Workbook update, Excel links (`executionReport.ts` combined: both kept) |

| File / folder | Change |
|---|---|
| `common/tests/manageCreditSettlements/creditSettlement.spec.ts` | Fixed: TC-CS-001 on a day with **no settlement** (22 Nov, Sunday): the portal shows "No record found. Please try again" instead of the table, so the test checks that instead of the columns |

Checked: `tsc` OK; APH 18 tests (4 Smoke), Fassbayar 21 (5 Smoke). Smoke run: Fassbayar 5 / 5 passed;
APH 3 / 4: **TC-TRX-001 fails: the APH portal shows "An error has occurred" when opening View Details of the
known transaction 10029595181126001164** (twice, 22 Nov ~22:00); Fassbayar passes. Possible APH defect / archive
(after 22:00); to check with QA.

Note: during the first check run the workbook writing was not switched off (in PowerShell `$env:X=''` deletes
the variable, so `.env` was used): APH / FassBayar AUTH-002, AUTH-013 got today's Pass (correct) and STL-001 got
"Fail" from the test problem above; STL-001 was put back to its 20 Nov Pass from the pre-write backup. To switch
workbook writing off for one run, point it at a missing file: `$env:UAT_APH_WORKBOOK='C:\nowhere\off.xlsx'`.

**How to run / check**
```powershell
npm run test:aph:smoke
npm run test:fassbayar:smoke
```

---

### 2026-11-20 17:05: Workbook update no longer leaves a temp file in the synced folder; FassBayar written

**By:** Derrick. **Why:** the first FassBayar write saved through a temp file next to the workbook; OneDrive
uploaded that temp file (`tmp….xlsx` appeared on SharePoint) and did not upload the workbook itself.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | Fixed: saves to the Windows temp folder, then copies over the workbook in one write (no temp file in the synced folder) |

Result: FassBayar workbook re-written at 17:01 from the 16:56 run (21 / 21 passed): 10 cases Pass (rows 9, 15,
20, 103, 111, 166-168, 171, 185); OneDrive uploaded it, SharePoint shows the new version. The leftover temp file
and the APH conflict copy were deleted by hand.

**Key code**
```python
fd, tmp = tempfile.mkstemp(suffix=".xlsx")      # system temp folder, not the synced folder
wb.save(tmp)
shutil.copyfile(tmp, a.workbook)                 # one write -> OneDrive uploads it normally
```

**How to run / check**
```powershell
npm run test:fassbayar     # run output ends with "[workbook] ... Pass" lines
```

---

### 2026-11-20 16:50: First real write into the APH baseline workbook

**By:** Derrick. **Why:** check that the run really updates the shared workbook.

| File / folder | Change |
|---|---|
| `.env` (local only) | `UAT_APH_WORKBOOK`, `UAT_FASSBAYAR_WORKBOOK` = the OneDrive-synced files in `C:\Users\<you>\Soft Space Sdn Bhd\Mobile POS - Baseline\` (SharePoint folder synced; both files set to "Always keep on this device") |
| `tools/workbook-results/update_workbook.py` | Fixed: header names with a line break ("Execution" / "Date") are matched |

Result of `npm run test:aph` (16:46): 18 / 18 passed; 11 APH cases written (Status Pass, Actual Result,
Tester, Execution Date, Build) at exactly the rows of `sheet_links.json`; OneDrive uploaded it to SharePoint.
Kept: all 11 sheets, 222 rows, filters, data validation; dropped only Excel's calculation cache / revision
metadata (rebuilt by Excel). Backup: `execution-report-uat-aph/workbook-backups/`.

**Watch out:** the workbook was open for editing in Excel Online during the write, so OneDrive also kept an
identical conflict copy `APH_System_Portal_Baseline_Test_Cases_v1.0-DESKTOP-6GPV6UV.xlsx` in the folder (to be
deleted by hand). Close the workbook in Excel Online / Excel before a run.

---

### 2026-11-20 15:55: Test categories: Smoke (tags + report Category column)

**Applied here 20 Nov 2026 from Kai Wen's TryOut** (same change, same entry; Derrick's newer `executionReport.ts` Excel-link code kept, only the category lines added).

**Why:** the team wants to run a chosen category of tests (Smoke, Regression, Full) and see in the
report which category a run and each test belong to. Agreed on the structure map (section 4b, 20 Nov
3:03 PM): **tags inside the test, not new folders**, so `tests/<module>/` stays as it is and one test can
be in several categories. **Smoke first**; Regression comes later (one more name in `SUITES`).

| File | | What |
|---|---|---|
| `common/utils/testCase.ts` | Changed | New `suite` field (`['smoke']`) -> Playwright tag `@smoke`; `SUITES` lists the categories |
| `common/tests/login/login.spec.ts` | Changed | TC-APH-001 (Login) -> `suite: ['smoke']` |
| `common/tests/allCompanies/companySummary.spec.ts` | Changed | TC-COMP-004 -> Smoke |
| `common/tests/manageTransactions/transactionSummary.spec.ts` | Changed | TC-TRX-001 -> Smoke |
| `common/tests/manageCreditSettlements/creditSettlement.spec.ts` | Changed | TC-CS-001 (list screen) -> Smoke |
| `fassbayar/tests/manageTransactions/billPaymentReport.spec.ts` | Changed | TC-BILL-001 -> Smoke (Fassbayar only) |
| `common/reporters/executionReport.ts` | Changed | Each test's category in the library (`category`); the run's category from the command line (`Smoke run` / `Full run` / `Filtered run (...)`) -> `report_config.json` `run_category` + `scope_label` |
| `tools/report-generator/generate_report.py` + `template/test_execution_report.html.j2` | Changed | "All test cases": new **Category** column + "All categories" filter; Summary title shows the run, e.g. `Summary - 4 test cases ("Smoke run")` |
| `common/reporters/summaryReport.ts` | Changed | Each portal card on `test_summary.html` shows `Run: Smoke run` |
| `scripts/run-all.js`, `package.json` | Changed | `--smoke` option; `npm run test:smoke`, `test:aph:smoke`, `test:fassbayar:smoke` |

Smoke = fast, read-only checks that each main screen works: **APH 4 tests, Fassbayar 5**.
Tests without a category show **"Full only"** (they run only in a Full run). Folders did not change.
The Excel "Test Case ID" link is unchanged (it matches by test ID).

**Key code**
```ts
// common/utils/testCase.ts
export const SUITES = ['smoke'] as const;  // next: 'regression'
...
  return { tag: (meta.suite ?? []).map((s) => `@${s}`), annotation: [ ... ] };

// a test
testCase({ id: 'TC-TRX-001', module: MODULE, priority: 'High', suite: ['smoke'] })
```

**How to run / check**
```powershell
npm run test:aph:smoke          # APH Smoke (4)  -> report says "Smoke run"
npm run test:fassbayar:smoke    # Fassbayar Smoke (5)
npm run test:smoke              # both portals, Smoke
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@smoke"
npm run test:aph                # Full, as before -> "Full run"
$env:ENV_NAME='UAT-APH'; npx playwright test --list --grep "@smoke"   # see which tests, no run
```
Checked without running on UAT: `tsc --noEmit` OK; `--list --grep "@smoke"` = 4 (APH) / 5 (Fassbayar);
reports rebuilt from the last run show the Category column. A rebuild (`--list`) keeps the last run's
label. Not run on UAT yet.

---

### 2026-11-20 14:45: Run results written into the APH / FassBayar test case workbooks

**By:** Derrick. **Why:** results should be updated not only in the HTML report but also in the Status
column of each portal's baseline workbook.

| File / folder | Change |
|---|---|
| `tools/workbook-results/update_workbook.py` | **New**: fills Status, Actual Result, Tester, Execution Date, Build of every linked sheet case (Defect ID untouched) |
| `common/reporters/executionReport.ts` | Changed: after a real run (not a rebuild) calls it when the portal's workbook path is set |
| `playwright.config.ts` | Changed: `workbookPath` from `<ENV>_WORKBOOK` in `.env`, `envName`, `BUILD_LABEL` |
| `.env.example`, `README.md` | Changed: how to set it up |

```mermaid
flowchart LR
  RUN[test run] --> RES["execution-report-&lt;env&gt;/data<br/>last_execution_results.json"]
  MAP["report-notes/&lt;env&gt;/sheet_links.json<br/>test -> sheet case"] --> UPD
  RES --> UPD["update_workbook.py"]
  UPD -->|"Status, Actual Result, Tester,<br/>Execution Date, Build"| WB["synced .xlsx<br/>(OneDrive)"] -->|sync| SP[(SharePoint workbook)]
  UPD -.-> BK["execution-report-&lt;env&gt;/workbook-backups/"]
```

Rules: a case linked to several tests is **Fail** if any failed, **Blocked** if any was blocked by the
environment, else **Pass**. Cases whose tests did not run are left as they are. Rows are found by TC ID
(column "TC ID"), so moved rows do not matter. A backup copy is saved before each write; a workbook that is
open in Excel desktop is not changed (message in the run output).

Checked on a sample workbook shaped like the baseline one: 11 APH cases -> Pass from the 20 Nov run; a
failed test -> its case Fail, a blocked one -> Blocked; Defect ID, the Status drop-down, colour rules,
filter, frozen panes and README formulas kept.

Needs: the SharePoint "Baseline" folder synced to the PC (OneDrive "Sync"), `pip install openpyxl`, and in `.env`:
```
UAT_APH_WORKBOOK=C:\...\APH_System_Portal_Baseline_Test_Cases_v1.0.xlsx
UAT_FASSBAYAR_WORKBOOK=C:\...\FassBayar_System_Portal_Baseline_Test_Cases_v1.0.xlsx
```

**How to run / check**
```powershell
npm run test:aph      # run output ends with "[workbook] ... Pass" lines
```

---

### 2026-11-20 11:45: Local .env uses the dedicated automation accounts

**By:** Derrick. **Why:** the old accounts are shared with colleagues; a second login with the same account
logs the run out (one session per user). The automation accounts are used only by test runs.

| File / folder | Change |
|---|---|
| `.env` (local only, never committed) | `UAT_APH_USERNAME=automationaph`, `UAT_FASSBAYAR_USERNAME=automationfb` (+ their passwords) |

Checked: Login test passes on both portals with the new accounts (APH needed a second try: the first click
timed out once, then passed in 6.8 s). Every teammate puts the same accounts in their own `.env`
(passwords are shared privately, not in the repo).

---

### 2026-11-20 11:15: Merged Kai Wen's branch (kaiwen/tryout) into Derrick's repo

**Why:** one codebase for the team, in the agreed structure ("TryOut Structure Map": tests grouped by menu
module, report generator in the project, portal-only screens in the portal folder).

Merged as ONE commit (not with history): Kai Wen's commit contains `.env` with passwords, and this repo is public, so its history is not copied. Derrick's state before the
merge is tagged `before-kaiwen-merge`.

| From | Taken |
|---|---|
| Kai Wen | Tests in `tests/<module>/`; Company Summary (TC-COMP-004), Transaction Summary (TC-TRX-001), Bill Payment Report (Fassbayar, TC-BILL-001); `tools/report-generator/`; `utils/portalDate.ts`; known* test data; card scheme IDs renumbered to TC-COMP-005 / 006-xx |
| Kai Wen (QA-confirmed) | TC-CS-006 passes on the archive-hours message; a pending batch expects "Settle Credit" on both portals (`settleCreditButton: true`) |
| Derrick | Excel test case column + APH / FassBayar baseline mappings, site map + `docs/`, `npm run md`, `.gitignore` additions, CHANGELOG entries |
| Not taken | Kai Wen's committed `.env` (passwords): removed from git, each PC keeps its own |

| File / folder | Resolution |
|---|---|
| `common/tests/*.spec.ts` (old flat location) | Removed: replaced by `common/tests/<module>/` (same content + the changes above) |
| `portals.config.ts`, `common/pages/CreditSettlementPage.ts`, `common/fixtures/base.ts`, `fassbayar/fixtures/pages.ts`, `playwright.config.ts`, `aph|fassbayar/tests/README.md` | Kai Wen's |
| `common/reporters/executionReport.ts`, `report-notes/README.md`, `package.json`, `.gitignore` | Derrick's (newer: Excel column, `npm run md`) |
| `README.md` | Kai Wen's + `npm run md` and `docs/` |
| `CHANGELOG.md` | Both: Kai Wen's history + Derrick's 20 Nov entries (times added) |

Note for QA: Fassbayar pending batch 485 showed **no** Settle Credit on 18 Nov; with the confirmed rule a case
like that now fails TC-CS-007.

**How to run / check**
```powershell
npm run typecheck
npm run test:all
```

---

### 2026-11-20 11:08: Automated tests mapped to the APH and FassBayar baseline test case workbooks

**By:** Derrick.

**Why:** each automated test in the report should link to its test case(s) in the team's baseline workbooks.

| File / folder | Change |
|---|---|
| `report-notes/uat-aph/sheet_links.json` | **New**: 12 of 16 APH tests -> `APH_System_Portal_Baseline_Test_Cases_v1.0.xlsx`, sheet "Test Case Library" |
| `report-notes/uat-fassbayar/sheet_links.json` | **New**: 11 of 18 Fassbayar tests -> `FassBayar_System_Portal_Baseline_Test_Cases_v1.0.xlsx`, sheet "Test Case Library" |

Only exact or reasonable partial matches are linked; the rest show "-":

| Automation ID | APH (TC-APH-BP-...) | FassBayar (TC-FB-BP-...) |
|---|---|---|
| TC-APH-001 Login / logout | AUTH-002, AUTH-013 | AUTH-002, AUTH-010 |
| TC-COMP-001 Add company (GP) | CMP-013, CMP-008 | CMP-014, CMP-008 |
| TC-COMP-002 GP Retail or IPP | CMP-013 | - (no case) |
| TC-COMP-003 Duplicate MID | CMP-020 | CMP-019 |
| TC-COMP-004 / 005 card schemes | - (no per-scheme case; no HSBC case) | - |
| TC-CS-001 list | STL-001 | STL-001 |
| TC-CS-002..005 filters / batch search | STL-002 | STL-002 |
| TC-CS-006 no record | XCUT-002, STL-004 | XCUT-002 |
| TC-CS-007 batch details | STL-003 | STL-003 |
| TC-CS-008 company settlements | - | - |
| TC-CS-009 schedule force settlement | STL-007 | STL-006 |

Gaps in the workbooks (no case to link): GP card scheme list / HSBC schemes, "View all credit settlements".
When a workbook gets new rows, update the `row` numbers (Excel row of the case).

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --list     # rebuilds the report without running
start execution-report-uat-aph	est_execution_report.html
```

---

### 2026-11-20 11:00: Report links each test to its row in the Excel test case sheet (from ecom-automation)

**By:** Derrick.

**Why:** like ecom-automation's report, each test in "All test cases" should show the test case ID(s) of
the Excel test case sheet and open the workbook at that row.

| File / folder | Change |
|---|---|
| `common/reporters/executionReport.ts` | Changed: `linkToSheet()` replaced by ecom's version, made generic (any test ID; column title and workbook name from the mapping) |
| `report-notes/README.md` | Changed: `sheet_links.json` format (new optional `workbookName`, `columnLabel`) |

Before: the sheet ID was a small link under the automation ID. Now (ecom style):

| Automation ID | Test Case ID (SSR-xxx v1.0) | Module | ... |
|---|---|---|---|
| TC-CS-001 | TC-SP-CS-001 ↗ | Credit Settlement | |
| TC-CS-005 | TC-SP-CS-010 ↗<br>TC-SP-CS-011 ↗ | Credit Settlement | |
| TC-CS-002 | - (not in the sheet) | Credit Settlement | |

```mermaid
flowchart LR
  M["report-notes/&lt;env&gt;/sheet_links.json<br/>workbookUrl, sheet, links"] --> R["executionReport.ts<br/>linkToSheet()"]
  R --> T["All test cases:<br/>+ column 'Test Case ID (sheet)'<br/>+ search finds sheet IDs"]
  T -->|click ↗| X["Excel Online<br/>opens at that row"]
```

- No mapping file -> report unchanged (no column). Nothing is mapped yet: the System Portal test case
  workbook link, sheet name and rows are needed.
- Checked with a temporary mapping on the Fassbayar report: column, links (`activeCell='<sheet>'!A<row>`),
  "-" rows and search all work; the temporary mapping was removed.

**Key code**
```ts
.replace('<th>Test Case ID</th>',
  `<th>Automation ID</th><th title="${esc(workbook)}, sheet '${esc(mapping.sheet)}'">${esc(label)}</th>`)
.replace(/data-search="([^\s"]+)/g, (match, id) => ...sheet IDs + id...)        // search
.replace(/(<tr[^>]*data-search=...>\s*)<td class="mono">([^<]+)<\/td>/g, ...)   // + sheet cell
```

**How to run / check**: add `report-notes/uat-fassbayar/sheet_links.json`, then rebuild without running:
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --list
start execution-report-uat-fassbayar	est_execution_report.html
```

---

### 2026-11-20 10:55: Open any Markdown file in the browser (npm run md)

**By:** Derrick.

**Why:** a browser shows a `.md` file as raw text; the module map and changelog should open as a formatted page.

| File / folder | Change |
|---|---|
| `scripts/md-to-html.js` | **New**: writes `<file>.html` next to the `.md` (tables formatted, mermaid diagrams drawn) and opens it |
| `package.json` | Changed: `npm run md` |
| `.gitignore` | Changed: the generated `.html` files stay local |

**How to run / check**
```powershell
npm run md -- docs/portal-module-map.md
npm run md -- CHANGELOG.md
```
The page loads its Markdown / diagram libraries from the internet (CDN).

---

### 2026-11-20 10:50: Site map of both portals: every module, flow and difference

**By:** Derrick.

**Why:** understand every module and flow on APH and Fassbayar, and how they differ, before automating more.
Crawled read-only with the dedicated automation accounts (`automationaph`, `automationfb`).

| File / folder | Change |
|---|---|
| `explore/scan/siteMap.scan.ts` | **New**: read-only crawler (opens pages only; never submits; never opens delete / void / reset / settle / export / download links) |
| `docs/portal-module-map.md` | **New**: module table, flows (mermaid), APH vs Fassbayar differences, automation status |
| `.gitignore` | Changed: crawl output `explore/scan/results/site-map-*.json` stays local (real MIDs / names; repo is public) |

**Result:** APH 49 pages, Fassbayar 56. Same 7 top-menu modules. Fassbayar only: Fasstap, Replace Readers +
report, Bulk Company Upload (Edit), Upload / Remove Company Logo, Bill Payment Report, Export SSO List,
Home dashboard. APH only: Host Settings, Fassbayar Sync History / Retrigger Sync, View Parent.

```mermaid
flowchart LR
  LOGIN[login] --> TOP[top menu: 7 modules] --> QL[quicklinks] --> DET[detail pages]
  DET -.->|recorded, never opened| ACT[delete / void / reset / settle / export / download]
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts siteMap
start docs\portal-module-map.md
```

---

### 2026-11-20 10:41: Shared on GitHub (private repo, branch kaiwen/tryout)

**Why:** to share the TryOut code with the team.

- Repo: **`ss-kaiwen/system-portal-automation`**, **private** (only invited people can see it).
- Branch: **`kaiwen/tryout`** (first and only branch).
- Included on request: **`.env` with the UAT automation logins** (force-added; `.gitignore` still lists `.env`,
  so a teammate's own `.env` edits are not committed by accident), and `explore/scan/results/`.
- Not included (generated, rebuilt by a run): `node_modules/`, `test-results/`, `playwright-report/`,
  `execution-report-*/`, `test_summary.html`, `Test_Execution_Report_*.html`.
- Pre-push check (19/20 Nov): structure rules hold (known: drift #1 `common/fixtures/portal.ts`; `'999999'`
  still in `creditSettlement.spec.ts`; Login / Add Company specs have no tag yet); `tsc --noEmit` OK.

**Keep the repo private**: `.env` holds the UAT passwords. If it is ever made public or shared outside
Softspace, change the automation passwords first.

**How a teammate gets it**
```powershell
git clone -b kaiwen/tryout https://github.com/ss-kaiwen/system-portal-automation.git
cd system-portal-automation; npm install; npx playwright test --list
```

---

### 2026-11-19 17:30: Tests grouped by menu module (tests/&lt;module&gt;/)

**Why:** one flat `common/tests` list gets hard to read as modules are added. Agreed on the structure map
first (versions 11–12), then applied. Only `tests/` is grouped; `pages/`, `fixtures/`, `testdata/` stay flat.
Folder names = the portal's top menu, in camelCase, the same on every portal.

| File / folder | Change |
|---|---|
| `common/tests/login/` | `login.spec.ts` moved here |
| `common/tests/allCompanies/` | `addCompany`, `addCompanyValidation`, `addCompanyCardScheme`, `companySummary` `.spec.ts` moved here |
| `common/tests/manageTransactions/` | `transactionSummary.spec.ts` moved here |
| `common/tests/manageCreditSettlements/` | `creditSettlement.spec.ts` moved here |
| `common/tests/home/`, `manageMobileUsers/`, `manageReaders/`, `administrator/` | **New**, empty (a `README.md` each) |
| `fassbayar/tests/manageTransactions/` | `billPaymentReport.spec.ts` moved here |
| every moved spec | imports one level deeper: `'../x'` -> `'../../x'` (nothing else changed) |
| `aph/tests/README.md`, `fassbayar/tests/README.md`, `common/fixtures/base.ts` (comment), `README.md` | Changed: say `tests/<module>/` and the new import depth; README rule 5 added |

Nothing else changed: same test IDs, titles, tags and `playwright.config.ts` (`testMatch` already covers
sub-folders). Checked: `tsc --noEmit` OK; `--list` APH 18 tests in 7 files, Fassbayar 21 in 8 files (same as before).
Not run on UAT. Backup of the old tests folders: `system-portal-automation(TryOut)-backup-before-tests-by-module`.

Older entries below keep the old paths (e.g. `common/tests/creditSettlement.spec.ts`), as they were at the time.

**How to run / check**
```powershell
npx playwright test common/tests/manageCreditSettlements   # one module (folder)
npx playwright test --grep "@credit-settlement"           # same, by tag
```

---

### 2026-11-19 16:00: TC-CS-006 archive-hours message is an expected result, not a skip

**Why:** searching a Batch No. that does not exist (`999999`) makes the portal look in the archive. In the
daytime it answers *"Archive data can only be viewed between 22:00 and 06:00. Please try again during that
time."* Derrick's test **skipped** on that message (APH, 15:53 run). The QA team confirmed the message is
correct behaviour, so it now counts as a **pass**, on both portals.

| File / folder | Change |
|---|---|
| `common/tests/creditSettlement.spec.ts` | Changed: TC-CS-006 passes on "No record found" **or** the archive-hours message; no `test.skip`; title now ends "... or the archive-hours message" |

Same test ID. Still fails if neither message appears, or if any row is listed. Effects in the report:
TC-CS-006 shows Passed with the step *Archive closed at this hour (expected): "..."* and its screenshot, and
it no longer appears in the Human Action table. (`reportNotes.ts` still has its archive rule; it is simply
not triggered any more, left unchanged.)

**Key code**
```ts
await expect(cs.noRecord.or(cs.archiveClosed), 'No record found or the archive-hours message').toBeVisible();
if (await cs.archiveClosed.isVisible()) {
  await test.step(`Archive closed at this hour (expected): "${message}"`, ...);   // pass
} else {
  await test.step('"No record found" (expected)', ...);                          // pass
}
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "does not exist"
```

---

### 2026-11-19 15:27: Structure map updated (no code change)

**Why:** the team's structure map (claude.ai artifact "TryOut Structure Map", version 8) still showed 18 Nov, 5:16 PM.

Added: the 19 Nov merges from Derrick (card scheme tests TC-COMP-005 / 006-xx, random data, Fassbayar extras,
reportNotes, run scripts), `tools/report-generator`, the project-root files, both transactions Settled, the
Fassbayar existing MID, the Credit Settlement rules per portal, the latest results, and the open TC-CS-007
question (when Settle Credit shows on Fassbayar). No file in this folder changed except this CHANGELOG.

**Version 9 (just before 16:00):** APH full run of 15:47–15:54 added (17 pass, 1 skip, 0 fail). Fixed on the map: TC-COMP-006-xx
is read-only (stops at Review, Confirm never clicked), not "creates a company".

**17:18, version 11 (proposal only):** the folder map shows `common/tests/` and `fassbayar/tests/` grouped by module
(`login/`, `allCompanies/`, `manageTransactions/`, `manageCreditSettlements/`) for review. The real folders were
not moved.

**17:26, version 12 (proposal only):** every portal menu module now has a `tests/` folder on the map, in menu order:
`login/`, `home/`, `allCompanies/`, `manageMobileUsers/`, `manageReaders/`, `manageTransactions/`,
`manageCreditSettlements/`, `administrator/` (dashed = empty). Still not created in the real folder.

---

### 2026-11-19 14:41: Fassbayar pending batch shows "Settle Credit", same as APH (TC-CS-007)

**Why:** TC-CS-007 failed on Fassbayar in the 14:10 run: today's first batch (000009) was **pending** and
showed a **Settle Credit** button, but the Fassbayar rule (from Derrick's code) said Fassbayar has none
(`Expected: 0  Received: 1`). The QA team confirmed Fassbayar behaves like APH: a pending batch offers
Settle Credit. Earlier runs passed only because the first batch was never pending, so the check was skipped.

| File / folder | Change |
|---|---|
| `portals.config.ts` | Changed: `fassbayar.creditSettlement.settleCreditButton` `false` -> `true` |

No test or page code changed. Effects on Fassbayar:
- TC-CS-007 now expects "Settle Credit" on a pending batch (only counted, **never clicked**).
- The report's Human Action table now also lists "Settle Credit on a pending batch (Fassbayar)", as APH does.

**Key code**
```ts
creditSettlement: {
  showsRefundedTotal: true,
  settleCreditButton: true,   // was false
  ...
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep "View Details opens the batch"
```

---

### 2026-11-19 14:25: Fassbayar test transaction is now Settled (TC-TRX-001)

**Why:** the Fassbayar transaction `18052434181126000560` has been credit-settled, so its status changed
from **Approved** to **Settled** on UAT. TC-TRX-001 failed on Fassbayar in the 14:11 run
(`Expected: "Approved"  Received: "Settled"`).

| File / folder | Change |
|---|---|
| `common/testdata/knownTransactions.ts` | Changed: `UAT-FASSBAYAR` status `Approved` -> `Settled` (both portals now expect Settled) |

No test or page code changed: TC-TRX-001 reads the expected status from this file.

**Key code**
```ts
'UAT-FASSBAYAR': { trxId: '18052434181126000560', status: 'Settled', ... }
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep "@transaction-summary"
```

---

### 2026-11-19 11:50: Full Test Execution Report is built again (tools/report-generator)

**Why:** `test_summary.html` showed **"Full report not generated"** for both portals. After a run,
`executionReport.ts` saves the data, then calls `generate_report.py` to build the HTML. The reporter looked
for that script in a folder on one PC (`%USERPROFILE%\skills\02 automation test execution report template
package - legacy\`) that does not exist here, so only data + screenshots were written.

| File / folder | Change |
|---|---|
| `tools/report-generator/` | **New** (from Derrick's first repo version, 18 Nov): `generate_report.py`, `template/test_execution_report.html.j2`, `README.md` |
| `playwright.config.ts` | Changed: `generatorPath` points to `tools/report-generator/generate_report.py` (`REPORT_GENERATOR` still overrides) |
| `README.md` | Changed: `tools/` and `scripts/` in the structure |

Nothing in `common/`, `aph/` or `fassbayar/` changed; the reporters were already Derrick's latest
(`Downloads\reporters` = identical to `common/reporters`).

**Key code** (`playwright.config.ts`)
```ts
generatorPath: process.env.REPORT_GENERATOR ?? `${__dirname}/tools/report-generator/generate_report.py`
```

**Needs:** Python 3 + jinja2 on the PC (`pip install jinja2`).

**Result:** rebuilt from the last runs without testing again: both portals now have
`test_execution_report.html` + a shareable `Test_Execution_Report_2026-11-19.html`, and the summary shows
**"Open full report"** for both.

**How to run / check**
```powershell
npx playwright test --list      # rebuild the report of ENV_NAME from its last run (nothing executed)
start test_summary.html         # "Open full report" button
```

---

### 2026-11-19 10:52: Reporting and skipping from Derrick

**Why:** merge Derrick's commit `99f06a2` (19 Nov 10:23) so the reports explain skips and limits by
themselves, and a test that does not apply to a portal is not shown there at all.
Backup before: `system-portal-automation(TryOut)-backup-before-derrick-reports`.

| File / folder | Change |
|---|---|
| `common/reporters/reportNotes.ts` | **New** (Derrick): builds the **Human Action Required** and **Open Gaps / Limitations** tables on every run |
| `common/reporters/executionReport.ts` | Changed (Derrick): calls `buildNotes()`, writes `data/human_action_items.json` + `data/gaps.json`; both cards always shown ("none" row when empty) |
| `common/reporters/summaryReport.ts` | Changed (Derrick): new `folders` option = which portals the summary shows |
| `common/utils/testCase.ts` | Changed (Derrick): `testCase()` accepts `gaps` and `manual` |
| `playwright.config.ts` | Changed (Derrick): `SUMMARY_ENVS` decides the summary's portals |
| `scripts/run-all.js` | **New** (Derrick): runs portals one after another, one summary at the end |
| `package.json` | Changed (Derrick): `test:aph`, `test:fassbayar`, `test:all` |
| `common/tests/login.spec.ts`, `addCompany.spec.ts`, `addCompanyValidation.spec.ts` | Changed (Derrick): each test declares its gaps |
| `common/tests/creditSettlement.spec.ts` | Changed: Derrick's gaps / manual checks **added**; our tag `@credit-settlement`, module name and `utils/portalDate` kept |
| `common/tests/addCompanyCardScheme.spec.ts` | Changed: Derrick's "test only created on a portal that offers the scheme"; **our IDs kept** (TC-COMP-005, TC-COMP-006-0n) |
| `report-notes/README.md`, `README.md` | Changed: how the cards work; new run commands |
| Not merged | Derrick's `CHANGELOG.md` (his history, his IDs) and `CLAUDE.md`; this file is TryOut's own changelog |

**What goes in each table** (`reportNotes.ts`)

| In the run | Table |
|---|---|
| Skip a person can act on: APH archive only 22:00-06:00, no settlements today, no known MID | Human Action, with what to do |
| Failed because of the environment: server down, session logged out, no login in `.env` | Human Action |
| Any other failure | Gap, status **Open** (gone when the test passes again) |
| `testCase({ manual: [...] })`, e.g. Settle Credit, Schedule Force Settlement | Human Action |
| `testCase({ gaps: [...] })` | Gap, status **Known limitation** |
| Skip "Applicable for <portal> only" / "is not a host of" | Left out (not this portal's scenario) |

**Key code**
```ts
// addCompanyCardScheme.spec.ts: a scheme this portal doesn't offer gets NO test
for (const [i, scheme] of allSchemes.entries()) {
  if (!host?.cardSchemes.includes(scheme)) continue;   // not on this portal: no test at all
  test(`Global Payment with card scheme ${scheme}: ...`,
    testCase({ id: `TC-COMP-006-${String(i + 1).padStart(2, '0')}`, ... }), ...);
}

// a test declares what it does not cover / what needs a person
testCase({ id: 'TC-CS-009', module: MODULE, priority: 'Medium',
  manual: [{ title: '...', reason: '...', handling: '...' }],
  gaps:   [{ description: '...', impact: '...' }] })
```

| Tests listed | APH | Fassbayar |
|---|---|---|
| Before | 20 (HSBC tests skipped) | 21 |
| After | **18** (HSBC tests not created) | **21** |

**How to run / check**
```powershell
npm run test:aph          # summary: APH only
npm run test:fassbayar    # summary: Fassbayar only
npm run test:all          # APH then Fassbayar, summary: both
$env:SUMMARY_ENVS='all'   # summary: every execution-report-* folder
```

---

### 2026-11-19 09:47: Add a Company validations from Derrick

**Why:** take Derrick's Add a Company improvements that fit the structure: more validation, more stable
clicks, realistic data. Backup before: `system-portal-automation(TryOut)-backup-before-derrick-add-company`.

| File / folder | Change |
|---|---|
| `common/tests/addCompanyCardScheme.spec.ts` | **New** (Derrick): TC-COMP-005 GP offers exactly the portal's card schemes; TC-COMP-006-01…04 each scheme accepted at Submit and shown exactly on Review (renumbered from his TC-COMP-004 / 005-xx) |
| `common/pages/AddCompanyFormPage.ts` | Changed (Derrick): retry when Open / Submit clicks are lost; card scheme helpers; hooks `fillPortalCompanyFields` / `verifyPortalReview` |
| `fassbayar/pages/FassbayarAddCompanyFormPage.ts` | Changed (Derrick): fills SST, TIN, bank, MCC, Reference 1-5 and checks them on Review |
| `common/creation/hostCompanyData.ts`, `types.ts` | Changed (Derrick): realistic random data per run; timestamped name / User ID / MID kept |
| `common/creation/randomCompanyData.ts` | **New** (Derrick): pools of form-valid values (all 31 banks and 10 MCC codes exist on Fassbayar) |
| `common/testdata/existingMids.ts` | Changed (Derrick): Fassbayar MID `261118140251604` so TC-COMP-003 runs there |
| `common/reporters/summaryReport.ts` | Changed (Derrick): "applicable for one portal only" listed apart |

**Checked:** TC-COMP-001 passed on both portals after the merge (19 Nov 09:55 APH, 09:56 Fassbayar).

**How to run / check**
```powershell
npx playwright test common/tests/addCompanyCardScheme.spec.ts common/tests/addCompanyValidation.spec.ts   # creates nothing
```

---

### 2026-11-19: APH test transaction is now Settled (TC-TRX-001)

**Why:** the APH transaction `10029595181126001164` changed from **Approved** to **Settled** on UAT
(its batch was settled), so TC-TRX-001 would fail on APH while expecting Approved.

| File / folder | Change |
|---|---|
| `common/testdata/knownTransactions.ts` | Changed: `UAT-APH` status `Approved` -> `Settled` (Fassbayar unchanged at the time; Settled from 14:25) |

No test or page code changed: TC-TRX-001 reads the expected status from this file and checks it in the
search result's **Status** column and as **Payment Status** on Transaction Details.

**Key code**
```ts
'UAT-APH': { trxId: '10029595181126001164', status: 'Settled', ... }
```

**How to run / check**
```powershell
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@transaction-summary"
```

---

### 2026-11-18 17:09: New module: Manage Credit Settlements (from Derrick)

**Why:** add the Manage Credit Settlements module Derrick wrote, adapted to the agreed structure.
Backup before: `system-portal-automation(TryOut)-backup-before-credit-settlement`.

| File / folder | Change |
|---|---|
| `common/pages/CreditSettlementPage.ts` | **New** (Derrick); changed to open from the top menu |
| `common/tests/creditSettlement.spec.ts` | **New** (Derrick): TC-CS-001 … 009, read-only; tag `@credit-settlement` added |
| `common/utils/portalDate.ts` | **New**: `portalToday()` moved here from the page |
| `common/fixtures/base.ts` | Changed: `creditSettlementPage` fixture |
| `portals.config.ts` | Changed: `creditSettlement` rules per portal (batch page differences) |
| `explore/scan/creditSettlement.scan.ts` | **New** (Derrick): read-only scan |

**Checked:** full run 18 Nov 17:32 (Fassbayar) / 17:41 (APH): Credit Settlement passed on both
(TC-CS-006 skipped on APH by design: archive opens 22:00-06:00).

**How to run / check**
```powershell
npx playwright test --grep "@credit-settlement"
```

---

### 2026-11-18 15:19: New Fassbayar-only module: Bill Payment Report

**Why:** Manage Transactions > Bill Payment Report exists only on Fassbayar.

| File / folder | Change |
|---|---|
| `fassbayar/pages/BillPaymentReportPage.ts`, `BillPaymentDetailsPage.ts` | **New** |
| `fassbayar/fixtures/pages.ts` | Changed: the two pages |
| `fassbayar/tests/billPaymentReport.spec.ts` | **New**: TC-BILL-001 search Harris_LH 01 Oct – 01 Nov 2026, view Batch 000060 |
| `common/testdata/knownBillPayments.ts` | **New** |
| `explore/scan/billPaymentReport.scan.ts` | **New**: read-only scan |

**How to run / check**
```powershell
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test --grep "@bill-payment-report"
```

---

### 2026-11-18 15:07: Automation accounts in .env

**Why:** runs use dedicated automation accounts instead of personal logins.

| File / folder | Change |
|---|---|
| `.env` | Changed: `automationaph` (APH), `automationfb` (Fassbayar); `.env` is never shared in the repo |

---

### 2026-11-18 15:01: New module: Transaction Summary

| File / folder | Change |
|---|---|
| `common/pages/TransactionSummaryPage.ts`, `TransactionDetailsPage.ts` | **New** (no locator for Void Payment Now) |
| `common/tests/transactionSummary.spec.ts` | **New**: TC-TRX-001 search trxID, view details, status Approved |
| `common/testdata/knownTransactions.ts` | **New**: one trxID per environment |
| `explore/scan/transactionSummary.scan.ts` | **New** |

```powershell
npx playwright test --grep "@transaction-summary"
```

---

### 2026-11-18 14:25: New module: Company Summary

| File / folder | Change |
|---|---|
| `common/pages/CompanySummaryPage.ts` | **New** |
| `common/tests/companySummary.spec.ts` | **New**: TC-COMP-004 search sync company MID 000452839489382 |
| `common/testdata/knownCompanies.ts` | **New** |

```powershell
npx playwright test --grep "@company-summary"
```

---

### 2026-11-18 afternoon: Old copied pages and specs removed

**Why:** only code written for the agreed structure stays. Backup: `system-portal-automation(TryOut)-before-cleanup.zip`.

| File / folder | Change |
|---|---|
| `aph/pages` (6 old pages), `aph/tests/allCompanies.spec.ts` | Removed |
| `fassbayar/pages` (10 old pages), `fassbayar/tests` (8 specs) | Removed |
| old helpers in `common/creation`, `common/testdata`, `explore/aph`, `explore/fassbayar` | Removed |

---

### 2026-11-18: Structure built: one codebase, two portals

**Why:** the team's decision: one codebase that runs on APH and Fassbayar; `ENV_NAME` picks the portal.

| File / folder | Change |
|---|---|
| `portals.config.ts` | **New**: environments -> portal, hosts and form rules per portal |
| `common/hosts/` | **New**: 12 host profiles |
| `common/pages/AddCompanyFormPage.ts` + `aph/` / `fassbayar/` overrides | **New**: shared Add a Company |
| `common/tests/addCompany.spec.ts`, `addCompanyValidation.spec.ts` | **New**: TC-COMP-001 (creates), 002 GP Retail/IPP, 003 duplicate MID |
| `explore/scan/` | **New**: read-only scans of both portals |
