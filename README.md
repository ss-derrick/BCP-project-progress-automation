# system-portal-automation

One Playwright + TypeScript codebase for the Softspace **System Portal** on two portals:
**Aeon Payment Hub (APH)** and **Fassbayar**. `ENV_NAME` in `.env` picks the environment;
the environment decides the portal, its hosts and its features (`portals.config.ts`).

Structure report and diagrams: "One Codebase, Two Portals" (team doc).
**What changed, where and why: [CHANGELOG.md](CHANGELOG.md)** (every change is recorded there).

## Structure

```text
system-portal-automation/
├── .env                      # local only: ENV_NAME + each environment's URL, user, password
├── .env.example              # same keys, no secrets (share this one)
├── portals.config.ts         # THE config: environments, portals, hosts + features per portal, run settings
├── playwright.config.ts      # runs common/tests + the current portal's tests; workers 1; report per environment
│
├── common/                   # written once, runs on every portal
│   ├── hosts/                # one profile per host (Service Provider): MID rule, suffix, card schemes, payment types
│   ├── creation/             # hostCompanyData: a new company for one host (NewHostCompany) + data shapes
│   ├── flows/                # login (loginAs, loginAsAdmin)
│   ├── testdata/             # reusable fixed data (existingMids: a MID already taken per environment;
│   │                         #   RDR_01..08 reader upload CSVs with {PLACEHOLDERS} + readerCsvFiles.ts)
│   ├── utils/                # hostValidation, portalDate, random, testCase()
│   ├── pages/                # BasePage, LoginPage, ConsolePage, HomePage, AddCompanyFormPage
│   ├── fixtures/base.ts      # base test: shared pages, blocked-page check, requireFeature()
│   ├── fixtures/portal.ts    # gives shared tests the portal's version of a page (AddCompanyFormPage)
│   ├── tests/                # scenarios that run on BOTH portals, one folder per menu module:
│   │   ├── login/                    auth.spec.ts
│   │   ├── home/                     (empty)
│   │   ├── allCompanies/             addCompany, addCompanyValidation, addCompanyCardScheme, companySummary, companyDetails, editCompany, parentCompany, companyStatusForms
│   │   ├── crossCutting/             listingBehaviour (sheet module XCUT: pagination, page titles, navigation)
│   │   ├── manageMobileUsers/        mobileUsers.spec.ts
│   │   ├── manageReaders/            (empty)
│   │   ├── manageTransactions/       transactionSummary.spec.ts
│   │   ├── manageCreditSettlements/  creditSettlement.spec.ts
│   │   └── administrator/            (empty)
│   └── reporters/            # execution report + summary page
│
├── aph/                      # only what differs on Aeon Payment Hub
│   ├── pages/                # AphAddCompanyFormPage (+ Host Swing Priority), FassbayarSyncHistoryPage
│   ├── fixtures/             # pages.ts: Fassbayar Sync History pop-up
│   ├── tests/allCompanies/   # companySyncHistory.spec.ts
├── fassbayar/                # only what differs on Fassbayar
│   ├── pages/                # FassbayarAddCompanyFormPage (+ DBA, SST, TIN...), Bill Payment pages
│   ├── fixtures/             # pages.ts: Bill Payment Report + Details
│   ├── tests/manageTransactions/  # billPaymentReport.spec.ts
│
├── report-notes/<env>/       # optional gaps + human-action cards per environment
├── scripts/run-all.js        # npm run test:all / test:aph / test:fassbayar
├── scripts/md-to-html.js     # npm run md -- <file.md>: open a Markdown file in the browser
├── docs/                     # portal-module-map.md: every module, flow, APH vs Fassbayar difference; workbook-sync.md: how results reach the online baseline Excel
├── tools/report-generator/   # builds test_execution_report.html (Python 3 + jinja2: pip install jinja2)
├── tools/workbook-results/   # writes run results into the test case workbook (pip install openpyxl; finds the synced copy itself)
└── explore/scan/             # read-only scans comparing a screen on both portals (npm run scan), not part of the suite
```

**Rules**
1. A file goes in `common/` unless it only makes sense on one portal.
2. A portal page never copies a common page; it `extends` it and overrides only what differs.
3. Tests never say `if (portal === ...)`: differences live in portal pages, host profiles or `portals.config.ts`.
4. `common/` never imports from `aph/` or `fassbayar/`; the two portal folders never import each other.
5. Tests are grouped by portal menu module (`tests/<module>/`), same folder names on every portal (since 19 Nov 2026).
6. Test categories are tags, not folders: `testCase({ ..., suite: ['smoke'] })` -> `@smoke` (since 20 Nov 2026). No `suite` = Full only.

## Running

```powershell
npm install
$env:ENV_NAME='UAT-APH';       npx playwright test    # common/tests + aph/tests
$env:ENV_NAME='UAT-Fassbayar'; npx playwright test    # common/tests + fassbayar/tests
$env:DEMO='false'; ...                                # fast, headless (needed for Add a Company runs)
npm run test:all                                      # APH, then Fassbayar -> summary shows BOTH
npm run test:aph                                      # APH only            -> summary shows APH only
npm run test:fassbayar                                # Fassbayar only      -> summary shows Fassbayar only
npm run test:aph:smoke                                # one category: Smoke (test:fassbayar:smoke, test:smoke = both)
$env:ENV_NAME='UAT-APH'; npx playwright test --grep "@smoke"   # same, without the summary script
npm run report:summary                                # rebuild test_summary.html (every portal) without running
npm run md -- docs/portal-module-map.md               # open a Markdown file in the browser (tables + diagrams)
npm run typecheck
```

- One session per user: tests run one at a time (`workers: 1`); don't use the same account in a browser during a run.
- Traces are off (they record the password). One debug run: `$env:TRACE='on'`.
- TC-COMP-001 and TC-COMP-009 (Add a Company) **create real data** on every run, also in a Smoke run (both `@smoke`
  since 24 Nov 2026: baseline CMP-008 / CMP-009 are Tier S). TC-COMP-002/003 stop before Confirm.

## Workbook sync (every PC)

After every real run the results go into the test case workbook (the OneDrive-synced copy of the SharePoint
**Mobile POS - Baseline** library): Automation ID, Status, Actual Result (with the reason of a fail / skip),
Tester, Execution Date, Build. Defect ID and Remarks are never touched.

On a new PC (after `git pull`):
1. OneDrive: open the Baseline library on SharePoint > **Sync** (or **Add shortcut to My files**); wait for the green tick.
2. `python -m pip install openpyxl jinja2`
3. `.env`: copy `.env.example` and fill the logins. **No workbook path needed**: the newest
   `APH_ / FassBayar_System_Portal_Baseline_Test_Cases_v*.xlsx` is found in your own user folder
   (Archive folders are never opened). A path from someone else's PC is ignored with a note.
4. `npm run workbook:check`: shows Python, the workbook this PC uses, an Excel lock, and a dry run.

```powershell
npm run workbook:check            # is this PC ready? (writes nothing)
npm run workbook:sync             # write the LAST results again (both portals), e.g. after closing Excel
npm run workbook:sync -- UAT-APH  # one portal;  add --dry-run to only show what would be written
$env:WORKBOOK_SYNC='true'         # sync THIS run's results when it ends (off by default since 21 Dec 2026)
```

**Two people syncing (self-healing).** OneDrive uploads whole files, not cells: a colleague's upload made from
an older copy can wipe the rows you wrote, even when you test different cases. So every PC keeps a ledger of the
rows it wrote (`.workbook-ledger/<env>.json`, git-ignored) and every sync (end of each run, `npm run workbook:sync`):
- writes again any of your rows that were wiped ("written again (another upload had wiped it)");
- never overwrites a **newer** result (a colleague's later run, or a tester's entry on a later day / the same day):
  "kept as it is (newer result in the workbook)";
- `npm run workbook:sync` uses the same rule, so old results never replace a colleague's newer ones.

If rows look wiped on SharePoint: wait for OneDrive "Up to date", then `npm run workbook:sync` (or just your next run).
**SharePoint properties**: the workbook carries the library's properties (`customXml/`); the sync keeps them (and
restores them from `.workbook-ledger/` if a file lost them). Without them SharePoint rejects the upload: Excel shows
"UPLOAD FAILED: This file has missing or invalid required properties" and OneDrive stays on "sync pending".
**Excel Online sync (optional, recommended when colleagues keep the workbook open)**: with `WORKBOOK_EXCEL_ONLINE=true` and
`UAT_APH_WORKBOOK_URL` / `UAT_FASSBAYAR_WORKBOOK_URL` (the SharePoint links) in `.env`, every sync also writes the rows
it changed into the SharePoint workbook through Excel Online, which merges with other people's open sessions. One row at
a time, only after column A shows that row's TC ID; rows hidden by a filter are skipped and reported. Sign in once:
`npm run workbook:excel-login -- UAT-APH`.
**Keep the workbook closed in the browser (Excel Online) while a sync uploads**: an open Excel Online session keeps
saving its own version, and OneDrive then discards the uploaded file (seen 30 Nov: rows written at 15:46 and 15:52
were replaced by the SharePoint version). Open it again once the file shows OneDrive's green tick.
Close Excel desktop first (an open file is retried for a minute, then reported).

## Hosts

`common/hosts/*.ts` = one profile per Service Provider. `portals.config.ts` lists which hosts each
portal's scenarios cover (`hostsFor()`). Profiles marked `confirmed: false` / `TODO(confirm)` still need
their card schemes and payment types checked on a portal. Host rules shared by every portal live in
`common/utils/hostValidation.ts` (MID length incl. Maybank AMEX = 10 digits, MID suffix, search by plain MID).

## Where things are in the migration

Built 18 Nov 2026. The old page objects and specs copied from `APH-automation` and the Fassbayar team's
suite were removed the same day; only code written for this structure is left. The originals are still in
`APH-automation` and `fasspay-testautomation` for reference.

| Module | Status |
|---|---|
| Login (AUTH) | shared, TC-AUTH-001..017 = sheet AUTH-001..017 on both portals (AUTH-008 = TC-ADM-018); 4 mailbox cases are Human Action |
| Add a Company | shared page + APH / Fassbayar overrides (TC-COMP-001, 002, 003); random realistic data, Fassbayar SST/TIN/bank/MCC/references filled and checked on Review (Derrick, merged 19 Nov 2026). TC-COMP-009: Aeon Credit with 2 MIDs ("Add another MID": Retail + QR / Member Info), checked on Company Details (shared `CompanyDetailsPage`) |
| Add a Company: GP card schemes | shared, Derrick's (TC-COMP-005, TC-COMP-006-01…04; HSBC schemes Fassbayar only) |
| Company Summary | shared (TC-COMP-004 sync company; TC-COMP-007 page check = CMP-001; TC-COMP-008 search by MID / name / authoriser = CMP-002; TC-COMP-016 Status + Created Date filters = CMP-003; TC-COMP-017 no-match search = CMP-004; TC-COMP-018 each Quicklink opens the company's page = CMP-005; TC-COMP-019 Export to CSV (+ Export SSO List on Fassbayar) = CMP-006) |
| Parent edit / status form validation | shared: TC-COMP-517 Edit Parent mandatory = CMP-111; 518 Edit Parent format and length = CMP-112 (Submit only); 519 parent Suspend form = CMP-115 (blank remarks only); 520 parent Reinstate form = CMP-116 (**suspends and reinstates the suspend test parent**, ADM_ALLOW_UAT_CHANGES=true). Same data-driven settings as 514..516; Fassbayar: parent test data to be provided |
| Parent company field validation | shared, Submit only: TC-COMP-514 Parent Company Summary search / filter = CMP-107; TC-COMP-515 Add a Parent Company mandatory fields = CMP-108; TC-COMP-516 field format and length = CMP-109. Data-driven from the local workbook (Field Registry + **Validation Rules**, `common/utils/fieldRegistry.ts`); screens per portal in `companyScreens.parentScreens` |
| Parent Company Details / Edit / Suspend | shared, **changes UAT data** (ADM_ALLOW_UAT_CHANGES=true): TC-COMP-512 Details labels of the TD-09 parents + saves a Business Short Name on the edit test parent = CMP-082; TC-COMP-513 links 2 companies to the suspend test parent, suspends and reinstates it, linked companies stay Active = CMP-083. Data: `knownCompanies.ts` `parentTestData` (APH; Fassbayar to be provided) |
| Add a Parent Company | shared: TC-COMP-510 **creates 2 parent companies** (Master Merchant + HQ Merchant; welcome email = human action) = CMP-080; TC-COMP-511 field rules on Add / Edit Parent, Submit only (never Confirm) = CMP-081. Run together: `-g "Add a Parent Company as\|Parent company field rules"` (076 edits the parent 075 made). Portal differences: `companyScreens.parentEditContact9` |
| Company Details / Edit Company / Parent Company Summary | shared, read-only (Kai Wen, 25 Nov 2026): TC-COMP-010 Company Details labels = CMP-045; TC-COMP-011 Edit form pre-filled, never submitted = CMP-060; TC-COMP-012 Parent Company Summary = CMP-079; TC-COMP-013 empty Add a Company = CMP-031 (in addCompanyValidation). Portal differences: `portals.config.ts` `companyScreens` |
| Add a Company - every host | shared, **creates a company**: TC-COMP-509 one company with 12 MIDs, one per Host Matrix host (Aeon Credit x2, AmBank, Hong Leong, Maybank x2, Global Payment Retail + IPP, UOB, TPA, CIMB, Fasspay QR) = CMP-101 |
| Add a Company - same MID / disabled MID | shared, **creates a company**: TC-COMP-507 same MID number under another provider accepted = CMP-027 (known MID of `existingMids.ts`, next unused provider each run); TC-COMP-508 MID status Disable saved = CMP-028 ("Disabled": portal correct, Kai Wen 2 Dec 2026) |
| Add a Company - MID row rules | shared, Submit only (nothing created): TC-COMP-505 MID length 15 digits / Maybank AMEX 10 = CMP-023; TC-COMP-506 payment type, card scheme, Host Swing Priority (APH) required = CMP-025 ("Invalid payment type": portal correct, Kai Wen 1 Dec 2026) |
| Add a Company - UOB / TPA / CIMB | shared, **creates a company**: TC-COMP-502 UOB Retail = CMP-015; TC-COMP-503 TPA, Pre Auth + Cash Out on one MID, TPA MyDebit = CMP-016; TC-COMP-504 CIMB Retail = CMP-018 (Kai Wen 1 Dec 2026) |
| Add a Company - AmBank / Hong Leong Bank | shared, **creates a company** (Confirm), like TC-COMP-009 / 014 / 015: TC-COMP-500 AmBank Retail + MyDebit = CMP-011; TC-COMP-501 Hong Leong Bank, 2 MIDs: Retail (HLB VISA / HLB MASTERCARD) + Pre Auth with card scheme HLB MyDebit = CMP-012 (Kai Wen 1 Dec 2026) |
| Add a Company field validation | shared, Submit only (never Confirm, nothing created): TC-COMP-042 form vs the workbook's Field Registry = CMP-007 (data-driven, `common/utils/fieldRegistry.ts`, Kai Wen 1 Dec 2026); TC-COMP-013 empty form = CMP-031; TC-COMP-020 duplicate Business Name (TD-06) = CMP-032; TC-COMP-021 length limits max / max+1 = CMP-033; TC-COMP-022 format rules (postcode, city, BRN, contact, email) = CMP-034; TC-COMP-023 Maximum Charged Amount 10..999999999 = CMP-035; TC-COMP-024 content validator (.js) upload = CMP-040 (step 5 needs the TD-15 valid .js in `common/testdata/contentValidator/valid.js`); Fassbayar only: TC-COMP-060 MCC = CMP-036 (creates companies), 043 Reference 1-5 = CMP-037, 044 Rental Per MUID = CMP-038, 045 Remark = CMP-039. Each portal's limits / Test Data: `portals.config.ts` `companyValidation` |
| Reinstate Company Access / Reinstate Authoriser / Edit Mobile App Settings | shared, negative field validation (Kai Wen, 30 Nov 2026): TC-COMP-025 = CMP-104, TC-COMP-026 = CMP-105, TC-COMP-027 = CMP-106 (`companyStatusForms.spec.ts`, pages `ReinstateFormPage`, `MobileAppSettingsPage`). Real Submit with invalid values only; nothing is saved |
| Status & authoriser (Suspend / Reinstate Company Access and Authoriser) | shared (Kai Wen, 30 Nov 2026), `companyStatusForms.spec.ts` tag `@company-status-authoriser`: TC-COMP-029..041 = CMP-066..071, 092..098. Read only: 029, 031, 035, 037, 040, 041 (031 / 035 blank Submit only with ADM_ALLOW_UAT_CHANGES). Changes UAT data (ADM_ALLOW_UAT_CHANGES=true): 030 suspend + reinstate the test company, 038 its authoriser (`knownCompanies.ts` `suspendTestCompanies`, APH test_create_aph). Human action: 032, 033, 034, 036, 039. Smoke (sheet Tier S): 029, 030, 037, 038 |
| Transaction Summary | shared (TC-TRX-001) |
| Bill Payment Report | Fassbayar only (TC-BILL-001) |
| Cross-cutting (sheet XCUT) | shared, read only (Kai Wen, 1 Dec 2026), `common/tests/crossCutting/listingBehaviour.spec.ts` tag `@cross-cutting`: TC-XCUT-001 pagination on every listing, TC-XCUT-003 browser titles, TC-XCUT-004 menu / left panel / Home reach every screen (XCUT-002 = TC-CS-006). Listings and URL-only screens per portal: `portals.config.ts` `crossCutting`. 9 Dec 2026, `securityBrowser.spec.ts`: TC-XCUT-005 Screen Index URLs without a session go to Login (Smoke; lists in `common/testdata/screenIndexUrls.ts`), TC-XCUT-006 `_csrf` on POST forms + session cookie flags (replay / cross-site = human action), TC-XCUT-007 bad files refused on the upload screens (`crossCutting.uploadScreens`; disguised .csv uploads only with `ADM_ALLOW_UAT_CHANGES=true`), TC-XCUT-008 same screens on Chrome and Edge |
| Company Details > Fassbayar Sync Status / Sync History | APH only, AEON BCP SSR-496 (Kai Wen, 30 Nov 2026): TC-COMP-028 = CMP-059, presence only, read-only (`aph/tests/allCompanies/companySyncHistory.spec.ts`, `aph/pages/FassbayarSyncHistoryPage.ts`) |
| Manage Credit Settlements | shared, written by Derrick, merged 18 Nov 2026 (TC-CS-001 … 009, `@credit-settlement`) |
| Manage Mobile Users | shared, written by Derrick, merged 26 Nov 2026 (TC-MU-001..029 = sheet MU-001..029; APH has no MU-009, Fassbayar no 011/020/022). Page `MobileUsersPage`; portal differences: `portals.config.ts` `mobileUsers`. Details: `common/tests/manageMobileUsers/README.md` |
| Company list, company details, Parent Company, bulk upload, logo | not rebuilt yet |

Next module: write it once in `common/pages` (+ a small portal override where the screen differs),
put its scenario in `common/tests/<module>/`, and run it on both portals.
One module only: `npx playwright test common/tests/manageCreditSettlements`.
