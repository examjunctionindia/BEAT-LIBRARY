# BEAT-LIBRARY — Product and Architecture

## Product
Single physical study library. Website roles: Founder/Owner (same role), Staff and Student. Students have a login and personal dashboard; public self-registration is not available. Admission is completed offline by Owner or authorized Staff. At admission, the student is given their registered mobile number and an initial password for login. Every student receives a permanent unique library ID and a generated ID-card image.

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
- Student Library ID is auto-generated, globally unique, permanent, immutable and never reused (e.g. LIB001), including after an account is permanently deleted. ID allocation must be concurrency-safe and must not recycle deleted IDs.
- Default mobile-number rule: one registered mobile number belongs to one student account. Rare exception: two student accounts may share the same mobile number; this does not require a separate Owner approval. Each account must still have its own distinct Library ID and password.
- Student profile deletion is recoverable for 15 days. Financial/accounting records require separate retention policy and must not be purged automatically with student profile cleanup.
- No admission fee initially; membership fee only. Keep future configuration for a one-time admission fee.
- Membership minimum one month. Owner/Staff selects start date. Expiry uses calendar-month arithmetic; renewal preserves original start day with month-end handling.
- 100 seats initially, dynamically configurable. Initial opening 12 hours, three 4-hour shifts; shifts configurable.
- Same seat can be allocated across different shifts, but not to overlapping students in the same shift. Multiple shifts per student allowed. No advanced reservation.
- Attendance is manual only: no QR, biometric, GPS or student self-check-in.
- Payment correction/reversal preferred over deletion. Receipt includes library/student identity, receipt number, date, mode, amount, duration and pending amount.
- No staff salary or birthday reminders.
- Student login identifier is mobile number + password. Owner/authorized Staff issues the initial password during in-person admission; no public student registration.
- Student authentication must use secure password hashing, rate limiting/temporary lockout, secure server-managed sessions, and server-side authorization. Never store or log plaintext passwords.
- Student account screens include Account (My Profile, My ID Card, My Documents, Reset Password), Library Details (My Seat & Shift, Payment History, Attendance History), Preferences (Theme, Language, Settings & Preferences), Help & Support (Report an Issue, Call Library, Chat on WhatsApp, Send us an Email), and Account Action (Logout).
- Mobile number is not a globally unique student-account key because the rare shared-number exception is supported. Database design must allow one or two student accounts per normalized mobile number, while enforcing the two-account maximum.
- Login uses mobile number + password. Passwords must be distinct for accounts sharing one mobile number. If the submitted mobile/password pair still matches more than one account, request the unique Library ID to disambiguate; never sign in to an arbitrary account.
- Database constraints must enforce unique Library IDs and prevent ID reuse. The mobile-number/account-count rule must be enforced transactionally on the server, not only in the UI.
- Theme and language preference per user. Responsive mobile/tablet/desktop and reduced-motion support.

## Technical guardrails
- Next.js App Router, React, TypeScript strict mode, Tailwind CSS; open-source packages only.
- Frontend demo data is illustrative only. No real records or credentials.
- Backend must enforce permissions on every API/server action; hiding a menu item is not security.
- Validate inputs; use secure authentication/session handling and never store plaintext passwords.
- Browser device recognition is approximate; do not promise exact device fingerprinting.
- No continuous health polling. Check on demand and show last successful check.
- Database is not included until separately selected and approved.

## Build phases
1. Frontend shell, responsive layout, navigation, theme and language.
2. Detailed forms/screens for all Owner and Staff subsections.
3. Student login UI and role-aware authentication flow (mobile number + admission-issued password); Owner and Staff authentication and server-side permission enforcement.
4. Define and implement the Student ID allocator and database constraints: globally unique, immutable, never reused; default one account per mobile, rare maximum two accounts per mobile without a separate Owner approval; Library ID fallback only when login credentials are ambiguous.
5. Domain types, validation and database-independent repository contracts.
6. Database selection and persistence integration (separate approval); production authentication must not be enabled before this step.
7. Receipts, reports, notifications, audit logs and operational controls.
8. Security, backup/restore verification, accessibility, performance and end-to-end testing.
9. Cloudflare deployment; GitHub remains source control.

## Version policy
Resolve latest stable compatible package releases at install time. Exclude beta, alpha, RC, experimental and deprecated packages. Commit exact resolved versions and package-lock.json before release. The initial manifest uses the npm latest tag as a bootstrap pointer and must be pinned by a real install before production.
