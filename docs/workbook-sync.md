# How a test run reaches the online baseline Excel

A run writes its results into the **local copy** of the baseline workbook (seconds, our code). **OneDrive** then
uploads that whole file to SharePoint (OneDrive's part: it waits whenever someone has the online workbook open).

- **Workbooks:** the APH and Fassbayar System Portal baselines, sheet **"Test Case Library"**, in the row of each TC ID.
- **Columns written:** Status, Actual Result, Tester, Execution Date, Build, Automation ID.
- **When:** automatically at the end of every run, or by hand with `npm run workbook:sync`.
- **Safety:** a backup of the workbook before every write; the SharePoint document properties are kept.

## One run, step by step

```mermaid
sequenceDiagram
    autonumber
    actor T as Tester
    participant PW as Playwright run
    participant R as Report (executionReport.ts)
    participant WB as workbook.js
    participant U as update_workbook.py
    participant L as Local workbook (OneDrive folder)
    participant OD as OneDrive client
    participant SP as SharePoint (online Excel)
    T->>PW: npx playwright test (ENV_NAME = UAT-APH / UAT-Fassbayar)
    PW->>R: result of every test (pass / fail / skipped + notes)
    R->>R: save data/last_execution_results.json
    R->>WB: resolveWorkbook(env)
    WB-->>R: path from .env, else found in the OneDrive sync folder
    R->>U: --workbook path --mapping sheet_links.json --results
    U->>L: copy to workbook-backups/ (before every write)
    U->>U: test ID -> sheet row (sheet_links.json), Status per case, Actual Result text
    U->>L: save to a temp file, put SharePoint properties back, copy over the workbook
    Note over U,L: Excel has the file open? retry 6 x 10 s, then "NOT written"
    L-->>OD: file changed
    alt nobody editing online
        OD->>SP: upload the whole file
        SP-->>OD: accepted (synced, green tick)
    else online copy changed since our last sync
        SP-->>OD: newer version
        OD->>L: download and merge first, then upload
    else someone has the online sheet open
        SP-->>OD: upload refused
        OD->>OD: "Sync pending", retries until the sheet is free
    end
```

Steps 1 to 9 are our code and finish in seconds. Steps 10 onwards are OneDrive's own and can take minutes to hours
on a busy sheet.

**Status per sheet case:** any linked test failed = Fail; skipped for the environment or blocked = Blocked; otherwise
Pass. Skips that only mean "other portal" / "Not verified on" are left out.

## Where it goes wrong, and the fix

| What you see | Cause | Fix |
|---|---|---|
| "NOT written" after a run | Excel desktop has the workbook open (also a hidden EXCEL.EXE) | Close Excel / end EXCEL.EXE, then `npm run workbook:sync` |
| Rows back to "Not Run" after a sync | Excel AutoSave or a OneDrive merge took the online version | Keep Excel desktop closed; re-sync, or restore the rows from `workbook-backups/` |
| "Sync pending" for a long time | Someone (or another run's Excel Online sync) has the online sheet open | Ask them to close it; it uploads minutes later |
| Upload rejected, "required properties" | Saving dropped the SharePoint properties (fixed 2 Dec 2026) | Already handled: the sync puts them back |
| A result lands in the wrong row | Test IDs renumbered after a merge, old last results | Update the IDs in `last_execution_results.json` before syncing |

## Good habits

1. Look at results in the **browser**, not Excel desktop, while tests run or OneDrive is pending.
2. After a run, check the OneDrive icon: a green tick means the online sheet has your rows.
3. A run with `WORKBOOK_SYNC=false` writes nothing; sync later with `npm run workbook:sync`.
4. Never pick "Keep both" or "Discard local changes" in OneDrive without checking the rows first.

```powershell
npm run workbook:check   # which workbook, last results, what would be written
npm run workbook:sync    # write the last results into the local workbook now
```

## The files involved

| File | Role |
|---|---|
| `common/reporters/executionReport.ts` | Saves the run's results and starts the sync at the end of every run |
| `tools/workbook-results/workbook.js` | Finds this PC's workbook (`.env` path, else the OneDrive sync folder), Python, Excel locks |
| `tools/workbook-results/update_workbook.py` | Maps tests to rows, decides Pass / Fail / Blocked, writes the cells, keeps a backup and the SharePoint properties |
| `report-notes/<env>/sheet_links.json` | Which automated test belongs to which sheet case (and row) |
| `execution-report-<env>/data/last_execution_results.json` | The last run's results: what a manual sync writes |
| `execution-report-<env>/workbook-backups/` | The workbook as it was before each write |
| `scripts/workbook-sync.js` | The `workbook:sync` / `workbook:check` commands |
