// Sync the LAST test results into the test case workbook(s), without running the tests again, or check why
// syncing does not work on this PC.
//   npm run workbook:sync                    -> every environment that has a report (UAT-APH, UAT-FASSBAYAR)
//   npm run workbook:sync -- UAT-APH         -> one environment
//   npm run workbook:sync -- UAT-APH --dry-run   -> show what would be written, change nothing
//   npm run workbook:check                   -> Python / openpyxl, which workbook this PC uses, Excel lock,
//                                               last results, and a dry run (nothing written)
// The workbook is found by tools/workbook-results/workbook.js (.env <ENV>_WORKBOOK, else the synced copy in
// this user's OneDrive folders), the same way a test run finds it.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
try { process.loadEnvFile(path.join(root, '.env')); } catch { /* no .env: values from the terminal */ }
const { resolveWorkbook, findPython, lockOwner, workbookLedger, workbookUrl, excelOnlineOn, syncThroughExcelOnline } = require('../tools/workbook-results/workbook.js');

// One-time Microsoft sign-in of the Excel Online profile:  npm run workbook:excel-login -- UAT-APH
if (process.argv.includes('--excel-login')) {
  const env = (process.argv.slice(2).find((a) => !a.startsWith('--')) || 'UAT-APH').toUpperCase();
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'workbook-results', 'excel-online-sync.js'), '--login', '--url', workbookUrl(env)], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

const args = process.argv.slice(2);
const check = args.includes('--check');
const dryRun = check || args.includes('--dry-run');
const folderOf = (env) => env.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const envs = args.filter((a) => !a.startsWith('--')).map((a) => a.toUpperCase());
const all = envs.length ? envs
  : fs.readdirSync(path.join(root, 'report-notes'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name.toUpperCase());

const ok = (t) => console.log(`  ✔ ${t}`);
const bad = (t) => console.log(`  ✘ ${t}`);
let failed = 0;

const python = findPython();
console.log('Python');
if (python.cmd) ok(`${[python.cmd, ...python.pre].join(' ')} (Python ${python.version}) with openpyxl`);
else { bad(python.note); failed++; }

for (const env of all) {
  console.log(`\n${env}`);
  const wb = resolveWorkbook(env);
  if (wb.source === 'off') { console.log(`  - ${wb.note}`); continue; }
  if (!wb.path) { bad(wb.note); failed++; continue; }
  ok(`workbook: ${wb.path}`);
  if (wb.source === 'auto') console.log(`    (${wb.note})`);
  const owner = lockOwner(wb.path);
  if (owner) console.log(`  ! open in Excel desktop by ${owner}: close it before syncing (the sync waits up to 1 minute)`);

  const mapping = path.join(root, 'report-notes', folderOf(env), 'sheet_links.json');
  const results = path.join(root, `execution-report-${folderOf(env)}`, 'data', 'last_execution_results.json');
  if (!fs.existsSync(mapping)) { bad(`no ${path.relative(root, mapping)}`); failed++; continue; }
  if (!fs.existsSync(results)) { bad(`no results yet (${path.relative(root, results)}): run the tests of ${env} first`); failed++; continue; }
  ok(`last results: ${path.relative(root, results)} (${new Date(fs.statSync(results).mtime).toLocaleString()})`);
  if (!python.cmd) continue;

  const run = spawnSync(python.cmd, [...python.pre, path.join(root, 'tools', 'workbook-results', 'update_workbook.py'),
    '--workbook', wb.path, '--mapping', mapping, '--results', results, '--env', env,
    '--backup-dir', path.join(root, `execution-report-${folderOf(env)}`, 'workbook-backups'),
    // not --fresh: these results are old, so a newer result in the workbook (a colleague's) is kept;
    // rows this PC wrote before and someone's upload wiped are written again
    '--ledger', workbookLedger(root, env),
    // the rows written, for the Excel Online step below
    '--emit', path.join(root, `execution-report-${folderOf(env)}`, 'data', 'workbook_written.json'),
    ...(process.env.BUILD_LABEL ? ['--build', process.env.BUILD_LABEL] : []), ...(dryRun ? ['--dry-run'] : [])], { encoding: 'utf8' });
  const lines = (run.stdout ?? '').trim().split(/\r?\n/).filter(Boolean);
  // a check only shows the totals; a sync shows every row it wrote
  for (const l of check ? lines.filter((x) => !/\(row \d+\)/.test(x)) : lines) console.log(`  ${l}`);
  if (check) {
    const n = (re) => lines.filter((x) => re.test(x)).length;
    console.log(`  ${n(/\(row \d+\): (Pass|Fail|Blocked|N\/A)$/)} result row(s) would be written, ${n(/written again/)} wiped row(s) written again, ${n(/kept as it is/)} kept (newer result there)`);
  }
  if (run.status !== 0) { bad(`NOT synced: ${(run.stderr || run.error?.message || '').trim()}`); failed++; }
  else if (!dryRun) ok(`synced${/updated/.test(run.stdout) ? '' : ' (nothing new to write)'}`);
  // Excel Online: the rows just written, into the SharePoint workbook through Excel (WORKBOOK_EXCEL_ONLINE=true or --excel-online)
  if (run.status === 0 && !dryRun && (excelOnlineOn(env) || (args.includes('--excel-online') && workbookUrl(env)))) {
    const online = syncThroughExcelOnline(env, path.join(root, `execution-report-${folderOf(env)}`, 'data', 'workbook_written.json'));
    for (const l of online.out.split(/\r?\n/).filter(Boolean)) console.log(`  ${l}`);
    if (!online.ok) failed++;
  } else if (check) {
    console.log(`  Excel Online sync: ${excelOnlineOn(env) ? 'on' : `off (WORKBOOK_EXCEL_ONLINE=true + ${env.replace(/-/g, '_')}_WORKBOOK_URL in .env)`}`);
  }
}

console.log(failed ? `\n${failed} problem(s): fix the ✘ lines above, then  npm run workbook:sync` : `\n${check ? 'Ready: results will sync after each run (or npm run workbook:sync).' : 'Done.'}`);
process.exit(failed ? 1 : 0);
