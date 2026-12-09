// Automation IDs each portal's baseline sheet has a case for (which tests apply to which portal).
// Test IDs only: the sheet rows / workbook mapping (report-notes/<env>/sheet_links.json) stays local and is used
// instead when it is on this PC. Refresh this list when a test is linked to a sheet case.
export const SHEET_TESTS: Record<string, string[]> = {
  'UAT-APH': [
    'TC-ADM-001', 'TC-ADM-002', 'TC-ADM-003', 'TC-ADM-004', 'TC-ADM-005', 'TC-ADM-006', 'TC-ADM-007', 'TC-ADM-008',
    'TC-ADM-009', 'TC-ADM-010', 'TC-ADM-011', 'TC-ADM-012', 'TC-ADM-013', 'TC-ADM-014', 'TC-ADM-015', 'TC-ADM-016',
    'TC-ADM-017', 'TC-ADM-018', 'TC-ADM-019', 'TC-ADM-020', 'TC-ADM-021', 'TC-ADM-022', 'TC-ADM-023', 'TC-ADM-024',
    'TC-ADM-025', 'TC-ADM-026', 'TC-ADM-027', 'TC-ADM-028', 'TC-ADM-029', 'TC-AUTH-001', 'TC-AUTH-002', 'TC-AUTH-003',
    'TC-AUTH-004', 'TC-AUTH-005', 'TC-AUTH-006', 'TC-AUTH-007', 'TC-AUTH-009', 'TC-AUTH-010', 'TC-AUTH-011', 'TC-AUTH-012',
    'TC-AUTH-013', 'TC-AUTH-014', 'TC-AUTH-015', 'TC-AUTH-016', 'TC-AUTH-017', 'TC-COMP-001', 'TC-COMP-002', 'TC-COMP-003',
    'TC-COMP-004', 'TC-COMP-007', 'TC-COMP-008', 'TC-COMP-009', 'TC-COMP-010', 'TC-COMP-011', 'TC-COMP-012', 'TC-COMP-013',
    'TC-COMP-014', 'TC-COMP-015', 'TC-COMP-016', 'TC-COMP-017', 'TC-COMP-018', 'TC-COMP-019', 'TC-COMP-020', 'TC-COMP-021',
    'TC-COMP-022', 'TC-COMP-023', 'TC-COMP-024', 'TC-COMP-025', 'TC-COMP-026', 'TC-COMP-027', 'TC-COMP-028', 'TC-COMP-029',
    'TC-COMP-030', 'TC-COMP-031', 'TC-COMP-032', 'TC-COMP-033', 'TC-COMP-034', 'TC-COMP-035', 'TC-COMP-036', 'TC-COMP-037',
    'TC-COMP-038', 'TC-COMP-039', 'TC-COMP-040', 'TC-COMP-041', 'TC-COMP-046', 'TC-COMP-047', 'TC-COMP-048', 'TC-COMP-049',
    'TC-COMP-050', 'TC-COMP-051', 'TC-COMP-052', 'TC-COMP-053', 'TC-COMP-054', 'TC-COMP-056', 'TC-COMP-057', 'TC-COMP-058',
    'TC-COMP-059', 'TC-COMP-061', 'TC-COMP-062', 'TC-COMP-063', 'TC-COMP-064', 'TC-COMP-065', 'TC-COMP-066', 'TC-COMP-067',
    'TC-COMP-068', 'TC-COMP-069', 'TC-COMP-070', 'TC-COMP-072', 'TC-COMP-073', 'TC-COMP-074', 'TC-COMP-075', 'TC-COMP-076',
    'TC-COMP-077', 'TC-COMP-080', 'TC-COMP-081', 'TC-COMP-082', 'TC-COMP-083', 'TC-COMP-084', 'TC-COMP-085', 'TC-COMP-090',
    'TC-COMP-093', 'TC-COMP-094', 'TC-COMP-095', 'TC-COMP-096', 'TC-COMP-097', 'TC-CS-001', 'TC-CS-002', 'TC-CS-003',
    'TC-CS-004', 'TC-CS-005', 'TC-CS-006', 'TC-CS-007', 'TC-CS-008', 'TC-CS-009', 'TC-CS-010', 'TC-CS-011',
    'TC-CS-012', 'TC-CS-013', 'TC-CS-014', 'TC-CS-015', 'TC-CS-016', 'TC-CS-017', 'TC-CS-018', 'TC-CS-019',
    'TC-CS-020', 'TC-HOME-001', 'TC-HOME-002', 'TC-HOME-003', 'TC-MU-001', 'TC-MU-002', 'TC-MU-003', 'TC-MU-004',
    'TC-MU-005', 'TC-MU-006', 'TC-MU-007', 'TC-MU-008', 'TC-MU-010', 'TC-MU-011', 'TC-MU-012', 'TC-MU-013',
    'TC-MU-014', 'TC-MU-015', 'TC-MU-016', 'TC-MU-017', 'TC-MU-018', 'TC-MU-019', 'TC-MU-020', 'TC-MU-021',
    'TC-MU-022', 'TC-MU-023', 'TC-MU-024', 'TC-MU-025', 'TC-MU-026', 'TC-MU-027', 'TC-MU-028', 'TC-MU-029',
    'TC-RDR-001', 'TC-RDR-002', 'TC-RDR-003', 'TC-RDR-004', 'TC-RDR-005', 'TC-RDR-006', 'TC-RDR-007', 'TC-RDR-008',
    'TC-RDR-009', 'TC-RDR-010', 'TC-RDR-011', 'TC-RDR-012', 'TC-RDR-013', 'TC-RDR-014', 'TC-RDR-015', 'TC-RDR-016',
    'TC-TRX-001', 'TC-TRX-002', 'TC-TRX-003', 'TC-TRX-004', 'TC-TRX-005', 'TC-TRX-006', 'TC-TRX-007', 'TC-TRX-008',
    'TC-TRX-009', 'TC-TRX-010', 'TC-TRX-011', 'TC-TRX-012', 'TC-TRX-013', 'TC-TRX-014', 'TC-TRX-015', 'TC-TRX-016',
    'TC-TRX-017',
  ],
  'UAT-FASSBAYAR': [
    'TC-ADM-001', 'TC-ADM-002', 'TC-ADM-003', 'TC-ADM-004', 'TC-ADM-005', 'TC-ADM-006', 'TC-ADM-007', 'TC-ADM-008',
    'TC-ADM-009', 'TC-ADM-010', 'TC-ADM-011', 'TC-ADM-012', 'TC-ADM-013', 'TC-ADM-014', 'TC-ADM-015', 'TC-ADM-017',
    'TC-ADM-018', 'TC-ADM-019', 'TC-ADM-020', 'TC-ADM-021', 'TC-ADM-022', 'TC-ADM-023', 'TC-ADM-024', 'TC-ADM-025',
    'TC-ADM-026', 'TC-ADM-027', 'TC-ADM-028', 'TC-ADM-030', 'TC-AUTH-001', 'TC-AUTH-002', 'TC-AUTH-003', 'TC-AUTH-004',
    'TC-AUTH-005', 'TC-AUTH-006', 'TC-AUTH-007', 'TC-AUTH-009', 'TC-AUTH-010', 'TC-AUTH-011', 'TC-AUTH-012', 'TC-AUTH-013',
    'TC-AUTH-014', 'TC-AUTH-015', 'TC-AUTH-016', 'TC-AUTH-017', 'TC-BILL-001', 'TC-COMP-001', 'TC-COMP-002', 'TC-COMP-003',
    'TC-COMP-004', 'TC-COMP-007', 'TC-COMP-008', 'TC-COMP-009', 'TC-COMP-010', 'TC-COMP-011', 'TC-COMP-012', 'TC-COMP-013',
    'TC-COMP-016', 'TC-COMP-017', 'TC-COMP-018', 'TC-COMP-019', 'TC-COMP-020', 'TC-COMP-021', 'TC-COMP-022', 'TC-COMP-023',
    'TC-COMP-024', 'TC-COMP-025', 'TC-COMP-026', 'TC-COMP-027', 'TC-COMP-029', 'TC-COMP-030', 'TC-COMP-031', 'TC-COMP-032',
    'TC-COMP-033', 'TC-COMP-034', 'TC-COMP-035', 'TC-COMP-036', 'TC-COMP-037', 'TC-COMP-038', 'TC-COMP-039', 'TC-COMP-040',
    'TC-COMP-041', 'TC-COMP-043', 'TC-COMP-044', 'TC-COMP-045', 'TC-COMP-046', 'TC-COMP-047', 'TC-COMP-050', 'TC-COMP-051',
    'TC-COMP-052', 'TC-COMP-053', 'TC-COMP-054', 'TC-COMP-055', 'TC-COMP-056', 'TC-COMP-057', 'TC-COMP-058', 'TC-COMP-059',
    'TC-COMP-060', 'TC-COMP-061', 'TC-COMP-062', 'TC-COMP-064', 'TC-COMP-065', 'TC-COMP-066', 'TC-COMP-067', 'TC-COMP-068',
    'TC-COMP-069', 'TC-COMP-070', 'TC-COMP-071', 'TC-COMP-072', 'TC-COMP-073', 'TC-COMP-074', 'TC-COMP-075', 'TC-COMP-077',
    'TC-COMP-078', 'TC-COMP-079', 'TC-COMP-080', 'TC-COMP-081', 'TC-COMP-082', 'TC-COMP-083', 'TC-COMP-084', 'TC-COMP-085',
    'TC-COMP-086', 'TC-COMP-087', 'TC-COMP-088', 'TC-COMP-089', 'TC-COMP-090', 'TC-COMP-091', 'TC-COMP-092', 'TC-COMP-093',
    'TC-COMP-094', 'TC-COMP-095', 'TC-COMP-096', 'TC-COMP-097', 'TC-CS-001', 'TC-CS-002', 'TC-CS-003', 'TC-CS-004',
    'TC-CS-005', 'TC-CS-006', 'TC-CS-007', 'TC-CS-008', 'TC-CS-009', 'TC-CS-010', 'TC-CS-011', 'TC-CS-012',
    'TC-CS-013', 'TC-CS-014', 'TC-CS-015', 'TC-CS-016', 'TC-CS-017', 'TC-CS-018', 'TC-CS-019', 'TC-CS-020',
    'TC-HOME-004', 'TC-HOME-005', 'TC-HOME-006', 'TC-MU-001', 'TC-MU-002', 'TC-MU-003', 'TC-MU-004', 'TC-MU-005',
    'TC-MU-006', 'TC-MU-007', 'TC-MU-008', 'TC-MU-009', 'TC-MU-010', 'TC-MU-012', 'TC-MU-013', 'TC-MU-014',
    'TC-MU-015', 'TC-MU-016', 'TC-MU-017', 'TC-MU-018', 'TC-MU-019', 'TC-MU-021', 'TC-MU-023', 'TC-MU-024',
    'TC-MU-025', 'TC-MU-026', 'TC-MU-027', 'TC-MU-028', 'TC-MU-029', 'TC-RDR-001', 'TC-RDR-002', 'TC-RDR-003',
    'TC-RDR-004', 'TC-RDR-005', 'TC-RDR-006', 'TC-RDR-007', 'TC-RDR-008', 'TC-RDR-009', 'TC-RDR-010', 'TC-RDR-011',
    'TC-RDR-012', 'TC-RDR-013', 'TC-RDR-014', 'TC-RDR-015', 'TC-RDR-016', 'TC-TRX-001', 'TC-TRX-002', 'TC-TRX-003',
    'TC-TRX-004', 'TC-TRX-005', 'TC-TRX-006', 'TC-TRX-007', 'TC-TRX-008', 'TC-TRX-009', 'TC-TRX-010', 'TC-TRX-011',
    'TC-TRX-012', 'TC-TRX-013', 'TC-TRX-014', 'TC-TRX-015', 'TC-TRX-016', 'TC-TRX-017',
  ],
};

// This portal's sheet tests: the local sheet_links.json when present, else the list above
import * as fs from 'node:fs';
import * as path from 'node:path';
export function sheetTestsFor(env: string): Set<string> {
  const file = path.join(__dirname, '..', '..', 'report-notes', env.toLowerCase(), 'sheet_links.json');
  if (fs.existsSync(file)) return new Set(Object.keys(JSON.parse(fs.readFileSync(file, 'utf8')).links ?? {}));
  return new Set(SHEET_TESTS[env.toUpperCase()] ?? []);
}
