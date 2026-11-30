# SPIDY Physical Library — Consolidated Product Architecture

**Status:** Product scope consolidated; database intentionally deferred.  
**Repository:** `examjunctionindia/BEAT-LIBRARY`  
**Primary branch:** `main`  
**Working branch:** `feature/spidy-library-workspace`

## 1. Product shape

One responsive web application with three experiences:
1. Public website for visitors.
2. Owner workspace (Owner and Founder are the same role).
3. Staff workspace with Owner-assigned granular permissions.

Students do not receive website accounts or a student dashboard in the initial release. Admissions are performed offline by Owner or authorized Staff. Every admitted student receives a permanent Library ID and a generated ID-card image to share (for example, through WhatsApp).

## 2. Public website

### Pages and content

- **Home**
  - Library introduction / hero
  - Membership plans and fees
  - Opening hours and shift timings
- **About Us**
  - Library information
  - Location and contact details
- **Facilities**
  - Facilities list
  - Library photographs / gallery within this same page
- **Notices / Announcements**
  - Published notices
- **Rules & Regulations**
  - Public library rules

### Explicit exclusions

- No online admission or enquiry form; admission is offline.
- No student login.
- No public seat availability or occupancy.
- No FAQ page.
- Do not create a separate Gallery page or separate Membership Plans page; those belong inside Facilities and Home respectively.

Public content should be editable by Owner from the management workspace after content-management workflows are implemented. Only published notices and public-safe content may be exposed.

## 3. Owner workspace

Owner has full access to all operational and administrative capabilities.

### Navigation

**Workspace**
- Overview
- Students: All Students, Add Admission, Student Profile, ID Card Generator, Deleted Students
- Memberships: Membership Plans, Active Memberships, Renewals, Expiry Reminders
- Seats & Shifts: Seat Overview, Shift Management, Seat Assignment, Date-wise Seat Map
- Attendance: Mark Attendance, Daily Register, Monthly Reports, Attendance Corrections
- Payments: Collect Payment, Payment History, Pending Fees, Receipts

**Operations**
- Staff Management: Staff Directory, Add Staff, Roles & Permissions, Sessions, Staff Activity, Export History
- Reports: Admissions, Collection, Attendance, Membership, Seat Occupancy, Export History
- Calendar: Admissions, Payments, Attendance, Membership Expiry
- Notifications: All, Important Alerts, Read/Unread
- Notices: All Notices, Add Notice, Active, Inactive
- Help & Reports: Issue Reports, Suggestions, Screenshots & Replies, Resolved Reports

**Owner Control**
- Security Centre: Login Attempts, Device Alerts, Session Controls, Security Settings
- System Health: Website Status, Database Status, Storage Overview, Backup Status, Connection, Performance, Last Error
- Backup & Restore: Create Backup, Backup History, Restore Point, Restore Confirmation
- Settings: Library Profile, General Preferences, Language & Theme, Dashboard Preferences, Maintenance Mode, Data Settings, Owner Account Security
- Public Website Content: Home, About, Facilities & Photos, Membership display, Hours & Shifts, Rules, Notices

### Dashboard

- Total Students
- Active Students
- Expired Memberships
- Today's Attendance
- Today's Collection
- Pending Fees
- Available Seats (internal only)
- Recent Activities

Dashboard cards can be shown/hidden and reordered by the signed-in user.

## 4. Staff workspace

Staff accounts are created and managed by Owner. Staff only sees and can use modules/actions granted by Owner.

Suggested operational navigation:
- Dashboard
- Students: Add Admission, All Students, Student Profile, ID Card Generator (only when permitted)
- Memberships (only when permitted)
- Seats & Shifts (only when permitted)
- Attendance (only when permitted)
- Payments (only when permitted)
- Notices (only when permitted)
- Reports / Help & Reports (only when permitted)

Owner-only modules are not available to Staff: Staff Management, Security Centre, Backup & Restore, database configuration, Owner account security, and Owner-only settings.

Permission actions are granular: View, Add, Edit, Delete, Export, Manage and Resolve. Hiding navigation is not security; the backend must independently authorize every request and mutation.

## 5. Confirmed operational rules

### Student identity and lifecycle
- Generate permanent unique IDs such as LIB001, LIB002, etc.
- IDs are never reused, including after deletion.
- Multiple students may share a mobile number.
- Admission is offline and entered by Owner or authorized Staff.
- Student profile deletion is soft-delete for 15 days with restore capability.
- Financial/accounting records must not be automatically erased with a student profile; define a separate retention policy.

### Membership
- Plans: 1 month, 3 months, 6 months, 12 months and custom months.
- Minimum duration: one month.
- Authorized user chooses membership start date.
- Expiry uses calendar-month arithmetic with month-end clamping.
- Renewal/advance purchase extends from the original membership anniversary with month-end handling.
- No separate admission fee initially; keep the design configurable for a future one-time fee.

### Seats and shifts
- Initial capacity: 100 dynamically configurable seats.
- Initial opening: 12 hours, split into three 4-hour shifts; Owner can change shift count and timings.
- Fixed seat allocation by membership and shift.
- A seat can be assigned to different students in different shifts.
- Prevent overlapping active assignments for the same seat and shift.
- Multiple shifts may be assigned to one student when capacity permits.
- No advanced seat reservation.
- Provide date-wise seat assignment view; no separate seat-transfer history module.

### Attendance
- Manual attendance only: Owner or authorized Staff selects date and shift, then marks assigned students Present or Absent.
- No QR, biometric, GPS, or student self-check-in.
- Enforce one attendance record per student + date + shift.
- Authorized corrections must create an audit event.

### Payments and receipts
- Payment modes: Cash, UPI, Bank Transfer and Other.
- Support full, partial and advance payments.
- Track pending fees and payment history.
- Generate unique receipt numbers and downloadable receipts.
- Prevent duplicate submissions.
- Correct/reverse financial transactions; do not silently delete them.

### Staff and security
- Owner can create, deactivate/reactivate Staff and assign granular permissions.
- Five wrong password attempts trigger a temporary lock and Owner alert.
- Notify Owner about unknown-device sign-ins; device recognition is approximate and must not be described as perfect fingerprinting.
- Owner can terminate one Staff session or all Staff sessions.
- Multi-device use is allowed according to Owner settings.
- No inactivity auto-logout requirement.
- Staff sees own activity; Owner sees all Staff activity.

### Operations
- System Health checks database when the page is opened; no continuous polling.
- Maintenance Mode is Owner-only; visitors and Staff see the maintenance message while Owner can bypass.
- Resolved issue reports and their screenshots are scheduled for deletion 24 hours after resolution.
- Maintain export history.
- Backup/restore is Owner-only. Before restore, create a current backup, require password plus explicit confirmation, and verify restored data/files.

## 6. Experience and design

- Premium, minimal SPIDY visual identity inspired by SelectionWay's polished interaction patterns (not a copy of its branding).
- Responsive mobile, tablet and desktop layouts.
- Smooth, restrained transitions and micro-interactions; respect reduced-motion settings.
- Expandable desktop sidebar and mobile slide-in navigation; bottom navigation where appropriate.
- Light and Dark themes.
- Hindi and English interface.
- Accessible forms, clear validation, loading, empty, success and error states.
- PWA installability; no APK requirement.
- Splash/loading experience consistent with SPIDY branding.

## 7. Technology direction

Current repository already uses Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion and Lucide React. Preserve the Cloudflare Pages project and GitHub repository.

Target deployment:
- GitHub: source control and review.
- Cloudflare Pages: frontend/public site.
- Cloudflare Pages Functions / Workers: edge APIs and access control where supported.
- Use a compatible Next.js Cloudflare adapter if dynamic server rendering or server APIs are required; a static export alone cannot provide secure dynamic authentication or persistent CRUD.

Other libraries (forms, validation, query/state, PDF/image generation) should be selected at implementation time, pinned to stable compatible versions, and locked with a committed lockfile. Do not use `latest` dependency tags for a release.

## 8. Database deferral boundary

Owner explicitly deferred database selection and creation until a later stage. Therefore:
- Do not provision or connect a database in this phase.
- Do not collect real student, identity, payment or staff records in browser-local storage.
- Keep domain logic independent of any one database using repository interfaces and service boundaries.
- Clearly label any browser-local records as demo-only.
- Do not claim shared persistence, production authentication, secure role authorization, receipts, backup/restore or production readiness until implemented and tested with the later backend/database phase.

## 9. Delivery and release gates

1. Complete public site pages and route separation from the private management workspace.
2. Complete Owner and Staff screens, navigation and responsive behavior.
3. Implement forms and domain validation behind database-independent service/repository interfaces; demo-only data must remain clearly marked.
4. Implement the temporary edge access gate safely; keep credentials only in Cloudflare secrets, never frontend code.
5. Implement authentication/authorization contracts and tests; do not treat the visual Owner/Staff preview as real login.
6. Pin compatible dependencies and commit the lockfile.
7. Run typecheck, lint, production build, accessibility checks and route/security tests.
8. Verify public routes are public while management routes are protected.
9. Deploy Preview, verify it, then merge to main and verify Cloudflare production deployment.

**Release rule:** A UI prototype without a persistent backend is not a production library-management system. Keep the database phase visibly marked as deferred and do not enter real operational data until persistence, authentication and authorization are implemented and verified.
