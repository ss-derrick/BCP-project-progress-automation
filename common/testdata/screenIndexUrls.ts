import { ENV_NAME } from '../../portals.config';

// Every screen URL in each baseline workbook's Screen Index ("URL / entry" column, 9 Dec 2026), for XCUT-005
// (protected pages redirect to login when not authenticated). Query strings ({id}, itemid=...) are dropped: without a
// session the portal must refuse the page whatever the parameters. Left out: public pages (/auth/login, /issue/*),
// "(all pages)" and wildcard entries (/company/getEnable*). post: the sheet marks the screen "(POST)" (opened by a form
// only): opened without a session it shows the general error page instead of Login (Kai Wen 9 Dec 2026: pass when no
// data is shown, listed as a finding).
// Refresh when a Screen Index changes: explore/scan/securityBrowser.scan.ts prints where each URL lands.
export interface ScreenUrl { screen: string; path: string; post?: boolean }

const APH: ScreenUrl[] = [
  { screen: 'SCR-HOME-S01', path: '/console' }, { screen: 'SCR-CMP-S01', path: '/company' },
  { screen: 'SCR-CMP-S02', path: '/company/register' }, { screen: 'SCR-CMP-S03', path: '/company/bulkupload' },
  { screen: 'SCR-CMP-S04', path: '/company/viewDetails' }, { screen: 'SCR-CMP-S05', path: '/company/edit', post: true },
  { screen: 'SCR-CMP-S06', path: '/company/statusHistory' }, { screen: 'SCR-CMP-S07', path: '/company/syncHistory' },
  { screen: 'SCR-CMP-S08', path: '/company/suspend' }, { screen: 'SCR-CMP-S09', path: '/company/activate' },
  { screen: 'SCR-CMP-S10', path: '/company/suspendAuthorizer' }, { screen: 'SCR-CMP-S11', path: '/company/activateAuthorizer' },
  { screen: 'SCR-CMP-S12', path: '/company/resetPassword' }, { screen: 'SCR-CMP-S13', path: '/company/editMobileAppSetting', post: true },
  { screen: 'SCR-CMP-S14', path: '/company/editKobSetting' }, { screen: 'SCR-CMP-S15', path: '/company/getRescheduleUnattendedScheduleTime' },
  { screen: 'SCR-CMP-S16', path: '/company/getNewApplicationIdentifier' }, { screen: 'SCR-CMP-S17', path: '/company/getUnlinkThisCompany' },
  { screen: 'SCR-CMP-S19', path: '/company/parentCompanyListing' }, { screen: 'SCR-CMP-S20', path: '/company/registerMasterMerchant' },
  { screen: 'SCR-CMP-S21', path: '/company/registerParentCompanySearch' }, { screen: 'SCR-CMP-S22', path: '/company/viewParentCompanyDetails' },
  { screen: 'SCR-CMP-S23', path: '/company/editParentCompany', post: true }, { screen: 'SCR-CMP-S24', path: '/company/linkCompanies' },
  { screen: 'SCR-CMP-S25', path: '/company/unlinkCompanies' }, { screen: 'SCR-CMP-S26', path: '/company/suspendParentCompany' },
  { screen: 'SCR-CMP-S27', path: '/company/activateParentCompany' }, { screen: 'SCR-CMP-S28', path: '/company/searchCompany' },
  { screen: 'SCR-MU-S01', path: '/mobileUser' }, { screen: 'SCR-MU-S02', path: '/mobileUser/company' },
  { screen: 'SCR-MU-S03', path: '/mobileUser/registerSearch' }, { screen: 'SCR-MU-S04', path: '/mobileUser/register' },
  { screen: 'SCR-MU-S05', path: '/mobileUser/details' }, { screen: 'SCR-MU-S06', path: '/mobileUser/updateDetails' },
  { screen: 'SCR-MU-S07', path: '/mobileUser/statusHistory' }, { screen: 'SCR-MU-S08', path: '/mobileUser/syncHistory' },
  { screen: 'SCR-MU-S09', path: '/mobileUser/suspend' }, { screen: 'SCR-MU-S10', path: '/mobileUser/unsuspend' },
  { screen: 'SCR-MU-S11', path: '/mobileUser/resetPin' }, { screen: 'SCR-MU-S12', path: '/mobileUser/getRevokeSSOToken' },
  { screen: 'SCR-MU-S13', path: '/mobileUser/bulkupload' },
  { screen: 'SCR-TRM-S01', path: '/terminal' }, { screen: 'SCR-TRM-S02', path: '/terminal/register' },
  { screen: 'SCR-TRM-S03', path: '/terminal/syncHistory' },
  { screen: 'SCR-RDR-S01', path: '/reader' }, { screen: 'SCR-RDR-S02', path: '/reader/company' },
  { screen: 'SCR-RDR-S03', path: '/reader/details' }, { screen: 'SCR-RDR-S04', path: '/reader/statusHistory' },
  { screen: 'SCR-RDR-S05', path: '/reader/suspend' }, { screen: 'SCR-RDR-S06', path: '/reader/unsuspend' },
  { screen: 'SCR-RDR-S07', path: '/reader/register' }, { screen: 'SCR-RDR-S08', path: '/reader/replacement' },
  { screen: 'SCR-RDR-S09', path: '/reader/getReplacementReport' }, { screen: 'SCR-FTP-S01', path: '/fasstap/list' },
  { screen: 'SCR-TXN-S01', path: '/transaction' }, { screen: 'SCR-TXN-S02', path: '/transaction/company' },
  { screen: 'SCR-TXN-S03', path: '/transaction/mobileUser' }, { screen: 'SCR-TXN-S04', path: '/transaction/viewDetails' },
  { screen: 'SCR-TXN-S05', path: '/transaction/void' }, { screen: 'SCR-TXN-S06', path: '/transaction/getBlankTransactionsReport' },
  { screen: 'SCR-TXN-S07', path: '/transaction/billingReport' },
  { screen: 'SCR-STL-S01', path: '/creditSettlement' }, { screen: 'SCR-STL-S02', path: '/creditSettlement/company' },
  { screen: 'SCR-STL-S03', path: '/creditSettlement/batch' }, { screen: 'SCR-STL-S04', path: '/creditSettlement/searchCompany' },
  { screen: 'SCR-STL-S05', path: '/creditSettlement/scheduleSettlement' }, { screen: 'SCR-STL-S06', path: '/creditSettlement/settleCredit' },
  { screen: 'SCR-ADM-S01', path: '/admin' }, { screen: 'SCR-ADM-S02', path: '/admin/register' },
  { screen: 'SCR-ADM-S03', path: '/admin/details' }, { screen: 'SCR-ADM-S04', path: '/admin/updateDetails', post: true },
  { screen: 'SCR-ADM-S05', path: '/admin/statusHistory' }, { screen: 'SCR-ADM-S06', path: '/admin/suspend' },
  { screen: 'SCR-ADM-S07', path: '/admin/unsuspend' }, { screen: 'SCR-ADM-S08', path: '/admin/resetPassword' },
  { screen: 'SCR-ADM-S09', path: '/admin/errorLog' }, { screen: 'SCR-ADM-S10', path: '/admin/errorDetails' },
  { screen: 'SCR-ADM-S11', path: '/admin/auditTrail' }, { screen: 'SCR-ADM-S12', path: '/admin/ippList' },
  { screen: 'SCR-ADM-S13', path: '/admin/getIppRegister' }, { screen: 'SCR-ADM-S14', path: '/admin/ippDetails' },
  { screen: 'SCR-ADM-S15', path: '/admin/getCardBrandList' }, { screen: 'SCR-ADM-S16', path: '/admin/getCardBrandDetails' },
  { screen: 'SCR-ADM-S17', path: '/admin/updateCardBrandDetails', post: true }, { screen: 'SCR-ADM-S18', path: '/admin/getHostSettingDetails' },
  { screen: 'SCR-ADM-S19', path: '/admin/updateHostSettingDetails', post: true }
];

const FASSBAYAR: ScreenUrl[] = [
  { screen: 'SCR-HOME-S01', path: '/console' }, { screen: 'SCR-CMP-S01', path: '/company' },
  { screen: 'SCR-CMP-S02', path: '/company/register' }, { screen: 'SCR-CMP-S03', path: '/company/bulkupload' },
  { screen: 'SCR-CMP-S04', path: '/company/bulkEditUpload' }, { screen: 'SCR-CMP-S05', path: '/company/parentCompanyListing' },
  { screen: 'SCR-CMP-S06', path: '/company/registerMasterMerchant' }, { screen: 'SCR-CMP-S07', path: '/company/registerParentCompanySearch' },
  { screen: 'SCR-CMP-S08', path: '/company/linkCompanies' }, { screen: 'SCR-CMP-S09', path: '/company/uploadCompanyLogo' },
  { screen: 'SCR-CMP-S10', path: '/company/removeCompanyLogo' }, { screen: 'SCR-CMP-S11', path: '/company/searchCompany' },
  { screen: 'SCR-CMP-S12', path: '/company/viewDetails' }, { screen: 'SCR-CMP-S13', path: '/company/statusHistory' },
  { screen: 'SCR-CMP-S14', path: '/company/viewParentCompanyDetails' }, { screen: 'SCR-CMP-S19', path: '/company/editKobSetting' },
  { screen: 'SCR-CMP-S20', path: '/company/unlinkCompanies' }, { screen: 'SCR-CMP-S25', path: '/company/suspendParentCompany' },
  { screen: 'SCR-CMP-S26', path: '/company/activateParentCompany' },
  { screen: 'SCR-MU-S01', path: '/mobileUser' }, { screen: 'SCR-MU-S02', path: '/mobileUser/registerSearch' },
  { screen: 'SCR-MU-S03', path: '/mobileUser/details' }, { screen: 'SCR-MU-S04', path: '/mobileUser/updateDetails' },
  { screen: 'SCR-MU-S05', path: '/mobileUser/register' }, { screen: 'SCR-MU-S06', path: '/mobileUser/suspend' },
  { screen: 'SCR-MU-S07', path: '/mobileUser/unsuspend' },
  { screen: 'SCR-TRM-S01', path: '/terminal' }, { screen: 'SCR-TRM-S02', path: '/terminal/register' },
  { screen: 'SCR-RDR-S01', path: '/reader' }, { screen: 'SCR-RDR-S02', path: '/reader/register' },
  { screen: 'SCR-RDR-S03', path: '/reader/getReplacementReport' }, { screen: 'SCR-RDR-S04', path: '/reader/replacement' },
  { screen: 'SCR-RDR-S05', path: '/reader/details' }, { screen: 'SCR-RDR-S06', path: '/reader/suspend' },
  { screen: 'SCR-RDR-S07', path: '/reader/unsuspend' },
  { screen: 'SCR-FTP-S01', path: '/fasstap' }, { screen: 'SCR-FTP-S02', path: '/fasstap/details' },
  { screen: 'SCR-TXN-S01', path: '/transaction' }, { screen: 'SCR-TXN-S02', path: '/transaction/viewDetails' },
  { screen: 'SCR-TXN-S03', path: '/transaction/getBlankTransactionsReport' }, { screen: 'SCR-TXN-S04', path: '/transaction/billingReport' },
  { screen: 'SCR-TXN-S05', path: '/transaction/billPaymentBatchList' },
  { screen: 'SCR-STL-S01', path: '/creditSettlement' }, { screen: 'SCR-STL-S02', path: '/creditSettlement/batch' },
  { screen: 'SCR-STL-S03', path: '/creditSettlement/searchCompany' }, { screen: 'SCR-STL-S04', path: '/creditSettlement/scheduleSettlement' },
  { screen: 'SCR-ADM-S01', path: '/admin' }, { screen: 'SCR-ADM-S02', path: '/admin/register' },
  { screen: 'SCR-ADM-S03', path: '/admin/details' }, { screen: 'SCR-ADM-S05', path: '/admin/errorLog' },
  { screen: 'SCR-ADM-S06', path: '/admin/errorDetails' }, { screen: 'SCR-ADM-S07', path: '/admin/auditTrail' },
  { screen: 'SCR-ADM-S08', path: '/admin/ippList' }, { screen: 'SCR-ADM-S09', path: '/admin/getIppRegister' },
  { screen: 'SCR-ADM-S10', path: '/admin/ippDetails' }, { screen: 'SCR-ADM-S12', path: '/admin/getCardBrandList' },
  { screen: 'SCR-ADM-S13', path: '/admin/getCardBrandDetails' }, { screen: 'SCR-ADM-S15', path: '/admin/suspend' },
  { screen: 'SCR-ADM-S16', path: '/admin/unsuspend' }
];

const BY_ENV: Record<string, ScreenUrl[]> = { 'UAT-APH': APH, 'UAT-FASSBAYAR': FASSBAYAR };

// This environment's Screen Index URLs ([] = no list: the test skips)
export const screenIndexUrls = (): ScreenUrl[] => BY_ENV[ENV_NAME.toUpperCase()] ?? [];
