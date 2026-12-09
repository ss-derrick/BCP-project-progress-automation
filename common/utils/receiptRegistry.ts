import * as fs from 'node:fs';
import * as path from 'node:path';
import * as zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { ENV_NAME } from '../../portals.config';
// The workbook tools are local only in Derrick's repo (not committed since 2 Dec 2026), as in fieldRegistry.ts: without
// them refresh() fails, no receipt_registry.json is made and the test skips (merge of Kai Wen 8c827f1, 9 Dec 2026)
const workbookTools = path.join(__dirname, '..', '..', 'tools', 'workbook-results', 'workbook.js');
const noTools = () => { throw new Error('tools/workbook-results is not on this PC'); };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { resolveWorkbook, findPython } = fs.existsSync(workbookTools) ? require(workbookTools) : { resolveWorkbook: noTools, findPython: noTools };

// The workbook's Receipt Registry (sheet TXN-010, 8 Dec 2026): the expected lines of every receipt (RCP-01 ... 21),
// read from report-notes/<env>/receipt_registry.json. Made from THIS PC's workbook by
// tools/workbook-results/export_receipt_registry.py (again when the workbook is newer) and kept LOCAL (git-ignored),
// like field_registry.json. No workbook on the PC: null (the test skips).

export interface ReceiptLine { line: string; label: string; value: string; type: string; rule: string; fasspay: string }
export interface Receipt { receipt: string; copy: string; printedFor: string; template: string; lines: ReceiptLine[] }

const root = path.resolve(__dirname, '..', '..');
const cacheFile = path.join(root, 'report-notes', ENV_NAME.toLowerCase(), 'receipt_registry.json');

function refresh(): void {
  const workbook: string = resolveWorkbook(ENV_NAME).path;
  if (!workbook || !fs.existsSync(workbook)) return;
  const stale = !fs.existsSync(cacheFile) || fs.statSync(cacheFile).mtimeMs < fs.statSync(workbook).mtimeMs;
  if (!stale) return;
  const python = findPython();
  if (!python.cmd) return;
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  spawnSync(python.cmd, [...python.pre, path.join(root, 'tools', 'workbook-results', 'export_receipt_registry.py'),
    '--workbook', workbook, '--out', cacheFile], { encoding: 'utf8' });
}

export function receiptRegistry(): Record<string, Receipt> | null {
  try { refresh(); } catch { /* keep the old cache */ }
  try {
    const d = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    return d.receipts && Object.keys(d.receipts).length ? d.receipts : null;
  } catch { return null; }
}

// Which receipt (merchant, customer) a transaction prints, from the registry header (sheet TXN-010 Expected Result):
// signature RCP-01/02; PIN 03/04; no CVM, PIN bypass, CDCVM 05/06; IPP 07/08 (signature, no CVM, CDCVM) or 09/10 (PIN);
// QR 11/12; top-up 13/14; refund 15/16; void 19/20/21 (card / IPP / QR). '' = not mapped.
export function receiptIdsFor(t: { status: string; paymentType: string; verification: string }): [string, string] | null {
  const pay = t.paymentType.toLowerCase();
  const cvm = t.verification.toLowerCase();
  if (/void/i.test(t.status)) return null;   // void receipts: separate step (only for voided sales)
  if (/qr/.test(pay) || /qr/.test(cvm)) return ['RCP-11', 'RCP-12'];
  if (/top.?up/.test(pay)) return ['RCP-13', 'RCP-14'];
  if (/refund/.test(pay) || /refund/i.test(t.status)) return ['RCP-15', 'RCP-16'];
  if (/ipp|instal/.test(pay)) return /pin/.test(cvm) && !/bypass/.test(cvm) ? ['RCP-09', 'RCP-10'] : ['RCP-07', 'RCP-08'];
  if (/sign/.test(cvm)) return ['RCP-01', 'RCP-02'];
  if (/pin/.test(cvm) && !/bypass/.test(cvm)) return ['RCP-03', 'RCP-04'];
  if (/no ?cvm|bypass|cdcvm|contactless|device/.test(cvm)) return ['RCP-05', 'RCP-06'];
  return null;
}

// Text strings of a PDF (JasperReports receipts: Helvetica / Arial, WinAnsi, Flate streams), in content order.
// Built-in (node:zlib), no PDF library: enough for the Tj / TJ text of these receipts. Never log the card number.
export function pdfTexts(pdf: Buffer): string[] {
  const out: string[] = [];
  const unescape = (s: string) => s.replace(/\\([nrtbf()\\]|\d{1,3})/g, (_m, c: string) =>
    /\d/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' } as Record<string, string>)[c] ?? c);
  const bin = pdf.toString('latin1');
  for (const m of bin.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) {
    let t: string;
    try { t = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1'); } catch { continue; }
    // only text content streams (BT ... ET); fonts and images are skipped
    if (!/\bBT\b/.test(t)) continue;
    // the two alternatives in each group never take the same character (a backslash only as an escape), so a "[" with
    // no "] TJ" after it cannot backtrack for ever (8 Dec 2026: "[^\]]" also took "\" and hung on a settlement report)
    for (const x of t.matchAll(/\[((?:\\.|[^\]\\])*)\]\s*TJ|\(((?:\\.|[^\\)])*)\)\s*Tj/g)) {
      const s = x[2] !== undefined ? x[2] : [...x[1].matchAll(/\(((?:\\.|[^\\)])*)\)/g)].map((y) => y[1]).join('');
      const v = unescape(s).replace(/\s+/g, ' ').trim();
      if (v) out.push(v);
    }
  }
  return out;
}
