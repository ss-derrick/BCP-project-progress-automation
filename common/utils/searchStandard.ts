// The workbook's Search Standard (sheet "Search Standard", QA Lead 3 Dec 2026): ONE search behaviour for every listing,
// rules SR-01 ... SR-07, match type Partial. First used by TC-TRX-016 (sheet TXN-022, 8 Dec 2026); the same function is
// meant for every listing (All Companies, Mobile Users, Readers, Credit Settlements, Bank Users ...): give it how to
// search that listing and how to read the result.
//
// Expected (match type Partial):
//   SR-01 full value                      -> the record is listed
//   SR-02 1 char, 2 chars, 3+ from middle -> the record is listed
//   SR-03 UPPER / lower case              -> same as SR-01 (skipped when the value has no letters)
//   SR-04 " value" (leading space)        -> "No record found" (not trimmed)
//   SR-05 a value that does not exist     -> "No record found", no error page
//   SR-06 % alone -> every record; _ alone -> records; value with one char -> _ -> the record; value with % in the
//         middle -> the record; * alone and ? alone -> plain text: no record
//   SR-07 blank                           -> all records within the active filters

export interface SearchResult { rows: number; hasRecord: boolean; errorPage: boolean; message: string }
export interface SearchListing {
  // type the value in the listing's search box and press its Search (value '' = blank search)
  search(value: string): Promise<void>;
  // read the result: row count, whether the known record is listed, error page, the page's message
  read(record: string): Promise<SearchResult>;
}
export interface SearchCheck { rule: string; value: string; expected: string; actual: string; ok: boolean }

const middle = (v: string, n: number) => v.slice(Math.floor((v.length - n) / 2), Math.floor((v.length - n) / 2) + n);

export async function runSearchStandard(listing: SearchListing, record: string, opts: { noMatch?: string } = {}): Promise<SearchCheck[]> {
  const out: SearchCheck[] = [];
  // noRecord: SR-04 / SR-05 expect the listing's "No record found" message, not only zero rows
  const run = async (rule: string, value: string, expected: 'record' | 'none' | 'rows', note = '', noRecord = false) => {
    await listing.search(value);
    const r = await listing.read(record);
    const ok = !r.errorPage && (expected === 'record' ? r.hasRecord
      : expected === 'none' ? r.rows === 0 && (!noRecord || /No record found/i.test(r.message)) : r.rows > 0);
    out.push({
      rule, value: JSON.stringify(value),
      expected: (expected === 'record' ? 'record listed' : expected === 'none' ? 'No record found' : 'records listed') + (note ? ` (${note})` : ''),
      actual: r.errorPage ? 'ERROR PAGE' : `${r.rows} row(s)${r.hasRecord ? ', record listed' : ''}${r.message ? `, "${r.message}"` : ''}`,
      ok
    });
  };
  await run('SR-01 full value', record, 'record');
  await run('SR-02 1 character', middle(record, 1), 'record');
  await run('SR-02 2 characters', middle(record, 2), 'record');
  await run('SR-02 3+ characters from the middle', middle(record, Math.max(3, Math.floor(record.length / 2))), 'record');
  if (/[a-z]/i.test(record)) {
    await run('SR-03 UPPER case', record.toUpperCase(), 'record');
    await run('SR-03 lower case', record.toLowerCase(), 'record');
  }
  await run('SR-04 leading space', ` ${record}`, 'none', 'spaces not trimmed', true);
  await run('SR-05 no match', opts.noMatch ?? `${record}ZZ9`, 'none', '', true);
  await run('SR-06 % alone', '%', 'rows', 'every record within the filters');
  await run('SR-06 _ alone', '_', 'rows');
  const i = Math.floor(record.length / 2);
  await run('SR-06 one character replaced by _', `${record.slice(0, i)}_${record.slice(i + 1)}`, 'record');
  await run('SR-06 % in the middle', `${record.slice(0, i)}%${record.slice(i + 1)}`, 'record');
  await run('SR-06 * alone', '*', 'none', 'plain text');
  await run('SR-06 ? alone', '?', 'none', 'plain text');
  await run('SR-07 blank', '', 'rows', 'all records within the active filters');
  return out;
}
