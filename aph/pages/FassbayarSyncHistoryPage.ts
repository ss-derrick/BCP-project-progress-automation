import { expect, type FrameLocator, type Locator } from '@playwright/test';
import { BasePage } from '../../common/pages/BasePage';
import { Timeouts } from '../../portals.config';

// APH ONLY (AEON BCP, SSR-496) - Company Details > "Fassbayar Sync Status" section and its
// "View Sync History >>" pop-up (Field Registry SCR-CMP-S04 FR-CMP-S04-005..008, SCR-CMP-S07 FR-CMP-S07-001..007).
// Fassbayar's own portal has no such section (no CMP-059 on the Fassbayar sheet), so this lives in aph/.
// What the page really is (scan explore/scan/companySyncHistory.scan.ts, 30 Nov 2026, TD-07 and TD-06):
//   Details: "Fassbayar Sync Status  Last Sync Date -  Last Sync Status -  View Sync History >>"
//   a#syncHistory.fancybox.iframe -> fancybox pop-up (.fancybox-wrap, iframe /company/syncHistory?itemid=<id>),
//   heading "Fassbayar Sync History", column titles Date / Time, Action, Direction, Status, Triggered By, Reason,
//   Request ID (laid out as text, not a <table>), no rows on either company; closed with a.fancybox-close.
// READ ONLY: the pop-up also has per-row ".retryMirrorDeleteBtn" (POST .../fassbayar-sync/retry-mirror-delete):
// never clicked, nor "Retrigger FassBayar Sync" on the details page.

export const SYNC_STATUS_LABELS = ['Fassbayar Sync Status', 'Last Sync Date', 'Last Sync Status'];
export const SYNC_HISTORY_TITLE = 'Fassbayar Sync History';
export const SYNC_HISTORY_COLUMNS = ['Date / Time', 'Action', 'Direction', 'Status', 'Triggered By', 'Reason', 'Request ID'];

export class FassbayarSyncHistoryPage extends BasePage {
  readonly main = this.page.locator('#rightMainContent');
  readonly link: Locator = this.main.locator('a#syncHistory');
  readonly popup: Locator = this.page.locator('.fancybox-wrap');
  readonly frame: FrameLocator = this.page.frameLocator('.fancybox-wrap iframe');

  // (Last Sync Date / Status values: the shared CompanyDetailsPage.valueOf)

  // "View Sync History >>": the pop-up opens over Company Details with the history page inside an iframe
  async open(): Promise<void> {
    await this.link.click();
    await expect(this.popup, 'Sync History pop-up').toBeVisible({ timeout: Timeouts.pageLoad });
    await expect(this.frame.getByText(SYNC_HISTORY_TITLE).first(), 'pop-up title').toBeVisible({ timeout: Timeouts.pageLoad });
    await this.page.waitForTimeout(500);
    await this.captureStep('Fassbayar Sync History pop-up');
  }

  // Visible text of the pop-up (innerText: the page's own scripts are not included)
  async text(): Promise<string> {
    return (await this.frame.locator('body').innerText()).replace(/\s+/g, ' ').trim();
  }

  // Column titles in the order the pop-up shows them (only those it shows)
  async columnsInOrder(): Promise<string[]> {
    const t = await this.text();
    return SYNC_HISTORY_COLUMNS.map((c) => ({ c, at: t.indexOf(c) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.c);
  }

  // What the pop-up shows after the column titles ('' = no history rows)
  async rowsText(): Promise<string> {
    const t = await this.text();
    const end = t.indexOf('Request ID');
    return end < 0 ? t : t.slice(end + 'Request ID'.length).trim();
  }

  // Close with the pop-up's X (Esc if the X does not respond)
  async close(): Promise<void> {
    await this.page.locator('a.fancybox-close').click().catch(() => undefined);
    if (!(await this.popup.isHidden({ timeout: 3_000 }).catch(() => false))) await this.page.keyboard.press('Escape');
    await expect(this.popup, 'Sync History pop-up closed').toBeHidden({ timeout: 5_000 });
  }
}
