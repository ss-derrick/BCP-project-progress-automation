// The Search Standard: ONE search behaviour for every listing, rules SR-01 ... SR-07, match type Partial. First used by
// TC-TRX-016 (sheet TXN-022, 8 Dec 2026); the same function is meant for every listing (All Companies, Mobile Users,
// Readers, Credit Settlements, Bank Users ...): give it how to search that listing and how to read the result.
//
// Expected, as the developers' "UAT Fassbayar Test Failure Cross-Check", section "Search standard (17 Dec 2026)" (it
// replaces the workbook's SR-06 / SR-07 of 3 Dec 2026: % and _ were wildcards, blank listed every record):
//   SR-01 full value                      -> the record is listed
//   SR-02 1 char, 2 chars, 3+ from middle -> the record is listed (matches anywhere, ignoring case)
//   SR-02 name parts (values of 2+ words) -> the record is listed for its first word, middle word(s), last word,
//         first + middle and middle + last words (nameParts below)
//   SR-03 UPPER / lower case              -> same as SR-01 (skipped when the value has no letters)
//   SR-04 " value" (leading space)        -> "No record found" (not trimmed; a space is searched as text)
//   SR-05 a value that does not exist     -> "No record found", no error page
//   SR-06 % _ * ? [ (alone or inside the value) -> plain text: "No record found", or only records that CONTAIN that
//         text (read.texts, when the listing gives them); never an error page
//   SR-07 blank                           -> "No record found" (the box's label is never searched)

// The parts of a value of several words a user may type (18 Dec 2026, Derrick): first word, middle word(s), last word,
// first + middle, middle + last. Parts shorter than 2 characters and repeats of the full value are left out.
export function nameParts(value: string): [string, string][] {
  const w = value.trim().split(/\s+/).filter(Boolean);
  if (w.length < 2) return [];
  const parts: [string, string][] = [['first word', w[0]], ['last word', w[w.length - 1]]];
  if (w.length >= 3) {
    parts.push(['middle word(s)', w.slice(1, -1).join(' ')]);
    parts.push(['first + middle words', w.slice(0, -1).join(' ')]);
    parts.push(['middle + last words', w.slice(1).join(' ')]);
  }
  const seen = new Set<string>();
  return parts.filter(([, p]) => {
    const k = p.toLowerCase();
    if (p.length < 2 || k === value.trim().toLowerCase() || seen.has(k)) return false;
    seen.add(k); return true;
  });
}

// texts: the text of each result row (optional): lets SR-06 accept rows that really contain % _ * ? [
export interface SearchResult { rows: number; hasRecord: boolean; errorPage: boolean; message: string; texts?: string[] }
export interface SearchListing {
  // type the value in the listing's search box and press its Search (value '' = blank search)
  search(value: string): Promise<void>;
  // read the result: row count, whether the known record is listed, error page, the page's message
  read(record: string): Promise<SearchResult>;
}
export interface SearchCheck { rule: string; value: string; expected: string; actual: string; ok: boolean }

const middle = (v: string, n: number) => v.slice(Math.floor((v.length - n) / 2), Math.floor((v.length - n) / 2) + n);

// opts.standard: 'plain' (default, System Portal 17 Dec rule above) or 'wildcard' (the Merchant Portal sheet's rule:
// portals.config mpScreens.searchStandard)
export async function runSearchStandard(listing: SearchListing, record: string, opts: { noMatch?: string; standard?: 'plain' | 'wildcard'; afterEach?: (check: SearchCheck) => Promise<void> } = {}): Promise<SearchCheck[]> {
  const out: SearchCheck[] = [];
  // noRecord: expect the listing's "No record found" message, not only zero rows
  const run = async (rule: string, value: string, expected: 'record' | 'none' | 'plain', note = '', noRecord = false) => {
    await listing.search(value);
    const r = await listing.read(record);
    const none = r.rows === 0 && (!noRecord || /No record found/i.test(r.message));
    // plain text (SR-06): no rows, or every row really contains the text (Hazirah's rule)
    const contain = expected === 'plain' && r.rows > 0 && !!r.texts?.length && r.texts.every((t) => t.toLowerCase().includes(value.toLowerCase()));
    const ok = !r.errorPage && (expected === 'record' ? r.hasRecord : none || contain);
    out.push({
      rule, value: JSON.stringify(value),
      expected: (expected === 'record' ? 'record listed' : expected === 'plain' ? 'No record found, or only records that contain it' : 'No record found') + (note ? ` (${note})` : ''),
      actual: r.errorPage ? 'ERROR PAGE' : `${r.rows} row(s)${r.hasRecord ? ', record listed' : ''}${r.message ? `, "${r.message}"` : ''}`,
      ok
    });
    // the result of this search is still on the screen: a failure card taken now shows it (opts.afterEach)
    if (opts.afterEach) await opts.afterEach(out[out.length - 1]);
  };
  await run('SR-01 full value', record, 'record');
  // Kai Wen 18 Dec 2026 (same rule as searchStandardListing.ts): a middle part that is only spaces is an empty
  // search, so "No record found" is right (the record is not expected)
  const part = async (rule: string, q: string) =>
    q.trim() ? run(rule, q, 'record') : run(`${rule} = only spaces`, q, 'none', 'an empty search: "No record found"');
  await part('SR-02 1 character', middle(record, 1));
  await part('SR-02 2 characters', middle(record, 2));
  await part('SR-02 3+ characters from the middle', middle(record, Math.max(3, Math.floor(record.length / 2))));
  for (const [part, value] of nameParts(record)) await run(`SR-02 ${part}`, value, 'record');
  if (/[a-z]/i.test(record)) {
    await run('SR-03 UPPER case', record.toUpperCase(), 'record');
    await run('SR-03 lower case', record.toLowerCase(), 'record');
  }
  await run('SR-04 leading space', ` ${record}`, 'none', 'spaces not trimmed', true);
  await run('SR-05 no match', opts.noMatch ?? `${record}ZZ9`, 'none', '', true);
  const plain = 'plain text';
  const i = Math.floor(record.length / 2);
  if (opts.standard === 'wildcard') {
    // Merchant Portal sheet "Search Standard" (QA Lead 3 / 7 Dec 2026): % = any characters, _ = any one character,
    // * and ? plain text, blank = the default listing (every record within the filters)
    const wild = 'wildcard';
    await run('SR-06 % alone', '%', 'record', `${wild}: every record within the filters`);
    await run('SR-06 _ alone', '_', 'record', `${wild}: any one character`);
    await run('SR-06 one character replaced by _', `${record.slice(0, i)}_${record.slice(i + 1)}`, 'record', wild);
    await run('SR-06 % in the middle', `${record.slice(0, i)}%${record.slice(i + 1)}`, 'record', wild);
    await run('SR-06 * alone', '*', 'plain', plain);
    await run('SR-06 ? alone', '?', 'plain', plain);
    await run('SR-07 blank', '', 'record', 'the default listing: every record within the filters');
    return out;
  }
  await run('SR-06 % alone', '%', 'plain', plain);
  await run('SR-06 _ alone', '_', 'plain', plain);
  await run('SR-06 one character replaced by _', `${record.slice(0, i)}_${record.slice(i + 1)}`, 'plain', plain);
  await run('SR-06 % in the middle', `${record.slice(0, i)}%${record.slice(i + 1)}`, 'plain', plain);
  await run('SR-06 * alone', '*', 'plain', plain);
  await run('SR-06 ? alone', '?', 'plain', plain);
  await run('SR-06 [ alone', '[', 'plain', plain);
  await run('SR-07 blank', '', 'none', "the box's label is not searched");
  return out;
}
