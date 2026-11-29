# BEAT-LIBRARY — Product and Architecture

## Product
Single physical study library. Website roles: Founder/Owner (same role) and Staff. Students do not log in; no student dashboard or self-registration in the initial release. Admission is offline by Owner or authorized Staff. Every student receives a permanent unique library ID and a generated ID-card image.

## Current build status
The repository currently contains a frontend-only interactive prototype. Sample records and newly added demo rows are stored in the current browser's local storage and are not production persistence. Owner/Staff switch is a visual preview, not real authentication or access control. Do not enter real student or payment information.

The requested initial access is a temporary shared-password gate before the final Owner/Staff login is built. Implement that gate on the server/edge (Cloudflare Access or a Worker-validated secret); never put the password in client-side code. The final login will later use proper Owner/Staff accounts and server-side authorization.

## Hosting
Current target: GitHub repository as source and preview. GitHub Pages only supports static output; it cannot run a dynamic Next.js server or Route Handlers. Later target: Cloudflare with a compatible Next.js/OpenNext deployment. Database selection is deferred. Keep domain logic behind database-independent repository interfaces.

## Owner / Founder
Full access to every module, settings, staff, security, system health, maintenance, database configuration when selected, and backup/restore. Owner can create, deactivate/reactivate staff, assign granular permissions, end one/all staff sessions, and review all staff activity.

## Staff
Created by Owner. Access limited by granular View, Add, Edit, Delete, Export, Manage and Resolve permissions. Staff sees own activity; Owner sees all. No salary module.

## Owner and Staff sections
- Overview: configurable dashboard cards, totals, active/inactive/expired students, today's admissions/collection/attendance, pending fees, seats, shift occupancy, quick actions, today's activity, date filters and calendar.
- Students: admission, profile, filters, documents, ID card generator and 15-day recoverable deletion.
- Memberships: monthly, 3/6/12/custom-month plans, start/expiry, renewals, advance multi-month payments, status and reminders.
- Seats & Shifts: dynamic seats/shifts, fixed seat assignment by shift, multiple shifts per student, collision prevention and date-wise assignment view.
- Attendance: manual date/shift attendance, Present/Absent, unique student/date/shift record, authorized corrections and audit log.
- Payments: cash, UPI, bank transfer and other; full/partial/advance payments, dues, history, receipts and duplicate protection.
- Staff Management: profiles, granular permissions, activation, sessions, activity and export history.
- Reports: admissions, collections, attendance, membership, occupancy and date-range exports.
- Calendar: admissions, payments, attendance and membership expiry.
- Notifications: read/unread, important alerts and alert history.
- Help & Reports: issue/suggestion submissions, screenshots, two-way replies and resolution.
- Security Centre: failed login history, temporary lock after five wrong passwords, unknown-device alerts, session controls and security settings.
- System Health: website/database/storage/backup/connection, last error, response time and performance. Check on opening; no continuous polling.
- Backup & Restore: Owner-only, password and confirmation, create backup before restore and verify restore.
- Settings: library profile, language/theme, user preferences, maintenance mode and future data settings.

## Confirmed rules
- Student ID auto-generated, unique, permanent and never reused (e.g. LIB001). Multiple students may share a mobile number.
- Student profile deletion is recoverable for 15 days. Financial/accounting records require separate retention policy and must not be purged automatically with student profile cleanup.
- No admission fee initially; membership fee only. Keep future configuration for a one-time admission fee.
- Membership minimum one month. Owner/Staff selects start date. Expiry uses calendar-month arithmetic; renewal preserves original start day with month-end handling.
- 100 seats initially, dynamically configurable. Initial opening 12 hours, three 4-hour shifts; shifts configurable.
- Same seat can be allocated across different shifts, but not to overlapping students in the same shift. Multiple shifts per student allowed. No advanced reservation.
- Attendance is manual only: no QR, biometric, GPS or student self-check-in.
- Payment correction/reversal preferred over deletion. Receipt includes library/student identity, receipt number, date, mode, amount, duration and pending amount.
- No staff salary, birthday reminders or student login.
- Theme and language preference per user. Responsive mobile/tablet/desktop and reduced-motion support.

## Recommended application stack
- Next.js App Router + React + TypeScript (strict)
- Tailwind CSS for responsive styling
- Framer Motion for restrained premium transitions and micro-interactions
- Lucide React icons
- Cloudflare Workers using the supported Next.js/OpenNext deployment adapter for dynamic server functionality
- Database remains excluded/deferred by Owner decision; use repository interfaces and domain services so a database can be connected later without rewriting the UI
- GitHub for source control; GitHub Pages is only a static preview target, not a production host for dynamic APIs

## Technical guardrails
- Next.js App Router, React, TypeScript strict mode, Tailwind CSS; open-source packages only.
- Frontend demo data is illustrative only. No real records or credentials.
- Backend must enforce permissions on every API/server action; hiding a menu item is not security.
- Validate inputs; use secure authentication/session handling and never store plaintext passwords.
- Browser device recognition is approximate; do not promise exact device fingerprinting.
- No continuous health polling. Check on demand and show last successful check.
- Database is not included until separately selected and approved.

## Build phases
1. Finish frontend shell and all responsive Owner/Staff screens; keep sample data clearly marked as demo.
2. Add the temporary server-side shared-password access gate requested for the pre-login stage.
3. Frontend shell, responsive layout, navigation, theme and language.
2. Detailed forms/screens for all Owner and Staff subsections.
3. Authentication and server-side permission enforcement.
4. Domain types, validation and database-independent repository contracts.
5. Database selection and persistence integration (separate approval).
6. Receipts, reports, notifications, audit logs and operational controls.
7. Security, backup/restore verification, accessibility, performance and end-to-end testing.
8. Cloudflare deployment; GitHub remains source control.

## Version policy
Resolve latest stable compatible package releases at install time. Exclude beta, alpha, RC, experimental and deprecated packages. Commit exact resolved versions and package-lock.json before release. The initial manifest uses the npm latest tag as a bootstrap pointer and must be pinned by a real install before production.
