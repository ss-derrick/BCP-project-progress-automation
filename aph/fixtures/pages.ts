import { test as base, expect } from '../../common/fixtures/base';

// APH-only page fixtures: screens that exist only on Aeon Payment Hub.
// (Shared pages - loginPage, consolePage, homePage - come from common.)
// APH tests: import { test, expect } from '../fixtures/pages'
//
// Add one like this:
//   import { SomeAphPage } from '../pages/SomeAphPage';
//   type AphPages = { someAphPage: SomeAphPage };
//   someAphPage: async ({ page }, use) => { await use(new SomeAphPage(page)); },
import { FassbayarSyncHistoryPage } from '../pages/FassbayarSyncHistoryPage';

type AphPages = {
  fassbayarSyncHistoryPage: FassbayarSyncHistoryPage;   // Company Details > Fassbayar Sync Status / Sync History (AEON BCP)
};

export const test = base.extend<AphPages>({
  fassbayarSyncHistoryPage: async ({ page }, use) => { await use(new FassbayarSyncHistoryPage(page)); }
});

export { expect };
