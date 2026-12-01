// Write synced results into the SharePoint workbook THROUGH EXCEL ONLINE (co-authoring): Excel merges these edits with
// anyone else's open session, so they reach SharePoint even while a colleague has the workbook open - unlike the
// OneDrive whole-file upload, which an open Excel session holds back or overwrites (seen 1 Dec 2026).
//
// Safety (lessons of 1 Dec 2026, a block paste into a filtered sheet landed in the wrong rows):
//   - ONE ROW AT A TIME, never a multi-row paste;
//   - before writing a row, column A must show that row's TC ID (read through the formula bar); a hidden row (filter),
//     a moved row or anything unexpected = the row is SKIPPED and reported, never guessed;
//   - Defect ID is never written (update_workbook.py does not emit it);
//   - the clipboard is read back before every Ctrl+V and the pasted cell read back after; any mismatch STOPS the sync
//     (1 Dec 2026: a clipboard write that failed silently pasted the previous row's text into FB rows 62 / 70).
//
// Input: the JSON that update_workbook.py --emit writes: [{ id, row, cells: { "B": "...", "T": "...", ... } }]
//   node tools/workbook-results/excel-online-sync.js --url <workbook Doc.aspx link> --emit <file.json>
//   node tools/workbook-results/excel-online-sync.js --login [--url <link>]      (one-time Microsoft sign-in)
// Profile (signed in once, outside the project): %LOCALAPPDATA%\system-portal-automation\excel-online-profile
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const PROFILE = path.join(process.env.LOCALAPPDATA || os.homedir(), 'system-portal-automation', 'excel-online-profile');
const colIndex = (c) => [...c].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);

async function openWorkbook(url, headless) {
  const { chromium } = require(path.resolve(__dirname, '..', '..', 'node_modules', '@playwright', 'test'));
  fs.mkdirSync(PROFILE, { recursive: true });
  const ctx = await chromium.launchPersistentContext(PROFILE, { channel: 'msedge', headless, viewport: { width: 1600, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'] });
  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto(url);
  let frame = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 180_000 && !frame) {
    for (const f of page.frames()) if (await f.locator('#FormulaBar-NameBox-input').count().catch(() => 0)) { frame = f; break; }
    if (!frame) await page.waitForTimeout(2000);
  }
  return { ctx, page, frame };
}

async function main() {
  const url = arg('--url');
  if (process.argv.includes('--login')) {
    if (!url) { console.log('[excel-online] --login needs --url <workbook link> (UAT_<ENV>_WORKBOOK_URL)'); return 1; }
    console.log('[excel-online] sign in with your Microsoft account in the Edge window (up to 3 minutes) ...');
    const { ctx, frame } = await openWorkbook(url, false);
    console.log(frame ? '[excel-online] signed in: the workbook opened. This profile is remembered.' : '[excel-online] the workbook did not open (not signed in?)');
    await ctx.close();
    return frame ? 0 : 1;
  }
  const emitFile = arg('--emit');
  const writes = emitFile && fs.existsSync(emitFile) ? JSON.parse(fs.readFileSync(emitFile, 'utf8')) : [];
  if (!url || !writes.length) { console.log(`[excel-online] nothing to write${url ? '' : ' (no workbook link)'}`); return 0; }

  const { ctx, page, frame } = await openWorkbook(url, process.env.EXCEL_ONLINE_HEADED !== 'true');
  if (!frame) { console.log('[excel-online] ✘ the workbook did not open: sign in once with  npm run workbook:excel-login -- <ENV>'); await ctx.close(); return 1; }
  await page.waitForTimeout(4000);
  const nameBox = frame.locator('#FormulaBar-NameBox-input');
  const formula = frame.locator('#formulaBarTextDivId_textElement, #formulaBarTextDivId').first();
  const goTo = async (cell) => { await nameBox.click(); await nameBox.fill(cell); await nameBox.press('Enter'); await page.waitForTimeout(1200); return (await nameBox.inputValue()).toUpperCase(); };
  const read = async (cell) => { await goTo(cell); return ((await formula.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim(); };
  const paste = async (cell, text) => {
    if ((await goTo(cell)) !== cell) return false;
    await page.bringToFront();
    // the clipboard must hold THIS text before Ctrl+V (1 Dec 2026: a failed write left the previous row's text there,
    // and it was pasted into rows 62 / 70 of the Fassbayar sheet)
    let clip = '';
    for (let k = 0; k < 5 && clip !== text; k++) {
      await frame.evaluate(async (t) => navigator.clipboard.writeText(t), text).catch(() => {});
      await page.waitForTimeout(400);
      clip = await frame.evaluate(async () => navigator.clipboard.readText()).catch(() => '');
    }
    if (clip !== text) return false;
    if ((await nameBox.inputValue()).toUpperCase() !== cell) return false;
    await page.keyboard.press('Control+V');
    await page.waitForTimeout(2500);
    if ((await nameBox.inputValue()).toUpperCase() !== cell) { await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); return false; }
    // read the first pasted cell back (a date shows as m/d/yyyy)
    const want = text.split('\t')[0].replace(/\s+/g, ' ').trim();
    await page.waitForTimeout(1000);
    const shown = ((await formula.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    return shown === want || (/^\d{4}-\d{2}-\d{2}$/.test(want) && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(shown));
  };

  const written = []; const skipped = [];
  // reading A of the first row twice: the formula bar shows the previous cell until the grid has settled
  if (writes[0]) await read(`A${writes[0].row}`);
  for (const w of writes) {
    const shown = await read(`A${w.row}`);
    if (shown !== w.id) { skipped.push(`${w.id} (row ${w.row}): column A shows "${shown.slice(0, 30)}" (hidden by a filter, moved, or not loaded)`); continue; }
    // the row's cells in column order, written as runs of adjacent columns (a gap, e.g. Defect ID, is left alone)
    const cols = Object.keys(w.cells).sort((a, b) => colIndex(a) - colIndex(b));
    const runs = [];
    for (const c of cols) {
      const last = runs[runs.length - 1];
      if (last && colIndex(c) === colIndex(last[last.length - 1]) + 1) last.push(c); else runs.push([c]);
    }
    let ok = true;
    for (const run of runs) {
      const text = run.map((c) => String(w.cells[c] ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t');
      if (!(await paste(`${run[0]}${w.row}`, text))) { ok = false; break; }
    }
    (ok ? written : skipped).push(ok ? `${w.id} (row ${w.row})` : `${w.id} (row ${w.row}): the paste did not go into the cell or did not read back - STOPPED, check this row`);
    if (!ok) break;   // never carry on after a paste that could not be verified
  }
  await page.waitForTimeout(6000);   // let Excel Online save
  await ctx.close();
  console.log(`[excel-online] ${written.length ? '✔' : '✘'} written through Excel Online: ${written.length} row(s)${skipped.length ? `, skipped ${skipped.length}` : ''}`);
  for (const s of skipped) console.log(`[excel-online]   skipped ${s}`);
  return skipped.length && !written.length ? 1 : 0;
}

main().then((code) => process.exit(code)).catch((e) => { console.log('[excel-online] ✘', e.message); process.exit(1); });
