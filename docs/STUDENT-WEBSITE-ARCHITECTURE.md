# SPIDY PHYSICAL LIBRARY — Student Website Architecture

**Status:** Planning specification (frontend implementation follows after review)  
**Product:** One responsive website with Public, Owner, Staff, and Student access. Student access is a protected area of the same website, not a separate website or app.

## 1. Product boundaries
- Public visitors browse the public library website.
- Admitted students sign in to the same website and access only their own student area.
- Owner and authorized Staff manage student records and library operations.
- Student access must never expose another student's data or Owner/Staff management functions.
- This phase is frontend-first. Do not connect Supabase or any database until the full website frontend is complete, live on Cloudflare Pages, and explicitly ready for the database phase.
- Until backend/authentication exists, Student UI is preview only. Do not collect real student, password, payment, UTR, or personal data in preview forms.

## 2. Student account lifecycle

### Account creation
1. Owner/authorized Staff creates the student's admission record.
2. System assigns a unique permanent Library ID (example: LIB001); IDs are never reused.
3. Student account is created as part of admission.
4. A login setup link is sent to the registered mobile number.
5. Student opens the link and sets a password.
6. If link setup is unavailable, Owner/authorized Staff may provide a temporary password as an alternative.
7. Student sets their own password securely at first successful setup/login.

### Login
- Login identifier accepts either registered mobile number or Library ID, plus password.
- Include Show/Hide Password, Remember Me, and Forgot Password.
- Forgot Password supports both registered-mobile OTP reset and Owner/authorized Staff sending a reset link.
- Student login page uses SPIDY Library branding, welcome message, responsive layout, and clear validation/error states.

### Session and account security
- One active device/session per student account. A successful login on another device invalidates the previous session.
- Closing the browser does not log the student out; a secure persistent session remains until explicit logout or a new-device login replaces it.
- Provide Logout.
- Five consecutive incorrect password attempts trigger a temporary login lock and an alert to Owner.
- Show the student a clear lock message and retry time.
- Account security alerts are mandatory and cannot be disabled by the student.
- Do not include Login Activity or Logout-from-all-devices controls in the student menu.

### Account and membership states
- Active account + active membership: normal permitted access.
- Membership expired: student can log in; show Membership Expired message and expiry date; all student sections are view-only. Student can see previous records and contact/renewal information.
- Inactive account: login is blocked.
- Deleted student: login is blocked immediately. Soft-deleted student data is recoverable by Owner for 15 days. Personal/student records follow the agreed 15-day deletion policy; financial/accounting records are retained separately as required for accounting. A restored/reactivated student retains the same Library ID and account. A new membership is added to the existing account, not a new account.

## 3. Student website navigation and visual system

### Shared website model
The Student experience is a role-protected section of the existing SPIDY PHYSICAL LIBRARY website.

### Responsive navigation
- Mobile bottom navigation: Home, My Library, Attendance, Payments, Profile.
- Desktop: sidebar navigation for the same primary destinations.
- Header includes SPIDY Library identity, notification bell with a numeric new-notification counter, language switch, and access to the menu.
- Notifications and Help & Support are separate destinations accessible from the menu/header rather than extra bottom-nav items.

### Menu (SelectionWay-inspired layout)
A slide-out/menu page with theme selector at the top and these five entries:
1. My Profile
2. Reset Password
3. Settings & Preferences
4. Help & Support
5. Logout

Use clear icons, labels, chevrons, spacious rows/cards, and mobile-friendly touch targets. The menu is part of the same website.

### Theme and language
- Theme options: System, Light, Dark. System follows device preference.
- Language options: Hindi and English, switchable by the student.
- Language selection applies consistently to navigation, buttons, labels, validation messages, notices/notification UI, and student-facing content labels.
- Premium SPIDY Library branding, modern cards, clean typography, accessible contrast, responsive layouts.

## 4. Student Home
Home contains only:
1. Greeting: “Hi, [Student Name]”.
2. Digital Library ID card.
3. Recent Notices.
4. Pending Fees.

Do not duplicate full membership, seat, shift, attendance, or payment details on Home; those belong in their own sections.

### Digital ID card
- Student can view, download as an image, and share through the device share sheet/WhatsApp where available.
- Card includes student name, Library ID, profile photo, and library identity/details.
- Student can update their profile photo; it updates immediately without approval.
- Do not allow the student to edit name, mobile number, address, Library ID, or admission date.

## 5. My Library
Use two switchable tabs:
- Membership
- Seat & Shift

Membership tab shows the student's assigned plan, membership duration, start date, expiry date, and status.

Seat & Shift tab shows assigned seat number, assigned shifts, and shift timings. Students cannot change seat or shift.

## 6. Attendance
- Show today's attendance only.
- Display attendance date, Present/Absent status, and assigned shift.
- No attendance history, monthly summary, percentage, or calendar in the student view.
- Student cannot mark or edit attendance.
- Attendance is recorded by Owner or authorized Staff through the separately planned manual attendance workflow.

## 7. Payments
Use four switchable tabs:
1. Overview: total payable, total paid, pending amount, next due date where configured.
2. Fee Details: plan, duration, payable amount, discount if applicable, advance-payment details.
3. Payment History: date, amount, mode (Cash/UPI/Bank/other), and payment status.
4. Receipts: view, download PDF, and share receipt where supported.

Student can only view payment records and receipts. Student cannot create, edit, delete, or alter a payment record.

## 8. Student self-renewal
Student can request renewal using the membership plans currently configured by Owner (Monthly, 3 months, 6 months, 12 months, or configured custom duration).

### Payment methods
- Offline: student submits a renewal request and pays at the library by Cash or UPI; Owner/authorized Staff records and verifies payment.
- UPI/QR self-payment: show library UPI ID and QR code; student pays using their UPI app, then submits UTR/reference number and payment screenshot.
- No payment gateway is required or to be integrated for this flow.
- Submitting UTR/screenshot does not activate membership. Renewal stays Pending Verification until Owner/authorized Staff verifies payment.
- After verification, membership renewal is approved and the new expiry date is calculated by the membership rules configured by Owner.
- If rejected, show the rejection reason.
- Renewal request statuses: Pending Verification, Approved, Rejected. Do not use Cancelled status.
- Student can view complete renewal history: renewal date, plan, duration, amount, payment mode/status, previous expiry date, new expiry date, and receipt.
- Preserve previous membership and payment history. Renewal adds to the existing student account and Library ID.

## 9. Notifications

### Notification types
- Membership Expiry Reminder
- Fee Due Reminder
- Payment Received
- Payment Receipt Generated
- New Library Notice
- Important Library Announcement
- Seat/Shift Changed
- Account Status Changed
- Renewal Request Submitted
- Payment Verification Pending
- Renewal Approved
- Renewal Rejected (with reason)
- Membership Successfully Renewed
- New Expiry Date Updated

### Delivery preferences
- In-website notifications are available.
- Student can turn WhatsApp and SMS notifications On/Off in Settings & Preferences.
- Website notification bell shows a numeric counter for new notifications.
- Do not implement Read/Unread status; the user explicitly removed it.
- Security alerts remain mandatory and cannot be switched off by the student.
- Delivery through WhatsApp/SMS requires a configured provider and consent/valid contact details; until configured, show the channel as unavailable rather than pretending messages were sent.

## 10. Profile
Profile displays:
- Student name
- Profile photo
- Library ID
- Mobile number
- Address
- Admission date
- Account status

Student can edit only the profile photo. Owner/authorized Staff control all other profile/admission fields.

## 11. Settings & Preferences
- Language: Hindi / English.
- Theme: System / Light / Dark.
- Website notifications: available and mandatory for critical security alerts.
- WhatsApp notifications: student-controlled On/Off.
- SMS notifications: student-controlled On/Off.
- Password management is available through the Reset Password menu item and secure change-password flow.
- Do not expose sensitive administrative settings.

## 12. Help & Support
Provide both a support workflow and library contact details (phone, WhatsApp, email where configured).

Student can:
- Submit complaint or suggestion with description.
- Attach screenshot/image.
- View own submitted requests and full conversation history.
- Reply to Owner/authorized Staff.
- Send additional messages and attachments.
- View status: Submitted, Under Review, In Progress, Resolved, Closed.
- Re-open/report a continuing issue on a resolved complaint as a follow-up message.
- See Owner/Staff replies and resolution notes.

Only Owner/authorized Staff can manage and resolve support requests. Students must only see their own requests.

## 13. Permissions and privacy

Student can:
- View only their own profile and records.
- Update their profile photo.
- View/download/share their own ID card.
- View their membership, seat, and shifts.
- View today's attendance only.
- View fees, payment history, and receipts.
- Submit and track their own renewal request.
- View their own notifications.
- Manage allowed language/theme and WhatsApp/SMS preferences.
- Change/reset their own password.
- Submit and discuss their own support requests.
- Log out.

Student cannot:
- View another student's data.
- Edit admission details, Library ID, mobile number, address, membership records, fees, payments, receipts, attendance, seat, or shifts.
- Approve a renewal or verify a payment.
- Change account status or staff permissions.
- Access Owner/Staff management pages or administrative data.

All restrictions must ultimately be enforced by backend authorization and database policies, not merely by hiding frontend buttons.

## 14. Frontend implementation and acceptance checklist

Before database integration:
- Implement Student login/setup/reset screens as non-production preview UI only.
- Implement responsive Student area and role-based navigation in the same website.
- Implement Home, My Library tabs, today's Attendance, Payments tabs, Profile, Notifications, Menu, Settings, and Help & Support screens.
- Add realistic empty, loading, error, expired-membership, inactive-account, and pending-renewal states.
- Use clearly labeled sample/demo data only; never invite real data entry before backend integration.
- Verify mobile layouts, desktop sidebar, bottom navigation, menu behavior, theme persistence, language switching, and all navigation links.
- Verify no Student route exposes Owner/Staff UI in the frontend preview.
- Do not claim real authentication, persistent data, UPI verification, WhatsApp/SMS delivery, or security enforcement until backend integrations are implemented and tested.
- Only after the complete frontend is tested and deployed live on Cloudflare Pages should the separate database/authentication phase begin.
