import { Page, Locator, expect, test } from '@playwright/test';
import { BasePage } from './BasePage';
import type { HostProfile } from '../hosts';
import type { NewHostCompany } from '../creation/hostCompanyData';

// System Portal - "Add a Company" (All Companies > Quicklinks > Add a Company,
// /company/register). SHARED by every portal: the 28 fields both portals have
// (read-only scan of 18 Nov 2026, explore/scan/results/).
//
// What only one portal has goes in its override, which extends this class:
//   aph/pages/AphAddCompanyFormPage.ts           Host Swing Priority (MID row)
//   fassbayar/pages/FassbayarAddCompanyFormPage.ts  DBA (MID row)
// The fixture in common/fixtures/portal.ts hands tests the right one.
//
// 2-step slider inside one form (#customForm):
//   #step1 form -> [Submit] validates and slides -> #step2 review -> [Confirm] = CREATES the company

// Review & Confirm labels expected by the baseline sheets (CMP-008), same on both portals.
// field = the form box; its value on the review step is "#<field>Pass".
export const REVIEW_LIMITS = [
  { label: 'Maximum Charged Amount per Transaction', field: 'maxAmountPerTransac' },
  { label: 'Maximum Charged Amount per Day', field: 'maxAmountPerDay' },
  { label: 'Maximum Charged Amount per Month', field: 'maxAmountPerMonth' }
];
export const REVIEW_PREFIX_LABEL = 'Partner Prefix';   // the form calls it "User ID Prefix"
// Existing issue on both portals (APH OQ-APH-01, Fassbayar OQ-FB-01): the review shows "Maximum Changed Amount
// per Day / per Month". Marked as an existing issue (Kai Wen, 24 Nov 2026): reported as a finding, not failed.
// When the portal is fixed the label simply matches; any OTHER wrong label still fails.
export const REVIEW_EXISTING_ISSUE = { id: 'OQ-APH-01 / OQ-FB-01', expected: 'Charged', shown: 'Changed' };

export class AddCompanyFormPage extends BasePage {

  readonly quicklink: Locator;
  readonly step1: Locator;
  readonly step2: Locator;
  readonly submitButton: Locator;
  readonly confirmButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.quicklink = page.locator('#leftPanel').getByRole('link', { name: 'Add a Company', exact: true });
    this.step1 = page.locator('#step1');
    this.step2 = page.locator('#step2');
    this.submitButton = page.locator('a[id="1"].next');
    this.confirmButton = page.locator('#submitThis');
    this.successMessage = page.getByText('has been successfully added to the system');
  }

  // ---------- open ----------

  // From any All Companies page (the Quicklinks panel is on all of them)
  // A click made while the list page is still loading can be lost (seen on
  // APH, 18 Nov 2026): wait for the page, and click again if it didn't open.
  async open(): Promise<void> {
    await this.page.waitForLoadState('load');
    await expect(async () => {
      if (!/\/company\/register/.test(this.page.url())) await this.quicklink.click();
      await expect(this.page).toHaveURL(/\/company\/register/, { timeout: 10_000 });
    }, 'Quicklinks > Add a Company opens /company/register').toPass({ timeout: 45_000 });
    // 30 s (default 10 s): the portal is slower during a full run (30 Dec 2026)
    await expect(this.page.locator('#businessName')).toBeVisible({ timeout: 30_000 });
    await this.page.waitForLoadState('load');
  }

  // ---------- step 1: shared fields ----------

  // Each field is left with Tab, like a user: the page validates a field when
  // it changes / loses focus, and Submit relies on that.
  async fillBusinessDetails(d: NewHostCompany['business']): Promise<void> {
    await this.typeInto(this.page.locator('#businessName'), d.businessName, { pressTab: true });
    await this.typeInto(this.page.locator('#businessShortName'), d.businessShortName, { pressTab: true });
    await this.typeInto(this.page.locator('#businessRegistrationNo'), d.registrationNo, { pressTab: true });
    await this.typeInto(this.page.locator('#address1'), d.address1, { pressTab: true });
    if (d.address2) await this.typeInto(this.page.locator('#address2'), d.address2, { pressTab: true });
    await this.typeInto(this.page.locator('#postcode'), d.postcode, { pressTab: true });
    await this.typeInto(this.page.locator('#city'), d.city, { pressTab: true });
    await this.page.locator('#state').selectOption(d.state);
    await this.typeInto(this.page.locator('#businessContact'), d.businessContact, { pressTab: true });
  }

  async fillAuthoriserDetails(d: NewHostCompany['authoriser']): Promise<void> {
    await this.page.locator('#salutation').selectOption(d.salutation);
    await this.typeInto(this.page.locator('#fullName'), d.fullName, { pressTab: true });
    // These boxes hold hint text ("01X", "1234567", "john.doe@gmail.com") as a real value
    await this.typeInto(this.page.locator('#contact_prefix'), d.contactPrefix, { pressTab: true });
    await this.typeInto(this.page.locator('#contact_body'), d.contactBody, { pressTab: true });
    await this.typeInto(this.page.locator('#email'), d.email, { pressTab: true });
    if (d.userIdPrefix) {
      await this.typeInto(this.page.locator('#partnerPrefix'), d.userIdPrefix, { pressTab: true });
    }
  }

  midRow(n: number): Locator {
    return this.step1.locator(`#paymentOption${n}`);
  }

  // MID row 0 for one host: MID, Service Provider, card schemes, payment types,
  // then the portal's own MID-row fields (override hook below).
  async fillMid(data: NewHostCompany): Promise<void> {
    const n = 0, row = this.midRow(n), host = data.host;

    await this.typeInto(row.locator(`[name="mid${n}"]`), data.mid, { pressTab: true });
    await this.selectHost(row, n, host);

    for (const scheme of data.cardSchemes) {
      await this.chooseCardScheme(row, n, scheme);
    }

    for (const type of data.paymentTypes) {
      const box = row.locator(`[name="${type}Checkbox${n}"]`);
      await expect(box, `Payment type "${type}" should be enabled for ${host.name}`).toBeEnabled();
      await box.check();
    }
    // ticking a payment type can clear the chosen card scheme (Global Payment IPP, 2 Dec 2026): choose again if so
    for (const scheme of data.cardSchemes) await this.chooseCardScheme(row, n, scheme);
    await this.tickQrSchemes(row, n, data.qrSchemes);

    await this.fillPortalMidFields(row, n, data);

    await this.scrollToElement(row);
    await this.captureScreen(`MID: ${data.mid} (${host.name})`);
  }

  // QR schemes under Fasspay Wallet ("<key>QRCheckbox<n>"): shown once Fasspay Wallet is ticked (baseline CMP-019)
  private async tickQrSchemes(row: Locator, n: number, schemes: string[] = []): Promise<void> {
    for (const qr of schemes) {
      const box = row.locator(`[name="${qr}QRCheckbox${n}"]`);
      await expect(box, `QR scheme "${qr}" shown on MID row ${n + 1} (after Fasspay Wallet)`).toBeVisible();
      await box.check();
    }
  }

  // OVERRIDE in the portal page for MID-row fields only that portal has
  protected async fillPortalMidFields(_row: Locator, _n: number, _data: NewHostCompany): Promise<void> {
    // nothing on the shared form
  }

  // OVERRIDE in the portal page for company fields only that portal has
  // (e.g. Fassbayar: SST, TIN, bank, MCC, references)
  protected async fillPortalCompanyFields(_data: NewHostCompany): Promise<void> {
    // nothing on the shared form
  }

  // OVERRIDE in the portal page to check those fields on the review step
  protected async verifyPortalReview(_data: NewHostCompany): Promise<void> {
    // nothing on the shared form
  }

  // ---------- payment types (validation) ----------

  // Every payment-type box shown on MID row <n>: enabled? ticked?
  async readPaymentTypes(n = 0): Promise<Record<string, { enabled: boolean; checked: boolean }>> {
    return this.midRow(n).locator(`input[type="checkbox"][name$="Checkbox${n}"]`).evaluateAll((boxes, row) => {
      const out: Record<string, { enabled: boolean; checked: boolean }> = {};
      for (const b of boxes as HTMLInputElement[]) {
        if (!(b.offsetWidth || b.offsetHeight)) continue;            // hidden on this portal
        out[b.name.replace(new RegExp(`Checkbox${row}$`), '')] = { enabled: !b.disabled, checked: b.checked };
      }
      return out;
    }, n);
  }

  async setPaymentType(type: string, on: boolean, n = 0): Promise<void> {
    await this.midRow(n).locator(`[name="${type}Checkbox${n}"]`).setChecked(on);
    await this.page.waitForTimeout(300);   // the page enables / disables the others on change
  }

  // ---------- card schemes (validation) ----------

  // Card schemes the picker on MID row <n> offers right now (the real <select>'s options)
  async cardSchemeOptions(n = 0): Promise<string[]> {
    const options = this.midRow(n).locator(`select[name="cardScheme${n}"] option`);
    return (await options.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }

  // Open the card scheme list on MID row <n>, screenshot it, close it again
  async captureCardSchemeList(label: string, n = 0): Promise<void> {
    const row = this.midRow(n);
    await row.locator('.chosen-container input.chosen-search-input').click();
    await expect(row.locator('.chosen-results li').first()).toBeVisible();
    await this.captureScreen(label);
    await this.page.keyboard.press('Escape');
  }

  // Review step: MID Settings shows exactly these schemes, e.g. "Card Scheme : HSBC VISA"
  // (exact, so "VISA" does not pass on a review showing "HSBC VISA")
  async verifyReviewCardSchemes(schemes: string[]): Promise<void> {
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(this.step2).toContainText(new RegExp(
      `Card Scheme\\s*:\\s*${schemes.map(esc).join('[,\\s]+')}\\s*Payment Type`
    ));
  }

  // Choose the host on MID row <n> (no MID, nothing else filled)
  async chooseHost(host: HostProfile, n = 0): Promise<void> {
    await this.selectHost(this.midRow(n), n, host);
  }

  // Choosing a Service Provider reloads the row's card schemes and payment
  // types in the background; that sometimes never happens (seen by the
  // Fassbayar team) -> pick another provider and this one again until it does.
  private async selectHost(row: Locator, n: number, host: HostProfile): Promise<void> {
    const provider = row.locator(`[name="serviceProvider${n}"]`);
    const schemeOptions = row.locator(`select[name="cardScheme${n}"] option`);
    let attempt = 0;
    await expect(async () => {
      if (attempt++ > 0) {
        await provider.selectOption({ index: 0 });
        await this.page.waitForTimeout(1_000);
      }
      // Kai Wen 16 Dec 2026: wait for the portal's own card scheme reply, not 'networkidle'. On JDK21
      // (uat-aph-mpos.fasspay.net) antivirus web scanning keeps a long-poll open, so the page never goes idle.
      const schemesLoaded = this.page
        .waitForResponse((r) => r.url().includes('/company/getCardSchemeSelection'), { timeout: 10_000 })
        .catch(() => {});
      await provider.selectOption(host.code);
      await schemesLoaded;
      if (host.onlyTheseSchemes) {
        // filtered list: exactly this host's schemes must be offered
        await expect(schemeOptions).toHaveText(host.cardSchemes, { timeout: 5_000 });
      }
      for (const type of host.paymentTypes) {
        await expect(row.locator(`[name="${type}Checkbox${n}"]`)).toBeEnabled({ timeout: 5_000 });
      }
    }, `Service Provider ${host.name} loads its card schemes / payment types`).toPass({ timeout: 60_000 });
  }

  // Card Scheme = jQuery "chosen" multi-select: type the scheme, wait until it
  // is highlighted, press Enter, then check the real <select> has it.
  private async chooseCardScheme(row: Locator, n: number, scheme: string): Promise<void> {
    const search = row.locator('.chosen-container input.chosen-search-input');
    const highlighted = row.locator('.chosen-results li.highlighted');
    const selected = row.locator(`select[name="cardScheme${n}"] option:checked`).filter({ hasText: new RegExp(`^\\s*${scheme}\\s*$`) });
    // Type -> highlighted -> Enter -> really selected, retried TOGETHER: on a slow portal the Enter is sometimes not
    // taken (30 Nov / 1-2 Dec 2026: TC-COMP-505 / 071 and the CMP-101 dry runs). Never pressed again once selected.
    await expect(async () => {
      if (await selected.count()) return;
      await search.click();
      await search.fill('');
      await search.pressSequentially(scheme, { delay: 50 });
      await expect(highlighted).toHaveCount(1, { timeout: 2_000 });
      // Several schemes can match the typed text ("VISA" also finds "HSBC VISA" on Fassbayar, 4 Dec 2026):
      // move down the list until the EXACT scheme is highlighted, never take a partial match.
      const offered = (await row.locator('.chosen-results li.active-result').allInnerTexts()).map((t) => t.trim());
      expect(offered, `card scheme "${scheme}" offered in MID row ${n} (list shows: ${offered.join(', ') || 'nothing'})`).toContain(scheme);
      for (let i = 0; i < offered.length && (await highlighted.innerText()).trim() !== scheme; i++) await search.press('ArrowDown');
      await expect(highlighted).toHaveText(scheme, { timeout: 2_000 });
      await search.press('Enter');
      await expect(selected).toHaveCount(1, { timeout: 2_000 });
    }, `Find and select card scheme "${scheme}" in MID row ${n}`).toPass({ timeout: 30_000 });
    await expect(selected, `Card scheme "${scheme}" selected in MID row ${n}`).toHaveCount(1);
    // A retry can leave the list open, and an open list covers the next MID row's boxes ("HLB VISA ... intercepts
    // pointer events" on mid1, Fassbayar full run 7 Dec 2026: TC-COMP-009 / 014 / 501 / 508 / 509). Close it.
    await this.closeOpenLists();
  }

  // Close every open chosen list on the form (card scheme, CVM setting, ...). An open list covers the boxes below it
  // (next MID row, Pre Auth radios, NDPS Wallet): Fassbayar run 16 Dec 2026, TC-COMP-009 / 014 / 501 / 508 / 509 /
  // 091 / 092 (Hazirah's cross-check). Escape alone did not hold, and a list can show WITHOUT chosen's
  // "chosen-with-drop" class while its search box keeps the focus (re-run 16 Dec, list of #cvmSettingMain0). So:
  // "open" = a result list really on the screen; the close (click on the page header corner, focus taken away,
  // chosen's own "chosen:close", Escape) is always done once, then again while a list still shows.
  async closeOpenLists(): Promise<void> {
    // shown = a list item is really the top thing on the screen at its own spot (a closed chosen list is only clipped
    // away and keeps its size, so size / position alone are not enough)
    const shown = () => this.page.locator('#step1 .chosen-container li.active-result').evaluateAll((items) => items.filter((li) => {
      const r = li.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false;
      const top = document.elementFromPoint(x, y);
      return !!top && (top === li || li.contains(top));
    }).length);
    for (let k = 0; k < 3 && (k === 0 || await shown()); k++) {
      await this.page.mouse.click(5, 5);   // top-left corner of the page header: no field, link or button there
      await this.page.evaluate(() => {
        (document.activeElement as HTMLElement | null)?.blur();
        const $ = (window as unknown as { jQuery?: (s: string) => { trigger: (e: string) => void } }).jQuery;
        $?.('#step1 select').trigger('chosen:close');
      });
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(300);
    }
    await expect.poll(shown, { message: 'every drop-down list on the form closed', timeout: 5_000 }).toBe(0);
  }

  // Fill everything for one host company (step 1)
  async fillCompany(data: NewHostCompany): Promise<void> {
    await this.fillBusinessDetails(data.business);
    await this.fillAuthoriserDetails(data.authoriser);
    await this.fillPortalCompanyFields(data);
    await this.captureScreen('Business and Authoriser details filled');
    await this.fillMid(data);
  }

  // Green "Please enter valid ..." messages currently shown on the form
  async visibleErrors(): Promise<string[]> {
    const errors = this.step1.getByText(/^\s*Please enter (a )?valid/);
    const out: string[] = [];
    for (let i = 0; i < await errors.count(); i++) {
      if (await errors.nth(i).isVisible()) out.push((await errors.nth(i).innerText()).trim());
    }
    return out;
  }

  // Every validation message shown on step 1, in page order: "Please enter valid ...", plus the MID row's
  // "Invalid payment type" / "Please choose one ..." / "Duplicate ..." (Field Registry FR-CMP-S02-140 .. 148)
  async visibleMessages(): Promise<string[]> {
    return this.step1.locator('*').evaluateAll((els) => els
      .filter((e) => e.children.length === 0 && (e as HTMLElement).offsetWidth > 0)
      .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter((t) => /^(Please enter (a )?valid|Please choose one|Invalid payment type|Duplicate |Primary MID|IPP cannot)/.test(t)));
  }

  // Submit with step 1 left as it is, when the form must refuse it on the page (CMP-031): the click only
  // validates on the page; the review step must not slide in. Creates nothing.
  async submitExpectingErrors(): Promise<void> {
    await this.scrollToElement(this.submitButton);
    await this.submitButton.click();
    await this.page.waitForTimeout(1_500);
    await expect(this.confirmButton, 'Review step must NOT open').not.toBeInViewport();
    await expect(this.page, 'stays on Add a Company').toHaveURL(/\/company\/register/);
  }

  // Submit = validate + slide to the review step. Does NOT create anything.
  // Step 2 sits beside step 1 in a slider: Confirm must come into the viewport.
  async submit(): Promise<void> {
    await this.scrollToElement(this.submitButton);
    await this.submitButton.click();
    await this.page.waitForTimeout(1_000);
    expect(await this.visibleErrors(), 'Form validation errors after Submit').toEqual([]);
    await this.confirmButton.scrollIntoViewIfNeeded();
    // 30 s (default 10 s): Submit waits for the server's availability check, slower during a full run (30 Dec 2026)
    await expect(this.confirmButton).toBeInViewport({ timeout: 30_000 });
  }

  // Submit when the form SHOULD refuse it: the review step must not open.
  // (Submit asks the server POST /company/checkItemsAvailability; a taken MID
  // is answered with "Duplicated. Not Available" and the form stays on step 1.)
  readonly duplicateMessage = this.page.getByText('Duplicated. Not Available');

  // Waits for the server's availability answer; a Submit click that never
  // reached the server (seen once on APH, 18 Nov 2026) is clicked again.
  async submitExpectingRejection(): Promise<void> {
    await this.scrollToElement(this.submitButton);
    await expect(async () => {
      const answer = this.page.waitForResponse((r) => r.url().includes('/company/checkItemsAvailability'), { timeout: 20_000 });
      await this.submitButton.click();
      await answer;
    }, 'Submit sends the availability check to the server').toPass({ timeout: 60_000 });
    // capped (16 Dec 2026): the answer above already arrived; on JDK21 the page never goes idle (antivirus long-poll)
    await this.page.waitForLoadState('networkidle', { timeout: 3_000 }).catch(() => {});
    await this.page.waitForTimeout(1_000);
    await expect(this.confirmButton, 'Review step must NOT open').not.toBeInViewport();
  }

  // Submit and report the server's MID check (POST /company/checkItemsAvailability, CMP-027 dry run 2 Dec 2026):
  // 'duplicate' = "Duplicated. Not Available", Review does not open; 'accepted' = Review & Confirm slides in
  async submitForAvailability(): Promise<'accepted' | 'duplicate'> {
    await this.scrollToElement(this.submitButton);
    const answer = this.page.waitForResponse((r) => r.url().includes('/company/checkItemsAvailability'), { timeout: 30_000 });
    await this.submitButton.click();
    await answer;
    await this.page.waitForTimeout(1_500);
    if (await this.duplicateMessage.isVisible().catch(() => false)) return 'duplicate';
    await this.confirmButton.scrollIntoViewIfNeeded();
    await expect(this.confirmButton, 'Review & Confirm after an accepted Submit').toBeInViewport();
    return 'accepted';
  }

  // ---------- step 2: review ----------

  // "Merchant ID (MID) : <mid> Service Provider : <host> Status : Enabled Card Scheme : ..."
  async verifyReview(data: NewHostCompany): Promise<void> {
    await expect(this.step2).toContainText(data.business.businessName);
    await expect(this.step2).toContainText(data.business.registrationNo);
    await expect(this.step2).toContainText(data.authoriser.fullName);
    await expect(this.step2).toContainText(data.authoriser.email);
    await expect(this.step2).toContainText(new RegExp(
      `Merchant ID \\(MID\\)\\s*:\\s*${data.mid}\\s*Service Provider\\s*:\\s*${data.host.name}`
    ));
    for (const scheme of data.cardSchemes) {
      await expect(this.step2).toContainText(scheme);
    }
    await this.verifyPortalReview(data);
    await this.captureScreen('Review before Confirm');
  }

  // Review step labels and their values, baseline CMP-008 (TC-APH-BP-CMP-008 / TC-FB-BP-CMP-008), both portals.
  // Labels from the Field Registry (APH FR-CMP-S02-114, 118-120; Fassbayar FR-CMP-S02-121, 127-129).
  // "Charged" is the expected word (QA Lead 19 Nov); the portal shows "Changed" for Day / Month
  // (OQ-APH-01 / OQ-FB-01): an existing issue, noted as a report finding, not failed (REVIEW_EXISTING_ISSUE).
  // Soft: every other difference is listed and fails the test.
  async verifyReviewLabels(data: NewHostCompany): Promise<void> {
    // The whole review as one line of text: "... Maximum Changed Amount per Day 999999999 ..."
    const reviewText = ((await this.step2.textContent()) ?? '').replace(/\s+/g, ' ');
    const existing: string[] = [];   // labels showing the existing issue ("per Day", "per Month")
    for (const { label, field } of REVIEW_LIMITS) {
      // "per Transaction" is its own element: the page text reads "Maximum Charged Amountper Transaction"
      // (Fassbayar run 24 Nov 14:53), so any spacing between the words is accepted.
      // Compare the label the portal shows (any 2nd word) so the report says e.g. "Maximum Changed Amount per Day".
      const ending = label.split(' ').slice(-2).join('\\s*');                         // "per\s*Day"
      const shownLabel = reviewText.match(new RegExp(`Maximum\\s*\\S+\\s*Amount\\s*${ending}`))?.[0]
        ?? `(no "Maximum ... ${label.split(' ').slice(-2).join(' ')}" label on the review)`;
      const labelShown = shownLabel.replace(/Amount\s*per/, 'Amount per');
      // Existing issue (both sheets' Remarks): "Changed" instead of "Charged" -> noted in the report, not failed
      if (labelShown !== label && labelShown === label.replace(REVIEW_EXISTING_ISSUE.expected, REVIEW_EXISTING_ISSUE.shown)) {
        existing.push(labelShown.replace(/^Maximum Changed Amount /, ''));
      } else {
        expect.soft(labelShown, `Review label "${label}"`).toBe(label);
      }
      // value element "#<field>Pass" (APH registry); if a build has no such id, the value just has to be on the review
      const entered = (await this.page.locator(`#${field}`).inputValue()).trim();
      const shown = this.page.locator(`#${field}Pass`);
      if (await shown.count()) {
        expect.soft((await shown.first().innerText()).replace(/\D/g, ''), `${label}: value entered on the form`)
          .toBe(entered.replace(/\D/g, ''));
      } else {
        await expect.soft(this.step2, `${label}: value ${entered} on the review`).toContainText(entered);
      }
    }
    if (existing.length) {
      test.info().annotations.push({ type: 'finding', description:
        `Existing issue ${REVIEW_EXISTING_ISSUE.id}: review shows "Maximum Changed Amount ${existing.join(' / ')}" ` +
        `(expected "Charged"); not failed until the portal is fixed` });
    }
    await expect.soft(this.step2, `Review label "${REVIEW_PREFIX_LABEL}"`).toContainText(REVIEW_PREFIX_LABEL);
    if (data.authoriser.userIdPrefix) {
      await expect.soft(this.step2, `${REVIEW_PREFIX_LABEL}: value "${data.authoriser.userIdPrefix}"`)
        .toContainText(data.authoriser.userIdPrefix, { ignoreCase: true });
    }
    await this.scrollToElement(this.step2.getByText('Transactions Limit').first());
    await this.captureScreen('Review - Transactions Limit and Partner Prefix labels');
  }

  // "Back" on the review step (APH FR-CMP-S02-140 / Fassbayar FR-CMP-S02-138): returns to the form with
  // every entered value kept. Does NOT create anything. Afterwards call submit() again to return to the review.
  // It is neither a link nor a button to the browser (Fassbayar run 24 Nov 14:53: plain text "Back" beside Confirm)
  // (this.page, not this.step2: field initialisers run before the constructor sets step2)
  readonly backButton = this.page.locator('#step2').getByText('Back', { exact: true }).first();

  async backKeepsValues(data: NewHostCompany): Promise<void> {
    await this.scrollToElement(this.backButton);
    await this.backButton.click();
    await this.submitButton.scrollIntoViewIfNeeded();
    await expect(this.submitButton, 'Back returns to the form').toBeInViewport();
    const kept: [string, string | undefined][] = [
      ['#businessName', data.business.businessName],
      ['#businessRegistrationNo', data.business.registrationNo],
      ['#fullName', data.authoriser.fullName],
      ['#email', data.authoriser.email],
      ['#partnerPrefix', data.authoriser.userIdPrefix],
      ['[name="mid0"]', data.mid]
    ];
    for (const [selector, value] of kept) {
      if (value) await expect.soft(this.page.locator(selector).first(), `After Back: ${selector} kept`).toHaveValue(value);
    }
    await this.scrollToElement(this.page.locator('#businessName'));
    await this.captureScreen('After Back - the form keeps the entered values');
  }

  // ---------- step 3: confirm = CREATES the company ----------

  async confirm(): Promise<void> {
    await this.scrollToElement(this.confirmButton);
    await this.confirmButton.click();
    await expect(this.successMessage).toBeVisible({ timeout: 120_000 });
    await this.captureScreen('Complete - company added');
  }

  // The new company is in the list with its MID shown as <mid><host suffix>
  async verifyListed(data: NewHostCompany): Promise<void> {
    await this.page.goto(`/company/search?search=${encodeURIComponent(data.business.businessName)}`);
    const row = this.page.locator('#dataRow tr.dataListMid').filter({ hasText: data.business.businessName });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(`${data.mid}${data.host.midSuffix}`);
    await this.captureScreen('New company in the company list');
  }

  // ---------- more MID rows ("Add another MID"), baseline CMP-009 ----------
  // Row n = #paymentOption{n} with mid{n}, serviceProvider{n}, cardScheme{n}, {type}Checkbox{n}
  // (17 Nov 2026 dry run reached the review with 3 MIDs this way).

  readonly addAnotherMidLink = this.page.locator('#step1').getByText('Add another MID', { exact: true });

  // Rows 1, 2, ... of data.extraMids (row 0 = fillCompany). After choosing the host, and before ticking
  // anything, only the host's payment types may be enabled ("not allowed for the host are disabled").
  // firstRow: row number of the first extra MID (Edit Company with k saved MIDs: k; APH CMP-123, 9 Dec 2026)
  async fillExtraMids(data: NewHostCompany, firstRow = 1): Promise<void> {
    for (const [i, extra] of (data.extraMids ?? []).entries()) {
      const n = i + firstRow, row = this.midRow(n);
      await this.closeOpenLists();   // a list of the row above can cover this row (16 Dec 2026)
      if (!(await row.count())) {
        await this.scrollToElement(this.addAnotherMidLink);
        await this.addAnotherMidLink.click();
        await expect(row, `"Add another MID" adds MID row ${n + 1}`).toBeAttached();
        await this.closeOpenLists();
      }
      const host = extra.host ?? data.host;   // a row may use another host than MID 1 (CMP-101)
      await this.typeInto(row.locator(`[name="mid${n}"]`), extra.mid, { pressTab: true });
      await this.selectHost(row, n, host);

      const enabled = Object.entries(await this.readPaymentTypes(n)).filter(([, s]) => s.enabled).map(([t]) => t).sort();
      expect.soft(enabled, `MID row ${n + 1}: only ${host.name}'s payment types enabled`).toEqual([...host.paymentTypes].sort());

      for (const scheme of extra.cardSchemes) await this.chooseCardScheme(row, n, scheme);
      for (const type of extra.paymentTypes) {
        const box = row.locator(`[name="${type}Checkbox${n}"]`);
        await expect(box, `Payment type "${type}" enabled for ${host.name} (MID row ${n + 1})`).toBeEnabled();
        await box.check();
      }
      // Global Payment: ticking IPP clears the card scheme already chosen (CMP-101 dry run, 2 Dec 2026): choose again
      // any scheme that is no longer selected (chooseCardScheme does nothing when it still is)
      for (const scheme of extra.cardSchemes) await this.chooseCardScheme(row, n, scheme);
      await this.tickQrSchemes(row, n, extra.qrSchemes);
      await this.fillPortalMidFields(row, n, { ...data, ...extra });   // APH Host Swing Priority / Fassbayar DBA
      // MID Status: Enable (default) / Disable = #midStatusEnable{n} / #midStatusDisable{n} (CMP-028, 2 Dec 2026)
      if (extra.status === 'disable') await row.locator(`#midStatusDisable${n}`).check();
      await this.scrollToElement(row);
      await this.captureScreen(`MID row ${n + 1}: ${extra.mid} (${host.name}, ${extra.paymentTypes.join(' + ')})`);
    }
  }

  // Review step: every extra MID with its Service Provider and card schemes (row 0: verifyReview)
  async verifyReviewExtraMids(data: NewHostCompany): Promise<void> {
    for (const extra of data.extraMids ?? []) {
      const host = extra.host ?? data.host;
      await expect.soft(this.step2, `Review: MID ${extra.mid} with Service Provider ${host.name}`).toContainText(
        new RegExp(`Merchant ID \\(MID\\)\\s*:\\s*${extra.mid}\\s*Service Provider\\s*:\\s*${host.name}`));
      for (const scheme of extra.cardSchemes) await expect.soft(this.step2, `Review: card scheme ${scheme}`).toContainText(scheme);
    }
    await this.captureScreen('Review - every MID');
  }

  // The new company is listed ACTIVE on All Companies with every MID (<mid><host suffix>)
  async verifyListedActiveWithAllMids(data: NewHostCompany): Promise<void> {
    await this.page.goto(`/company/search?search=${encodeURIComponent(data.business.businessName)}`);
    const row = this.page.locator('#dataRow tr.dataListMid').filter({ hasText: data.business.businessName });
    await expect(row).toHaveCount(1);
    for (const [mid, host] of [[data.mid, data.host] as const, ...(data.extraMids ?? []).map((m) => [m.mid, m.host ?? data.host] as const)]) {
      await expect.soft(row, `List shows ${mid}${host.midSuffix}`).toContainText(`${mid}${host.midSuffix}`);
    }
    await expect.soft(row.locator('td').nth(2), 'Status on All Companies').toHaveText(/^\s*active\s*$/i);
    await this.captureScreen('New company listed Active with every MID');
  }
}
