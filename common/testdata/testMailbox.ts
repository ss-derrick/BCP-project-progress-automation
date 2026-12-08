// The team test mailbox (sheet TD-18). Kai Wen 8 Dec 2026: every NEW company and parent company the automation creates
// gets this as its authoriser email, so the welcome / reset emails land in a mailbox a tester can open (before: a random
// <name>.<xxxx>@example.com for companies, which nobody can read).
// Used by Add a Company, Add a Parent Company and Bulk Company Upload (Authoriser Email).
// .env can still point it elsewhere: AUTHORISER_EMAIL (companies + parents), else ADM_TEST_EMAIL.
// If the portal ever refuses an authoriser email that is already used: switch to softspace.automation+<id>@gmail.com
// (same inbox, unique address; Kai Wen OK 8 Dec 2026).
export const TEAM_MAILBOX = 'softspace.automation@gmail.com';

export const CREATION_EMAIL = (process.env.AUTHORISER_EMAIL || process.env.ADM_TEST_EMAIL || TEAM_MAILBOX).trim();
