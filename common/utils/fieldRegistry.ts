import * as fs from 'node:fs';
import * as path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Locator } from '@playwright/test';
import { ENV_NAME } from '../../portals.config';
// The workbook tools are local only in Derrick's repo (not committed since 2 Dec 2026): without them refresh() fails,
// no field_registry.json is made and the test skips
const workbookTools = path.join(__dirname, '..', '..', 'tools', 'workbook-results', 'workbook.js');
const noTools = () => { throw new Error('tools/workbook-results is not on this PC'); };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { resolveWorkbook, findPython } = fs.existsSync(workbookTools) ? require(workbookTools) : { resolveWorkbook: noTools, findPython: noTools };

// The workbook's Field Registry for one screen (label, HTML id, maxlength, default, options, hint per element),
// read from report-notes/<env>/field_registry.json. That file is made from THIS PC's workbook by
// tools/workbook-results/export_field_registry.py (again when the workbook is newer) and stays LOCAL (git-ignored),
// like sheet_expected.json: the sheet's internal text, the repo is public. No workbook on the PC: null (test skips).
// First used by TC-COMP-042 (baseline CMP-007, Add a Company form, 1 Dec 2026).

export interface RegistryRow {
  fieldId: string; section: string; label: string; type: string; name: string; id: string; locator: string;
  control: string; maxlength: string; default: string; options: string; hint: string; error: string; readOnly: string; notes: string;
}
// Validation Rules sheet row (3 Dec 2026): rule name, its regex as written in the sheet (APH "/^...$/", Fassbayar "^...$"),
// where it is applied ("city (CMP-S02), city (CMP-S20)" / "fullName (CMP-S02/S06/S15/S17)" / "businessName") and its message
export interface ValidationRule { rule: string; regex: string; appliedTo: string; message: string }
export interface Registry { rows: RegistryRow[]; options: Record<string, string[]>; rules: ValidationRule[] }
// options mismatch: elementId = the <select>, showOption = the portal's option that differs (picked on screen for the
// failure screenshot, 18 Dec 2026)
export interface RegistryCheck { fieldId: string; label: string; what: string; expected: string; actual: string; elementId?: string; showOption?: string }

const root = path.resolve(__dirname, '..', '..');
const cacheFile = path.join(root, 'report-notes', ENV_NAME.toLowerCase(), 'field_registry.json');

function refresh(screen: string): void {
  const workbook: string = resolveWorkbook(ENV_NAME).path;
  if (!workbook || !fs.existsSync(workbook)) return;
  let has = false;
  let cached: string[] = [];
  try {
    cached = Object.keys(JSON.parse(fs.readFileSync(cacheFile, 'utf8')).screens ?? {});
    has = cached.includes(screen);
  } catch { /* no cache yet */ }
  const stale = !has || fs.statSync(cacheFile).mtimeMs < fs.statSync(workbook).mtimeMs;
  if (!stale) return;
  const python = findPython();
  if (!python.cmd) return;
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  // export the screens already cached too (3 Dec 2026): several tests use different screens (S02, S19, S20, ...)
  const screens = [...new Set([...cached, screen])].join(',');
  spawnSync(python.cmd, [...python.pre, path.join(root, 'tools', 'workbook-results', 'export_field_registry.py'),
    '--workbook', workbook, '--screens', screens, '--out', cacheFile], { encoding: 'utf8' });
}

export function fieldRegistry(screen: string): Registry | null {
  try { refresh(screen); } catch { /* keep the old cache */ }
  try {
    const d = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    const rows: RegistryRow[] | undefined = d.screens?.[screen];
    return rows?.length ? { rows, options: d.options ?? {}, rules: d.rules ?? [] } : null;
  } catch { return null; }
}

// The registry with the portal's decided rows replaced (portals.config companyScreens.registryDecisions): the
// replaced values, plus the reasons to show as findings
export function withDecisions(rows: RegistryRow[], decisions: Record<string, Partial<RegistryRow> & { why: string }>): { rows: RegistryRow[]; notes: string[] } {
  const notes: string[] = [];
  const out = rows.map((r) => {
    const d = decisions[r.fieldId];
    if (!d) return r;
    const { why, ...values } = d;
    notes.push(`${r.fieldId} ${r.label}: ${why}`);
    return { ...r, ...values };
  });
  return { rows: out, notes };
}

// Rows of the form ITSELF (step 1): not the Review / Confirm step, not validation messages, not result flags
export const formRows = (rows: RegistryRow[]): RegistryRow[] => rows.filter((r) =>
  !/^(Review & Confirm|Confirm page|Validation messages)/i.test(r.section) && !/Confirm-page/i.test(r.notes) && !/flag/i.test(r.type));

// Every row of the form checked against the page, in the browser. Returns the rows that do NOT match.
//   Section / Step / Display label / Button: its text (Suggested Locator text="...", else the label) is on the screen.
//   Input: the element exists (HTML id, else name); maxlength; default (checked / unchecked / selected / value or
//   placeholder); options (an OPT_ key or "a | b" / "a / b"; "..." in a list = only its first and last items are
//   checked); hint text on the screen; read-only.
export async function checkFormAgainstRegistry(scope: Locator, reg: Registry, rows: RegistryRow[]): Promise<RegistryCheck[]> {
  return scope.evaluate((root, arg) => {
    const { rows, options } = arg as { rows: RegistryRow[]; options: Record<string, string[]> };
    const n = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ').trim();
    const text = n((root as HTMLElement).innerText);
    // labels of parts shown only after a tick / choice (SSO identifier, API client ID / secret, CVM limit) are in the
    // page but hidden: present = OK; only labels missing from the page altogether are reported
    const allText = n(root.textContent);
    const out: { fieldId: string; label: string; what: string; expected: string; actual: string; elementId?: string; showOption?: string }[] = [];
    const bad = (r: RegistryRow, what: string, expected: string, actual: string, more: { elementId?: string; showOption?: string } = {}) => out.push({ fieldId: r.fieldId, label: r.label, what, expected, actual, ...more });
    const listOf = (spec: string): string[] => /^OPT_\w+$/.test(spec) ? (options[spec] ?? []) : spec.split(/\s\|\s|\s\/\s/).map(n).filter(Boolean);
    for (const r of rows) {
      const isInput = /input/i.test(r.type);
      if (!isInput) {
        const want = n((r.locator.match(/^text="(.*)"$/) ?? [])[1] ?? r.label).replace(/^\*\s*/, '');
        if (want && !text.includes(want) && !allText.includes(want)) bad(r, 'text on the screen', want, '(not on the page)');
        continue;
      }
      const el = (r.id && document.getElementById(r.id)) || (r.name ? document.querySelector(`[name="${r.name}"]`) : null);
      if (!el) { if (r.id || r.name) bad(r, 'element', `#${r.id || r.name}`, '(not on the page)'); continue; }
      const e = el as HTMLInputElement & HTMLSelectElement;
      const tag = e.tagName.toLowerCase();
      const kind = tag === 'input' ? (el as HTMLInputElement).type : tag;
      if (/^\d+$/.test(r.maxlength) && (e.getAttribute('maxlength') ?? '') !== r.maxlength) bad(r, 'maxlength', r.maxlength, e.getAttribute('maxlength') ?? '(none)');
      const d = r.default;
      if (d) {
        if (kind === 'checkbox' || kind === 'radio') {
          const want = /\(checked\)|^checked$/i.test(d) ? true : /^unchecked$/i.test(d) ? false : null;
          if (want !== null && e.checked !== want) bad(r, 'default', want ? 'checked' : 'unchecked', e.checked ? 'checked' : 'unchecked');
        } else if (tag === 'select') {
          const want = n(d.replace(/\((default|placeholder)\)/i, ''));
          const sel = Array.from(e.selectedOptions).map((o) => n(o.text));
          if (want && !sel.includes(want)) bad(r, 'default (selected)', want, sel.join(', ') || '(none)');
        } else if (!/placeholder$/i.test(n(d)) || /\(placeholder\)/i.test(d)) {
          const want = n(d.replace(/\((default|placeholder)\)/i, ''));
          if (want && n(e.value) !== want && n(e.getAttribute('placeholder')) !== want) bad(r, 'default (value / placeholder)', want, `value "${e.value}", placeholder "${e.getAttribute('placeholder') ?? ''}"`);
        }
      }
      if (r.options && tag === 'select') {
        const want = listOf(r.options);
        const got = Array.from(e.options).map((o) => n(o.text)).filter((o) => o && !/^(select one|-- ?select)/i.test(o) || want.includes(o));
        // "…" / "... (full list not captured)" in the sheet's list = a sample: check its items before / after only
        const dots = want.findIndex((w) => /^(…|\.\.\.)/.test(w));
        // an option cut short with "..." / "…" (sheet or portal, e.g. "1520 - General Contractors – Residential and Co...")
        // matches by its start: the sheet and the portal cut long MCC names at different lengths
        const cutText = (s: string) => s.replace(/\s*(…|\.\.\.)$/, '');
        const same = (w: string, g: string | undefined) => g !== undefined && (w === g
          || (/(…|\.\.\.)$/.test(w) && !/^(…|\.\.\.)/.test(w) && cutText(g).startsWith(cutText(w))));
        const ok = dots < 0 ? got.length === want.length && want.every((w, i) => same(w, got[i]))
          : want.slice(0, dots).every((w, i) => same(w, got[i])) && want.slice(dots + 1).every((w, i, a) => same(w, got[got.length - a.length + i]));
        if (want.length && !ok) {
          const cut = (a: string[]) => a.length > 8 ? `${a.slice(0, 8).join(', ')} (+${a.length - 8} more)` : a.join(', ');
          const missing = want.filter((w) => !/^(…|\.\.\.)/.test(w) && !got.some((g) => same(w, g)));
          const extra = dots < 0 ? got.filter((g) => !want.some((w) => same(w, g))) : [];
          // the portal's option to show: the first one that differs from the sheet's list, else the first extra one
          const upTo = dots >= 0 ? dots : want.length;
          const at = want.slice(0, upTo).findIndex((w, i) => !same(w, got[i]));
          const showOption = at >= 0 ? got[at] : extra[0];
          bad(r, `options (${r.options})`, cut(want), `${got.length} options${missing.length ? `; missing: ${cut(missing)}` : ''}${extra.length ? `; extra: ${cut(extra)}` : ''}${!missing.length && !extra.length ? '; same options, other order' : ''}${dots >= 0 ? `; first: ${cut(got.slice(0, dots))}` : ''}`,
            { elementId: e.id || undefined, showOption: showOption || undefined });
        }
      }
      // a hint with a number ("Max characters: 500 remaining") holds the number in a counter box: compare the words
      const noDigits = (t: string) => n(t.replace(/\d+/g, ' '));
      if (r.hint && !text.includes(n(r.hint)) && !noDigits(allText).includes(noDigits(r.hint))) bad(r, 'hint', n(r.hint), '(not on the screen)');
      if (/^(yes|y|true)$/i.test(r.readOnly) && !e.readOnly && !e.disabled) bad(r, 'read-only', 'read-only', 'editable');
    }
    return out;
  }, { rows, options: reg.options });
}

// The Validation Rules row that applies to a field (HTML id / name) on a screen, e.g. ruleFor(reg, 'city', 'SCR-CMP-S20').
// "field (CMP-S02, ...)" entries count only for the screens named; a bare "field" entry applies to every screen.
export function ruleFor(reg: Registry, field: string, screen: string): { rule: ValidationRule; re: RegExp; min: number; max: number } | null {
  const short = screen.replace(/^SCR-/, '').replace(/^CMP-/, '');   // "S20"
  for (const rule of reg.rules) {
    const applies = rule.appliedTo.split(/,\s*/).some((entry) => {
      const m = entry.trim().match(/^([\w]+)\s*(?:\(([^)]*)\))?/);
      if (!m || m[1] !== field) return false;
      return !m[2] || m[2].split(/[\/,\s]+/).some((sc) => sc.replace(/^CMP-/, '') === short);
    });
    if (!applies || !/^\/?\^/.test(rule.regex)) continue;
    const body = rule.regex.replace(/^\//, '').replace(/\/[a-z]*$/, '');
    let re: RegExp;
    try { re = new RegExp(body); } catch { continue; }
    const q = body.match(/\{(\d+)(?:,(\d+))?\}\$?$/) ?? body.match(/\{(\d+)(?:,(\d+))?\}\)?\$/);
    const min = q ? Number(q[1]) : 1;
    const max = q ? Number(q[2] ?? q[1]) : 0;   // 0 = no length in the rule
    return { rule, re, min, max };
  }
  return null;
}
