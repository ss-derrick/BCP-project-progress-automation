// Write synced results into the SharePoint workbook THROUGH EXCEL ONLINE (co-authoring): Excel merges these edits with
// anyone else's open session, so they reach SharePoint even while a colleague has the workbook open - unlike the
// OneDrive whole-file upload, which an open Excel session holds back or overwrites (seen 1 Dec 2026).
//
// Safety (lessons of 1 Dec 2026, a block paste into a filtered sheet landed in the wrong rows):
//   - ONE ROW AT A TIME, never a multi-row paste;
//   - before writing a row, column A must show that row's TC ID (read through the formula bar); a hidden row (filter),
//     a moved row or anything unexpected = the row is SKIPPED and reported, never guessed;
//   - Defect ID is never written (update_workbook.py does not emit it);
//   - values are TYPED cell by cell through the formula bar (no clipboard: it is shared with the person using the PC;
//     1 Dec 2026 a failed clipboard write pasted old text into FB rows 62 / 70), every cell read back; a mismatch STOPS it.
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
const SKIP_COLS = (process.env.EXCEL_ONLINE_SKIP_COLS ?? 'Y').split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);
const colIndex = (c) => [...c].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);

let openCtx = null;   // closed on an error too, or the profile stays locked for the next run
async function openWorkbook(url, headless) {
  const { chromium } = require(path.resolve(__dirname, '..', '..', 'node_modules', '@playwright', 'test'));
  fs.mkdirSync(PROFILE, { recursive: true });
  const ctx = await chromium.launchPersistentContext(PROFILE, { channel: 'msedge', headless, viewport: { width: 1600, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'] });
  openCtx = ctx;
  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto(url, { timeout: 120_000 });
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
  // a pop-up / edit state can cover the Name Box (seen 2 Dec 2026 overnight): Escape and try again
  const goTo = async (cell) => {
    for (let k = 0; ; k++) {
      try { await nameBox.click({ timeout: 15_000 }); break; } catch (e) {
        if (k >= 2) throw e;
        await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(2000);
      }
    }
    await nameBox.fill(cell); await nameBox.press('Enter'); await page.waitForTimeout(1200); return (await nameBox.inputValue()).toUpperCase(); };
  const bar = async () => ((await formula.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
  // the formula bar can still show the previous cell for a moment: read until two reads agree
  // the Name Box can ignore a jump (3 Dec 2026: after 4 rows every read showed the last typed date): Escape out of any
  // edit state and jump again until the Name Box shows THIS cell, else the bar is stale and the read is ''
  const read = async (cell) => {
    let at = '';
    for (let k = 0; k < 3 && at !== cell; k++) {
      if (k) { await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(2000); }
      at = await goTo(cell);
    }
    if (at !== cell) return '';
    let last = await bar();
    for (let k = 0; k < 5; k++) { await page.waitForTimeout(800); const now = await bar(); if (now === last) return now; last = now; }
    return last;
  };
  const same = (shown, want) => shown === want || (/^\d{4}-\d{2}-\d{2}$/.test(want) && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(shown));
  // TYPE the value into the cell through the formula bar - no clipboard. (1 Dec 2026: the system clipboard is shared with
  // the person using the PC; a clipboard write that failed while the window had no focus made Ctrl+V paste old text.)
  const typeCell = async (cell, text) => {
    if ((await goTo(cell)) !== cell) return false;
    // the typing must go into the formula bar of THIS cell: never type while the Name Box (or anything else) has focus
    let inBar = false;
    for (let k = 0; k < 3 && !inBar; k++) {
      await page.waitForTimeout(600);
      await formula.click();
      await page.waitForTimeout(400);
      inBar = await frame.evaluate(() => !!document.activeElement?.closest?.('#formulaBarTextDivId, [id^="formulaBarTextDivId"]')).catch(() => false);
    }
    if (process.env.EXCEL_ONLINE_DEBUG) { console.log(`[excel-online]   ${cell}: formula bar focused = ${inBar}, active = ${await frame.evaluate(() => `${document.activeElement?.tagName}#${document.activeElement?.id}.${document.activeElement?.className}`.slice(0, 120))}`); await page.screenshot({ path: path.join(os.tmpdir(), `excel-online-${cell}.png`) }); }
    if (!inBar) { await page.keyboard.press('Escape'); return false; }
    await page.keyboard.press('Control+A');
    // real key presses (Excel ignores text inserted into its editor without key events: the cell kept its old value, 2 Dec 2026)
    if (text) await page.keyboard.type(text, { delay: 5 }); else await page.keyboard.press('Delete');
    await page.waitForTimeout(500);
    if (process.env.EXCEL_ONLINE_DEBUG) console.log(`[excel-online]   ${cell}: bar before Enter = "${(await bar()).slice(0, 120)}"`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    if (process.env.EXCEL_ONLINE_DEBUG) await page.screenshot({ path: path.join(os.tmpdir(), `excel-online-${cell}-after.png`) });
    let got = await read(cell); const want = text.replace(/\s+/g, ' ').trim();
    // Excel Online can still be saving a long cell (11 Dec 2026: U6 read back cut off mid-text): read once more after 2 s
    if (!same(got, want)) { await page.waitForTimeout(2000); got = await read(cell); }
    if (!same(got, want)) console.log(`[excel-online]   ${cell} reads "${got.slice(0, 200)}"\n[excel-online]   expected "${want.slice(0, 200)}"`);
    return same(got, want);
  };

  // Excel for the web opens a workbook on the tab it was last saved on (APH, 8 Dec 2026: another tab, so A41 read
  // "Area" and every row was skipped). Go to the results sheet first; later cell references stay on it.
  const SHEET = process.env.EXCEL_ONLINE_SHEET || 'Test Case Library';
  await goTo(`'${SHEET}'!A1`).catch(() => '');
  await page.waitForTimeout(2000);
  console.log(`[excel-online] sheet "${SHEET}" selected (Name Box ${await nameBox.inputValue().catch(() => '?')})`);

  const written = []; const skipped = [];
  // --clear-area-filter: a co-author's filter on Area (D) hides rows. Cleared for THIS session only (Excel for the web
  // keeps filters per person while co-authoring; theirs is untouched). The funnel sits at the right edge of D1: found from
  // the box Excel draws round the selected cell (column widths change, so no fixed position; 2 Dec 2026).
  if (process.argv.includes('--clear-area-filter')) {
    await goTo('D1');
    const box = await frame.evaluate(() => Array.from(document.querySelectorAll('.ewr-selection-inner-border'))
      .map((e) => e.getBoundingClientRect()).find((r) => r.left >= 0 && r.width > 20)).catch(() => null);
    const at = box ? { x: Math.round(box.right - 10), y: Math.round((box.top + box.bottom) / 2) } : { x: 522, y: 271 };
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(2500);
    const item = frame.getByText(/Clear Filter From 'Area'/i).first();
    // greyed out = no filter on Area (e.g. the Fassbayar sheet): just close the menu
    if (await item.count() && await item.isEnabled().catch(() => false) && !(await item.locator('xpath=ancestor::*[@aria-disabled="true"][1]').count())) {
      await item.click({ timeout: 10_000 }).catch(() => page.keyboard.press('Escape'));
      console.log('[excel-online] Area filter cleared for this session');
    } else { await page.keyboard.press('Escape'); console.log('[excel-online] no Area filter to clear'); }
    await page.waitForTimeout(4000);
  }
  // --clear-filters: any filter in THIS session's view (APH 8 Dec 2026: Status = "Not Run" hid every row that had a
  // result). Excel for the web keeps filters per person while co-authoring, as for the Area filter above:
  // Home > Sort & Filter > Clear, only when the status bar says "Filters applied".
  if (process.argv.includes('--clear-filters') && await frame.getByText('Filters applied').first().isVisible().catch(() => false)) {
    await frame.getByRole('button', { name: /Sort (&|and) Filter/i }).first().click().catch(() => {});
    await page.waitForTimeout(1500);
    const clear = frame.getByRole('menuitem', { name: /^Clear$/ }).first();
    if (await clear.count()) { await clear.click().catch(() => {}); console.log('[excel-online] filters cleared for this session (Sort & Filter > Clear)'); }
    else { await page.keyboard.press('Escape'); console.log('[excel-online] "Filters applied" but no Clear in Sort & Filter: rows may be skipped'); }
    await page.waitForTimeout(3000);
    await goTo(`'${SHEET}'!A1`).catch(() => '');
  }
  if (writes[0]) await read(`A${writes[0].row}`);
  if (process.env.EXCEL_ONLINE_DEBUG && writes[0]) {
    console.log(`[excel-online]   debug: A${writes[0].row} reads "${(await read(`A${writes[0].row}`)).slice(0, 80)}", Name Box "${await nameBox.inputValue().catch(() => '?')}", sheet tab "${await frame.locator('[role="tab"][aria-selected="true"]').first().innerText().catch(() => '?')}"`);
    await page.screenshot({ path: path.join(os.tmpdir(), 'excel-online-first-row.png') });
  }
  for (const w of writes) {
    let shown = await read(`A${w.row}`);
    if (shown !== w.id) { await page.keyboard.press('Escape'); await page.waitForTimeout(3000); shown = await read(`A${w.row}`); }
    if (shown !== w.id) { skipped.push(`${w.id} (row ${w.row}): column A shows "${shown.slice(0, 30)}" (hidden by a filter, moved, or not loaded)`); continue; }
    let ok = true; let bad = '';
    // Y (Build) is a hidden column in the shared sheets: a hidden cell cannot be read back, so it is left out here
    for (const c of Object.keys(w.cells).filter((c) => !SKIP_COLS.includes(c)).sort((a, b) => colIndex(a) - colIndex(b))) {
      if (!(await typeCell(`${c}${w.row}`, String(w.cells[c] ?? '').replace(/[\t\r\n]+/g, ' ')))) { ok = false; bad = `${c}${w.row}`; break; }
    }
    // optional read-only checks: cells that must still hold their value (e.g. Defect ID), reported, never written
    for (const [c, want] of Object.entries(w.check ?? {})) {
      const got = await read(`${c}${w.row}`);
      if (got !== String(want ?? '').replace(/\s+/g, ' ').trim()) console.log(`[excel-online]   CHECK ${c}${w.row}: shows "${got.slice(0, 60)}", expected "${String(want ?? '').slice(0, 60)}"`);
    }
    (ok ? written : skipped).push(ok ? `${w.id} (row ${w.row})` : `${w.id} (row ${w.row}): ${bad} did not read back as written - STOPPED, check this row`);
    if (!ok) break;   // never carry on after a write that could not be verified
  }
  await page.waitForTimeout(6000);   // let Excel Online save
  await ctx.close();
  console.log(`[excel-online] ${written.length ? '✔' : '✘'} written through Excel Online: ${written.length} row(s)${skipped.length ? `, skipped ${skipped.length}` : ''}`);
  for (const s of skipped) console.log(`[excel-online]   skipped ${s}`);
  return skipped.length && !written.length ? 1 : 0;
}

main().then((code) => process.exit(code)).catch(async (e) => { console.log('[excel-online] ✘', e.message); await openCtx?.close().catch(() => {}); process.exit(1); });
