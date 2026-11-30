# BEAT-LIBRARY — Product & System Architecture

**Status:** Planning baseline; implementation must follow the approved decisions below.  
**Roles:** Owner, Staff, Student.  
**Hosting target:** Cloudflare Pages/compatible Cloudflare runtime; GitHub is source control.

## 1. Product and single-application model

BEAT-LIBRARY is a management and public website for one physical study library. It is one website, one domain, one frontend application, one authentication system, one backend/API layer and one database. Owner, Staff and Student are role-based workspaces inside that application—not separate websites.

### Routes
- `/` — public website
- `/login` — common login
- `/owner` — Owner workspace
- `/staff` — Staff workspace
- `/student` — Student workspace

After authentication, the server-verified role determines the destination. An authenticated user may not select or elevate their own role. All protected pages and API operations require server-side authorization. Hiding a menu item is not security.

**Decision reconciliation:** Older text in this repository said students would not log in. That is superseded by the later confirmed product decision: Student login and a Student Panel are part of the same website. Remove references that say “no student login/dashboard” from active requirements.

## 2. Roles and access boundaries

### Owner (Founder)
Owner and Founder mean the same role. Owner has full control over library operations, staff, permissions, reports, settings, security, maintenance and backup/restore. Owner account creation/initialization must be controlled and must not be publicly self-assignable.

### Staff
Staff accounts are created and controlled by Owner. Staff access is granular and permission-based. Permission categories include View, Add, Edit, Delete, Assign/Manage, Export, Reply and Resolve where relevant. Staff can see their own activity; Owner can review all staff activity. No salary-management module.

### Student
Student can access only their own student-facing information and permitted self-service features. Student must never access Owner/Staff routes, records, management APIs or another student's data. Student features include their profile, membership details, seat/shift details, permitted attendance view, payment/receipt history, ID card, notifications, settings and Help & Support. Renewal requests, if enabled, follow the separately specified manual verification process; submitting proof does not itself activate or extend membership.

## 3. Existing frontend—reuse, do not duplicate

The current frontend is a preview and must be extended in place:
- `src/components/ManagementPanel.tsx`: shared Owner/Staff workspace UI; reuse it rather than creating duplicate management dashboards.
- `src/components/StudentPreview.tsx`: Student workspace preview; extend it rather than creating a second Student Panel.
- `src/app/page.tsx`: public home page.
- `src/app/owner/page.tsx`, `src/app/staff/page.tsx`, `src/app/student/page.tsx`: role workspace entry routes.
- `src/app/gate/page.tsx` and `functions/api/session/*`: current shared-password gate/session prototype. This is not the final multi-user authentication system.
- `functions/_middleware.ts`: currently protects Owner and Staff routes using the prototype gate cookie. It must be replaced/extended to validate real role-aware sessions and protect Student routes too.
- `public/manifest.json`, `public/sw.js`, `public/icon.svg`, `src/components/PWARegister.tsx`: basic PWA foundation; validate installability and production behaviour before release.

Do not recreate existing UI, routes, navigation or PWA files without first proving a gap. Sample data and demo actions must be replaced with real repository/API operations in place.

## 4. Owner and Staff modules

Reuse the existing management workspace and complete these modules:
- Dashboard, configurable cards, date filters, quick actions, calendar and activity overview.
- Student admission, student profiles, documents, ID cards, active/inactive/expired/deleted lists and 15-day recovery.
- Membership plans, memberships, renewals, expiry and reminders.
- Dynamic seats, shifts, seat assignments, pending assignments and date/shift availability.
- Manual attendance by date and shift; Present/Absent; authorized corrections and audit trail.
- Payments, dues, partial/advance payments, receipts and reversal/correction records.
- Staff accounts, permissions, activation/deactivation, sessions and activity.
- Reports and export history.
- Notices, notifications and important alert history.
- Error reports/suggestions with attachments and two-way comments.
- System health, maintenance mode, security centre, database/backup settings and library website settings.

Owner-only areas include Staff Management, Security Centre, Maintenance Mode control, Database/Backup/Restore and global settings. Staff access to operational modules is individually granted by Owner.

## 5. Confirmed business rules

- Student ID is system-generated, unique, permanent and never reused (e.g. LIB001). Multiple students may share a mobile number.
- Student admission is managed by Owner or authorized Staff. Do not introduce public student self-registration unless separately approved.
- Student profile deletion is soft deletion with a 15-day recovery window. Financial/accounting records follow a separate retention policy and are not automatically purged with the student profile.
- No separate admission fee initially; membership fee only. Keep a future configurable one-time admission-fee option.
- Membership plans support monthly, 3, 6, 12 and custom-month durations; minimum one month. Owner/authorized Staff selects start date. Expiry uses calendar-month arithmetic; renewals preserve the original start-day anchor with month-end handling. Advance multi-month payments are supported.
- Initial capacity is 100 dynamic seats. Initial opening is 12 hours with three 4-hour shifts; both seat and shift counts/configuration can change.
- Same seat may be assigned across different shifts, but not to overlapping students in the same shift/time. One student may hold multiple shifts. No advanced seat reservation.
- Attendance is manual only: authorized Owner/Staff selects date and shift and marks assigned students Present/Absent. No QR, biometric, GPS or student self-check-in.
- Payments support cash, UPI, bank transfer and other; full, partial and advance payments. Payment corrections use adjustment/reversal records, not direct deletion. Protect against duplicate submissions.
- Receipt includes library/student identity, unique receipt number, date, payment mode, amount, applicable membership duration and pending amount.
- No staff salary module and no birthday reminder feature.
- Student attendance display is limited to the agreed student-facing view; do not expose other students' attendance or internal staff tools.
- Theme and language preferences are per user. Responsive mobile/tablet/desktop design and reduced-motion support are required.

## 6. Security and authorization requirements

- Use a maintained authentication provider or securely implemented authentication service after approval of the final backend choice. Never store plaintext passwords.
- Owner, Staff and Student identities must be distinct authenticated accounts with role claims stored/validated server-side.
- Every protected route, API endpoint, server action and data query must enforce authentication, role, permission and record ownership.
- Staff permission changes must take effect promptly; stale sessions/claims must not retain revoked access.
- Validate inputs server-side; use safe database transactions and unique constraints for critical operations.
- Login throttling/temporary lockout and alerts must be implemented server-side. Unknown-device recognition is approximate; do not promise exact fingerprinting.
- Session revocation, secure cookies, CSRF protections where applicable, and security event logging are required.
- Activity logs must capture actor, role, action, target record, timestamp and relevant before/after metadata without logging secrets.
- No continuous health polling. Check on dashboard open or explicit manual request and show last successful check.

## 7. Database decision and logical boundary

**Database provider is not selected by this document.** Existing repository documentation deferred provider selection. Do not provision a database, add provider-specific SDKs, or migrate data until the Owner explicitly approves the provider and cost/backup implications.

Keep business rules behind typed domain/service/repository interfaces so the selected database can be integrated without rewriting the UI. A provider-neutral logical data model is maintained in `docs/DATABASE-LOGICAL-DESIGN.md`.

## 8. Hosting and build constraints

- GitHub is the source of truth.
- GitHub Pages is static hosting only and cannot run the required dynamic authentication/API backend.
- Production hosting must use a Cloudflare-compatible runtime for server/API functions, or another explicitly approved compatible host.
- Current `next.config.ts` uses static export; this must be reconciled with the chosen Cloudflare Next.js deployment approach before implementing dynamic server routes. Do not assume the current static export can run Next.js server features.
- Keep secrets out of frontend bundles and repository files; configure them as protected environment secrets.
- Pin compatible stable dependency versions and commit the lockfile before production. Run typecheck, lint and production build.

## 9. Development phases

1. Preserve current frontend; finish audit and reconcile requirements.
2. Approve provider-neutral domain model, database provider, hosting/runtime and authentication approach.
3. Implement common authentication and server-verified Owner/Staff/Student role routing.
4. Implement granular authorization and secure repository/service layer.
5. Connect existing UI modules to real student, membership, seat, shift, attendance and payment operations.
6. Complete staff management, reports, notices, notifications, support and audit logs.
7. Complete security centre, system health, maintenance and verified backup/restore.
8. Validate PWA, accessibility, mobile layouts, performance and end-to-end flows.
9. Deploy to staging, test with non-real sample data, then approve production launch.

## 10. Release safety

- Existing frontend preview is not production-ready and must not be used to store real student/payment data.
- Never deploy a mock login or shared password as the final multi-user auth system.
- Do not merge a major change directly into `main`; use a reviewable branch and pull request.
- Back up the repository and any real database before destructive changes.
- No production deployment until authentication, authorization, persistence, payment integrity, restore testing and route protection pass.
