# SPIDY PHYSICAL LIBRARY

Premium, responsive frontend prototype for a single physical study library management workspace.

## Current development branch
`feature/spidy-library-workspace`

## Product roles
- **Founder / Owner:** one role with full control.
- **Staff:** owner-created accounts with granular permissions.
- **Students:** offline admission only; no student login or dashboard.

## Current prototype
The frontend contains a responsive workspace shell, Owner/Staff preview switch, dashboard, module navigation, subsection workflows, sample tables, basic browser-local demo record creation, CSV export, theme toggle and PWA service-worker registration.

**Important:** this is not yet a production-ready management system. Sample data is illustrative. Browser-local demo data is not shared, backed up or suitable for real student/payment records. The role switch is a UI preview only; it is not authentication or authorization.

## Database and authentication status
Database selection is intentionally deferred. Production data persistence, authentication, server-side permission checks, financial transactions, backup/restore and security controls are not connected yet. Do not enter real student or payment information.

The user requested an initial password-protected website before the final login system. Implement this as a server/edge access gate (for example, Cloudflare Access or a Worker-validated secret), not as a password embedded in frontend JavaScript. Do not create a hard-coded client-side password. Later replace/extend the temporary gate with proper Owner/Staff authentication.

## Technology direction
- Next.js App Router, React, TypeScript
- Tailwind CSS
- Framer Motion and Lucide React
- Cloudflare-compatible deployment
- Database-independent domain/repository interfaces until database is selected
- PWA support

Use stable compatible package versions and commit the lockfile after dependency installation. GitHub Pages can host only a static preview; dynamic server features and protected routes require a compatible server/edge host such as Cloudflare Workers with the appropriate Next.js adapter.

## Run locally
`npm install`
`npm run dev`

## Before production
1. Implement the temporary server-side access gate.
2. Finalize database choice and schema separately with Owner approval.
3. Implement real authentication and backend-enforced permissions.
4. Implement all CRUD workflows and business rules.
5. Add audit logs, reports, receipts, notifications and retention jobs.
6. Configure and test backups including uploaded files.
7. Run typecheck, lint, build, security and end-to-end tests.
8. Deploy to Cloudflare and verify mobile/PWA behavior.
