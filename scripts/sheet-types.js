// Refresh common/testdata/sheetTypes.json: the "Type" column (UI / Positive / Negative / Security / Boundary /
// Integration / Audit) of each portal's baseline sheet, per Automation ID.
//   npm run sheet:types
// Reads the synced APH_ / FassBayar_System_Portal_Baseline_Test_Cases_v*.xlsx (read-only, never saved) through
// report-notes/<env>/sheet_links.json, with tools/workbook-results/export_types.py. A portal whose workbook is not on
// this PC keeps its last list. Test IDs and types only, so the file is committed (testCase() reads it to tag
// @security tests on every PC, see common/utils/testCase.ts).
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
delete process.env.WORKBOOK_SYNC;   // resolveWorkbook() answers "off" while sync is off; this only READS the workbook
const { resolveWorkbook, findWorkbooks, findPython, WORKBOOK_FILES } = require('../tools/workbook-results/workbook.js');

// Merchant Portal (24 Dec 2026): its tests use the sheet's own TC IDs (no sheet_links.json). Its workbook pattern is added
// HERE only (read for the Type column), never to the workbook sync: results are not written into Cher Lynn's sheet.
WORKBOOK_FILES['UAT-FASSBAYAR-MP'] = /^FassBayar_Merchant_Portal_Baseline_Test_Cases_v(\d+(?:\.\d+)*)\.xlsx$/i;
const OWN_IDS = ['UAT-FASSBAYAR-MP'];

const outFile = path.join(root, 'common', 'testdata', 'sheetTypes.json');
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
const python = findPython();
if (!python.cmd) { console.error(`[sheet-types] ${python.note}`); process.exit(1); }

for (const env of ['UAT-APH', 'UAT-FASSBAYAR', ...OWN_IDS]) {
  const ownIds = OWN_IDS.includes(env);
  const workbook = ownIds ? findWorkbooks(env)[0] : resolveWorkbook(env).path;
  const mapping = path.join(root, 'report-notes', env.toLowerCase(), 'sheet_links.json');
  if (!workbook || (!ownIds && !fs.existsSync(mapping))) { console.log(`[sheet-types] ${env}: no workbook / sheet_links.json on this PC, kept the last list`); continue; }
  const run = spawnSync(python.cmd, [...python.pre, path.join(root, 'tools', 'workbook-results', 'export_types.py'),
    '--workbook', workbook, ...(ownIds ? [] : ['--mapping', mapping])], { encoding: 'utf8' });
  if (run.status !== 0) { console.error(`[sheet-types] ${env}: ${run.stderr.trim()}`); continue; }
  const types = JSON.parse(run.stdout);
  out[env] = Object.fromEntries(Object.entries(types).sort(([a], [b]) => a.localeCompare(b)));
  const count = (t) => Object.values(types).filter((v) => v.includes(t)).length;
  console.log(`[sheet-types] ${env}: ${Object.keys(types).length} tests typed from ${path.basename(workbook)}; Security: ${count('Security')} ` +
    `(${Object.entries(types).filter(([, v]) => v.includes('Security')).map(([k]) => k).join(', ')})`);
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1) + '\n');
console.log(`[sheet-types] written ${path.relative(root, outFile)}`);
