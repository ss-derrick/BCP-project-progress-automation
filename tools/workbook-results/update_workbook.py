"""Write automation results into a test case workbook (.xlsx).


After a run, every sheet case linked to automated tests (report-notes/<env>/sheet_links.json)
gets its yellow execution columns filled in the workbook's "Test Case Library" sheet:

    Status          Pass / Fail / Blocked. Several tests on one case: Fail if any failed, Blocked if any
                    was blocked by the environment OR skipped (could not be executed, e.g. no test
                    data today), Pass if all passed
    Actual Result   "Automation 2026-11-20 11:50 MYT (UAT-APH): TC-CS-002 pass, TC-CS-003 pass"
    Tester          "Automation (Playwright)"
    Execution Date  2026-11-20
    Build           --build (default "UAT <date>")
    Automation ID   (if the sheet has this column) every automated test linked to the case,
                    e.g. "TC-CS-002, TC-CS-003", written for every linked case, even if not run

Defect ID is never touched. Rows are found by the TC ID in the "TC ID" column (not by the row
numbers in sheet_links.json), so inserted / moved rows do not matter. Cases whose tests did not
run at all are left as they are; skips that only mean "not this portal" are ignored. A backup copy is saved before the file is changed.

    python update_workbook.py --workbook <file.xlsx> --mapping <sheet_links.json>
        --results <last_execution_results.json> --env UAT-APH [--build "UAT 20 Nov 2026"]
        [--tester "Automation (Playwright)"] [--backup-dir <folder>] [--dry-run]
"""
#Store status, actual result, build, automation id and keeps sharepoint properties

import argparse
import json
import re
import os
import shutil
import sys
import tempfile
import time
from datetime import datetime, timedelta, timezone

from openpyxl import load_workbook # type: ignore

MYT = timezone(timedelta(hours=8))
COLUMNS = ["TC ID", "Status", "Actual Result", "Tester", "Execution Date", "Build"]
RESULT_TEXT = {"pass": "pass", "fail": "FAIL", "blocked-env": "blocked (environment)",
               "skipped": "blocked (not executed)"}
# Skips that only mean "not this portal's scenario" are not results: left out
# ... and HAR cases ("Human action required: ..."): the sheet keeps them Not Run for a tester
NOT_APPLICABLE = re.compile(r"^(Not verified on |Applicable for .+ only|Human action required)|is not a host of")


def case_status(statuses):
    if "fail" in statuses:
        return "Fail"
    if "blocked-env" in statuses or "skipped" in statuses:
        return "Blocked"
    return "Pass"


# ---------- SharePoint document properties (Derrick 30 Nov 2026; back in 2 Dec 2026) ----------
# A workbook in a SharePoint library carries the library's content type + column values in customXml/ parts.
# openpyxl drops them when it saves; SharePoint then rejects every upload of the file ("This file has missing or
# invalid required properties") and OneDrive leaves it on "Sync pending" (APH, 2 Dec 2026). So: take the parts from
# the workbook before writing (or from the last copy seen, cached in .workbook-ledger/, git-ignored) and put them back.
CX_TYPE = "application/vnd.openxmlformats-officedocument.customXmlProperties+xml"
CX_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml"
CX_CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".workbook-ledger")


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
    ap.add_argument("--results", required=True)
    ap.add_argument("--env", required=True)
    ap.add_argument("--build")
    ap.add_argument("--tester", default="Automation (Playwright)")
    ap.add_argument("--backup-dir")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    mapping = json.load(open(a.mapping, encoding="utf-8"))
    results = json.load(open(a.results, encoding="utf-8"))
    sheet_name = mapping.get("sheet", "Test Case Library")
    now = datetime.now(MYT)
    build = a.build or f"UAT {now:%d %b %Y}"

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

    # SharePoint properties of this workbook: from the file itself, else the last copy seen (cache)
    cx_cache = os.path.join(CX_CACHE_DIR, os.path.splitext(os.path.basename(a.workbook))[0] + ".customXml.json")
    custom_xml = read_custom_xml(a.workbook)
    restore = False
    if custom_xml and not a.dry_run:
        os.makedirs(CX_CACHE_DIR, exist_ok=True)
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

    written, not_found = [], []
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
                print(f"[workbook] {case_id} (row {r}): Automation ID = {val}")
    for case_id, tests in sorted(by_case.items()):
        r = rows.get(case_id)
        if r is None:
            not_found.append(case_id)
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
        ran = now
        stamps = [t.get("last_executed") for t in tests if t.get("last_executed")]
        if stamps:
            try:
                ran = max(datetime.fromisoformat(s) for s in stamps).astimezone(MYT)
            except ValueError:
                ran = now
        actual = f"Automation {ran:%Y-%m-%d %H:%M} MYT ({a.env}): " + ", ".join(parts)
        values = {"Status": status, "Actual Result": actual, "Tester": a.tester,
                  "Execution Date": f"{ran:%Y-%m-%d}", "Build": f"UAT {ran:%d %b %Y}" if not a.build else build}
        for col, val in values.items():
            ws.cell(r, cols[col]).value = val
        written.append((case_id, r, status))

    for case_id, r, status in written:
        print(f"[workbook] {case_id} (row {r}): {status}")
    for case_id in not_found:
        print(f"[workbook] {case_id}: not in the workbook (check sheet_links.json)")
    for case_id in sorted(set(ids_by_case) - set(rows)):
        if case_id not in not_found:
            print(f"[workbook] {case_id}: not in the workbook (check sheet_links.json)")
    if not written and not ids_changed and not restore:
        print("[workbook] nothing to write")
        return 0
    if a.dry_run:
        print("[workbook] dry run: file not changed")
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
    print(f"[workbook] updated {len(written)} result(s), {ids_changed} Automation ID(s) in {a.workbook}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
