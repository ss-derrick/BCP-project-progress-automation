// Merge a second partial run (part B) into a portal's execution report (part A), then rebuild the report and the
// combined APH + FassBayar Test Summary. For a run that was stopped and continued later with REPORT_DIR=<part B>.
//   node scripts/merge-report-parts.js UAT-FASSBAYAR execution-report-part2
// Part B wins for every test it ran (results, screenshots, evidence manifest, library entry). Tests only in part A keep
// part A's result. Duplicate library ids are collapsed (the last one wins).
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const [env, partB] = process.argv.slice(2);
if (!env || !partB) { console.error('Usage: node scripts/merge-report-parts.js <ENV_NAME> <part B folder>'); process.exit(1); }
const A = path.join(root, `execution-report-${env.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
const B = path.resolve(root, partB);
for (const f of [A, B]) {
  if (!fs.existsSync(path.join(f, 'data', 'last_execution_results.json'))) { console.error(`[merge] no results in ${f}`); process.exit(1); }
}

const read = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; } };
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2));
const byId = (list) => [...new Map(list.map((x) => [x.id, x])).values()].sort((x, y) => x.id.localeCompare(y.id));

// results + library: part B overrides part A
const resultIds = new Set();
for (const name of ['last_execution_results.json', 'test_case_library.json']) {
  const a = read(path.join(A, 'data', name), []);
  const b = read(path.join(B, 'data', name), []);
  let merged = byId([...a, ...b]);
  if (name === 'last_execution_results.json') merged.forEach((r) => resultIds.add(r.id));
  // part A's library lists the tests it never reached; part B ran them, or left them out as the other portal's
  // (14 Dec 2026: TC-MU-020 / 022, TC-TRM-027 showed as "Not run"): keep only tests with a result
  else merged = merged.filter((t) => resultIds.has(t.id));
  write(path.join(A, 'data', name), merged);
  console.log(`[merge] ${name}: part A ${a.length} + part B ${b.length} -> ${merged.length}`);
}

// screenshots of the tests part B ran: replace part A's folder of the same test
const resultsB = read(path.join(B, 'data', 'last_execution_results.json'), []);
const manifestA = read(path.join(A, 'evidence', 'manifest.json'), {});
const manifestB = read(path.join(B, 'evidence', 'manifest.json'), {});
let copied = 0;
for (const { id } of resultsB) {
  const from = path.join(B, 'evidence', id);
  const to = path.join(A, 'evidence', id);
  fs.rmSync(to, { recursive: true, force: true });
  delete manifestA[id];
  if (fs.existsSync(from)) { fs.cpSync(from, to, { recursive: true }); copied++; }
  if (manifestB[id]) manifestA[id] = manifestB[id];
}
fs.mkdirSync(path.join(A, 'evidence'), { recursive: true });
write(path.join(A, 'evidence', 'manifest.json'), manifestA);
console.log(`[merge] screenshots: ${copied} test folder(s) from part B`);

// rebuild this portal's report from the merged data (runs no test), then ONE summary of both portals
// (REPORT_DIR / SUMMARY_FILE of the part B run removed, so the default folders are used)
const baseEnv = { ...process.env };
delete baseEnv.REPORT_DIR; delete baseEnv.SUMMARY_FILE;
const run = (args, extra) => spawnSync('npx', ['playwright', 'test', '--list', ...args], {
  stdio: 'inherit', shell: true, cwd: root,
  env: { ...baseEnv, ENV_NAME: env, WORKBOOK_SYNC: 'false', ...extra }
});
console.log(`\n[merge] rebuilding ${path.basename(A)}`);
run([], { SUMMARY_ENVS: env });
// the summary and the zip hold THIS portal only (Derrick, 16 Dec 2026: "dont put aph together, just Fassbayar")
// 24 Dec 2026: UAT-FASSBAYAR-MP (Merchant Portal) must not overwrite the System Portal's Test_Reports_FassBayar zip
const portal = /FASSBAYAR-MP/i.test(env) ? 'FassBayar_MerchantPortal' : /FASSBAYAR/i.test(env) ? 'FassBayar' : env.replace(/^UAT-/i, '');
console.log(`\n[merge] rebuilding test_summary.html (${env} only)`);
run(['--reporter=./common/reporters/summaryReport.ts'], { SUMMARY_FOLDERS: path.basename(A) });
// baseEnv: not the part B summary; zip = Downloads\Test_Reports_<portal>_<date>.zip
spawnSync('node', [path.join(__dirname, 'package-reports.js')], { stdio: 'inherit', cwd: root, env: { ...baseEnv, PACKAGE_NAME: `Test_Reports_${portal}` } });
console.log(`\n[merge] done: ${path.join(A, 'test_execution_report.html')}`);
