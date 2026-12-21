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
const { resolveWorkbook, findPython } = require('../tools/workbook-results/workbook.js');

const outFile = path.join(root, 'common', 'testdata', 'sheetTypes.json');
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
const python = findPython();
if (!python.cmd) { console.error(`[sheet-types] ${python.note}`); process.exit(1); }

for (const env of ['UAT-APH', 'UAT-FASSBAYAR']) {
  const workbook = resolveWorkbook(env).path;
  const mapping = path.join(root, 'report-notes', env.toLowerCase(), 'sheet_links.json');
  if (!workbook || !fs.existsSync(mapping)) { console.log(`[sheet-types] ${env}: no workbook / sheet_links.json on this PC, kept the last list`); continue; }
  const run = spawnSync(python.cmd, [...python.pre, path.join(root, 'tools', 'workbook-results', 'export_types.py'),
    '--workbook', workbook, '--mapping', mapping], { encoding: 'utf8' });
  if (run.status !== 0) { console.error(`[sheet-types] ${env}: ${run.stderr.trim()}`); continue; }
  const types = JSON.parse(run.stdout);
  out[env] = Object.fromEntries(Object.entries(types).sort(([a], [b]) => a.localeCompare(b)));
  const count = (t) => Object.values(types).filter((v) => v.includes(t)).length;
  console.log(`[sheet-types] ${env}: ${Object.keys(types).length} tests typed from ${path.basename(workbook)}; Security: ${count('Security')} ` +
    `(${Object.entries(types).filter(([, v]) => v.includes('Security')).map(([k]) => k).join(', ')})`);
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1) + '\n');
console.log(`[sheet-types] written ${path.relative(root, outFile)}`);
