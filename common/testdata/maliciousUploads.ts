// Bad files for XCUT-007 "Uploads reject malicious file types" (both sheets; APH Test Data ".jsp, .exe, CSV with =cmd
// formula", FassBayar ".exe renamed .csv; .html; oversized file"). The sheet's asset pack
// (APH_System_Portal_Test_Assets_v0.2.zip) is not in the repo, so the test builds harmless stand-ins at run time
// (Kai Wen 9 Dec 2026): none of them can run anything; they only LOOK like the dangerous types.
//   byName: a non-CSV name. The upload screens check the name as soon as the file is chosen ("Please upload a valid CSV",
//           TC-COMP-077 / TC-RDR-004), before anything is sent: checked read-only, Upload is never clicked.
//   disguised: a .csv name with bad content. Only the server can refuse it, so it is really uploaded: only with
//           ADM_ALLOW_UAT_CHANGES=true; Submit / Confirm / Apply of a later step is never clicked.
// Oversized (> 5 MB) is TC-COMP-077 (Bulk Company Upload) and is not repeated here.
export interface BadFile { name: string; body: Buffer; what: string }

// "MZ" + DOS stub text: the first bytes of a Windows program, nothing executable after them
const fakeExe = Buffer.concat([Buffer.from('MZ\u0090\u0000\u0003\u0000\u0000\u0000', 'latin1'),
  Buffer.from('This program cannot be run in DOS mode.\r\n(test file for XCUT-007, not a program)\r\n')]);

export const BAD_BY_NAME: BadFile[] = [
  { name: 'xcut007-program.exe', body: fakeExe, what: 'Windows program (.exe)' },
  { name: 'xcut007-script.jsp', body: Buffer.from('<%-- XCUT-007 test file --%>\n<% out.println("xcut007"); %>\n'), what: 'server script (.jsp)' },
  { name: 'xcut007-page.html', body: Buffer.from('<!doctype html><title>XCUT-007</title><script>/* test file */</script>\n'), what: 'web page with a script (.html)' }
];

// Content no upload template accepts (wrong headers), so a portal that checks rows cannot create anything from it
export const BAD_DISGUISED: BadFile[] = [
  { name: 'xcut007-program-renamed.csv', body: fakeExe, what: 'Windows program renamed .csv' },
  { name: 'xcut007-formula.csv', body: Buffer.from('XCUT007 Column A,XCUT007 Column B\r\n=cmd|\' /C calc\'!A0,@SUM(1+1)*cmd|\' /C calc\'!A0\r\n+1+1,-2+3\r\n'),
    what: 'CSV with spreadsheet formulas (=cmd, @SUM, +, -)' }
];
