import { test, expect } from '../../../common/fixtures/base';
import { testCase } from '../../../common/utils/testCase';
import { portalToday } from '../../../common/utils/portalDate';
import { loginAsLevel, byLevel } from '../../flows/levelLogin';
import { merchantPortal as MP } from '../../../portals.config';
import { mpStep } from '../../flows/mpStep';

// Merchant Portal - Home (/console), sheet module HOME, area 2.1 Home.
//   TC-FB-MP-HOME-001 / 002 / 003  Daily Transaction Snapshot and module panels - Master / HQ / Merchant
// HOME-004 / 005 / 006 (snapshot amounts after a sale) are HAR in the sheet: not automated here.
// Same Home as the FassBayar System Portal: the shared HomePage (common/pages) is used. Read-only.
// Run:  $env:ENV_NAME='UAT-FASSBAYAR-MP'; npx playwright test merchantPortal/tests/home

const MODULE = 'Home';
const SLICES = ['Settled', 'Unsettled', 'Voided'];

test.describe('Merchant Portal Home', { tag: '@home' }, () => {
  for (const { level, id, profile } of byLevel({ Master: 'TC-FB-MP-HOME-001', HQ: 'TC-FB-MP-HOME-002', Merchant: 'TC-FB-MP-HOME-003' })) {
    test(
      `Home shows the Daily Transaction Snapshot and module panels - ${level}`,
      testCase({ id, module: MODULE, priority: 'High', suite: ['smoke'] }),
      async ({ loginPage, consolePage, homePage: home }) => {
        await loginAsLevel({ loginPage, consolePage }, level);
        await home.openHome();

        await mpStep(`Snapshot "Daily Transaction Snapshot As of ${portalToday()}", ${MP.snapshotTotal}`, async () => {
          await expect.soft(home.snapshot).toContainText('Daily Transaction Snapshot');
          await expect.soft(home.snapshotAsOf, 'As of = today').toContainText(portalToday());
          await expect.soft(home.snapshot).toContainText(MP.snapshotTotal);
          await expect.soft(home.snapshotTotal, 'Total Amount is a number').toHaveText(/^\s*-?[\d,]+\.\d{2}\s*$/);
        });

        await mpStep(`Legend ${SLICES.join(' / ')} and View Details`, async () => {
          expect.soft((await home.snapshotLegend.allInnerTexts()).map((t) => t.trim()), 'legend').toEqual(SLICES);
          await expect.soft(home.snapshotViewDetails, 'View Details').toBeVisible();
          await home.captureStep(`${level}: Daily Transaction Snapshot`);
        });

        const panels = MP.panels.filter((p) => profile.allCompanies || !p.masterHqOnly);
        await mpStep(`Panels: ${panels.map((p) => p.title).join(', ')}${profile.allCompanies ? '' : ' (no All Companies panel)'}`, async () => {
          const shown = await home.panels();
          expect.soft(shown.map((p) => p.title), 'panel titles, in order').toEqual(panels.map((p) => p.title));
          for (const p of panels) {
            const got = shown.find((s) => s.title === p.title);
            expect.soft(got?.links ?? [], `${p.title}: links`).toEqual(p.links.map((l) => ({ text: l.text, href: l.href })));
          }
          await home.page.locator('.quicklinkBox').last().scrollIntoViewIfNeeded();
          await home.captureStep(`${level}: module panels`);
        });

        await mpStep('View Details opens All Transactions', async () => {
          await home.snapshotViewDetails.click();
          await home.page.waitForLoadState('domcontentloaded');
          await home.failIfLoggedOut();
          await expect(home.page).toHaveURL(/\/transaction\/list/);
          await expect.soft(home.page.locator('.barPaddTitle').first()).toHaveText('All Transactions');
          await home.captureStep(`${level}: View Details -> All Transactions`);
        });
      }
    );
  }
});
