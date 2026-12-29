import type { Page } from '@playwright/test';
import type { FailTarget } from './failTargets';

// Marked screenshots for the report, so the problem is visible ON the picture:
//   - a caption bar on top: which step this screen is ("After Submit (...): went to Review & Confirm")
//   - every error / validation message on screen boxed in red with an "ERROR SHOWN" tag
//   - for a failed test: a red banner listing each failed check in plain words (what was checked,
//     what was expected, what the portal showed)
// The marks are added just before the screenshot and removed right after (the page is not changed).

export interface ScreenMarks {
  caption: string;
  failures?: string[];        // red "FAILED" banner lines
}

// Messages the portal shows for errors / validation (leaf elements only, so the box is tight)
const ERROR_TEXT = /An error has occurred|Page not found|Please (enter|select|upload|key in)|Invalid|Duplicat|not exist|No record found|account is suspended|Access Denied|is required|not allowed/i;

export async function markScreen(page: Page, marks: ScreenMarks): Promise<void> {
  await page.evaluate(({ caption, failures, errorText }) => {
    const re = new RegExp(errorText, 'i');
    const vis = (e: Element) => {
      const r = (e as HTMLElement).getBoundingClientRect();
      const st = getComputedStyle(e as HTMLElement);
      return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
    };
    // 1. error / validation messages: #xxxError, .errorMsg, or a small leaf element with an error text
    const seen = new Set<Element>();
    const found: string[] = [];
    const candidates = Array.from(document.querySelectorAll('[id$="Error"], [id$="error"], .errorMsg, .error, label, span, div, p, td, li, b, font'));
    for (const el of candidates) {
      if (!vis(el) || el.closest('#qa-mark-banner')) continue;
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (!text || text.length > 160) continue;
      const byId = /error$/i.test(el.id) || el.classList.contains('errorMsg') || el.classList.contains('error');
      const isLeaf = Array.from(el.children).every((c) => !(c.textContent ?? '').trim() || ['BR', 'B', 'I', 'SPAN', 'FONT'].includes(c.tagName));
      if (!(byId || (isLeaf && re.test(text)))) continue;
      if (Array.from(seen).some((s) => s.contains(el) || el.contains(s))) continue;
      seen.add(el);
      found.push(text);
      const h = el as HTMLElement;
      h.dataset.qaOldStyle = h.getAttribute('style') ?? '';
      h.style.outline = '3px solid #d32f2f';
      h.style.outlineOffset = '2px';
      h.style.position = h.style.position || 'relative';
      const tag = document.createElement('span');
      tag.className = 'qa-mark-tag';
      tag.textContent = 'ERROR SHOWN';
      tag.style.cssText = 'position:absolute;top:-20px;left:0;background:#d32f2f;color:#fff;font:bold 11px Arial;padding:2px 6px;border-radius:3px;z-index:99999;white-space:nowrap;';
      h.appendChild(tag);
    }
    // 2. banner at the very top of the page (pushes the page down, nothing hidden)
    document.getElementById('qa-mark-banner')?.remove();
    const banner = document.createElement('div');
    banner.id = 'qa-mark-banner';
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const failed = failures && failures.length;
    banner.style.cssText = `text-align:left;font:14px Arial;line-height:1.45;padding:10px 16px;color:#fff;background:${failed ? '#b71c1c' : '#263238'};border-bottom:4px solid ${failed ? '#ff8a80' : '#90a4ae'};`;
    banner.innerHTML =
      `<div style="font-weight:bold;font-size:15px">${failed ? '&#10060; FAILED HERE: ' : '&#128247; '}${esc(caption)}</div>` +
      (failed ? `<ol style="margin:6px 0 0 18px;padding:0">${failures!.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : '') +
      (found.length ? `<div style="margin-top:4px;color:#ffcdd2">Messages on screen (boxed in red): ${found.slice(0, 5).map((f) => `"${esc(f)}"`).join(' &middot; ')}</div>` : '');
    document.body.insertBefore(banner, document.body.firstChild);
  }, { caption: marks.caption, failures: marks.failures ?? [], errorText: ERROR_TEXT.source });
}

export async function unmarkScreen(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.getElementById('qa-mark-banner')?.remove();
    document.querySelectorAll('.qa-mark-tag').forEach((t) => t.remove());
    document.querySelectorAll<HTMLElement>('[data-qa-old-style]').forEach((h) => {
      const old = h.dataset.qaOldStyle ?? '';
      if (old) h.setAttribute('style', old); else h.removeAttribute('style');
      delete h.dataset.qaOldStyle;
    });
  }).catch(() => {});
}

// CSS-only marks for screenshots taken WHILE the test is still acting (screenEveryPage): applied by
// page.screenshot({ style }) only for the instant of the capture, no DOM change that could move a click.
// Caption bar via body::before; validation messages (#...Error / .errorMsg) boxed in red.
export function cssMarks(caption: string): string {
  const text = caption.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
  return `body::before { content: "\\1F4F7  ${text}"; display:block; font:bold 15px Arial; color:#fff; background:#263238;
      padding:10px 16px; border-bottom:4px solid #90a4ae; text-align:left; }
    [id$="Error"]:not(:empty), .errorMsg:not(:empty) { outline:3px solid #d32f2f !important; outline-offset:2px; }
    body:has(#qa-mark-banner)::before { display:none; }`;  /* a step screenshot is marking the page: one caption only */
}

// CSS-only red "FAILED HERE" banner (screenshot-only, safe while the test keeps acting)
export function cssFailMarks(caption: string, failures: string[]): string {
  const q = (t: string) => t.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
  const lines = [`\\274C  FAILED HERE: ${q(caption)}`, ...failures.map((f, i) => `${i + 1}) ${q(f)}`)].join('\\A ');
  return `body::before { content: "${lines}"; display:block; white-space:pre-line; text-align:left; font:bold 14px Arial;
      line-height:1.5; color:#fff; background:#b71c1c; padding:10px 16px; border-bottom:4px solid #ff8a80; }
    body:has(#qa-mark-banner)::before { display:none; }
    [id$="Error"]:not(:empty), .errorMsg:not(:empty) { outline:3px solid #d32f2f !important; outline-offset:2px; }`;
}

// ---------- Failure card ----------
// The report picture of a failed check: what the Excel sheet expects (green) next to what the portal shows
// (red), with the screen at that moment under it. Built in a SEPARATE blank tab from a plain screenshot,
// so the portal page is never touched (safe while the test is still acting).
export interface FailureCard {
  fallback?: FailTarget[];                                 // outlined when the checks name no element (mpStep)
  testTitle: string;
  automationId: string;
  where: string;                                            // page path
  checks: { check: string; should: string; actual: string }[];
  sheet: { sheetId: string; row: number; title: string; steps: string; expected: string }[];
  // the test's last step screenshot before the failure was recorded (15 Dec 2026, TC-ADM-003): a soft check is
  // often recorded after the test has already moved on (e.g. reopened the form), so the screen "now" can be an empty
  // form while the evidence (the error message) is on the previous screen. Shown FIRST, the current screen under it.
  before?: { caption: string; body: Buffer; contentType: string };
  // the elements whose check failed (common/utils/failTargets.ts): circled in red on the screen (18 Dec 2026)
  targets?: FailTarget[];
}

// Where each failed element is on the full-page screenshot, as % of the page (so the circle stays on it at any
// image size). Not on the screen any more (hidden / page moved on) -> listed as "not on this screen".
interface Circle { n: number; label: string; name: string; box?: boolean; px?: { x: number; y: number; w: number; h: number }; left: number; top: number; width: number; height: number }
// ring around a box (page px): an ellipse touching the box's corners is sqrt(2) x its size; + 8 px margin so the
// ring never covers the text. Returned as % of the page, so it stays on the element at any image width.
// A wide or flat element (a search box, a message bar: wider than 3 x its height) gets a padded rounded BOX around it: an oval
// that flat runs through the text (Derrick 28 Dec 2026). Other elements keep the oval ring.
function ring(x: number, y: number, w: number, h: number, doc: { w: number; h: number }) {
  const box = w > 3 * h;
  const rw = box ? w + 28 : w * 1.42 + 16, rh = box ? Math.max(h + 28, 48) : Math.max(h * 1.42 + 16, 30);
  return { box, px: { x: x + w / 2 - rw / 2, y: y + h / 2 - rh / 2, w: rw, h: rh }, left: ((x + w / 2 - rw / 2) / doc.w) * 100, top: ((y + h / 2 - rh / 2) / doc.h) * 100, width: (rw / doc.w) * 100, height: (rh / doc.h) * 100 };
}
async function locateTargets(page: Page, targets: FailTarget[], shownTexts: { text: string; check: string }[] = []): Promise<{ circles: Circle[]; missing: { n: number; label: string }[] }> {
  const circles: Circle[] = [];
  const missing: { n: number; label: string }[] = [];
  const doc = await page.evaluate(() => ({
    w: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0),
    h: Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0),
    x: window.scrollX, y: window.scrollY
  })).catch(() => null);
  for (const [i, t] of targets.entries()) {
    const n = i + 1;
    const el = t.locator.first();
    const box = doc ? await el.boundingBox({ timeout: 1_500 }).catch(() => null) : null;
    if (!doc || !box || box.width === 0 || box.height === 0) { missing.push({ n, label: t.label }); continue; }
    // what the element is, in words: its label / placeholder / name / text
    const name = await el.evaluate((e) => {
      const h = e as HTMLInputElement;
      const lbl = h.id ? document.querySelector(`label[for="${CSS.escape(h.id)}"]`)?.textContent : '';
      const txt = (lbl || h.getAttribute('aria-label') || h.getAttribute('placeholder') || h.getAttribute('name') || h.id
        || (h.textContent ?? '').replace(/\s+/g, ' ').trim() || h.tagName.toLowerCase()) ?? '';
      return `${h.tagName.toLowerCase()}${h.type ? ` (${h.type})` : ''}: ${txt.trim().slice(0, 60)}`;
    }, undefined, { timeout: 1_000 }).catch(() => '');
    circles.push({ n, label: t.label, name, ...ring(box.x + doc.x, box.y + doc.y, box.width, box.height, doc) });
  }
  // A check on a VALUE read from the page (expect(text).toBe(...)) has no element: find what the portal showed
  // ("Testing", an extra label ...) on the screen by its exact text and circle that. Only when the text is on the
  // screen in 1..3 places (more = ambiguous: nothing circled rather than the wrong thing).
  if (!circles.length && doc && shownTexts.length) {
    const found = await page.evaluate((texts) => {
      const norm = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase();
      const out: { text: string; name: string; x: number; y: number; w: number; h: number }[] = [];
      for (const text of texts) {
        const want = norm(text);
        const hits: Element[] = [];
        for (const el of Array.from(document.querySelectorAll('body *'))) {
          if (['SCRIPT', 'STYLE', 'OPTION', 'HTML', 'BODY'].includes(el.tagName)) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const own = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value
            : el instanceof HTMLSelectElement ? (el.selectedOptions[0]?.text ?? '') : '';
          const leafText = Array.from(el.children).some((c) => norm(c.textContent ?? '') === want) ? '' : (el.textContent ?? '');
          if (norm(own) === want || (!own && norm(leafText) === want)) hits.push(el);
        }
        if (hits.length < 1 || hits.length > 3) continue;
        for (const el of hits) {
          // the TEXT's own box (a table cell / div is often much wider than its words): ring the words only
          let r: DOMRect = el.getBoundingClientRect();
          if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) {
            const range = document.createRange();
            range.selectNodeContents(el);
            const t = range.getBoundingClientRect();
            if (t.width && t.height) r = t;
          }
          out.push({ text, name: `${el.tagName.toLowerCase()} showing "${text}"`, x: r.x + window.scrollX, y: r.y + window.scrollY, w: r.width, h: r.height });
        }
      }
      return out.slice(0, 6);
    }, shownTexts.map((t) => t.text)).catch(() => []);
    for (const [i, f] of found.entries()) {
      const check = shownTexts.find((t) => t.text === f.text)?.check;
      circles.push({ n: i + 1, label: `found on the screen by its text "${f.text}"`,
        name: check ? `${check}: shows "${f.text}"` : f.name, ...ring(f.x, f.y, f.w, f.h, doc) });
    }
  }
  return { circles, missing };
}

// the texts the portal showed in the failed checks: "Testing" / portal has extra "A", "B" (not "is missing": not on screen)
function shownTextsOf(checks: FailureCard['checks']): { text: string; check: string }[] {
  const texts: { text: string; check: string }[] = [];
  for (const c of checks) {
    const a = c.actual ?? '';
    if (/^the portal is missing/.test(a)) continue;
    for (const m of a.matchAll(/"([^"]{2,80})"/g)) {
      const text = m[1].replace(/\s*\(#[\w-]+\)$/, '');
      if (!texts.some((t) => t.text === text)) texts.push({ text, check: c.check.replace(/^\d+\)\s*/, '') });
    }
  }
  return texts.slice(0, 5);
}

const ERROR_BOXES = `[id$="Error"]:not(:empty), .errorMsg:not(:empty) { outline:3px solid #d32f2f !important; outline-offset:2px; }`;

export async function failureCardShot(page: Page, card: FailureCard): Promise<Buffer | null> {
  let located = await locateTargets(page, card.targets ?? [], shownTextsOf(card.checks));
  // nothing outlined by the checks themselves: the fallback component of this failure type (card.fallback)
  let fromFallback = false;
  if (!located.circles.length && card.fallback?.length) {
    const fb = await locateTargets(page, card.fallback);
    if (fb.circles.length) { located = fb; fromFallback = true; }
  }
  // The failing elements are marked ON THE ELEMENT itself (red outline + glow, and a "N. THIS FAILED" tag placed at the
  // element), so the browser paints the mark exactly where the element is, then the screenshot is taken and every mark is
  // removed again. 28 Dec 2026: rings placed by coordinates sat 20-45 px off in Firefox (the measured box and the painted
  // element differ there). Values found by their text (no element to style) still get a ring at their measured place.
  const targets = card.targets ?? [];
  for (const c of located.circles) {
    const t = /^found on the screen/.test(c.label) ? undefined : (fromFallback ? card.fallback ?? [] : targets)[c.n - 1];
    if (t) {
      await t.locator.first().evaluate((el, n) => {
        const h = el as HTMLElement;
        if (h.dataset.qaFailOld === undefined) h.dataset.qaFailOld = h.getAttribute('style') ?? '';
        h.style.outline = '5px solid #ff1744';
        h.style.outlineOffset = '6px';
        h.style.boxShadow = '0 0 0 11px rgba(255,255,255,.85), 0 0 24px 12px rgba(255,23,68,.7)';
        const tag = document.createElement('span');
        tag.className = 'qa-fail-ring';
        tag.textContent = `\u274C ${n}. THIS FAILED`;
        // absolute without top / left = at the element's own place; moved up above its outline
        tag.style.cssText = 'position:absolute;margin-top:-36px;margin-left:-8px;background:#ff1744;color:#fff;font:bold 15px Arial;line-height:1.3;padding:3px 9px;border-radius:4px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.4);z-index:2147483647;pointer-events:none';
        h.parentNode?.insertBefore(tag, h);
      }, c.n, { timeout: 1_500 }).catch(() => {});
    } else if (c.px) {
      await page.evaluate((m) => {
        const r = document.createElement('div');
        r.className = 'qa-fail-ring';
        r.style.cssText = `position:absolute;left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px;border:5px solid #ff1744;border-radius:${m.box ? '14px' : '50%'};box-shadow:0 0 0 4px rgba(255,255,255,.85),0 0 18px 6px rgba(255,23,68,.75);box-sizing:border-box;z-index:2147483646;pointer-events:none`;
        const tag = document.createElement('div');
        tag.className = 'qa-fail-ring';
        tag.textContent = `\u274C ${m.n}. THIS FAILED`;
        tag.style.cssText = `position:absolute;left:${m.x}px;top:${Math.max(0, m.y - 30)}px;background:#ff1744;color:#fff;font:bold 15px Arial;padding:3px 9px;border-radius:4px;white-space:nowrap;z-index:2147483647;pointer-events:none`;
        document.body.append(r, tag);
      }, { n: c.n, box: !!c.box, ...c.px }).catch(() => {});
    }
  }
  const shot = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 70, style: ERROR_BOXES }).catch(() => null);
  await page.evaluate(() => {
    document.querySelectorAll('.qa-fail-ring').forEach((e) => e.remove());
    document.querySelectorAll<HTMLElement>('[data-qa-fail-old]').forEach((h) => {
      const old = h.dataset.qaFailOld ?? '';
      if (old) h.setAttribute('style', old); else h.removeAttribute('style');
      delete h.dataset.qaFailOld;
    });
  }).catch(() => {});
  if (!shot) return null;
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
  const time = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Kuala_Lumpur' });
  const sheetHtml = card.sheet.length
    ? card.sheet.map((s) => `<div class="sid">${esc(s.sheetId)} &middot; Excel row ${s.row}</div><div class="ttl">${esc(s.title)}</div>
        <div class="lbl">Expected Result (Excel)</div><div class="exp">${esc(s.expected)}</div>
        ${s.steps ? `<div class="lbl">Steps (Excel)</div><div class="steps">${esc(s.steps)}</div>` : ''}`).join('<hr>')
    : `<div class="exp">This automated test has no linked case in the Excel sheet: the checks on the right are what it expects.</div>`;
  const checksHtml = card.checks.map((c, i) => `<li><div class="chk">${i + 1}. ${esc(c.check)}</div>` +
    (c.should || c.actual ? `<div class="row"><span class="ok">&#10004; Should be:</span> ${esc(c.should || '-')}</div>
       <div class="row"><span class="bad">&#10008; Portal shows:</span> ${esc(c.actual || '-')}</div>` : '') + `</li>`).join('');
  // the failing element(s): a thick red ring on the screenshot + a numbered tag, and the same list in words
  const { circles, missing } = located;
  const targetsHtml = circles.length || missing.length
    ? `<div class="targets"><b>&#11093; Failing element${circles.length + missing.length > 1 ? 's' : ''} (circled in red on the screen below):</b><ol>` +
      circles.map((c) => `<li><b>${esc(c.name || c.label)}</b> <span class="loc">${esc(c.label)}</span></li>`).join('') +
      missing.map((m) => `<li><span class="loc">${esc(m.label)}</span> - not on this screen any more (hidden, or the test moved on): see the last step screenshot</li>`).join('') +
      `</ol></div>`
    : `<div class="targets nocircle">No single element to circle: this check compares values or a list (see the red box above).</div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;font:14px/1.45 Arial,sans-serif;background:#fff;color:#222}
    .head{background:#b71c1c;color:#fff;padding:12px 18px;font-size:17px;font-weight:bold}
    .head small{display:block;font-size:13px;font-weight:normal;color:#ffcdd2;margin-top:2px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px 18px}
    .box{border-radius:8px;padding:10px 14px}
    .want{background:#e8f5e9;border:2px solid #43a047}.got{background:#ffebee;border:2px solid #e53935}
    .box h3{margin:0 0 6px;font-size:15px}.want h3{color:#1b5e20}.got h3{color:#b71c1c}
    .sid{font-weight:bold;color:#1b5e20}.ttl{font-style:italic;margin-bottom:6px}
    .lbl{font-size:12px;color:#555;text-transform:uppercase;letter-spacing:.03em;margin-top:6px}
    .exp{font-weight:bold}.steps{font-size:13px;color:#333}
    ul{margin:0;padding:0;list-style:none} li{margin-bottom:8px}
    .chk{font-weight:bold}.row{margin-left:12px}.ok{color:#1b5e20;font-weight:bold}.bad{color:#b71c1c;font-weight:bold}
    .meta{padding:0 18px 8px;font-size:12px;color:#555}
    .screen{margin:0 18px 18px;border:6px solid #d32f2f;border-radius:4px}
    .screen img{display:block;width:100%}
    .cap{margin:0 18px 4px;font-size:12px;color:#b71c1c;font-weight:bold}
    .pic{position:relative}
    .ring{position:absolute;border:5px solid #ff1744;border-radius:50%;box-shadow:0 0 0 4px rgba(255,255,255,.85),0 0 18px 6px rgba(255,23,68,.75);box-sizing:border-box}
    .ring.box{border-radius:14px}
    .ringtag{position:absolute;transform:translateY(calc(-100% - 6px));background:#ff1744;color:#fff;font:bold 15px Arial;padding:3px 9px;border-radius:4px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.4)}
    .targets{margin:0 18px 10px;padding:8px 12px;background:#fff3e0;border:2px solid #ff1744;border-radius:6px;font-size:14px}
    .targets ol{margin:4px 0 0 20px;padding:0}.loc{font-family:Consolas,monospace;font-size:12px;color:#555}
    .nocircle{border-color:#bbb;background:#f5f5f5;color:#555}
  </style></head><body>
    <div class="head">&#10060; FAILED HERE: ${esc(card.testTitle)}<small>${esc(card.automationId)} &middot; it should not be like this: the Excel sheet expects what is on the left</small></div>
    <div class="grid">
      <div class="box want"><h3>&#10004; What the Excel sheet expects</h3>${sheetHtml}</div>
      <div class="box got"><h3>&#10008; What the portal does instead</h3><ul>${checksHtml}</ul></div>
    </div>
    <div class="meta">Page: ${esc(card.where)} &middot; ${esc(time)} (MYT)</div>
    ${targetsHtml}
    ${circles.length
      // the failing element is on the current screen: show THAT screen first, circled; the last step shot under it
      ? `<div class="cap">1. Screen at the failure: the failing element is circled in red</div>
    <div class="screen"><div class="pic"><img src="data:image/jpeg;base64,${shot.toString('base64')}"></div></div>
    ${card.before ? `<div class="cap">2. Last step screenshot before the failure: ${esc(card.before.caption)}</div>
    <div class="screen"><img src="data:${card.before.contentType};base64,${card.before.body.toString('base64')}"></div>` : ''}`
      : `${card.before ? `<div class="cap">1. Last screen before the failure (where the check was made): ${esc(card.before.caption)}</div>
    <div class="screen"><img src="data:${card.before.contentType};base64,${card.before.body.toString('base64')}"></div>
    <div class="cap">2. Screen when the failure was recorded (the test may already have moved on):</div>`
    : `<div class="cap">Screen at the moment of the failure (error messages on it boxed in red):</div>`}
    <div class="screen"><img src="data:image/jpeg;base64,${shot.toString('base64')}"></div>`}
  </body></html>`;
  const tab = await page.context().newPage().catch(() => null);
  if (!tab) return shot;
  try {
    await tab.setViewportSize({ width: 1300, height: 800 });
    await tab.setContent(html, { waitUntil: 'load' });
    await tab.evaluate(() => Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {}))));
    return await tab.screenshot({ fullPage: true, type: 'jpeg', quality: 75 });
  } catch {
    return shot;
  } finally {
    await tab.close().catch(() => {});
  }
}

// Full-page screenshot with the marks (JPEG unless png = true); null when the page is gone
export async function markedScreenshot(page: Page, marks: ScreenMarks, png = false): Promise<Buffer | null> {
  try {
    await markScreen(page, marks);
  } catch { /* page navigating: shoot without marks */ }
  const body = await page.screenshot(png ? { fullPage: true } : { fullPage: true, type: 'jpeg', quality: 70 }).catch(() => null);
  await unmarkScreen(page);
  return body;
}
