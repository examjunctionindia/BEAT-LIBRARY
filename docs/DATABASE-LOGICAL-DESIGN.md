# BEAT-LIBRARY — Provider-Neutral Database Logical Design

**Status:** Logical proposal only. No database provider is selected and no database has been provisioned. This document does not authorize a provider-specific implementation.

## Design principles
- One database for the single BEAT-LIBRARY application.
- Store Owner, Staff and Student identities in one identity model with explicit roles; do not trust a role supplied by the browser.
- Use stable internal UUID primary keys. Human-readable student IDs and receipt numbers are separate unique identifiers.
- Use foreign keys, unique constraints, transactions and indexes for business invariants.
- Store money as integer minor units (paise), with currency code; never use floating-point amounts.
- Store timestamps in UTC and render in the library's configured timezone.
- Keep financial records and audit evidence separate from soft-deletable student profile data.
- Do not store passwords, access tokens, payment secrets or other credentials in plaintext.
- Uploaded documents/images should be stored in private object storage; database stores metadata and protected object keys, not public unrestricted URLs.

## Core entities

### Identity and authorization
- `users`: id, normalized_login_identifier, password_hash or auth_provider_subject, status, created_at, updated_at, last_login_at.
- `user_roles`: user_id, role (OWNER | STAFF | STUDENT), assigned_at, assigned_by. Enforce only the intended role assignment policy; role changes are audited.
- `staff_profiles`: user_id, display_name, contact details, employment/status metadata needed for access (no salary fields).
- `staff_permissions`: staff_user_id, module_key, action_key, allowed, granted_by, updated_at. Unique per staff/module/action.
- `student_profiles`: user_id nullable until a student login is provisioned, student_id (unique, permanent), name, mobile, email optional, address/guardian fields only as required, status, admitted_at, deleted_at, deleted_by, recover_until.
- `sessions`: session id/hash, user_id, created_at, expires_at, revoked_at, approximate device/browser metadata, last_seen_at. Store only safe session identifiers/hashes.
- `security_events`: actor/user if known, event_type, timestamp, source metadata, outcome, safe details. Never log passwords or secrets.

### Library configuration and catalogue
- `library_settings`: library identity/contact/address, timezone, language/theme defaults, public contact/map details, maintenance settings and configurable operational options.
- `membership_plans`: name, duration_months, fee_minor, currency, active, display_order, created/updated timestamps. A future admission-fee toggle may be stored in settings.
- `shifts`: name, start_time, end_time, active, sort_order.
- `seats`: seat_code, label, active, created_at.
- `notices`: title, body, visibility (public/portal/both), publish window, status, created_by, timestamps.

### Membership and seat allocation
- `memberships`: student_id, plan_id nullable for custom duration, start_date, end_date, duration_months, fee_minor_snapshot, status, created_by, timestamps. Snapshot plan fee/duration so later plan edits do not rewrite history.
- `seat_assignments`: student_id, seat_id, shift_id, start_date, end_date nullable, status, assigned_by, timestamps. Enforce no overlapping active assignment for the same seat and shift. Support a student having multiple shifts.
- `membership_events`: membership_id, event_type, effective_date, actor_id, details, created_at. Preserve renewals/extensions and status changes.

### Attendance
- `attendance_records`: student_id, shift_id, attendance_date, status (PRESENT | ABSENT), marked_by, marked_at, corrected_by, correction_reason, corrected_at. Unique constraint on student_id + shift_id + attendance_date. Validate that the student is assigned to that shift/date according to the approved business rule.

### Finance
- `payments`: student_id, membership_id nullable, receipt_number unique, amount_minor, currency, mode, paid_at, received_by, reference_code optional, status, notes.
- `payment_adjustments`: payment_id, adjustment_type (REVERSAL | CORRECTION), amount_minor, reason, created_by, created_at. Do not silently delete posted payments.
- `payment_allocations`: payment_id, membership_id, amount_minor, created_at, for partial/advance allocation and reconciliation.
- `expenses` only if a separate expense module is explicitly approved; do not invent it as part of the initial scope.

### Student service and communication
- `notifications`: recipient_user_id, type, title, message, read_at, created_at, safe metadata.
- `support_threads`: created_by_user_id, student_id nullable, subject, category, status, assigned_to, created_at, updated_at, resolved_at.
- `support_messages`: thread_id, sender_user_id, body, created_at.
- `support_attachments`: message_id, private_object_key, file_name, content_type, size_bytes, uploaded_at, retention/deletion metadata.
- `suggestions` may use the support thread category rather than a duplicate parallel workflow.

### Audit, reporting and backups
- `audit_logs`: actor_user_id, actor_role, action, entity_type, entity_id, occurred_at, request/correlation id, safe before/after summary. Exclude credentials and unnecessary sensitive content.
- `export_jobs`: requested_by, report_type, filters, status, created_at, completed_at, private_file_key, expires_at.
- `backup_records`: created_by, created_at, storage reference, checksum, size, status, verification status. Actual backup mechanism depends on the selected provider and must be tested.
- `system_checks`: check_type, status, measured_at, duration_ms, safe summary.

## Critical integrity rules
1. Student ID and receipt number are unique and never reused.
2. A student may have multiple active shift allocations, but a seat/shift cannot have overlapping active assignments.
3. Attendance is unique per student + shift + date.
4. Payment posting, receipt numbering, allocation and membership balance updates must be transactional and idempotent.
5. Posted payment history is immutable; corrections are represented by adjustment/reversal records.
6. Membership renewal calculations use calendar-month arithmetic and preserve the original start-day anchor, with month-end handling.
7. Soft-deleting a student does not cascade-delete financial records, receipts, audit logs or legal/accounting evidence.
8. Student-facing queries must scope records to the authenticated student's own user/profile id.
9. Staff access must be checked against current permissions on every server operation.
10. Retention/deletion jobs must be explicit, auditable and tested; the 15-day student-profile recovery period does not define retention for financial or audit records.

## Indexes and query patterns
- Unique indexes: users normalized login identifier; student_id; receipt_number; attendance(student_id, shift_id, attendance_date); staff permission tuple.
- Lookup indexes: students by name/mobile/status; memberships by student/status/end_date; seat assignments by seat/shift/date range and student; payments by student/paid_at/status; notifications by recipient/read_at/created_at; support threads by status/assigned_to/updated_at; audit logs by actor/time and entity/time.
- Paginate large lists server-side. Avoid loading all students, payments or attendance records into the browser.
- Use date-range filters and bounded exports; generate large exports asynchronously if scale requires it.

## Still requiring explicit approval
- Database provider and plan/cost.
- Authentication provider or password-based auth implementation.
- Hosting/runtime strategy compatible with dynamic APIs.
- Private file/object storage provider and retention rules.
- Exact student login identifier and account-provisioning/reset flow.
- Whether student renewal request/UPI proof workflow is in the initial release.
- Final retention schedule for payments, support attachments, notifications, audit logs, exports and backups.
- Whether expenses are in scope.
