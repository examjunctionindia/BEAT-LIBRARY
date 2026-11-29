# Development Progress – 29 November 2026

## Latest work in BEAT-LIBRARY
- Added workflow-specific demo form field definitions for offline admission, payment collection, manual attendance, staff creation, notices, membership plans, seat assignment, shifts, backups and issue reports.
- Admission demo creates a LIB-style ID and records an admission date.
- Payment demo rejects zero/negative/non-numeric amounts and generates a demo receipt reference.
- Manual attendance demo blocks a duplicate student + date + shift entry.
- Kept demo-only warning explicit in UI; browser local storage is not production persistence.

## Navigation rule
Section and subsection hierarchy lives in the left sidebar. Parent tap expands/collapses; child tap opens its content in the main panel. Subsection tabs must not be rendered in the main panel.

## Product decisions retained
- Founder means Owner (same role).
- Staff accounts are created by Owner and receive granular permissions.
- Students do not log in; admission is entered by Owner/Staff.
- Attendance is manual.
- Database is deliberately excluded until Owner chooses/approves one.
- Initial website access should be password protected; final Owner/Staff login comes later.

## Deployment/security truth
The current Next.js config uses static export for GitHub Pages preview. Static hosting cannot securely validate a shared password or protect data/API routes. For the requested initial password screen, use Cloudflare Access or another server-side/edge access gate in front of the site; do not add a password check in browser JavaScript. Production Owner/Staff authentication also needs a server/edge runtime and backend authorization.

## Not completed / not production ready
- No server-side shared password gate is configured.
- No Owner/Staff authentication or secure session management.
- No database or backend API (intentionally deferred pending Owner approval).
- No real shared persistence; localStorage is browser-local demo only.
- No production payment ledger, PDF receipts, ID card image generation, file storage, audit logging, backup/restore, scheduled jobs, or verified data retention.
- No CI build/test results are available from this edit session.

## Required release checklist
1. Configure Cloudflare Access (or a secure edge gate) and test on the published URL.
2. Decide whether to keep static GitHub Pages as a preview only or move to Cloudflare Workers/OpenNext for authenticated dynamic features.
3. Approve a database and implement server-side repository adapters and migrations.
4. Implement Owner and Staff authentication and enforce granular permissions on every API.
5. Implement all production CRUD and transactional workflows.
6. Add private uploads, PDF/ID-card generation, audit trail, exports, backup/restore and retention tasks.
7. Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` and browser E2E tests.
8. Test mobile PWA, security, backup restoration and data recovery before real use.
