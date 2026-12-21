// Re-run ONLY the tests named by their ID, and merge them into the portal's current execution report: the other
// tests keep their result and screenshots (a plain partial run would replace the whole report).
//   node scripts/run-ids.js UAT-FASSBAYAR TC-ADM-032,TC-TRM-037,TC-FTP-006
// 1. finds each ID's test (playwright --list, the "id" annotation of testCase())
// 2. runs only those tests (exact titles: RUN_ONLY_TITLES in playwright.config.ts) into execution-report-part2 (REPORT_DIR) / test_summary_part2.html
// 3. node scripts/merge-report-parts.js <ENV> execution-report-part2: the report is rebuilt, a summary of that portal
//    only, and Downloads\Test_Reports_<portal>_<date>.zip; then part2 is removed
// Settings come from the terminal as usual ($env:WORKBOOK_SYNC='false'; $env:DEMO='false'; $env:BROWSER='edge').
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const [env, ...rest] = process.argv.slice(2);
const ids = rest.join(',').split(/[\s,;]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
if (!env || !ids.length) { console.error('Usage: node scripts/run-ids.js <ENV_NAME> <TC-ID>[,<TC-ID> ...]'); process.exit(1); }
const PART = 'execution-report-part2';
const SUMMARY = 'test_summary_part2.html';
const baseEnv = { ...process.env, ENV_NAME: env };
delete baseEnv.SKIP_TESTS;   // a left-over skip list would skip the very tests asked for

// 1. ID -> file:line
const listFile = path.join(os.tmpdir(), `run-ids-${Date.now()}.json`);
const out = fs.openSync(listFile, 'w');
spawnSync('npx', ['playwright', 'test', '--list', '--reporter=json'], { cwd: root, shell: true, stdio: ['ignore', out, 'inherit'], env: { ...baseEnv, WORKBOOK_SYNC: 'false' } });
fs.closeSync(out);
const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
fs.rmSync(listFile, { force: true });
const where = new Map();
const titles = new Set();       // exact titles of the asked tests (18 Dec 2026: file:line alone also ran the other
const others = [];              // tests of a loop on that line, e.g. terminalRegister.spec.ts:210 = 9 TRM tests)
(function walk(s) {
  for (const sp of s.specs ?? []) for (const t of sp.tests) {
    const id = (t.annotations ?? []).find((a) => a.type === 'id')?.description?.toUpperCase();
    if (id && ids.includes(id)) { where.set(id, `${sp.file}:${sp.line}`); titles.add(sp.title); }
    else others.push({ at: `${sp.file}:${sp.line}`, title: sp.title, id });
  }
  (s.suites ?? []).forEach(walk);
})({ suites: list.suites });
// a test NOT asked for whose title contains an asked title would still match: say so (it is then re-run too)
const atAsked = new Set(where.values());
const alsoMatched = others.filter((o) => atAsked.has(o.at) && [...titles].some((t) => o.title.includes(t)));
if (alsoMatched.length) console.log(`[run-ids] note: also re-run (same title text): ${alsoMatched.map((o) => o.id ?? o.title).join(', ')}`);
const missing = ids.filter((id) => !where.has(id));
if (missing.length) console.log(`[run-ids] not found on ${env} (not in this portal's sheet / misspelt): ${missing.join(', ')}`);
if (!where.size) process.exit(1);
console.log(`[run-ids] running ${where.size} test(s) on ${env}:\n  ${[...where].map(([id, at]) => `${id}  ${at}`).join('\n  ')}`);

// 2. run them into part2
const run = spawnSync('npx', ['playwright', 'test', ...where.values()], { cwd: root, shell: true, stdio: 'inherit', env: { ...baseEnv, REPORT_DIR: PART, SUMMARY_FILE: SUMMARY, RUN_ONLY_TITLES: JSON.stringify([...titles]) } });
if (!fs.existsSync(path.join(root, PART, 'data', 'last_execution_results.json'))) { console.error('[run-ids] no results written: nothing merged'); process.exit(run.status ?? 1); }

// the asked tests' results, read before part2 is removed (printed at the very end, 21 Dec 2026: the terminal showed
// only the test list and the merge, not whether the test passed)
const results = JSON.parse(fs.readFileSync(path.join(root, PART, 'data', 'last_execution_results.json'), 'utf8'))
  .filter((r) => ids.includes(String(r.id).toUpperCase()));

// 3. merge into the portal's report, then tidy up
const merge = spawnSync('node', [path.join(__dirname, 'merge-report-parts.js'), env, PART], { cwd: root, stdio: 'inherit', env: baseEnv });
if (merge.status === 0) {
  fs.rmSync(path.join(root, PART), { recursive: true, force: true });
  fs.rmSync(path.join(root, SUMMARY), { force: true });
}

// 4. result of each asked test, last thing in the terminal
const tty = process.stdout.isTTY;
const colour = { pass: '\x1b[32m', fail: '\x1b[31m', skipped: '\x1b[33m', 'blocked-env': '\x1b[35m' };
const label = (s) => (tty ? `${colour[s] ?? ''}${String(s).toUpperCase()}\x1b[0m` : String(s).toUpperCase());
console.log(`\n[run-ids] RESULT on ${env}:`);
for (const id of ids.filter((i) => where.has(i))) {
  const r = results.find((x) => String(x.id).toUpperCase() === id);
  console.log(`  ${id.padEnd(14)} ${r ? label(r.status) : 'NO RESULT'}${r?.notes ? `  - ${r.notes.replace(/\s+/g, ' ').slice(0, 200)}` : ''}`);
}
const counts = results.reduce((c, r) => ({ ...c, [r.status]: (c[r.status] ?? 0) + 1 }), {});
console.log(`  ${Object.entries(counts).map(([s, n]) => `${n} ${s}`).join(', ')}`);
process.exit(merge.status ?? 1);
