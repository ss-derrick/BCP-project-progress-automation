import { expect } from '@playwright/test';
import * as fs from 'node:fs';
import { BasePage } from './BasePage';

// System Portal - Transaction Details (/transaction/viewDetails?itemid=...).
// SHARED by every portal (scan of both, 18 Nov 2026):
//   "You are currently viewing Transaction ID: <id>", Transaction Details,
//   Batch No., Payment Status, Amount (APH "MYR 3.40" / Fassbayar "RM 38.00"),
//   Sales Description, Customer Details, Receipt Details.
//
// READ ONLY. The page has a "Void Payment Now" button: this page object only reads its link and opens the
// Void Payment Review & Confirm page (8 Dec 2026). Its Submit is used ONLY by submitVoid(), which refuses to run
// unless ADM_ALLOW_UAT_CHANGES=true (sheet TXN-013 / 014 / 015 void a sale named in .env: testdata/voidTransactions.ts).
export class TransactionDetailsPage extends BasePage {
  readonly content = this.page.locator('#rightMainContent');

  async verifyOpenedFor(trxId: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/transaction\/viewDetails\?/);
    await expect(this.page).toHaveTitle(/Transaction Details/);
    await expect(this.content).toContainText(new RegExp(`Transaction ID:\\s*${trxId}`));
  }

  // "Payment Status" label followed by its value, e.g. Approved
  async verifyPaymentStatus(status: string): Promise<void> {
    await expect(this.content).toContainText(new RegExp(`Payment Status\\s*${status}`, 'i'));
  }

  // ---------- Sheet TXN-008 / 009 / 010 / 012 (8 Dec 2026, scan explore/scan/transactionDetails.scan.ts) ----------
  // Labels and values are leaf texts in order: "Payment Status" "Approved" "Amount" "MYR 9.00" ... A label with no
  // value is followed straight by the next label (APH QR sale: "Card Holder Name" "Issuer / Card Application").

  // label -> value (texts between this label and the next known label; '' when none)
  async values(labels: string[], scope = this.content): Promise<Record<string, string>> {
    return scope.evaluate((c, known) => {
      const leaves = Array.from(c.querySelectorAll('*')).filter((e) => !e.children.length && e.tagName !== 'SCRIPT')
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      const out: Record<string, string> = {};
      leaves.forEach((t, i) => {
        if (!known.includes(t) || t in out) return;
        const vals: string[] = [];
        for (let j = i + 1; j < leaves.length && !known.includes(leaves[j]); j++) vals.push(leaves[j]);
        out[t] = vals.join(' ');
      });
      return out;
    }, labels);
  }

  // "Void Payment Now" (APH: a.fancybox#btnVoid href "void?itemid=<n>"): its href only, never clicked here.
  readonly voidPaymentNow = this.content.getByText('Void Payment Now', { exact: true });
  async voidPageHref(): Promise<string> {
    return (await this.voidPaymentNow.count()) ? (await this.voidPaymentNow.first().getAttribute('href')) ?? '' : '';
  }

  // The Void Payment page is a stand-alone page (no #rightMainContent): read from its body
  readonly voidPage = this.page.locator('body');

  // Void Payment step 1 (Review & Confirm), opened as a PAGE (the portal shows it in a pop-up). Its Submit button
  // (#submitForm -> doVoid) voids the sale: only submitVoid() below presses it, and only with UAT changes allowed.
  async openVoidReview(): Promise<void> {
    const href = await this.voidPageHref();
    if (!/^(\/transaction\/)?void\?itemid=\d+$/.test(href)) throw new Error(`"Void Payment Now" is not a link to the Void Payment page (href "${href}")`);
    await this.page.goto(href.startsWith('/') ? href : `/transaction/${href}`);
    await expect(this.page).toHaveURL(/\/transaction\/void\?itemid=\d+/);
    await expect(this.voidPage.getByText('Review & Confirm', { exact: true })).toBeVisible();
  }

  // Merchant / Customer Receipt (PDF): the downloaded file
  async downloadReceipt(copy: 'Merchant' | 'Customer'): Promise<{ file: string; pdf: Buffer }> {
    const link = this.content.getByText(`${copy} Receipt (PDF)`, { exact: true });
    await this.scrollToElement(link);
    const [download] = await Promise.all([this.page.waitForEvent('download', { timeout: 60_000 }), link.click()]);
    return { file: download.suggestedFilename(), pdf: fs.readFileSync(await download.path()) };
  }

  // Full card numbers in the page SOURCE: Luhn-valid 13-19 digit runs that are not an ID shown on the page
  // (Transaction ID, MID, Ref No.). [] = none. Returns them masked (first 6 / last 4): never log a card number.
  // The MID and TID are skipped (Hazirah, 19 Dec 2026: TRX-008 flagged the 15-digit MID 201805...0001 as a PAN; the page
  // prints the MID from ${transaction.mid}, detail.jsp:204): their values on the page, and any digit run whose every
  // place in the source sits right after a MID / TID / Merchant ID / Terminal ID label or attribute.
  async fullCardNumbersInSource(): Promise<string[]> {
    const html = await this.page.content();
    const shown = (await this.page.locator('body').innerText()).match(/\d{6,}/g) ?? [];
    const ids = Object.values(await this.values(['MID', 'TID', 'Merchant ID', 'Terminal ID', 'MID / TID']))
      .flatMap((v) => v.replace(/\s/g, '').match(/\d{6,}/g) ?? []);
    const idLabel = /(?:\bm\s*id|\bt\s*id|merchant\s*id|terminal\s*id)\b[^\d]{0,80}$/i;
    const onlyAfterIdLabel = (d: string) => {
      const at = [...html.matchAll(new RegExp(`(?<!\\d)${d}(?!\\d)`, 'g'))].map((m) => m.index ?? 0);
      return at.length > 0 && at.every((i) => idLabel.test(html.slice(Math.max(0, i - 120), i)));
    };
    const luhn = (n: string) => n.split('').reverse().reduce((t, d, i) => {
      let x = Number(d); if (i % 2) { x *= 2; if (x > 9) x -= 9; } return t + x; }, 0) % 10 === 0;
    return [...new Set(html.match(/(?<!\d)\d{13,19}(?!\d)/g) ?? [])]
      .filter((d) => luhn(d) && !shown.some((s) => s.includes(d)) && !ids.some((s) => s.includes(d)) && !onlyAfterIdLabel(d))
      .map((d) => `${d.slice(0, 6)}...${d.slice(-4)} (${d.length} digits)`);
  }

  // ---------- Void (sheet TXN-013 / 014 / 015, 8 Dec 2026) ----------
  // itemid of the open Transaction Details (/transaction/viewDetails?itemid=57216&date=...)
  itemId(): string {
    return new URL(this.page.url()).searchParams.get('itemid') ?? '';
  }

  // TXN-014 step 2: the Void Payment URL opened directly (read only, Submit not pressed). Returns what the page offers:
  // 'review' = Review & Confirm with Submit (NOT refused), else 'refused' with the page's message.
  async openVoidUrl(itemId: string): Promise<{ result: 'review' | 'refused'; text: string }> {
    await this.page.goto(`/transaction/void?itemid=${itemId}`);
    await this.page.waitForLoadState('load');
    const text = (await this.voidPage.innerText()).replace(/\s+/g, ' ').trim();
    const review = (await this.voidPage.getByText('Review & Confirm', { exact: true }).count()) > 0
      && (await this.voidPage.locator('#submitForm').count()) > 0;
    return { result: review ? 'review' : 'refused', text: text.slice(0, 300) };
  }

  // THE ONLY WAY TO VOID: Submit (#submitForm -> doVoid) on the Void Payment page. Refuses to run unless
  // ADM_ALLOW_UAT_CHANGES=true (a void cannot be undone). twice = two quick clicks (TXN-014: one void only).
  async submitVoid(twice = false): Promise<string> {
    if (process.env.ADM_ALLOW_UAT_CHANGES !== 'true') throw new Error('submitVoid() voids a sale: needs ADM_ALLOW_UAT_CHANGES=true');
    const submit = this.voidPage.locator('#submitForm');
    await expect(submit, 'Submit on the Void Payment page').toBeVisible();
    if (twice) await submit.dblclick(); else await submit.click();
    await this.page.waitForLoadState('load');
    await this.page.waitForLoadState('networkidle').catch(() => {});
    return (await this.voidPage.innerText()).replace(/\s+/g, ' ').trim().slice(0, 400);
  }
}
