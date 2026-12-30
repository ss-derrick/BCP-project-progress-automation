// Bulk Company Upload CSVs (baseline CMP-072 .. 078, Test Data TD-14), built from the PORTAL'S OWN TEMPLATE
// ("download template" on /company/bulkupload), so the columns always match the portal.
//
// Template layout (APH 89 columns, Fassbayar 137; scan 2 Dec 2026): company columns, then one block per host
//   Service Provider | Card Scheme | <HOST> Retail MID | <HOST> Retail TID | (APH) <HOST> Host Priority / (FB) <HOST> Retail DBA
// then application identifier, mobile user (MUID, MU Name, MU Contact, MU Email ...), QR Scan Mode, Company Prefix ...
// A row is the template's first SAMPLE row (valid formats) with every host block emptied, one host block filled and
// the unique values (names, BRN, MIDs, TIDs, MUID, prefix, emails) replaced.
import { randInt } from '../utils/random';
import { CREATION_EMAIL } from './testMailbox';

export interface BulkHost {
  code: string;          // Service Provider value, e.g. 'ACS'
  midHeader: string;     // e.g. 'ACS Retail MID' (its TID is the next column)
  cardSchemes: string;   // e.g. 'Aeon Visa;Aeon Mastercard'
}

export interface BulkTemplate { header: string[]; sample: string[]; bom: boolean; sep: string }

export function parseTemplate(text: string, sep = ','): BulkTemplate {
  const bom = text.startsWith('﻿');
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  const split = (l: string) => splitCsvLine(l, sep);
  return { header: split(lines[0]), sample: split(lines[1] ?? ''), bom, sep };
}

function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out;
}

const cell = (v: string, sep: string) => (/[",\r\n]/.test(v) || v.includes(sep) && sep !== ';' ? `"${v.replace(/"/g, '""')}"` : v);

// Column index of a header (trimmed, case-insensitive); -1 = not in this portal's template
export const col = (t: BulkTemplate, name: string) => t.header.findIndex((h) => h.trim().toLowerCase() === name.toLowerCase());

// Unique-ish digits from the time: yyMMddHHmmss + 3 random
const stamp = () => {
  const d = new Date(); const p = (n: number) => String(n).padStart(2, '0');
  return `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

export interface BulkRow { values: string[]; businessName: string; mid: string; tid: string; muid: string; host: string }

// One company row for one host. n = row number in the file (keeps values unique inside the file).
// fixed = template columns whose sample value is replaced (portals.config.ts bulkUpload.fixedValues)
export function bulkRow(t: BulkTemplate, host: BulkHost, n: number, fixed: Record<string, string> = {}): BulkRow {
  const values = [...t.sample];
  while (values.length < t.header.length) values.push('');
  // empty every host block: from the first "Service Provider" to the column before "Application Identifier"
  const first = t.header.findIndex((h) => h.trim() === 'Service Provider');
  const appId = col(t, 'Application Identifier');
  for (let i = first; i >= 0 && i < appId; i++) values[i] = '';
  const s = stamp();
  const id = `${s.slice(4)}${n}`;                         // ddHHmmss + n
  const mid = `${s}${String(randInt(100, 999)).slice(0, 3)}`.slice(0, 14) + String(n % 10);   // 15 digits
  const tid = `9${String(randInt(0, 9999999)).padStart(7, '0')}`.slice(0, 7) + String(n % 10);  // 8 digits
  const businessName = `Bulk Auto ${host.code} ${id}`;
  const set = (name: string, v: string) => { const i = col(t, name); if (i >= 0) values[i] = v; };
  set('Business Name', businessName);
  set('Business Short Name', `BulkAuto${id}`.slice(0, 25));
  set('BRN', `BRN${id}`);
  set('Authoriser Email', CREATION_EMAIL);   // team mailbox (Kai Wen 8 Dec 2026, common/testdata/testMailbox.ts); was bulk.auto.<id>@example.com
  set('MUID', `bulkmu${id}`.slice(0, 20));
  set('MU Email', `bulk.mu.${id}@example.com`);
  set('Company Prefix', `bulk${id}`.slice(0, 20));
  for (const [name, v] of Object.entries(fixed)) set(name, v);
  // the host block
  const m = col(t, host.midHeader);
  if (m < 0) throw new Error(`Template has no column "${host.midHeader}"`);
  values[m - 2] = host.code;
  values[m - 1] = host.cardSchemes;
  values[m] = mid;
  values[m + 1] = tid;
  const prefix = host.midHeader.replace(/ MID$/, '').replace(/ Retail$/, '');
  set(`${prefix} Host Priority`, '1');                     // APH
  set(`${host.midHeader.replace(/ MID$/, '')} DBA`, `DBA ${id}`.slice(0, 25));   // Fassbayar
  return { values, businessName, mid, tid, muid: values[col(t, 'MUID')] ?? '', host: host.code };
}

export function bulkCsv(t: BulkTemplate, rows: string[][]): string {
  const body = [t.header, ...rows].map((r) => r.map((v) => cell(v ?? '', t.sep)).join(t.sep)).join('\r\n') + '\r\n';
  return (t.bom ? '﻿' : '') + body;
}
