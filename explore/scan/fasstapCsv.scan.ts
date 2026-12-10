// READ ONLY (10 Dec 2026, FB FTP-002): Export to CSV vs the screen, for rows the test could not match.
//   $env:ENV_NAME='UAT-FASSBAYAR'; npx playwright test --config explore/scan/scan.config.ts fasstapCsv
import { test } from '../../common/fixtures/base';
import * as fs from 'node:fs';
import { loginAs } from '../../common/flows/loginFlow';
import { FasstapPage } from '../../common/pages/FasstapPage';
test('Fasstap CSV vs screen (read only)', async ({ loginPage, consolePage, page }) => {
  test.setTimeout(5 * 60_000);
  const ft = new FasstapPage(page);
  await loginAs({ loginPage, consolePage });
  await ft.fresh();
  const [dl] = await Promise.all([page.waitForEvent('download'), ft.exportLink.click()]);
  const text = fs.readFileSync((await dl.path())!, 'utf8');
  fs.writeFileSync('explore/scan/results/fasstap-uat-fassbayar-export.csv', text);
  const want = /lajimuid04|plancode|govicle12|ssfp2|pentest01/i;
  console.log('CSV HEADER', text.split(/\r?\n/)[0]);
  console.log('CSV ROWS\n' + text.split(/\r?\n/).filter((l) => want.test(l)).map((l) => '  ' + l.slice(0, 400)).join('\n'));
  for (const q of ['lajimuid04', 'plancode', 'pentest01']) {
    await ft.filterBy({ muid: q });
    const cells = await ft.rows.evaluateAll((trs) => trs.map((tr) => { const td = tr.querySelectorAll('td')[1]; return { text: (td?.textContent ?? '').replace(/\s+/g, ' ').trim(), html: (td?.innerHTML ?? '').replace(/\s+/g, ' ').slice(0, 500) }; }));
    console.log('SCREEN', q, JSON.stringify(cells));
  }
});
