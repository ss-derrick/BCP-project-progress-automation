import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import { AdministratorPage } from './AdministratorPage';
import { PORTAL_PROFILE } from '../../portals.config';

// Manage Mobile Users > Quicklinks > Register New Terminal (/terminal/register, SCR-TRM-S02; both portals, scan 10 Dec 2026
// explore/scan/terminalRegister.scan.ts). Steps Registration Details / Complete; "download template" (getTemplate);
// Upload CSV (#fakeupload shows the name, #realupload the file), Cancel, Upload (form submit, validJsCSV()).
// Upload ONLY validates (POST /terminal/upload): "CSV List", Filename, No. of Terminal(s) Found, Approved Terminal(s),
// Rejected Terminal(s) and a table "No. | Terminal ID (TID) | MID(Business Name) | Reason" (reasons comma-separated).
// The register button appears only when something is approved; it SAVES the terminals (Available).
// CSV: the portal's template columns (portals.config.ts terminals.register.header), ';' separated, CRLF.

export interface TerminalCsvRow { TID: string; MID: string; HOST: string; TIDTYPE: string; TENURE?: string; MUID?: string; LEVEL?: string }
export interface UploadResult {
  file: string; text: string; found: number; approved: number; rejected: number;
  rejectedRows: { no: string; tid: string; mid: string; reason: string }[];
  canRegister: boolean; fileError: string;
}

const R = () => PORTAL_PROFILE.terminals.register;

// rows -> CSV text in the portal's template layout (columns the template does not have are left out)
export function terminalCsv(rows: TerminalCsvRow[], header: string[] = R().header): string {
  const line = (r: TerminalCsvRow) => header.map((h) => (r as unknown as Record<string, string | undefined>)[h] ?? R().defaults[h] ?? '').join(';');
  return [header.join(';'), ...rows.map(line)].join('\r\n') + '\r\n';
}

export class TerminalRegisterPage extends AdministratorPage {
  protected override get menuPath(): string { return '/mobileUser'; }

  readonly fileInput = this.page.locator('#realupload');
  readonly fakeUpload = this.page.locator('#fakeupload');
  readonly uploadButton = this.main.locator('a').filter({ hasText: /^\s*Upload\s*$/ }).first();
  readonly cancelButton = this.main.locator('a').filter({ hasText: /^\s*Cancel\s*$/ }).first();
  readonly templateLink = this.main.locator('a').filter({ hasText: /download template/i }).first();
  // the button that saves the approved terminals (shown only when something is approved)
  readonly registerButton = this.main.locator('a.button, a, input[type=button], input[type=submit], button')
    .filter({ hasText: /^\s*(Submit|Register|Confirm|Proceed)\s*$/i }).first();

  async openRegister(): Promise<void> {
    await this.openQuicklink('Register New Terminal');
    await expect(this.page, 'Register New Terminal opens /terminal/register').toHaveURL(/\/terminal\/register/);
  }

  async downloadTemplate(): Promise<{ name: string; text: string }> {
    await this.openRegister();
    const [dl] = await Promise.all([this.page.waitForEvent('download', { timeout: 30_000 }), this.templateLink.click()]);
    const file = test.info().outputPath(`template-${dl.suggestedFilename()}`);
    await dl.saveAs(file);
    return { name: dl.suggestedFilename(), text: fs.readFileSync(file, 'utf8') };
  }

  // Upload a file (content as given: CSV text or raw bytes) and read the result. Nothing is saved.
  async upload(name: string, content: string | Buffer): Promise<UploadResult> {
    const file = test.info().outputPath(name);
    fs.writeFileSync(file, content);
    const preview = typeof content === 'string' ? (content.length > 4000 ? `${content.slice(0, 4000)}\n... (${content.length} characters)` : content || '(empty file)') : `(binary, ${content.length} bytes)`;
    await test.info().attach(`file: ${name}`, { body: preview, contentType: 'text/plain' });
    await this.page.goto('/terminal/register', { waitUntil: 'load' });
    await this.fileInput.setInputFiles(file);
    await this.captureStep(`Register New Terminal: ${name} chosen, before Upload`);
    // a page-side check (validJsCSV) can refuse the file with an alert: kept as the file error
    let dialogText = '';
    const onDialog = (d: import('@playwright/test').Dialog) => { dialogText = d.message(); d.accept().catch(() => {}); };
    this.page.on('dialog', onDialog);
    await this.uploadButton.click();
    await this.page.waitForLoadState('networkidle', { timeout: 90_000 }).catch(() => {});
    await this.page.waitForTimeout(500);
    this.page.off('dialog', onDialog);
    // the result page can still be loading when networkidle returns: a read during that navigation ("Execution context was
    // destroyed", TRM-031 23 Dec 2026) waits for the page and reads again
    let text = '';
    let rejectedRows: UploadResult['rejectedRows'] = [];
    for (let attempt = 1; ; attempt++) {
      try {
        text = (await this.main.innerText()).replace(/\s+/g, ' ');
        rejectedRows = await this.main.locator('table tr').evaluateAll((trs) => trs.map((tr) => Array.from(tr.querySelectorAll('td')).map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim()))
          .filter((c) => c.length >= 4 && /^\d+$/.test(c[0])).map((c) => ({ no: c[0], tid: c[1], mid: c[2], reason: c[3] })));
        break;
      } catch (e) {
        if (attempt >= 3 || !/context was destroyed|navigat/i.test(String(e))) throw e;
        await this.page.waitForLoadState('load').catch(() => {});
        await this.page.waitForTimeout(1000);
      }
    }
    const num = (label: string) => Number(text.match(new RegExp(`${label}\\s*(\\d+)`))?.[1] ?? NaN);
    const found = num('No\\. of Terminal\\(s\\) Found');
    const fileError = dialogText || (Number.isNaN(found) ? (text.match(/(Please upload[^.]*|[^.]*(invalid|not valid|exceed|empty|size)[^.]*)\.?/i)?.[0] ?? '').trim().slice(0, 200) : '');
    const result: UploadResult = {
      file: name, text, found, approved: num('Approved Terminal\\(s\\)'), rejected: num('Rejected Terminal\\(s\\)'), rejectedRows,
      canRegister: await this.registerButton.isVisible().catch(() => false), fileError
    };
    await this.captureStep(`After Upload ${name}: ${Number.isNaN(found) ? `no result list${fileError ? ` - "${fileError}"` : ''}` : `found ${found}, approved ${result.approved}, rejected ${result.rejected}`}`);
    return result;
  }

  // Save the approved terminals (Complete step). Returns the page text after saving.
  async register(what: string): Promise<string> {
    await expect(this.registerButton, `${what}: the register button is offered (something approved)`).toBeVisible();
    await this.registerButton.click();
    await this.page.waitForLoadState('networkidle', { timeout: 90_000 }).catch(() => {});
    // Wait for the Complete step: on APH 29 Dec 2026 a 10-row Submit (/terminal/doRegister) was still running after
    // the network went quiet, and the next page.goto was interrupted by it (TC-TRM-004). A refused registration shows
    // no Complete step: the wait then ends after 3 minutes and the caller's checks report it.
    await this.page.getByText(/Your registration is successful/i).first()
      .waitFor({ state: 'visible', timeout: 180_000 })
      .catch(() => {});
    await this.page.waitForLoadState('load', { timeout: 90_000 }).catch(() => {});
    const text = (await this.main.innerText().catch(() => '')).replace(/\s+/g, ' ');
    await this.captureStep(`After registering (${what})`);
    return text;
  }
}
