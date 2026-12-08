"""Export the Receipt Registry (expected receipt lines per RCP ID) from the test case workbook (TXN-010, 8 Dec 2026).

Writes { "receipts": { "RCP-11": { "receipt": "QR sale", "copy": "Merchant", "printedFor": "...", "template": "...",
"lines": [ {line, label, value, type, rule, fasspay}, ... ] }, ... } }

Sheet "Receipt Registry (NEW)" (or any sheet whose name starts with "Receipt Registry"): a title block, then a header
row starting with "RCP ID". The output stays LOCAL (git-ignored), like field_registry.json. Read-only: never saved.

    python export_receipt_registry.py --workbook <file.xlsx> --out <receipt_registry.json>
"""
import argparse
import json
import re
import sys

from openpyxl import load_workbook

COLS = {"Line #": "line", "Label (expected)": "label", "Value field(s)": "value", "Line type": "type",
        "Format / rule": "rule"}


def norm(v):
    return re.sub(r"\s+", " ", str(v if v is not None else "")).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workbook", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    try:
        wb = load_workbook(a.workbook, read_only=True, data_only=True)
    except PermissionError:
        # open in Excel desktop / OneDrive busy: read a temporary copy (the workbook itself is never written)
        import os, shutil, tempfile
        fd, tmp = tempfile.mkstemp(suffix=".xlsx")
        os.close(fd)
        shutil.copyfile(a.workbook, tmp)
        wb = load_workbook(tmp, read_only=True, data_only=True)
    name = next((s for s in wb.sheetnames if s.startswith("Receipt Registry")), None)
    if not name:
        sys.exit(f"[receipt-registry] no Receipt Registry sheet in {a.workbook}")
    rows = list(wb[name].iter_rows(values_only=True))
    hi = next((i for i, r in enumerate(rows) if r and norm(r[0]) == "RCP ID"), None)
    if hi is None:
        sys.exit(f"[receipt-registry] header row 'RCP ID' not found in sheet {name}")
    header = [norm(v) for v in rows[hi]]
    col = lambda h: header.index(h) if h in header else None
    fasspay = next((i for i, h in enumerate(header) if h.lower().startswith("fasspay bayar")), None)
    receipts = {}
    for r in rows[hi + 1:]:
        if not r or not re.match(r"^(RCP|RPT)-\d+$", norm(r[0])):
            continue
        cell = lambda i: norm(r[i]) if i is not None and i < len(r) else ""
        rec = receipts.setdefault(norm(r[0]), {"receipt": cell(col("Receipt")), "copy": cell(col("Copy")),
                                               "printedFor": cell(col("Printed for")), "template": cell(col("Template")), "lines": []})
        line = {key: cell(col(h)) for h, key in COLS.items()}
        line["fasspay"] = cell(fasspay)
        rec["lines"].append(line)
    json.dump({"workbook": a.workbook, "sheet": name, "receipts": receipts}, open(a.out, "w", encoding="utf8"),
              ensure_ascii=False, indent=1)
    print(f"[receipt-registry] {len(receipts)} receipts, {sum(len(v['lines']) for v in receipts.values())} lines -> {a.out}")


if __name__ == "__main__":
    main()
