"""Export the sheet's "Type" (UI / Positive / Negative / Security / Boundary / Integration / Audit) of every automated test.

For each Automation ID in report-notes/<env>/sheet_links.json, reads the "Type" column of its linked case(s) in the
workbook's "Test Case Library" sheet (found by TC ID, like export_expected.py) and prints JSON:

    { "TC-AUTH-004": ["Security"], "TC-COMP-021": ["Boundary"], ... }

Read-only: the workbook is opened read-only and never saved. Used by scripts/sheet-types.js.

    python export_types.py --workbook <file.xlsx> --mapping <sheet_links.json>
"""
import argparse
import json
import re
import sys

from openpyxl import load_workbook


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workbook", required=True)
    # no --mapping: the tests use the sheet's own TC IDs (Merchant Portal, 24 Dec 2026)
    ap.add_argument("--mapping")
    a = ap.parse_args()

    links = json.load(open(a.mapping, encoding="utf8"))["links"] if a.mapping else None
    ws = load_workbook(a.workbook, read_only=True, data_only=True)["Test Case Library"]
    rows = ws.iter_rows(values_only=True)
    norm = lambda v: re.sub(r"\s+", " ", str(v or "")).strip()
    header = [norm(v) for v in next(rows)]
    if "TC ID" not in header or "Type" not in header:
        sys.exit(f"[types] columns TC ID / Type not found in {a.workbook}")
    tc_col, type_col = header.index("TC ID"), header.index("Type")
    type_of = {}
    for r in rows:
        tc = norm(r[tc_col]) if len(r) > tc_col else ""
        if tc:
            type_of[tc] = norm(r[type_col]) if len(r) > type_col else ""
    if links is None:
        links = {tc: [{"sheetId": tc}] for tc in type_of}
    out = {}
    for auto_id, cases in links.items():
        types = sorted({type_of[c["sheetId"]] for c in cases if type_of.get(c["sheetId"])})
        if types:
            out[auto_id] = types
    json.dump(out, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
