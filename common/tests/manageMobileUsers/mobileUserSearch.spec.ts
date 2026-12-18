import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { workingCompanyFor } from '../../testdata/knownCompanies';
import { runStandard, report, boxListing, main, readResult } from '../../utils/searchStandardListing';

// SHARED: the Search Standard (both baseline workbooks, tab "Search Standard", QA Lead 3 / 7 Dec 2026) on the two Manage
// Mobile Users searches. Known record TD-07 (both sheets): APH testcreate888, Fassbayar TEST COMPANY AUTOMATION 1.
//   TC-MU-030 = MU-030 All Mobile Users (Mobile User Summary, /mobileUser): Mobile User ID / Terminal ID (TID) -> a mobile
//               user of TD-07, taken from TD-07's company view (All Companies > TD-07 > View Mobile Users)
//   TC-MU-031 = MU-031 Add a Mobile User - company search (/mobileUser/registerSearch): MID / Name of Business / Authoriser
// Read-only: only searches (Add a Mobile User: the company search only, the register form is never opened).

const MODULE = 'Manage Mobile Users';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
const LIST_LOAD = 120_000;   // the full Mobile User Summary (Fassbayar 200+ pages) can take well over the default

test.describe('Manage Mobile Users > Search Standard (shared)', () => {

  test(
    'All Mobile Users (Mobile User Summary): search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-MU-030', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companySummaryPage: cs, mobileUsersPage: mu }) => {
      inThisSheet('TC-MU-030');
      test.setTimeout(40 * 60_000);
      const td07 = workingCompanyFor(ENV_NAME)!;
      const page = mu.page;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      // the known record: a mobile user of TD-07 (its company view lists Mobile User ID, TID, Status ...)
      await cs.search(td07.mid);
      const companyRow = await cs.findRow((r) => r.businessName.toLowerCase() === td07.businessName.toLowerCase());
      expect(companyRow, `TD-07 "${td07.businessName}" on All Companies`).not.toBeNull();
      await mu.quicklinkGo(companyRow!, 'View Mobile Users');
      const cells = async () => (await main(page).locator('#dataRow tr.dataListMid').first().locator('td').allInnerTexts().catch(() => [] as string[])).map((t) => t.replace(/\s+/g, ' ').trim());
      // company view columns: Mobile User ID, TID, Status ...
      let first = await cells();
      let [muid, tid] = [first[0] ?? '', (first[1] ?? '').split(/[ ,]/)[0]];
      if (!muid) {
        // TD-07 has no mobile user on this portal: the first user of the Mobile User Summary is the known record
        // (summary columns: MID(Business Name), Mobile User ID, TID ...)
        await page.goto('/mobileUser', { waitUntil: 'load', timeout: LIST_LOAD });
        first = await cells();
        [muid, tid] = [first[1] ?? '', (first[2] ?? '').split(/[ ,]/)[0]];
        test.info().annotations.push({ type: 'finding', description: `Test data: TD-07 "${td07.businessName}" has no mobile user on ${PORTAL_PROFILE.name}; the first user of the Mobile User Summary (${muid}, ${first[0] ?? ''}) is the known record` });
      }
      expect(muid, 'a known mobile user (TD-07, else the first of the Mobile User Summary)').not.toBe('');
      await test.step(`Known record: Mobile User ID ${muid}, TID ${tid || '(none)'}`, async () => {});
      await mu.captureScreen(`Known mobile user ${muid}, TID ${tid}`);

      const l = boxListing(page, 'Mobile User Summary', '/mobileUser', '#dataRow tr.dataListMid', LIST_LOAD);
      // the default listing (no search, default filters: last 10 years) = "every record within the active filters"
      await page.goto('/mobileUser', { waitUntil: 'load', timeout: LIST_LOAD });
      const defaultTotal = (await readResult(page)).total || undefined;
      await test.step(`Mobile User Summary default listing (no search, default filters): ${defaultTotal ?? 'no'} records = the SR-06 / SR-07 "every record"`, async () => {});
      await report(page, l, await runStandard(page, l, muid, [['Mobile User ID', muid], ['Terminal ID (TID)', tid]], { defaultTotal }));
    }
  );

  test(
    'Add a Mobile User – company search: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-MU-031', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companySummaryPage: cs, page }) => {
      inThisSheet('TC-MU-031');
      test.setTimeout(40 * 60_000);
      const td07 = workingCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      // TD-07's authoriser, as All Companies lists it
      await cs.search(td07.mid);
      const row = await cs.findRow((r) => r.businessName.toLowerCase() === td07.businessName.toLowerCase());
      expect(row, `TD-07 "${td07.businessName}" on All Companies`).not.toBeNull();
      const authoriser = (await cs.readRow(row!)).authoriser;
      await test.step(`Known record TD-07: ${td07.businessName}, MID ${td07.mid}, authoriser ${authoriser}`, async () => {});
      const l = boxListing(page, 'Add a Mobile User company search', '/mobileUser/registerSearch', '#dataRow tr.dataListMid', LIST_LOAD);
      // Kai Wen 18 Dec 2026 (MU-031): a blank search answering "No record found" is expected, even though the portal
      // sends the box's label (noted as a finding)
      await report(page, l, await runStandard(page, l, td07.businessName, [['MID', td07.mid], ['Name of Business', td07.businessName], ['Authoriser', authoriser]], { labelSentOk: true }));
    }
  );
});
