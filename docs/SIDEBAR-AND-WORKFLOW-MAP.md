# SPIDY Physical Library – Sidebar and Screen Map

All subsection links must stay in the left sidebar under their parent section. Clicking a parent expands/collapses its children; clicking a child opens that child screen in the main content area. Do not render subsection tabs inside the page. On mobile, the same tree appears in the slide-in sidebar. Collapsed desktop sidebar hides child labels; expanding the sidebar restores them. Keep the selected child highlighted and its parent expanded.

## Founder / Owner navigation tree

### Workspace
- Overview
- Students
  - All Students
  - Add Admission
  - Student Profile
  - ID Card Generator
  - Deleted Students
- Memberships
  - Membership Plans
  - Active Memberships
  - Renewals
  - Expiry Reminders
- Seats & Shifts
  - Seat Overview
  - Shift Management
  - Seat Assignment
  - Date-wise Seat Map
- Attendance
  - Mark Attendance
  - Daily Register
  - Monthly Reports
  - Attendance Corrections
- Payments
  - Collect Payment
  - Payment History
  - Pending Fees
  - Receipts

### Operations
- Staff Management
  - Staff Directory
  - Add Staff
  - Roles & Permissions
  - Sessions
  - Staff Activity
  - Export History
- Reports
  - Admissions Report
  - Collection Report
  - Attendance Report
  - Membership Report
  - Seat Occupancy
  - Export History
- Calendar
  - Admissions
  - Payments
  - Attendance
  - Membership Expiry
- Notifications
  - All Notifications
  - Important Alerts
  - Read / Unread
- Notices
  - All Notices
  - Add Notice
  - Active Notices
  - Inactive Notices
- Help & Reports
  - Issue Reports
  - Suggestions
  - Screenshots & Replies
  - Resolved Reports

### Owner Control
- Security Centre
  - Login Attempts
  - Device Alerts
  - Session Controls
  - Security Settings
- System Health
  - Website Status
  - Database Status
  - Storage Overview
  - Backup Status
  - Connection
  - Performance
  - Last Error
- Backup & Restore
  - Create Backup
  - Backup History
  - Restore Point
  - Restore Confirmation
- Settings
  - Library Profile
  - General Preferences
  - Language & Theme
  - Dashboard Preferences
  - Maintenance Mode
  - Data Settings
  - Founder Account Security

## Staff navigation

Staff must only see sections and child links allowed by the Owner's module/action permissions. Staff Management, Security Centre, Backup & Restore, Database Settings and owner-only settings are hidden and blocked for Staff. Staff sees their own activity and own error reports; Owner can see all staff activity/reports. A menu being hidden is not authorization: every action must later be checked by the backend.

## Screen behavior contract

- Parent tap: expand/collapse its child list; it does not navigate to a blank parent screen when it has children.
- Child tap: set selected parent + child, open that child workspace in the content panel, close mobile drawer.
- Selected child: cyan/teal highlight; parent remains expanded.
- Search: search within the active subsection; global search should be a separate future feature.
- Every subsection needs a meaningful page state: title, short purpose, filters/search where relevant, primary action, data table/form or helpful empty state, and loading/error/success states.
- Add/Edit forms validate required fields and preserve entered data on save errors.
- Destructive actions require confirmation and permission.
- Empty states must explain how to add the first record.
- All pages must support mobile/tablet/desktop and keyboard accessibility.
- Respect reduced-motion preferences.

## Required operational workflows

### Admission
Collect personal details, contact, photo/documents, admission date, membership start and duration, seat/shift request, and initial payment. Generate a permanent unique Student ID from a server-allocated sequence when a database is selected. Preview the ID card before downloading/sharing.

### Membership
Plans: 1, 3, 6, 12 and custom months. Start date chosen by authorized user. Minimum one month. Month-end expiry dates clamp safely. Advance renewals extend from the original membership anniversary; define inclusive/exclusive expiry rule before production.

### Seats and shifts
Initially 100 seats and three four-hour shifts within a 12-hour opening window. Owner can add/deactivate seats and shifts. Prevent overlapping active assignment for the same seat + shift. A pending request does not occupy the seat. Date-wise map reads assignment date ranges.

### Manual attendance
Select date then shift; list only students assigned to that shift on that date; mark Present/Absent. Enforce one entry per student/date/shift. Authorized corrections create an audit event. Multi-shift students have a separate record per shift.

### Payments
Support cash, UPI, bank transfer and other; full, partial and advance payments. Generate unique receipt number and PDF. Prevent duplicate submissions with server idempotency. Use correction/reversal records rather than deleting financial transactions.

### Student deletion
Soft-delete and allow recovery for 15 days. Financial records must follow a separately approved accounting retention policy and must not be accidentally purged with the student profile.

### Error reports
Staff submit description and optional screenshot, Owner and Staff can comment, Owner resolves. Resolved report and screenshot cleanup after 24 hours must delete both database records and storage objects. Pending reports remain.

### System health and backup
On opening System Health, perform one on-demand database check and show last successful check; no continuous polling. Backup/restore is Owner-only. Before restore, create a current backup and require password plus explicit confirmation. Verify actual restore including uploaded files.

## Prototype vs production boundary

The current branch is a frontend prototype. Local browser records are demo-only, not shared across devices, and not secure enough for real student or financial information. Owner/Staff preview is not real authentication. Database is intentionally deferred. The secure initial shared-password gate still requires deployment secret configuration and server/edge enforcement. Do not represent the site as production-ready until those controls and all backend workflows are implemented and tested.
