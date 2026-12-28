import { test, expect } from '../../fixtures/portal';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { humanAction, requireUatChanges } from '../../utils/uatChanges';
import { referenceCompanyFor } from '../../testdata/knownCompanies';
import { groupAvailable, trmCompany, type MidRole } from '../../testdata/terminalCompanies';
import { terminalCsv } from '../../pages/TerminalRegisterPage';
import { uploadAndCheck, registerAvailable, newMobileUser, findTerminal, newTid, shot, store, stored, T, E, type Row } from '../../utils/terminalFlows';

// Manage Mobile Users > Register New Terminal (SCR-TRM-S02), both baseline sheets, TRM-003 .. TRM-036 (10 Dec 2026).
// Each case = rows of a CSV in the portal's template layout (APH TID;MID;HOST;TIDTYPE;LEVEL - LEVEL Primary; FassBayar
// TID;MID;HOST;TIDTYPE;TENURE;MUID), each row expected approved or rejected with the sheet's message
// (portals.config.ts terminals.register.expect). Upload only VALIDATES; terminals are saved only where the sheet's case
// registers them (TRM-004, 019, 021, set-up TIDs) - on the automation's own TRM test companies (testdata/terminalCompanies.ts,
// created on first use). TD-12 (the sheet's TRM_* files) is not on this PC: the files are built from the sheet's rules.
// Scan: explore/scan/terminalRegister.scan.ts (10 Dec 2026).

// its own module in both sheets (Module TRM, Screen Index "Terminals"); the file stays under manageMobileUsers/ (menu)
const MODULE = 'Terminals';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const REG = () => PORTAL_PROFILE.terminals.register;
const hasCol = (c: string) => REG().header.includes(c);
const valid = (what = 'valid row'): Row => ({ tid: newTid(), role: 'UOB', type: T('retail'), expect: 'ok', what });
const need = (...roles: MidRole[]) => { const miss = roles.filter((r) => !groupAvailable(r)); test.skip(miss.length > 0, `Hosts not on ${ENV_NAME}: ${miss.join(', ')}`); };

test.describe('Manage Mobile Users > Register New Terminal (TRM)', { tag: '@terminals' }, () => {

  // TRM-003 (Tier S, UI): Register New Terminal shows the steps, upload controls and template (FR-TRM-S02-*).
  test('Register New Terminal page shows upload controls and template', testCase({ id: 'TC-TRM-003', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg }) => {
      inThisSheet('TC-TRM-003');
      await loginAs({ loginPage, consolePage });
      await reg.openRegister();
      const text = (await reg.main.innerText()).replace(/\s+/g, ' ');
      const ui = { steps: /Registration Details.*Complete/.test(text), template: await reg.templateLink.isVisible(), browse: await reg.fakeUpload.isVisible() && await reg.fileInput.count() > 0, cancel: await reg.cancelButton.isVisible(), upload: await reg.uploadButton.isVisible() };
      const problems = Object.entries(ui).filter(([, v]) => !v).map(([k]) => `${k} not shown`);
      await shot(reg.page, `Register New Terminal: steps Registration Details / Complete ${ui.steps ? 'shown' : 'MISSING'}, download template, Upload CSV / Browse, Cancel, Upload`, problems);
      for (const p of problems) expect.soft(p, 'page as the Field Registry').toBe('');
      const tpl = await reg.downloadTemplate();
      const header = tpl.text.split(/\r?\n/)[0].trim();
      await test.info().attach(`template ${tpl.name}`, { body: tpl.text, contentType: 'text/plain' });
      const ok = header === REG().sheetHeader;
      await shot(reg.page, `Template ${tpl.name}: header "${header}" (expected: "${REG().sheetHeader}")`, ok ? [] : [`template header "${header}"; expected "${REG().sheetHeader}"`]);
      expect.soft(header, 'template header as expected').toBe(REG().sheetHeader);
      const dupSample = tpl.text.split(/\r?\n/).filter((l) => /^11111111;/.test(l));
      if (dupSample.length > 1) test.info().annotations.push({ type: 'info', description: `Template sample has TID 11111111 ${dupSample.length} times (${dupSample.join(' | ')}) - the sheet notes the upload rejects these as duplicates` });
    });

  // TRM-004 (Tier S): a valid CSV, one row per host group of this portal -> all approved -> registered -> each TID Available.
  test('Valid CSV registers all rows as Available after confirmation', testCase({ id: 'TC-TRM-004', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals }) => {
      inThisSheet('TC-TRM-004');
      requireUatChanges('registers new TIDs on the automation\'s TRM test companies (creates them on first use)');
      test.setTimeout(60 * 60_000);
      await loginAs({ loginPage, consolePage });
      const l4 = String(Math.floor(Math.random() * 1e4)).padStart(4, '0');
      const rows: Row[] = ([
        ['UOB', T('retail')], ['ACS_RQ', T('retail')], ['HLB_R', T('retail')], ['MBB_R', T('retail')], ['GP_R', T('retail')], ['CIMB_R', T('retail')],
        ['TPA', T('tpa')], ['FP', T('fasspay')], ['OCBC', T('retail')], ['NDPS', T('retail')]
      ] as [MidRole, string][]).filter(([r]) => groupAvailable(r)).map(([role, type]) => ({ tid: newTid(), role, type, expect: 'ok' as const, optional: role !== 'UOB' }));
      if (groupAvailable('AMB')) rows.push({ tid: `1972${l4}`, role: 'AMB', type: T('retail'), expect: 'ok' }, { tid: `1472${l4}`, role: 'AMB', type: T('myDebit'), expect: 'ok' });
      await uploadAndCheck({ reg, form, terminals }, 'TRM-004 valid CSV (one row per host)', rows, { register: true });
      test.info().annotations.push({ type: 'info', description: 'History "Registration": Terminal Summary has no per-terminal status history screen for a new TID; checked as Available under the right MID' });
    });

  // TRM-005 (Negative): file-level errors - not a CSV, wrong delimiter, missing column, non-digit TID / MID. Upload only.
  test('File-level errors: non-CSV, wrong delimiter, missing column, non-digit TID/MID', testCase({ id: 'TC-TRM-005', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form }) => {
      inThisSheet('TC-TRM-005');
      requireUatChanges('uses the automation\'s TRM test company for UOB (created on first use); Upload only');
      test.setTimeout(20 * 60_000);
      await loginAs({ loginPage, consolePage });
      const mid = (await trmCompany('UOB', form)).mids.UOB!;
      const header = REG().header;
      const files: [string, string | Buffer][] = [
        ['TRM-005-not-a-csv.xlsx', Buffer.from('504b0304140000000800' + 'ab'.repeat(200), 'hex')],
        ['TRM-005-wrong-delimiter.csv', terminalCsv([{ TID: newTid(), MID: mid, HOST: 'UOB', TIDTYPE: T('retail') }]).replace(/;/g, ',')],
        ['TRM-005-missing-column.csv', terminalCsv([{ TID: newTid(), MID: mid, HOST: 'UOB', TIDTYPE: T('retail') }], header.filter((h) => h !== 'TIDTYPE'))],
        ['TRM-005-non-digit-tid.csv', terminalCsv([{ TID: '6ABC1234', MID: mid, HOST: 'UOB', TIDTYPE: T('retail') }])],
        ['TRM-005-non-digit-mid.csv', terminalCsv([{ TID: newTid(), MID: `${mid.slice(0, 10)}ABCDE`, HOST: 'UOB', TIDTYPE: T('retail') }])]
      ];
      for (const [name, content] of files) {
        await test.step(`Upload ${name}: rejected ("Please upload a valid CSV" or a file / row error), nothing approved`, async () => {
          const r = await reg.upload(name, content);
          const refused = !!r.fileError || Number.isNaN(r.found) || (r.approved === 0 && r.rejected > 0);
          const got = r.fileError ? `"${r.fileError}"` : Number.isNaN(r.found) ? 'no result list' : `found ${r.found}, approved ${r.approved}, rejected ${r.rejected}${r.rejectedRows.length ? ` (${r.rejectedRows.map((x) => x.reason).join('; ')})` : ''}`;
          await shot(reg.page, `${name}: ${got}`, refused && !r.canRegister ? [] : [`${name} should be rejected with nothing approved; portal: ${got}`]);
          expect.soft(refused && !r.canRegister, `${name} rejected (portal: ${got})`).toBe(true);
          test.info().annotations.push({ type: 'info', description: `TRM-005 ${name}: ${got}` });
        });
      }
    });

  // TRM-006 .. 011, 013 (row rules): one bad row + one valid row each; Upload only.
  const rowRule = (id: string, title: string, label: string, bad: () => Row[], roles: MidRole[] = ['UOB']) =>
    test(title, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form }) => {
      inThisSheet(id);
      need(...roles);
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); Upload only, nothing registered');
      test.setTimeout(30 * 60_000);
      await loginAs({ loginPage, consolePage });
      await uploadAndCheck({ reg, form }, label, [...bad(), valid()]);
    });

  rowRule('TC-TRM-006', 'Row rule: MID of 14 digits', 'TRM-006 14-digit MID', () => [{ tid: newTid(), mid: `${Date.now()}`.padEnd(14, '7').slice(0, 14), host: 'UOB', type: T('retail'), expect: E('invalidMid'), what: '14-digit MID' }]);
  rowRule('TC-TRM-007', 'Row rule: MID not registered', 'TRM-007 MID not registered', () => [{ tid: newTid(), mid: `99${Date.now()}`.slice(0, 15).padEnd(15, '9'), host: 'UOB', type: T('retail'), expect: E('notRegistered'), what: 'unregistered 15-digit MID' }]);
  rowRule('TC-TRM-008', 'Row rule: Unknown HOST', 'TRM-008 unknown HOST', () => [{ tid: newTid(), role: 'UOB', host: 'XYZ', type: T('retail'), expect: E('invalidHost'), what: 'HOST XYZ' }]);
  rowRule('TC-TRM-009', 'TID must be exactly 8 digits', 'TRM-009 TID length', () => [
    { tid: newTid().slice(0, 7), role: 'UOB', type: T('retail'), expect: E('invalidTid'), what: '7-digit TID' },
    { tid: newTid(), role: 'UOB', type: T('retail'), expect: 'ok', what: '8-digit TID' },
    { tid: `${newTid()}5`, role: 'UOB', type: T('retail'), expect: E('invalidTid'), what: '9-digit TID' }
  ]);
  // FassBayar sheet TRM-009 test data also has "8 characters with a letter": its own file (APH answers a non-digit TID
  // with "Invalid CSV format." for the WHOLE file, which would hide the 7 / 8 / 9-digit results - run 10 Dec 2026)
  // Only defined where the sheet lists that row (FassBayar template, with MUID): on APH a skipped copy under the same
  // TC-TRM-009 id made the report count TRM-009 twice (Pass + Skipped) - 14 Dec 2026
  if (hasCol('MUID')) test('TID must be exactly 8 digits: 8 characters with a letter', testCase({ id: 'TC-TRM-009', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form }) => {
      inThisSheet('TC-TRM-009');
      requireUatChanges("uses the automation's UOB TRM test company; Upload only");
      await loginAs({ loginPage, consolePage });
      const tid = `${newTid().slice(0, 7)}A`;
      const r = await reg.upload('TRM-009-letter.csv', terminalCsv([{ TID: tid, MID: (await trmCompany('UOB', form)).mids.UOB!, HOST: 'UOB', TIDTYPE: T('retail') }]));
      const reason = r.rejectedRows.find((x) => x.tid === tid)?.reason ?? r.fileError ?? '';
      const ok = !r.canRegister && (E('invalidTid').test(reason) || !!r.fileError || Number.isNaN(r.found));
      await shot(reg.page, `TID "${tid}" (8 characters with a letter): ${reason ? `"${reason}"` : `found ${r.found}, approved ${r.approved}`}`, ok ? [] : [`"${tid}" should be rejected ("Invalid TID"); portal: ${reason || `approved ${r.approved}`}`]);
      expect.soft(ok, `TID with a letter rejected (portal: ${reason || 'approved'})`).toBe(true);
    });
  rowRule('TC-TRM-011', 'Row rule: Same TID+MID+HOST twice in the file', 'TRM-011 duplicate in CSV', () => { const t = newTid(); return [
    { tid: t, role: 'UOB', type: T('retail'), expect: E('duplicateCsv'), what: 'copy 1' }, { tid: t, role: 'UOB', type: T('retail'), expect: E('duplicateCsv'), what: 'copy 2' }]; });
  // MBB IPP where the portal has one: FassBayar allows TENURE on MBB only, so another host would answer the TENURE first
  rowRule('TC-TRM-013', 'Row rule: IPP type with an unregistered plan code', 'TRM-013 IPP999', () => [groupAvailable('MBB_IPP')
    ? { tid: newTid(), role: 'MBB_IPP', type: 'IPP999', tenure: '6', expect: E('unknownPlan'), what: 'IPP999 on the MBB IPP MID' }
    : { tid: newTid(), role: 'GP_IPP', type: 'IPP999', expect: E('unknownPlan'), what: 'IPP999 on the GP IPP MID' }], ['UOB']);

  // TRM-010: Run 1 an existing TID again on the same provider -> duplicate; Run 2 the same TID on another provider -> accepted.
  test('TID is unique per service provider', testCase({ id: 'TC-TRM-010', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals }) => {
      inThisSheet('TC-TRM-010');
      requireUatChanges('registers one UOB TID on the automation\'s UOB test company (set-up), then Upload only');
      test.setTimeout(30 * 60_000);
      await loginAs({ loginPage, consolePage });
      const existing = stored<{ tid: string; mid: string }>('uobTid') ?? await registerAvailable({ reg, form, terminals }, 'UOB');
      store('uobTid', existing);
      await uploadAndCheck({ reg, form }, `TRM-010 run 1: existing UOB TID ${existing.tid} again on UOB`, [{ tid: existing.tid, mid: existing.mid, host: 'UOB', type: T('retail'), expect: E('duplicateDb'), what: 'existing TID, same provider' }, valid()]);
      await uploadAndCheck({ reg, form }, `TRM-010 run 2: TID ${existing.tid} on CIMB`, [{ tid: existing.tid, role: 'CIMB_R', type: T('retail'), expect: 'ok', what: 'same TID, other provider' }]);
    });

  // TRM-012: APH - TIDTYPE "XYZ" and blank are row errors; FassBayar - the 13 valid types on matching MIDs, 'Debit' and blank rejected.
  test('TIDTYPE must be a valid value; blank or unknown type is a row error', testCase({ id: 'TC-TRM-012', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form }) => {
      inThisSheet('TC-TRM-012');
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); Upload only');
      test.setTimeout(60 * 60_000);
      await loginAs({ loginPage, consolePage });
      // Derrick 23 Dec 2026: only an MBB IPP row fills TENURE; other hosts' IPP rows leave it empty
      const types: [MidRole, string, string?][] = [['UOB', T('retail')], ['HLB_IPP', 'IPP006'], ['HLB_PA', T('preAuth')], ['ACS_RQ', T('qr')], ['ACS_MI', T('member')],
        ['HLB_MD', T('myDebit')], ['FP', T('fasspay')], ['FP', T('duitNowStatic')], ['TPA', T('tpa')], ['TPA', T('cashOut')], ['MBB_R', T('upi')], ['MBB_AMEX', T('amex')], ['A360', T('superks')]];
      // a sheet that lists the 13 valid types (FassBayar) checks them all; the other (APH) checks the bad types only
      const full = hasCol('MUID');
      const okRows: Row[] = full ? types.filter(([r]) => groupAvailable(r)).map(([role, type, tenure]) => ({ tid: newTid(), role, type, tenure, expect: 'ok' as const, what: `valid type ${type}`, optional: role !== 'UOB' })) : [valid()];
      if (full && okRows.length < types.length) test.info().annotations.push({ type: 'finding', description: `Types not checked (host not on ${ENV_NAME}): ${types.filter(([r]) => !groupAvailable(r)).map(([, t]) => t).join(', ')}` });
      await uploadAndCheck({ reg, form }, full ? 'TRM-012 the 13 valid TIDTYPEs on matching MIDs' : 'TRM-012 a valid row', okRows);
      // each bad TIDTYPE in its own file: APH refuses the WHOLE file for one ("Invalid CSV format.", the sheet allows that)
      for (const [what, type] of [['unknown TIDTYPE', full ? 'Debit' : 'XYZ'], ['blank TIDTYPE', '']] as [string, string][]) {
        await test.step(`${what} "${type}" (own file): a row error, or the whole file rejected`, async () => {
          const tid = newTid();
          const r = await reg.upload(`TRM-012-${type || 'blank'}-type.csv`, terminalCsv([{ TID: tid, MID: (await trmCompany('UOB', form)).mids.UOB!, HOST: 'UOB', TIDTYPE: type }]));
          const reason = r.rejectedRows.find((x) => x.tid === tid)?.reason ?? '';
          const ok = !r.canRegister && (!!reason || !!r.fileError || Number.isNaN(r.found));
          const got = reason ? `row rejected "${reason}"` : Number.isNaN(r.found) ? `whole file rejected ("${(r.fileError || r.text.slice(-80)).trim()}")` : `approved ${r.approved}`;
          await shot(reg.page, `${what} "${type}": ${got}`, ok ? [] : [`the ${what} should be a row error (or the file rejected); portal: ${got}`]);
          expect.soft(ok, `${what} rejected (portal: ${got})`).toBe(true);
          test.info().annotations.push({ type: 'info', description: `TRM-012 ${what} "${type}": ${got}` });
        });
      }
    });

  // TRM-014: empty CSV and a CSV over 5 MB rejected with a message; nothing approved -> "No Approved Terminal" (no register).
  test('Empty and over-5 MB files; register with zero approved rows', testCase({ id: 'TC-TRM-014', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg }) => {
      inThisSheet('TC-TRM-014');
      test.setTimeout(20 * 60_000);
      await loginAs({ loginPage, consolePage });
      const big = terminalCsv(Array.from({ length: 160_000 }, (_, i) => ({ TID: String(60000000 + i), MID: '999999999999901', HOST: 'UOB', TIDTYPE: 'Retail' })));
      for (const [name, content, what] of [['TRM-014-empty.csv', '', 'empty file'], ['TRM-014-over-5MB.csv', big, `${(big.length / 1048576).toFixed(1)} MB file`]] as [string, string, string][]) {
        await test.step(`Upload the ${what}: rejected with a message`, async () => {
          const r = await reg.upload(name, content);
          const refused = !!r.fileError || Number.isNaN(r.found) || (r.approved === 0 && !r.canRegister);
          const got = r.fileError ? `"${r.fileError}"` : Number.isNaN(r.found) ? `no result list ("${r.text.slice(0, 120)}")` : `found ${r.found}, approved ${r.approved}, rejected ${r.rejected}`;
          await shot(reg.page, `${what}: ${got}`, refused ? [] : [`the ${what} should be rejected with a message; portal: ${got}`]);
          expect.soft(refused, `${what} rejected (portal: ${got})`).toBe(true);
          if (refused && !r.fileError && !Number.isNaN(r.found)) test.info().annotations.push({ type: 'finding', description: `${what}: no file message - the portal listed found ${r.found}, approved ${r.approved}` });
        });
      }
      await test.step('Only invalid rows: nothing approved - "No Approved Terminal" when registering', async () => {
        const r = await reg.upload('TRM-014-all-invalid.csv', terminalCsv([{ TID: '1234567', MID: '999999999999901', HOST: 'UOB', TIDTYPE: 'Retail' }, { TID: newTid(), MID: '99999999999990', HOST: 'UOB', TIDTYPE: 'Retail' }]));
        const msg = E('noApproved').test(r.text);
        const ok = r.approved === 0 && (msg || !r.canRegister);
        await shot(reg.page, `All-invalid file: approved ${r.approved}, register button ${r.canRegister ? 'OFFERED' : 'not offered'}${msg ? ', "No Approved Terminal" shown' : ''}`, ok ? [] : ['nothing approved, yet registering is offered without "No Approved Terminal"']);
        expect.soft(ok, 'zero approved rows cannot be registered').toBe(true);
        if (!msg && !r.canRegister) test.info().annotations.push({ type: 'info', description: 'Zero approved rows: the portal does not offer the register button at all, so "No Approved Terminal" cannot appear (registration is prevented)' });
      });
    });

  // ---------- 6.3 Host matrix ----------
  const matrix = (id: string, title: string, roles: MidRole[], runs: () => [string, Row[], boolean?][]) =>
    test(title, testCase({ id, module: MODULE, priority: 'Medium' }), async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals }) => {
      inThisSheet(id);
      need(...roles);
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); registers TIDs only where the sheet says "registered"');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      for (const role of roles) {
        try { await trmCompany(role, form); } catch (e) {
          humanAction(`the automation could not create its ${role} test company (${String(e).split(/\r?\n/)[0].slice(0, 200)}): create a company with that MID by hand, then upload the rows of this case`);
        }
      }
      for (const [label, rows, register] of runs()) await test.step(label, async () => { await uploadAndCheck({ reg, form, terminals }, label, rows, { register }); });
    });

  // TRM-015 CIMB: APH Retail only (QR -> "TID type must be Retail only"); FassBayar Retail + IPP accepted, QR rejected.
  matrix('TC-TRM-015', 'TIDTYPE vs host: CIMB', ['CIMB_R'], () => [['TRM-015 CIMB', [
    { tid: newTid(), role: 'CIMB_R', type: T('retail'), expect: 'ok' },
    // Derrick 23 Dec 2026: only an MBB IPP row fills TENURE; other hosts' IPP rows leave it empty
    ...(groupAvailable('CIMB_IPP') && hasCol('TENURE') ? [{ tid: newTid(), role: 'CIMB_IPP' as MidRole, type: 'IPP006', expect: 'ok' as const }] : []),
    { tid: newTid(), role: 'CIMB_R', type: T('qr'), expect: E('cimbType'), what: 'QR on the CIMB Retail MID' }]]]);
  // TRM-016 AMB pairs
  matrix('TC-TRM-016', 'TIDTYPE vs host: AMB – Retail (1972xxxx) and MyDebit (1472xxxx) TIDs in pairs', ['AMB'], () => {
    const a = String(Math.floor(Math.random() * 1e4)).padStart(4, '0'); const b = String((Number(a) + 1) % 1e4).padStart(4, '0'); const c = String((Number(a) + 2) % 1e4).padStart(4, '0');
    return [
      [`TRM-016 run 1: pair 1972${a} Retail + 1472${a} MyDebit`, [{ tid: `1972${a}`, role: 'AMB', type: T('retail'), expect: 'ok' }, { tid: `1472${a}`, role: 'AMB', type: T('myDebit'), expect: 'ok' }]],
      [`TRM-016 run 2: Retail 1972${b} without its MyDebit pair`, [{ tid: `1972${b}`, role: 'AMB', type: T('retail'), expect: E('ambPair') }]],
      [`TRM-016 run 3: Retail TID starting 1973 (1973${c})`, [{ tid: `1973${c}`, role: 'AMB', type: T('retail'), expect: E('ambPair') }]],
      ['TRM-016 run 4: QR row on the AMB MID', [{ tid: newTid(), role: 'AMB', type: T('qr'), expect: E('ambType') }]]
    ];
  });
  // TRM-017 (FassBayar) NDPS: two Retail TIDs on a 6-digit NDPS MID
  matrix('TC-TRM-017', 'NDPS: one TID per mobile user handles card and QR', ['NDPS'], () => [['TRM-017 NDPS two Retail TIDs', [
    { tid: newTid(), role: 'NDPS', type: T('retail'), expect: 'ok' }, { tid: newTid(), role: 'NDPS', type: T('retail'), expect: 'ok' }]]]);
  // TRM-018 (FassBayar) Superks only on AEON360
  matrix('TC-TRM-018', 'TIDTYPE vs host: Superks only on an AEON360 MID', ['A360', 'UOB'], () => [
    ['TRM-018 run 1: Superks TID on a UOB MID', [{ tid: newTid(), role: 'UOB', type: T('superks'), expect: E('superksHost') }]],
    ['TRM-018 run 2: Superks TID on the AEON360 MID', [{ tid: newTid(), role: 'A360', type: T('superks'), expect: 'ok' }]]]);
  // TRM-019 MBB: TID A Retail + TID B UPI on the Retail MID, TID C AMEX on the 10-digit MID -> registered
  matrix('TC-TRM-019', 'TIDTYPE vs host: MBB – Retail MID with TID A (Visa/Mastercard/JCB) and TID B (UPI); AMEX on its own 10-digit MID', ['MBB_R', 'MBB_AMEX'], () => [['TRM-019 MBB A / B / C', [
    { tid: newTid(), role: 'MBB_R', type: T('retail'), expect: 'ok', what: 'TID A' }, { tid: newTid(), role: 'MBB_R', type: T('upi'), expect: 'ok', what: 'TID B' },
    { tid: newTid(), role: 'MBB_AMEX', type: T('amex'), expect: 'ok', what: 'TID C' }], true]]);
  // TRM-020 ACS
  matrix('TC-TRM-020', 'TIDTYPE vs host: ACS – Retail + QR TIDs on one MID; Member Info TIDs on its own MID', ['ACS_RQ', 'ACS_MI'], () => [
    ['TRM-020 run 1: Retail + QR on the Retail + QR MID, Member Info on the Member Info MID', [
      { tid: newTid(), role: 'ACS_RQ', type: T('retail'), expect: 'ok' }, { tid: newTid(), role: 'ACS_RQ', type: T('qr'), expect: 'ok' }, { tid: newTid(), role: 'ACS_MI', type: T('member'), expect: 'ok' }]],
    ['TRM-020 run 2: Member Info TID on the Retail + QR MID', [{ tid: newTid(), role: 'ACS_RQ', type: T('member'), expect: E('unmatchedType') }]]]);
  // TRM-021 GP: the same TID on the Retail MID (Retail) and the IPP MID (IPP006) -> registered under both. Only GP lets a
  // TID be shared like this (Hazirah, 23 Dec 2026). The IPP row has no TENURE: FassBayar allows TENURE on MBB only ("TENURE
  // is only applicable for MBB service provider"), which TRM-012 / 015 / 029 / 031 report; this case checks the shared TID
  matrix('TC-TRM-021', 'TIDTYPE vs host: GP – Retail and IPP MIDs share the same TID', ['GP_R', 'GP_IPP'], () => { const t = newTid(); return [['TRM-021 GP shared TID', [
    { tid: t, role: 'GP_R', type: T('retail'), expect: 'ok', what: 'Retail MID' }, { tid: t, role: 'GP_IPP', type: 'IPP006', expect: 'ok', what: 'IPP MID' }], true]]; });
  // TRM-029 HLB: APH Retail + MyDebit / PreAuth MID, MyDebit on Retail rejected; FassBayar one TID per HLB MID, all accepted
  matrix('TC-TRM-029', 'TIDTYPE vs host: HLB', ['HLB_R'], () => groupAvailable('HLB_IPP') && hasCol('TENURE') ? [['TRM-029 one TID per HLB MID (Retail, IPP, MyDebit, Pre Auth)', [
    // Derrick 23 Dec 2026: only an MBB IPP row fills TENURE; other hosts' IPP rows leave it empty
    { tid: newTid(), role: 'HLB_R', type: T('retail'), expect: 'ok' }, { tid: newTid(), role: 'HLB_IPP', type: 'IPP006', expect: 'ok' },
    { tid: newTid(), role: 'HLB_MD', type: T('myDebit'), expect: 'ok' }, { tid: newTid(), role: 'HLB_PA', type: T('preAuth'), expect: 'ok' }]]] : [
    ['TRM-029 run 1: Retail on the Retail MID; MyDebit and PreAuth on their HLB MIDs (the APH form will not put both on one MID)', [
      { tid: newTid(), role: 'HLB_R', type: T('retail'), expect: 'ok' }, { tid: newTid(), role: 'HLB_MD', type: T('myDebit'), expect: 'ok' }, { tid: newTid(), role: 'HLB_PA', type: T('preAuth'), expect: 'ok' }]],
    ['TRM-029 run 2: MyDebit TID on the Retail MID', [{ tid: newTid(), role: 'HLB_R', type: T('myDebit'), expect: E('unmatchedType') }]]]);
  // TRM-030 UOB / TPA
  matrix('TC-TRM-030', 'TIDTYPE vs host: UOB / TPA', ['UOB', 'TPA'], () => [
    ['TRM-030 run 1: Retail on UOB; TPA, PreAuth, CashOut on TPA', [
      { tid: newTid(), role: 'UOB', type: T('retail'), expect: 'ok' }, { tid: newTid(), role: 'TPA', type: T('tpa'), expect: 'ok' },
      { tid: newTid(), role: 'TPA', type: T('preAuth'), expect: 'ok' }, { tid: newTid(), role: 'TPA', type: T('cashOut'), expect: 'ok' }]],
    ['TRM-030 run 2: a QR row on each MID', [{ tid: newTid(), role: 'UOB', type: T('qr'), expect: E('unmatchedType') }, { tid: newTid(), role: 'TPA', type: T('qr'), expect: E('unmatchedType') }]]]);

  // TRM-031: TENURE required on Maybank IPP, not allowed on any other row (Maybank AMEX included); non-numeric rejected.
  // Needs a TENURE column.
  test('IPP row requires TENURE; TENURE not allowed on non-IPP rows', testCase({ id: 'TC-TRM-031', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form }) => {
      inThisSheet('TC-TRM-031');
      requireUatChanges('uses the automation\'s TRM test companies (created on first use); Upload only');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      if (!hasCol('TENURE')) {
        await reg.openRegister();
        await shot(reg.page, `TRM-031: the ${PORTAL_PROFILE.name} template has no TENURE column (${REG().header.join(';')})`, [`TENURE cannot be given: the template is ${REG().header.join(';')} (QA Lead 22 Nov: the template needs a TENURE column)`]);
        expect.soft(REG().header, 'template has a TENURE column (QA Lead 22 Nov: TENURE required for all IPP rows)').toContain('TENURE');
        return;
      }
      // Derrick 23 Dec 2026 (with Hazirah): TENURE belongs to Maybank IPP only - required there, not allowed on any other
      // row (Maybank AMEX included) (another host's IPP row goes without TENURE, as the portal's
      // register_terminal_sample does: "GP;IPP006;;")
      const mbbIpp = groupAvailable('MBB_IPP');
      const rows: Row[] = [
        ...(mbbIpp ? [
          { tid: newTid(), role: 'MBB_IPP' as MidRole, type: 'IPP006', tenure: '', expect: E('tenure'), what: 'Maybank IPP006, blank TENURE (required)' },
          { tid: newTid(), role: 'MBB_IPP' as MidRole, type: 'IPP006', tenure: 'six', expect: E('tenure'), what: "Maybank IPP006 with TENURE 'six' (not a number)" }] : []),
        // Derrick 23 Dec 2026: Maybank AMEX takes no TENURE (portal: "TENURE is only applicable for IPP plan type, current: AMEX")
        ...(groupAvailable('MBB_AMEX') ? [{ tid: newTid(), role: 'MBB_AMEX' as MidRole, type: T('amex'), tenure: '6', expect: E('tenure'), what: 'Maybank AMEX with TENURE 6 (not allowed)' }] : []),
        { tid: newTid(), role: 'GP_IPP', type: 'IPP006', tenure: '', expect: 'ok', what: 'GP IPP006, blank TENURE (not Maybank: no TENURE)' },
        { tid: newTid(), role: 'GP_IPP', type: 'IPP006', tenure: '6', expect: E('tenure'), what: 'GP IPP006 with TENURE 6 (TENURE is Maybank only)' },
        { tid: newTid(), role: 'UOB', type: T('retail'), tenure: '6', expect: E('tenure'), what: 'UOB Retail with TENURE 6' }];
      // each row in its own file: one bad row can refuse the whole file ("Invalid CSV format."), which counts as rejected
      for (const [n, row] of rows.entries()) {
        await test.step(`${n + 1}. ${row.what}: ${row.expect === 'ok' ? 'approved' : 'rejected'}`, async () => {
          await uploadAndCheck({ reg, form }, `TRM-031 ${n + 1} ${row.what}`, [row], { fileRejectCounts: true });
        });
      }
    });

  // ---------- FassBayar: MBB MUID & TENURE (TRM-032 .. 035) ----------
  // The MBB test company's own active mobile user (registered once: an MBB Retail TID, then Add a Mobile User with it)
  async function mbbUser(fx: { reg: Parameters<typeof uploadAndCheck>[0]['reg']; form: Parameters<typeof uploadAndCheck>[0]['form']; terminals: Parameters<typeof registerAvailable>[0]['terminals'] }, mu: Parameters<typeof newMobileUser>[0]): Promise<string> {
    const have = stored<string>('mbbMuid');
    if (have) return have;
    const { tid } = await registerAvailable(fx, 'MBB_R');
    const muid = await newMobileUser(mu, (await trmCompany('MBB_R', fx.form)).name, tid);
    store('mbbMuid', muid);
    return muid;
  }

  // Are MBB IPP plan codes registered for these plans / TENURE? (Upload only.) FassBayar answers an unregistered one with
  // "Unregistered IPP Plan Code: IPP006 (mbb)No registered MBB IPP plan code found for plan code '006' with tenure 6" (10 Dec 2026)
  async function mbbPlansRegistered(fx: { reg: Parameters<typeof uploadAndCheck>[0]['reg']; form: Parameters<typeof uploadAndCheck>[0]['form'] }, muid: string, plans: string[]): Promise<string> {
    const mid = (await trmCompany('MBB_IPP', fx.form)).mids.MBB_IPP!;
    const rows = plans.map((plan) => ({ TID: newTid(), MID: mid, HOST: 'MBB', TIDTYPE: plan, TENURE: '6', MUID: muid }));
    const r = await fx.reg.upload('MBB-plan-code-check.csv', terminalCsv(rows));
    const missing = r.rejectedRows.filter((x) => /Unregistered IPP Plan Code|No registered MBB IPP plan code/i.test(x.reason)).map((x) => x.reason);
    await shot(fx.reg.page, `MBB IPP plan codes ${plans.join(', ')} with TENURE 6: ${missing.length ? `NOT registered - ${missing.join(' / ')}` : 'registered'}`);
    return missing.join(' / ');
  }

  test('MUID pre-assigns an MBB TID to an active mobile user of the same company', testCase({ id: 'TC-TRM-032', module: MODULE, priority: 'High', suite: ['smoke'] }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-032');
      need('MBB_R');
      requireUatChanges('registers MBB TIDs and one mobile user on the automation\'s MBB test company');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      const muid = await mbbUser({ reg, form, terminals }, mu);
      const tid = newTid();
      const { problems } = await uploadAndCheck({ reg, form, terminals }, `TRM-032 MBB Retail TID ${tid} with MUID ${muid}`, [{ tid, role: 'MBB_R', type: T('retail'), muid, expect: 'ok' }]);
      if (problems.length) return;
      await reg.register('TRM-032');
      const row = await findTerminal(terminals, tid, (await trmCompany('MBB_R', form)).mids.MBB_R!);
      const ok = !!row && row.muid === muid;
      await shot(reg.page, `Terminal Summary: TID ${tid} - Mobile User ID "${row?.muid ?? 'NOT LISTED'}", status ${row?.status ?? '-'}`, ok ? [] : [`TID ${tid} should show Mobile User ID ${muid}; portal: ${row ? `"${row.muid}"` : 'not listed'}`]);
      expect.soft(ok, `TID ${tid} pre-assigned to ${muid}`).toBe(true);
    });

  test('MUID errors: non-MBB row, unknown, inactive, other company', testCase({ id: 'TC-TRM-033', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-033');
      need('MBB_R', 'HLB_R');
      requireUatChanges('uses the automation\'s MBB / HLB test companies and their mobile user; Upload only');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      const own = await mbbUser({ reg, form, terminals }, mu);
      const ref = referenceCompanyFor(ENV_NAME)!;
      const other = (await mu.usersOf(PORTAL_PROFILE.mobileUsers.refCompany.mid, 'Active'))[0]?.['Mobile User ID'];
      await mu.openSummary(); await mu.filter({ status: 'Suspended' });
      const suspended = (await mu.rows.first().locator('td').allInnerTexts().catch(() => [] as string[]))[1]?.trim();
      test.info().annotations.push({ type: 'info', description: `TRM-033 data: own MUID ${own}; other company (TD-06 ${ref.businessName}) ${other}; suspended ${suspended}` });
      await uploadAndCheck({ reg, form }, 'TRM-033 MUID errors', [
        { tid: newTid(), role: 'HLB_R', type: T('retail'), muid: own, expect: E('muidNotMbb'), what: 'HLB Retail with a MUID' },
        { tid: newTid(), role: 'MBB_R', type: T('retail'), muid: `zz${Date.now()}`, expect: E('muidUnknown'), what: 'unknown MUID' },
        ...(suspended ? [{ tid: newTid(), role: 'MBB_R' as MidRole, type: T('retail'), muid: suspended, expect: E('muidInactive'), what: `suspended MUID ${suspended}` }] : []),
        ...(other ? [{ tid: newTid(), role: 'MBB_R' as MidRole, type: T('retail'), muid: other, expect: E('muidOtherCompany'), what: `MUID ${other} of TD-06` }] : []),
        valid()]);
    });

  test('Duplicate MBB rows in one file reject both rows', testCase({ id: 'TC-TRM-034', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-034');
      need('MBB_R', 'MBB_IPP');
      requireUatChanges('uses the automation\'s MBB test company and its mobile user; Upload only');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      const muid = await mbbUser({ reg, form, terminals }, mu);
      const t = newTid();
      const plansMissing = await mbbPlansRegistered({ reg, form }, muid, ['IPP003', 'IPP006']);
      await uploadAndCheck({ reg, form }, 'TRM-034 run 1: two MBB rows, same TID / MID / TIDTYPE / TENURE', [
        { tid: t, role: 'MBB_R', type: T('retail'), expect: E('dupMbbRow'), what: 'copy 1' }, { tid: t, role: 'MBB_R', type: T('retail'), expect: E('dupMbbRow'), what: 'copy 2' }, valid()]);
      if (plansMissing) humanAction(`runs 2 and 3 need registered MBB IPP plan codes IPP003 / IPP006 with TENURE 6 (Administrator > Plan Codes); the portal answers "${plansMissing.slice(0, 220)}". Run 1 was checked in this run`);
      await uploadAndCheck({ reg, form }, `TRM-034 run 2: two MBB IPP rows, same MUID ${muid} / MID / IPP006 / TENURE 6`, [
        { tid: newTid(), role: 'MBB_IPP', type: 'IPP006', tenure: '6', muid, expect: E('dupMbbIpp'), what: 'row 1' }, { tid: newTid(), role: 'MBB_IPP', type: 'IPP006', tenure: '6', muid, expect: E('dupMbbIpp'), what: 'row 2' }]);
      await uploadAndCheck({ reg, form }, 'TRM-034 run 3: IPP003 and IPP006 (different plan codes)', [
        { tid: newTid(), role: 'MBB_IPP', type: 'IPP003', tenure: '6', muid, expect: 'ok' }, { tid: newTid(), role: 'MBB_IPP', type: 'IPP006', tenure: '6', muid, expect: 'ok' }]);
    });

  test('MBB IPP row already in the database for the same MUID, MID, plan and TENURE is rejected', testCase({ id: 'TC-TRM-035', module: MODULE, priority: 'Low' }),
    async ({ loginPage, consolePage, terminalRegisterPage: reg, addCompanyFormPage: form, terminalsPage: terminals, mobileUsersPage: mu }) => {
      inThisSheet('TC-TRM-035');
      need('MBB_IPP');
      requireUatChanges('registers one MBB IPP006 / 6 TID for the automation\'s MBB mobile user (set-up), then Upload only');
      test.setTimeout(45 * 60_000);
      await loginAs({ loginPage, consolePage });
      const muid = await mbbUser({ reg, form, terminals }, mu);
      const plansMissing = await mbbPlansRegistered({ reg, form }, muid, ['IPP006']);
      if (plansMissing) humanAction(`needs a registered MBB IPP plan code IPP006 with TENURE 6 (Administrator > Plan Codes) to have an existing MBB IPP TID for MUID ${muid}; the portal answers "${plansMissing.slice(0, 220)}"`);
      if (!stored<string>('mbbIppTid')) {
        const { tid } = await registerAvailable({ reg, form, terminals }, 'MBB_IPP', 'IPP006', { tenure: '6', muid });
        store('mbbIppTid', tid);
      }
      await uploadAndCheck({ reg, form }, `TRM-035 new TID for MUID ${muid}, same MID, IPP006, TENURE 6`, [
        { tid: newTid(), role: 'MBB_IPP', type: 'IPP006', tenure: '6', muid, expect: E('mbbIppExists'), what: `existing IPP006/6 TID ${stored<string>('mbbIppTid')}` }]);
    });

  // TRM-036 (FassBayar, sheet Automation N: partner log access)
  test('Superks TID accepted only on an AEON360 MID; synced to the partner in batches of 20', testCase({ id: 'TC-TRM-036', module: MODULE, priority: 'Low' }), async () => {
    inThisSheet('TC-TRM-036');
    humanAction('sheet Automation N - needs partner log access: upload 21 Superks rows on the AEON360 MID and one Superks row on a UOB MID, register, then check the Superks partner log: the UOB row rejected, 21 TIDs registered, two INSERT requests (20 + 1); a failed partner call does not undo the registration and is listed on the result page');
  });
});
