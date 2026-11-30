# BEAT-LIBRARY — Product and Architecture

## Product
Single physical study library. Website roles: Founder/Owner (same role), Staff and Student. Students have an authenticated login and a personal student panel; online admission/self-registration is not offered. Admission is completed in person by Owner or authorized Staff. Every student receives a permanent unique library ID and a generated ID-card image.

## Hosting
Current target: GitHub repository as source and preview. GitHub Pages only supports static output; it cannot run a dynamic Next.js server or Route Handlers. Later target: Cloudflare with a compatible Next.js/OpenNext deployment. Database selection is deferred. Keep domain logic behind database-independent repository interfaces.

## Owner / Founder
Full access to every module, settings, staff, security, system health, maintenance, database configuration when selected, and backup/restore. Owner can create, deactivate/reactivate staff, assign granular permissions, end one/all staff sessions, and review all staff activity.

## Staff
Created by Owner. Access limited by granular View, Add, Edit, Delete, Export, Manage and Resolve permissions. Staff sees own activity; Owner sees all. No salary module.

## Student login and panel
- Login identifier: student's mobile number + password.
- At in-person admission, Owner or authorized Staff records the student's mobile number, creates/sets the initial password, and gives the credentials to the student. No public self-registration.
- Store only a securely salted password hash; never store or display plaintext passwords. Credentials must be delivered privately and the student should be prompted to change the initial password after first login.
- Multiple student records may share a mobile number; authentication must safely disambiguate accounts using the password hash and must not assume the mobile number is globally unique.
- Password reset/recovery and verification flow, authentication provider, and session policy remain to be finalized before production authentication is built.
- Header shows the student's profile image and name; tapping it opens the profile menu.
- Account: My Profile, My ID Card, My Documents, Reset Password.
- Library Details: My Seat & Shift, Payment History, Attendance History.
- Preferences: Theme, Language, Settings & Preferences.
- Help & Support: Report an Issue, Call Library, Chat on WhatsApp, Send us an Email.
- Account Action: Logout.
- Student views are read-only for library-managed records unless a specific student action is explicitly approved. Student login does not permit changing admission, seat, membership or financial records.
- Header shows the student's profile image and name; tapping it opens the profile menu.\n- Account: My Profile, My ID Card, My Documents, Reset Password.\n- Library Details: My Seat & Shift, Payment History, Attendance History.\n- Preferences: Theme, Language, Settings & Preferences.\n- Help & Support: Report an Issue, Call Library, Chat on WhatsApp, Send us an Email.\n- Account Action: Logout.\n- Student views are read-only for library-managed records unless a specific student action is explicitly approved. Student login does not permit changing admission, seat, membership or financial records.\n\n## Owner and Staff sections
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
- No staff salary or birthday reminders.
- Theme and language preference per user. Responsive mobile/tablet/desktop and reduced-motion support.

## Technical guardrails
- Next.js App Router, React, TypeScript strict mode, Tailwind CSS; open-source packages only.
- Frontend demo data is illustrative only. No real records or credentials. Student preview controls do not represent working authentication or persisted account actions.
- Backend must enforce permissions on every API/server action; hiding a menu item is not security.
- Validate inputs; use secure authentication/session handling and never store plaintext passwords.
- Browser device recognition is approximate; do not promise exact device fingerprinting.
- No continuous health polling. Check on demand and show last successful check.
- Database is not included until separately selected and approved.

## Build phases
1. Frontend shell, responsive layout, navigation, theme and language.
2. Detailed forms/screens for all Owner and Staff subsections.
3. Authentication for Owner, Staff and Student, with server-side role and permission enforcement.
4. Domain types, validation and database-independent repository contracts.
5. Database selection and persistence integration (separate approval).
6. Receipts, reports, notifications, audit logs and operational controls.
7. Security, backup/restore verification, accessibility, performance and end-to-end testing.
8. Cloudflare deployment; GitHub remains source control.

## Version policy
Resolve latest stable compatible package releases at install time. Exclude beta, alpha, RC, experimental and deprecated packages. Commit exact resolved versions and package-lock.json before release. The initial manifest uses the npm latest tag as a bootstrap pointer and must be pinned by a real install before production.
