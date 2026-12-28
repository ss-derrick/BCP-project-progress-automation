// Run the suite on several portals one after the other, then ONE summary
// with all of them (test_summary.html).
//   npm run test:all                       -> UAT-APH, then UAT-FASSBAYAR
//   npm run test:all -- UAT-FASSBAYAR      -> only the portals named
//   npm run test:aph:smoke                 -> --smoke = only tests tagged @smoke (test categories)
//   npm run test:parallel                  -> APH (Edge) and FASSBAYAR (Firefox) AT THE SAME TIME, one log with
//                                             [APH] / [FB] in front of each line, then ONE summary of both
//   (browser per portal: portals.config.ts environments; BROWSER=<name> forces one browser for every portal)
//   npm run test:parallel -- --smoke --module=administrator
//                                          -> only tests tagged @smoke AND @administrator, both portals at once
//                                             (--module=a,b = either module; tags: npx playwright test --list)
// Each portal still gets its own execution-report-<env>/ folder.
// DEMO / other settings come from the terminal as usual ($env:DEMO='false').
const { spawnSync, spawn } = require('node:child_process');
const path = require('node:path');
const readline = require('node:readline');
const root = path.resolve(__dirname, '..');

// --smoke (or --regression later) = run one test category: --grep "@smoke"
// --parallel = every portal at the same time (each in its own browser / results folder)
const args = process.argv.slice(2);
const parallel = args.includes('--parallel');
// --module=administrator (21 Dec 2026): only that module's tests (its tag), AND-ed with --smoke etc.
const modules = args.filter((a) => a.startsWith('--module=')).flatMap((a) => a.slice(9).split(',')).map((m) => m.trim().replace(/^@/, '')).filter(Boolean);
const categories = args.filter((a) => a.startsWith('--') && a !== '--parallel' && !a.startsWith('--module=')).map((a) => a.slice(2));
const named = args.filter((a) => !a.startsWith('--'));
// a word without -- is a PORTAL; a module given that way ran smoke on a non-existent portal (21 Dec 2026)
// UAT-FASSBAYAR-MP (Merchant Portal, 24 Dec 2026) runs only when named: npm run test:all -- UAT-FASSBAYAR-MP
const knownEnvs = ['UAT-APH', 'UAT-FASSBAYAR', 'UAT-FASSBAYAR-MP'];
const defaultEnvs = ['UAT-APH', 'UAT-FASSBAYAR'];
const unknown = named.filter((n) => !knownEnvs.includes(n.toUpperCase()));
if (unknown.length) {
  console.error(`[run-all] not a portal: ${unknown.join(', ')} (portals: ${knownEnvs.join(', ')}). For a module use --module=${unknown[0].toLowerCase()}`);
  process.exit(1);
}
const envs = named.length ? named : defaultEnvs;
const anyOf = (tags) => `@(${tags.join('|')})`;
const pattern = modules.length
  ? `(?=.*${anyOf(modules)}(?:\\s|$))${categories.length ? `(?=.*${anyOf(categories)}(?:\\s|$))` : ''}`
  : categories.length ? categories.map((c) => `@${c}`).join('|') : '';
const grep = pattern ? ['--grep', `"${pattern}"`] : [];
let exitCode = 0;
const folderOf = (env) => `execution-report-${env.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
const tagOf = (env) => `[${env.replace(/^UAT-/i, '').replace(/^FASSBAYAR$/i, 'FB')}]`;

function finish() {
  // one shareable zip: the summary only opens the full reports when their folders travel with it
  spawnSync('node', [path.join(__dirname, 'package-reports.js')], { stdio: 'inherit' });
  process.exit(exitCode);
}

if (parallel) {
  // each portal is its own Playwright run; output prefixed [APH] / [FB] so both show in one terminal
  // Start them ONE AFTER ANOTHER, each once the previous has listed its tests ("Running N tests"): while Playwright
  // looks for test files it opens every folder, and crashed (ENOENT scandir test-results-uat-fassbayar, 11 Dec 2026)
  // when the other run was clearing its results folder at that moment. After the listing, runs never scan again.
  let started = Promise.resolve();
  const runs = envs.map((env) => {
    const prev = started;
    let listed;
    started = new Promise((r) => { listed = r; });
    return prev.then(() => startRun(env, listed));
  });
  function startRun(env, listed) { return new Promise((resolve) => {
    const giveUp = setTimeout(listed, 180_000);   // never wait more than 3 min for the listing
    console.log(`
===== ${env} (started, parallel) =====`);
    const child = spawn('npx', ['playwright', 'test', ...grep], {
      shell: true, cwd: root,
      // own summary per run (SUMMARY_ENVS = itself); the combined one is built below when both are done
      env: { ...process.env, ENV_NAME: env, SUMMARY_ENVS: env, FORCE_COLOR: '1' }
    });
    for (const stream of [child.stdout, child.stderr]) {
      readline.createInterface({ input: stream }).on('line', (line) => {
        console.log(`${tagOf(env)} ${line}`);
        if (/Running \d+ tests?/.test(line.replace(/\x1b\[[0-9;]*m/g, ''))) { clearTimeout(giveUp); listed(); }   // colours stripped first
      });
    }
    child.on('close', (code) => {
      clearTimeout(giveUp); listed();
      console.log(`
===== ${env} finished (exit ${code}) =====`);
      if (code !== 0) exitCode = code ?? 1;
      resolve();
    });
  }); }
  Promise.all(runs).then(() => {
    // ONE Test Summary with every portal of this command (same page as the sequential run)
    console.log(`
===== Test Summary: ${envs.join(' + ')} =====`);
    spawnSync('npx', ['playwright', 'test', '--list', '--reporter=./common/reporters/summaryReport.ts'], {
      stdio: 'inherit', shell: true, cwd: root,
      env: { ...process.env, ENV_NAME: envs[0], WORKBOOK_SYNC: 'false', SUMMARY_FOLDERS: envs.map(folderOf).join(',') }
    });
    finish();
  });
  return;
}

envs.forEach((env, i) => {
  const last = i === envs.length - 1;
  console.log(`\n===== ${env} =====`);
  const run = spawnSync('npx', ['playwright', 'test', ...grep], {
    stdio: 'inherit',
    shell: true,
    // the summary of the LAST run shows every portal of this command
    env: { ...process.env, ENV_NAME: env, SUMMARY_ENVS: last ? envs.join(',') : env }
  });
  if (run.status !== 0) exitCode = run.status ?? 1;
});

finish();
