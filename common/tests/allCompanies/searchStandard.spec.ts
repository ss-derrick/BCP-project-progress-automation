import { test, expect } from '../../fixtures/base';
import { testCase } from '../../utils/testCase';
import { sheetTestsFor } from '../../testdata/sheetTests';
import { loginAs } from '../../flows/loginFlow';
import { ENV_NAME, PORTAL_PROFILE } from '../../../portals.config';
import { referenceCompanyFor, referenceParentsFor, workingCompanyFor } from '../../testdata/knownCompanies';
import { type Listing, readResult, runStandard, report, boxListing, main } from '../../utils/searchStandardListing';

// SHARED: the Search Standard of both baseline workbooks (QA Lead 3 / 7 Dec 2026): every listing's search matches
// PARTIAL values down to 1 character, is case-insensitive, does not trim spaces, treats % and _ as wildcards and * ? as
// plain text, says "No record found" for no match, and lists every record for a blank search. One routine runs
// SR-01 .. SR-07 against a known record for each "Searchable by" attribute (sheet tab "Search Standard"):
//   TC-COMP-094 = CMP-118 All Companies (MID / Name of Business / Authoriser, TD-06)
//   TC-COMP-095 = CMP-119 Parent Company Summary (Name of Business / Authoriser, TD-09)
//   TC-COMP-096 = CMP-120 Parent Child Company Link - company search (Name of Business / Authoriser)
//   TC-COMP-097 = CMP-121 Switch Company search results (MID / Name of Business / Authoriser, TD-06)
// Read-only: only searches. Scan 8 Dec 2026 (explore/scan/searchStandard.scan.ts): results are GET pages
// (".../search?search=<q>&page=<n>", "Total Records: n", "Page x of n", "No record found"). The search box holds its
// hint as a real value. The Link search lists PARENT companies: the sheet's TD-07 (a company) is never listed there,
// so TC-COMP-096 uses the TD-09 reference parent (finding).

const MODULE = 'All Companies';
const LINKED = sheetTestsFor(ENV_NAME);
const inThisSheet = (id: string) => test.skip(!LINKED.has(id), `Applicable for the other portal only: ${id} is not linked to a case of the ${PORTAL_PROFILE.name} sheet`);
test.describe('All Companies > Search Standard (shared)', () => {

  test(
    'All Companies (Company Summary): search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-094', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, companySummaryPage: cs }) => {
      inThisSheet('TC-COMP-094');
      test.setTimeout(40 * 60_000);
      const ref = referenceCompanyFor(ENV_NAME)!;
      await loginAs({ loginPage, consolePage });
      const l = boxListing(cs.page, 'All Companies', '/company', '#dataRow tr.dataListMid');
      await l.submit(ref.businessName);
      const row = await cs.findRow((r) => r.businessName.toLowerCase() === ref.businessName.toLowerCase());
      expect(row, `TD-06 "${ref.businessName}" found by its name`).not.toBeNull();
      const authoriser = (await cs.readRow(row!)).authoriser;
      await report(cs.page, l, await runStandard(cs.page, l, ref.businessName, [['MID', ref.mid], ['Name of Business', ref.businessName], ['Authoriser', authoriser]]));
    }
  );

  test(
    'Parent Company Summary: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-095', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-COMP-095');
      test.setTimeout(30 * 60_000);
      const parent = referenceParentsFor(ENV_NAME)!.master;
      await loginAs({ loginPage, consolePage });
      const l = boxListing(page, 'Parent Company Summary', '/company/parentCompanyListing', '#dataRow tr.dataListMid');
      await l.submit(parent);
      let record = parent;
      let cells = (await main(page).locator('#dataRow tr.dataListMid').filter({ hasText: parent }).first().locator('td').allInnerTexts().catch(() => [] as string[])).map((t) => t.trim());
      if (!cells.length) {
        // TD-09 not listed under that name: the first parent of the default listing is the known record (finding)
        await page.goto('/company/parentCompanyListing', { waitUntil: 'load' });
        cells = (await main(page).locator('#dataRow tr.dataListMid').first().locator('td').allInnerTexts().catch(() => [] as string[])).map((t) => t.trim());
        record = cells[0] ?? '';
        test.info().annotations.push({ type: 'finding', description: `Test data: TD-09 "${parent}" is not found on Parent Company Summary; the first listed parent "${record}" is used as the known record` });
      }
      expect(record, 'a known parent company on Parent Company Summary').not.toBe('');
      await report(page, l, await runStandard(page, l, record, [['Name of Business', record], ['Authoriser', cells[1] ?? '']]));
    }
  );

  test(
    'Parent Child Company Link – company search: search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-096', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, page }) => {
      inThisSheet('TC-COMP-096');
      // Kai Wen 18 Dec 2026 (CMP-120): Link Companies is hidden on this portal (not in the Quicklinks; a parent is never
      // listed there), so the search case is not run (portals.config.ts companyScreens.linkCompaniesHidden)
      test.skip(PORTAL_PROFILE.companyScreens.linkCompaniesHidden, `Not run: Link Companies is hidden on ${PORTAL_PROFILE.name} (Kai Wen 18 Dec 2026, CMP-120)`);
      test.setTimeout(30 * 60_000);
      const td07 = workingCompanyFor(ENV_NAME)!;
      const parent = referenceParentsFor(ENV_NAME)!.master;
      await loginAs({ loginPage, consolePage });
      // result rows = the rows with a Link / Unlink drop-down (not the header row): SR-06 reads each row's text (18 Dec 2026)
      const l = boxListing(page, 'Parent Child Company Link search', '/company/registerParentCompanySearch', 'tr:has(select)');
      // the sheet's known record is TD-07 (a company); this search lists parent companies
      await l.submit(td07.businessName);
      const td07Result = await readResult(page);
      if (td07Result.noRecord) {
        test.info().annotations.push({ type: 'finding', description: `Test data: the sheet names TD-07 "${td07.businessName}" (a company), but this search lists parent companies ("No record found" for it); the TD-09 reference parent "${parent}" is used as the known record` });
      }
      await l.submit(parent);
      const row = main(page).locator('tr').filter({ hasText: parent }).last();
      const cells = (await row.locator('td').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
      // the authoriser: the cell after the business name (else read from Parent Company Summary)
      let authoriser = cells[cells.findIndex((c) => c.toLowerCase().includes(parent.toLowerCase())) + 1] ?? '';
      if (!authoriser || /link|unlink|select/i.test(authoriser)) {
        const p = boxListing(page, 'Parent Company Summary', '/company/parentCompanyListing', '#dataRow tr.dataListMid');
        await p.submit(parent);
        authoriser = ((await main(page).locator('#dataRow tr.dataListMid').filter({ hasText: parent }).first().locator('td').allInnerTexts())[1] ?? '').trim();
      }
      await report(page, l, await runStandard(page, l, parent, [['Name of Business', parent], ['Authoriser', authoriser]]));
    }
  );

  test(
    'Switch Company (search results): search behaviour – full, partial, case, spaces, no match, wildcard and blank',
    testCase({ id: 'TC-COMP-097', module: MODULE, priority: 'Medium' }),
    async ({ loginPage, consolePage, homePage, companyDetailsPage: cd, companySummaryPage: cs }) => {
      inThisSheet('TC-COMP-097');
      test.setTimeout(60 * 60_000);
      const ref = referenceCompanyFor(ENV_NAME)!;
      const from = workingCompanyFor(ENV_NAME)!;   // Company Details of TD-07: the page with "Switch Company"
      const page = cd.page;
      await loginAs({ loginPage, consolePage });
      await homePage.openAllCompanies();
      let detailsUrl = '';
      const l: Listing = {
        name: 'Switch Company',
        submit: async (q) => {
          if (detailsUrl) { await page.goto(detailsUrl, { waitUntil: 'domcontentloaded' }); await page.waitForLoadState('load'); }
          else { await cd.openFor(from.mid); detailsUrl = page.url(); }
          await main(page).locator('a').filter({ hasText: /^\s*Switch Company\s*$/ }).first().click();
          const fr = page.frameLocator('iframe').last();
          const box = fr.locator('input[type=text]').first();
          await box.waitFor({ timeout: 20_000 });
          await box.fill(q);
          await fr.getByRole('link', { name: 'Search', exact: true }).or(fr.getByRole('button', { name: 'Search', exact: true })).first().click();
          await page.waitForURL((u) => !u.href.includes('viewDetails'), { timeout: 30_000 }).catch(() => {});
          await page.waitForLoadState('load'); await page.waitForTimeout(500);
        },
        rowTexts: () => main(page).locator('#dataRow tr.dataListMid').allInnerTexts()
      };
      await l.submit(ref.businessName);
      const row = await cs.findRow((r) => r.businessName.toLowerCase() === ref.businessName.toLowerCase());
      expect(row, `TD-06 "${ref.businessName}" in the Switch Company results`).not.toBeNull();
      const authoriser = (await cs.readRow(row!)).authoriser;
      // Kai Wen 18 Dec 2026 (CMP-121): a blank search answering "No record found" is expected, even though the portal
      // sends the box's label "MID / Name of Business / Authoriser" (noted as a finding)
      await report(page, l, await runStandard(page, l, ref.businessName, [['MID', ref.mid], ['Name of Business', ref.businessName], ['Authoriser', authoriser]], { labelSentOk: true }));
    }
  );
});
