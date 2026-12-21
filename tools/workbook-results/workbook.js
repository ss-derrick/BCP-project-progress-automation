// Where is this PC's test case workbook, and which Python can write it?
// Used by the Test Execution Report (sync after every real run), common/utils/sheetExpected.ts and
// scripts/workbook-sync.js (npm run workbook:sync / workbook:check). Plain CommonJS so all of them can load it.
//
// Workbook, in this order:
//   1. WORKBOOK_SYNC=false or <ENV>_WORKBOOK=off  -> no sync (e.g. a trial run)
//   2. <ENV>_WORKBOOK in .env, when that file exists on this PC
//   3. found automatically in this user's OneDrive / SharePoint folders (any colleague's PC, whatever the
//      folder is called): the newest "<portal>_System_Portal_Baseline_Test_Cases_v<x.y>.xlsx".
//      Folders named Archive / Archieve are never opened (old versions live there).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// file name of each environment's workbook (any version)
const WORKBOOK_FILES = {
  'UAT-APH': /^APH_System_Portal_Baseline_Test_Cases_v(\d+(?:\.\d+)*)\.xlsx$/i,
  'UAT-FASSBAYAR': /^FassBayar_System_Portal_Baseline_Test_Cases_v(\d+(?:\.\d+)*)\.xlsx$/i
};
const SKIP_DIR = /^(archi?e?ve.*|node_modules|appdata|\..*|\$.*)$/i;   // never opened
const MAX_DEPTH = 4;

const envKey = (env) => String(env).toUpperCase().replace(/[^A-Z0-9]/g, '_');
const isOff = (v) => /^(off|none|false|no|0)$/i.test(String(v ?? '').trim());

// OneDrive (business / personal) and SharePoint libraries synced into the user folder, e.g.
//   C:\Users\<me>\Soft Space Sdn Bhd\Mobile POS - Baseline       (Sync)
//   C:\Users\<me>\OneDrive - Soft Space Sdn Bhd\...\Baseline      (Add shortcut to My files)
function candidateRoots() {
  const home = os.homedir();
  const roots = [process.env.OneDriveCommercial, process.env.OneDrive];
  try {
    for (const d of fs.readdirSync(home, { withFileTypes: true })) {
      if (d.isDirectory() && /soft ?space|onedrive|sharepoint/i.test(d.name)) roots.push(path.join(home, d.name));
    }
  } catch { /* no home listing */ }
  return [...new Set(roots.filter((r) => r && fs.existsSync(r)).map((r) => path.resolve(r)))];
}

const versionOf = (m) => m[1].split('.').map(Number);
const newer = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0); } return false; };

// Every matching workbook under the roots (folder depth <= 4, Archive folders skipped), newest version first
function findWorkbooks(env) {
  const pattern = WORKBOOK_FILES[String(env).toUpperCase()];
  if (!pattern) return [];
  const found = [];
  const walk = (dir, depth) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      // OneDrive library folders / cloud files are reparse points: Node lists them as links, so ask stat
      let isFile = e.isFile(), isDir = e.isDirectory();
      if (!isFile && !isDir && !SKIP_DIR.test(e.name)) {
        try { const s = fs.statSync(path.join(dir, e.name)); isFile = s.isFile(); isDir = s.isDirectory(); } catch { /* unreadable */ }
      }
      if (isFile) {
        const m = e.name.match(pattern);
        if (m && !e.name.startsWith('~$')) found.push({ path: path.join(dir, e.name), version: versionOf(m), depth });
      } else if (isDir && depth < MAX_DEPTH && !SKIP_DIR.test(e.name)) {
        walk(path.join(dir, e.name), depth + 1);
      }
    }
  };
  for (const root of candidateRoots()) walk(root, 0);
  const unique = [...new Map(found.map((f) => [f.path.toLowerCase(), f])).values()];
  return unique.sort((a, b) => (newer(a.version, b.version) ? -1 : newer(b.version, a.version) ? 1 : a.depth - b.depth)).map((f) => f.path);
}

// -> { path, source: 'env' | 'auto' | 'off' | 'none', note }
function resolveWorkbook(env) {
  const name = `${envKey(env)}_WORKBOOK`;
  // %USERPROFILE% / ${USERPROFILE} / ~ in .env: one .env line works on every colleague's PC
  const set = (process.env[name] ?? '').trim().replace(/^"|"$/g, '')
    .replace(/%([A-Za-z_]+)%|\$\{([A-Za-z_]+)\}/g, (m, a, b) => process.env[a || b] ?? m)
    .replace(/^~(?=[\\/])/, os.homedir());
  if (process.env.WORKBOOK_SYNC === 'false' || isOff(set)) {
    return { path: '', source: 'off', note: `workbook sync is off (${process.env.WORKBOOK_SYNC === 'false' ? 'WORKBOOK_SYNC=false' : `${name}=${set}`})` };
  }
  if (set && /^https?:/i.test(set)) {
    // a SharePoint link cannot be written: fall through to the synced copy
  } else if (set && fs.existsSync(set)) {
    return { path: set, source: 'env', note: `${name} (.env)` };
  }
  const auto = findWorkbooks(env)[0];
  const why = !set ? `${name} not set in .env` : /^https?:/i.test(set) ? `${name} is a web link, not a file on this PC` : `${name} in .env not found on this PC (${set})`;
  if (auto) return { path: auto, source: 'auto', note: `${why}: found the synced workbook automatically` };
  return {
    path: '', source: 'none',
    note: `${why}, and no synced "${WORKBOOK_FILES[String(env).toUpperCase()]?.source ?? env}" file under ${candidateRoots().join(' ; ') || 'your OneDrive folders'}. ` +
      'Open the Baseline library on SharePoint > Sync (or Add shortcut to My files), wait for OneDrive, or set ' + `${name}=<full path of the .xlsx> in .env`
  };
}

// First Python that can import openpyxl: PYTHON (.env), python, py -3, python3
let pythonCache;
function findPython() {
  if (pythonCache !== undefined) return pythonCache;
  const tries = [process.env.PYTHON && [process.env.PYTHON], ['python'], ['py', '-3'], ['python3']].filter(Boolean);
  let bare = null;
  for (const [cmd, ...pre] of tries) {
    const run = spawnSync(cmd, [...pre, '-c', 'import openpyxl, sys; print(sys.version.split()[0])'], { encoding: 'utf8' });
    if (run.status === 0) return (pythonCache = { cmd, pre, version: run.stdout.trim(), note: '' });
    const plain = spawnSync(cmd, [...pre, '--version'], { encoding: 'utf8' });
    if (!bare && plain.status === 0 && /Python 3/.test(plain.stdout + plain.stderr)) bare = [cmd, ...pre];
  }
  pythonCache = {
    cmd: '', pre: [], version: '',
    note: bare ? `Python found (${bare.join(' ')}) but openpyxl is missing: run  ${bare.join(' ')} -m pip install openpyxl jinja2`
      : 'Python 3 not found: install it from python.org (tick "Add python.exe to PATH"), then  python -m pip install openpyxl jinja2'
  };
  return pythonCache;
}

// Excel desktop keeps "~$<name>" next to an open workbook; its owner name is inside
function lockOwner(workbook) {
  const lock = path.join(path.dirname(workbook), `~$${path.basename(workbook).slice(2)}`);
  const alt = path.join(path.dirname(workbook), `~$${path.basename(workbook)}`);
  for (const f of [lock, alt]) {
    try {
      const buf = fs.readFileSync(f);
      const len = buf[0];
      return buf.slice(1, 1 + len).toString('latin1').trim() || 'someone';
    } catch { /* no lock file */ }
  }
  return '';
}

// Rows THIS PC wrote into the workbook (per environment, git-ignored): written again when a colleague's
// upload from an older copy wipes them (OneDrive uploads whole files). See update_workbook.py.
const workbookLedger = (root, env) => path.join(root, '.workbook-ledger', `${String(env).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`);

// SharePoint link of the environment's workbook (Doc.aspx ... from the browser), for the Excel Online sync:
// .env UAT_APH_WORKBOOK_URL / UAT_FASSBAYAR_WORKBOOK_URL. Internal link: kept in .env, never in the repo.
const workbookUrl = (env) => (process.env[`${envKey(env)}_WORKBOOK_URL`] ?? '').trim().replace(/^"|"$/g, '');
// Excel Online sync on: .env WORKBOOK_EXCEL_ONLINE=true (and the link above)
const excelOnlineOn = (env) => process.env.WORKBOOK_EXCEL_ONLINE === 'true' && /^https:\/\//.test(workbookUrl(env));

// Run tools/workbook-results/excel-online-sync.js for the rows update_workbook.py --emit wrote; returns its output lines
function syncThroughExcelOnline(env, emitFile) {
  // --clear-area-filter: a co-author's Area filter (APH, 1-2 Dec 2026) is cleared for the sync's own session only
  const run = spawnSync(process.execPath, [path.join(__dirname, 'excel-online-sync.js'), '--url', workbookUrl(env), '--emit', emitFile, '--clear-area-filter', '--clear-filters'],
    // ~7 s per row: a full run (130+ rows) needs well over 15 min (3 Dec 2026: Fassbayar was killed at 15 min)
    { encoding: 'utf8', timeout: 4 * 60 * 60_000 });
  return { ok: run.status === 0, out: `${run.stdout ?? ''}${run.stderr ?? ''}`.trim() };
}

module.exports = { WORKBOOK_FILES, resolveWorkbook, findWorkbooks, findPython, lockOwner, envKey, workbookLedger, workbookUrl, excelOnlineOn, syncThroughExcelOnline };
