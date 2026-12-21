"""Write automation results into a test case workbook (.xlsx).

After a run, every sheet case linked to automated tests (report-notes/<env>/sheet_links.json)
gets its yellow execution columns filled in the workbook's "Test Case Library" sheet:

    Status          Pass / Fail / Blocked / N/A. Several tests on one case: Fail if any failed, Blocked if
                    any was blocked by the environment, N/A if any was skipped (could not be executed,
                    e.g. no test data today; Derrick 16 Dec 2026: skipped = N/A), Pass if all passed.
                    An N/A this tool wrote (in its ledger) is replaced by later results; any other N/A is a
                    QA decision and kept
    Actual Result   "Automation 2026-11-20 11:50 MYT (UAT-APH): TC-CS-002 pass, TC-CS-003 pass"
    Tester          "Automation (Playwright)"
    Execution Date  2026-11-20
    Build           --build (default "UAT <date>")
    Automation ID   (if the sheet has this column) every automated test linked to the case,
                    e.g. "TC-CS-002, TC-CS-003", written for every linked case, even if not run

Defect ID and Remarks are never touched. Rows are found by the TC ID in the "TC ID" column (not by the
row numbers in sheet_links.json), so inserted / moved rows do not matter. Cases whose tests did not
run at all are left as they are; skips that only mean "not this portal" are ignored. A backup copy is
saved before the file is changed.

Several people syncing the same OneDrive workbook (30 Nov 2026): OneDrive uploads WHOLE files, so a
colleague's upload made from an older copy can wipe rows another person wrote. Therefore:
  * --ledger <file.json>  remembers every row this PC wrote (values + when the result was run). Each sync
    first RE-APPLIES ledger rows that were wiped (the cell holds an older automation result, Not Run or
    nothing), then writes the new results, in ONE save.
  * A row that holds a NEWER result (an automation stamp after ours, or a tester's entry on a later day)
    is never overwritten; its ledger entry is dropped.
  * --fresh = results of the run that just finished (always written, as before). Without --fresh
    (npm run workbook:sync) results are old: the same "never overwrite newer" rule applies to them, and a
    tester's entry made the same day is kept too.

    python update_workbook.py --workbook <file.xlsx> --mapping <sheet_links.json> --env UAT-APH
        [--results <last_execution_results.json>] [--fresh] [--ledger <file.json>]
        [--build "UAT 20 Nov 2026"] [--tester "Automation (Playwright)"] [--backup-dir <folder>] [--dry-run]
"""
import argparse
import json
import re
import os
import shutil
import sys
import tempfile
import time
from datetime import datetime, timedelta, timezone

from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

MYT = timezone(timedelta(hours=8))
COLUMNS = ["TC ID", "Status", "Actual Result", "Tester", "Execution Date", "Build"]
VALUE_COLUMNS = ["Status", "Actual Result", "Tester", "Execution Date", "Build"]
RESULT_TEXT = {"pass": "pass", "fail": "FAIL", "blocked-env": "blocked (environment)",
               "skipped": "skipped, N/A (not executed)"}
# Skips that only mean "not this portal's scenario" are not results: left out.
# Human-action skips ("Human action required: ...") ARE written: Status Blocked + the reason (30 Nov 2026, Derrick)
# "Not run this time ... SKIP_TESTS" = left out of one run on purpose (17 Dec 2026): not a result either
NOT_APPLICABLE = re.compile(r"^(Not verified on |Applicable for .+ only)|is not a host of|Not run this time: left out of this run with SKIP_TESTS")
# Status values the QA team sets as a decision: never replaced by an automation result (README: N/A, Retired)
QA_DECISIONS = {"N/A", "Retired"}
STAMP = re.compile(r"^\s*Automation (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) MYT")


def case_status(statuses):
    if "fail" in statuses:
        return "Fail"
    if "blocked-env" in statuses:
        return "Blocked"
    if "skipped" in statuses:
        return "N/A"                       # Derrick 16 Dec 2026: anything skipped is N/A
    return "Pass"


def cell_time(actual, exec_date):
    """When the result now in the row was run: (datetime, is_automation). None = no result."""
    m = STAMP.match(str(actual or ""))
    if m:
        return datetime.strptime(m.group(1), "%Y-%m-%d %H:%M").replace(tzinfo=MYT), True
    if exec_date in (None, ""):
        return None, False
    if isinstance(exec_date, datetime):
        day = exec_date
    else:
        try:
            day = datetime.strptime(str(exec_date).strip()[:10], "%Y-%m-%d")
        except ValueError:
            return None, False
    # a tester's entry: only its day is known -> counts as the END of that day
    return day.replace(hour=23, minute=59, tzinfo=MYT), False


def may_write(ours, theirs, fresh):
    """ours / theirs = (datetime | None, is_automation)."""
    t_time, t_auto = theirs
    if t_time is None:
        return True                        # nothing / Not Run: write
    if fresh and not t_auto:
        return True                        # a run that just finished replaces a tester's older entry (as before)
    return ours[0] is not None and ours[0] > t_time if not t_auto else ours[0] is not None and ours[0] >= t_time


# ---------- SharePoint document properties (30 Nov 2026) ----------
# A workbook in a SharePoint library carries the library's content type + column values in customXml/ parts.
# openpyxl drops them when it saves; SharePoint then rejects every upload of the file ("UPLOAD FAILED: This file
# has missing or invalid required properties") and OneDrive leaves it on "sync pending". So: take the parts from
# the workbook before writing (or from the last copy seen, cached next to the ledger) and put them back.
CX_TYPE = "application/vnd.openxmlformats-officedocument.customXmlProperties+xml"
CX_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml"


def read_custom_xml(path):
    """{name: bytes} of the customXml/ parts of an .xlsx ({} when none / unreadable)."""
    import zipfile
    try:
        with zipfile.ZipFile(path) as z:
            return {n: z.read(n) for n in z.namelist() if n.startswith("customXml/")}
    except (OSError, zipfile.BadZipFile):
        return {}


def put_custom_xml(saved, parts):
    """Rewrite the saved .xlsx with the customXml parts, their content types and workbook relationships."""
    import zipfile
    if not parts:
        return
    with zipfile.ZipFile(saved) as z:
        entries = [(i, z.read(i.filename)) for i in z.infolist()]
    names = {i.filename for i, _ in entries}
    items = sorted(n for n in parts if re.match(r"customXml/item\d+\.xml$", n))
    props = sorted(n for n in parts if re.match(r"customXml/itemProps\d+\.xml$", n))
    out = []
    for info, data in entries:
        if info.filename.startswith("customXml/"):
            continue                                   # replaced by the original parts below
        if info.filename == "[Content_Types].xml":
            t = data.decode("utf-8")
            add = "".join(f'<Override PartName="/{p}" ContentType="{CX_TYPE}"/>' for p in props if f'PartName="/{p}"' not in t)
            data = t.replace("</Types>", add + "</Types>").encode("utf-8")
        elif info.filename == "xl/_rels/workbook.xml.rels":
            t = data.decode("utf-8")
            add = "".join(f'<Relationship Id="rIdSpCx{i}" Type="{CX_REL}" Target="../{n}"/>'
                          for i, n in enumerate(items, 1) if f'Target="../{n}"' not in t)
            data = t.replace("</Relationships>", add + "</Relationships>").encode("utf-8")
        out.append((info, data))
    with zipfile.ZipFile(saved, "w", zipfile.ZIP_DEFLATED) as z:
        for info, data in out:
            z.writestr(info, data)
        for n in sorted(parts):
            z.writestr(n, parts[n])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workbook", required=True)
    ap.add_argument("--mapping", required=True)
    ap.add_argument("--results")
    ap.add_argument("--env", required=True)
    ap.add_argument("--build")
    ap.add_argument("--tester", default="Automation (Playwright)")
    ap.add_argument("--backup-dir")
    ap.add_argument("--ledger")
    ap.add_argument("--fresh", action="store_true")
    ap.add_argument("--emit")   # JSON of the rows/cells written (for excel-online-sync.js); Defect ID never included
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    mapping = json.load(open(a.mapping, encoding="utf-8"))
    results = json.load(open(a.results, encoding="utf-8")) if a.results and os.path.exists(a.results) else []
    ledger = {}
    if a.ledger and os.path.exists(a.ledger):
        try:
            ledger = json.load(open(a.ledger, encoding="utf-8")).get("rows", {})
        except (ValueError, OSError):
            ledger = {}
    sheet_name = mapping.get("sheet", "Test Case Library")
    now = datetime.now(MYT)

    # sheet case -> [(automation id, status, notes)] for tests that ran
    by_case = {}
    ran = {r["id"]: r for r in results if r.get("status") in RESULT_TEXT
           and not (r["status"] == "skipped" and NOT_APPLICABLE.search(r.get("notes") or ""))}
    for test_id, links in mapping.get("links", {}).items():
        if test_id not in ran:
            continue
        for link in links:
            by_case.setdefault(link["sheetId"], []).append(ran[test_id])
    # "Automation ID" column: every linked case lists ALL its automated tests (from the mapping,
    # whether or not they ran this time), e.g. "TC-CS-002, TC-CS-003, TC-CS-004, TC-CS-005"
    ids_by_case = {}
    for test_id, links in mapping.get("links", {}).items():
        for link in links:
            ids_by_case.setdefault(link["sheetId"], set()).add(test_id)

    # SharePoint properties of this workbook: from the file itself, else the last copy seen (cache next to the ledger)
    cx_cache = os.path.join(os.path.dirname(os.path.abspath(a.ledger)) if a.ledger else tempfile.gettempdir(),
                            os.path.splitext(os.path.basename(a.workbook))[0] + ".customXml.json")
    custom_xml = read_custom_xml(a.workbook)
    restore = False
    if custom_xml and not a.dry_run:
        os.makedirs(os.path.dirname(cx_cache), exist_ok=True)
        json.dump({n: v.decode("latin-1") for n, v in custom_xml.items()}, open(cx_cache, "w", encoding="utf-8"))
    elif not custom_xml and os.path.exists(cx_cache):
        custom_xml = {n: v.encode("latin-1") for n, v in json.load(open(cx_cache, encoding="utf-8")).items()}
        restore = True
        print("[workbook] SharePoint properties were missing from the file: restored from the last copy seen")

    wb = load_workbook(a.workbook)
    if sheet_name not in wb.sheetnames:
        print(f"[workbook] sheet '{sheet_name}' not found in {a.workbook}", file=sys.stderr)
        return 1
    ws = wb[sheet_name]

    # header row = first row that has "TC ID"
    header_row, cols = None, {}
    for r in range(1, 11):
        # header text with line breaks / double spaces (e.g. "Execution" + line break + "Date") = one name
        names = {" ".join(str(c.value).split()): c.column for c in ws[r] if c.value is not None}
        if "TC ID" in names:
            header_row, cols = r, names
            break
    missing = [c for c in COLUMNS if c not in cols]
    if header_row is None or missing:
        print(f"[workbook] columns not found in '{sheet_name}': {missing or COLUMNS}", file=sys.stderr)
        return 1

    rows = {}
    for r in range(header_row + 1, ws.max_row + 1):
        v = ws.cell(r, cols["TC ID"]).value
        if v:
            rows[str(v).strip()] = r

    def current(r):
        return cell_time(ws.cell(r, cols["Actual Result"]).value, ws.cell(r, cols["Execution Date"]).value)

    def same(r, values):
        return all(str(ws.cell(r, cols[c]).value or "") == str(values[c] or "") for c in VALUE_COLUMNS)

    written, not_found, reapplied, kept = [], [], [], []
    emits = {}
    def emit(case_id, r, values):
        e = emits.setdefault(case_id, {"id": case_id, "row": r, "cells": {}})
        for col, val in values.items():
            e["cells"][get_column_letter(cols[col])] = val
    ids_changed = 0
    if "Automation ID" in cols:
        for case_id, ids in ids_by_case.items():
            r = rows.get(case_id)
            if r is None:
                continue
            val = ", ".join(sorted(ids))
            if ws.cell(r, cols["Automation ID"]).value != val:
                ws.cell(r, cols["Automation ID"]).value = val
                ids_changed += 1
                emit(case_id, r, {"Automation ID": val})
                print(f"[workbook] {case_id} (row {r}): Automation ID = {val}")

    # N/A / Retired set by the QA team (a decision, kept). An N/A this tool wrote itself for a skipped test
    # (its ledger holds Status N/A for the row) is only a result: later results replace it (16 Dec 2026)
    def qa_decision(case_id, r):
        st = str(ws.cell(r, cols["Status"]).value or "").strip()
        if st not in QA_DECISIONS:
            return False
        return not (st == "N/A" and ledger.get(case_id, {}).get("values", {}).get("Status") == "N/A")

    # 1. ledger: rows this PC wrote before that someone's upload wiped -> write them again
    for case_id, entry in sorted(ledger.items()):
        if case_id in by_case:
            continue                       # this run has a newer result for it
        r = rows.get(case_id)
        if r is None:
            continue
        if qa_decision(case_id, r):
            ledger.pop(case_id, None)      # the QA team set N/A / Retired since: leave it
            continue
        values = entry["values"]
        if same(r, values):
            continue
        ours = (datetime.fromisoformat(entry["ran"]), True)
        if may_write(ours, current(r), fresh=False):
            for col, val in values.items():
                ws.cell(r, cols[col]).value = val
            reapplied.append((case_id, r, values["Status"]))
            emit(case_id, r, values)
        else:
            kept.append((case_id, r, "newer result in the workbook"))
            ledger.pop(case_id, None)

    # 2. this run's results
    for case_id, tests in sorted(by_case.items()):
        r = rows.get(case_id)
        if r is None:
            not_found.append(case_id)
            continue
        # a Status the QA team set as a decision (N/A = not applicable here, Retired) is never replaced by a result;
        # only the Automation ID column above is filled (Derrick 8 Dec 2026: APH CMP-084 stays N/A)
        qa_status = str(ws.cell(r, cols["Status"]).value or "").strip()
        if qa_decision(case_id, r):
            kept.append((case_id, r, f"Status {qa_status} is a QA decision"))
            continue
        status = case_status([t["status"] for t in tests])
        parts = []
        for t in tests:
            part = f"{t['id']} {RESULT_TEXT[t['status']]}"
            # failures / skips give their reason; a pass only its "Finding: ..." note (if any)
            if t.get("notes") and (t["status"] != "pass" or t["notes"].startswith("Finding:")):
                part += f" ({t['notes'][:150]})"
            parts.append(part)
        # when the result was really run (results merged from an earlier run keep their own time), else now
        ran_at = now
        stamps = [t.get("last_executed") for t in tests if t.get("last_executed")]
        if stamps:
            try:
                ran_at = max(datetime.fromisoformat(s) for s in stamps).astimezone(MYT)
            except ValueError:
                ran_at = now
        actual = f"Automation {ran_at:%Y-%m-%d %H:%M} MYT ({a.env}): " + ", ".join(parts)
        values = {"Status": status, "Actual Result": actual, "Tester": a.tester,
                  "Execution Date": f"{ran_at:%Y-%m-%d}", "Build": a.build or f"UAT {ran_at:%d %b %Y}"}
        # stamp precision is the minute: compare on whole minutes
        ours = (ran_at.replace(second=0, microsecond=0), True)
        if not same(r, values) and not may_write(ours, current(r), fresh=a.fresh):
            kept.append((case_id, r, "newer result in the workbook"))
            ledger.pop(case_id, None)
            continue
        if not same(r, values):
            for col, val in values.items():
                ws.cell(r, cols[col]).value = val
            written.append((case_id, r, status))
            emit(case_id, r, values)
        ledger[case_id] = {"ran": ours[0].isoformat(), "values": values}

    for case_id, r, status in written:
        print(f"[workbook] {case_id} (row {r}): {status}")
    for case_id, r, status in reapplied:
        print(f"[workbook] {case_id} (row {r}): {status} - written again (another upload had wiped it)")
    for case_id, r, why in kept:
        print(f"[workbook] {case_id} (row {r}): kept as it is ({why})")
    for case_id in not_found:
        print(f"[workbook] {case_id}: not in the workbook (check sheet_links.json)")
    for case_id in sorted(set(ids_by_case) - set(rows)):
        if case_id not in not_found:
            print(f"[workbook] {case_id}: not in the workbook (check sheet_links.json)")

    if a.emit:
        json.dump(sorted(emits.values(), key=lambda e: e["row"]), open(a.emit, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    def save_ledger():
        if a.ledger and not a.dry_run:
            os.makedirs(os.path.dirname(os.path.abspath(a.ledger)), exist_ok=True)
            json.dump({"env": a.env, "workbook": os.path.basename(a.workbook), "rows": ledger},
                      open(a.ledger, "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    if not written and not reapplied and not ids_changed and not restore:
        print("[workbook] nothing to write")
        save_ledger()
        return 0
    if a.dry_run:
        print(f"[workbook] dry run: file not changed ({len(written)} to write, {len(reapplied)} to write again)")
        return 0

    if a.backup_dir:
        os.makedirs(a.backup_dir, exist_ok=True)
        shutil.copy2(a.workbook, os.path.join(a.backup_dir, f"before-{now:%Y%m%d-%H%M%S}-" + os.path.basename(a.workbook)))

    # Save to the SYSTEM temp folder first (never inside the synced folder: OneDrive would upload
    # the temp file), then copy over the workbook in one write. A locked / open file stays intact.
    # Locked (open in Excel desktop, or OneDrive busy uploading): wait and try again, up to ~1 minute
    fd, tmp = tempfile.mkstemp(suffix=".xlsx")
    os.close(fd)
    try:
        wb.save(tmp)
        put_custom_xml(tmp, custom_xml)   # keep the SharePoint properties, or SharePoint rejects the upload
        for attempt in range(1, 7):
            try:
                shutil.copyfile(tmp, a.workbook)
                break
            except PermissionError:
                if attempt == 6:
                    print(f"[workbook] {a.workbook} is open / locked (close it in Excel desktop), results NOT written", file=sys.stderr)
                    return 2
                print(f"[workbook] workbook locked (open in Excel? OneDrive syncing?), retry {attempt}/5 in 10 s ...")
                time.sleep(10)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    save_ledger()
    print(f"[workbook] updated {len(written)} result(s), {len(reapplied)} written again, {ids_changed} Automation ID(s) in {a.workbook}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
