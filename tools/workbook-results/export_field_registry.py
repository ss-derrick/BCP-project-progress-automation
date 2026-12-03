"""Export Field Registry rows of some screens, and the Option Lists, from the test case workbook (CMP-007, 1 Dec 2026).

Writes { "screens": { "SCR-CMP-S02": [ {fieldId, section, label, type, name, id, locator, control, maxlength,
default, options, hint, error, readOnly, notes}, ... ] }, "options": { "OPT_SP": ["...", ...], ... } }

The output stays LOCAL (git-ignored), like sheet_expected.json: it is the sheet's internal text and the repo is public.
Read-only: the workbook is opened read-only and never saved.

    python export_field_registry.py --workbook <file.xlsx> --screens SCR-CMP-S02 --out <field_registry.json>
"""
import argparse
import json
import re
import sys

from openpyxl import load_workbook

COLS = {"Field ID": "fieldId", "Section": "section", "Label (expected)": "label", "Element Type": "type",
        "HTML name": "name", "HTML id": "id", "Suggested Locator": "locator", "Control Type": "control",
        "Max Length (HTML)": "maxlength", "Default / Placeholder": "default", "Options": "options",
        "Hint Text": "hint", "Error Element id": "error", "Read-only": "readOnly", "Notes": "notes"}


def norm(v):
    return re.sub(r"\s+", " ", str(v if v is not None else "")).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workbook", required=True)
    ap.add_argument("--screens", required=True, help="comma-separated Screen IDs, e.g. SCR-CMP-S02")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    wanted = {s.strip() for s in a.screens.split(",") if s.strip()}

    try:
        wb = load_workbook(a.workbook, read_only=True, data_only=True)
    except PermissionError:
        # open in Excel desktop / OneDrive busy: read a temporary copy (the workbook itself is never written)
        import os, shutil, tempfile
        fd, tmp = tempfile.mkstemp(suffix=".xlsx")
        os.close(fd)
        shutil.copyfile(a.workbook, tmp)
        wb = load_workbook(tmp, read_only=True, data_only=True)
    rows = wb["Field Registry"].iter_rows(values_only=True)
    header = [norm(v) for v in next(rows)]
    if "Screen ID" not in header:
        sys.exit(f"[field-registry] column Screen ID not found in {a.workbook}")
    sid = header.index("Screen ID")
    screens = {s: [] for s in wanted}
    for r in rows:
        if not r or len(r) <= sid or norm(r[sid]) not in wanted:
            continue
        screens[norm(r[sid])].append({key: norm(r[header.index(col)]) if col in header and header.index(col) < len(r) else ""
                                      for col, key in COLS.items()})

    # Option Lists: key in column A, values in the first cell that holds a " | " / " / " / line-separated list
    options = {}
    if "Option Lists" in wb.sheetnames:
        for r in wb["Option Lists"].iter_rows(values_only=True):
            if not r or not isinstance(r[0], str) or not r[0].startswith("OPT_"):
                continue
            cells = [str(c) for c in r[1:] if c is not None]
            values = next((c for c in cells if re.search(r"\s\|\s|\n", c)), cells[1] if len(cells) > 1 else "")
            options[r[0].strip()] = [norm(v) for v in re.split(r"\s\|\s|\n", values) if norm(v)]

    # Validation Rules (3 Dec 2026, CMP-109): the client rule (regex) of each field and where it is applied, e.g.
    # APH "regex_city | /^[A-Za-z0-9 ]{2,15}$/ | ... | city (CMP-S02), city (CMP-S20) | Please enter valid City",
    # Fassbayar "regex_contact_body | ^\d{0,12}$ | ... | contact_body | Please enter valid {field}"
    rules = []
    if "Validation Rules" in wb.sheetnames:
        vr = wb["Validation Rules"].iter_rows(values_only=True)
        head = [norm(v) for v in next(vr)]
        col = lambda name: next((i for i, h in enumerate(head) if h.lower().startswith(name)), None)
        ir, ix, ia, im = col("rule"), col("regex"), col("applied to"), col("message")
        for r in vr:
            if not r or ir is None or not isinstance(r[ir], str) or not r[ir].strip():
                continue
            cell = lambda i: norm(r[i]) if i is not None and i < len(r) else ""
            rules.append({"rule": cell(ir), "regex": str(r[ix]).strip() if ix is not None and r[ix] else "", "appliedTo": cell(ia), "message": cell(im)})

    json.dump({"workbook": a.workbook, "screens": screens, "options": options, "rules": rules},
              open(a.out, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(f"[field-registry] {', '.join(f'{k}: {len(v)} rows' for k, v in screens.items())}; {len(options)} option lists; {len(rules)} validation rules -> {a.out}")


if __name__ == "__main__":
    main()
