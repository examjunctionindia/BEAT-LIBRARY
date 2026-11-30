-- SPIDY Physical Library: additive core data model.
-- All tables are RLS protected and intentionally have no client policies.
-- Access must go through authenticated Edge Functions that enforce app_metadata permissions.

create table if not exists public.library_settings (
  id smallint primary key default 1 check (id = 1),
  library_name text not null default 'SPIDY Physical Library',
  address text,
  phone text,
  whatsapp text,
  email text,
  maps_url text,
  opening_time time,
  closing_time time,
  timezone text not null default 'Asia/Kolkata',
  currency text not null default 'INR',
  settings jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null,
  mobile_number text,
  status text not null default 'active' check (status in ('active','inactive','suspended')),
  permissions jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists staff_profiles_mobile_unique
  on public.staff_profiles (mobile_number) where mobile_number is not null;

create table if not exists public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_months integer not null check (duration_months >= 1),
  fee numeric(12,2) not null check (fee >= 0),
  is_public boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  plan_id uuid references public.membership_plans(id) on delete set null,
  plan_name text not null,
  duration_months integer not null check (duration_months >= 1),
  start_date date not null,
  expiry_date date not null,
  fee_amount numeric(12,2) not null default 0 check (fee_amount >= 0),
  status text not null default 'active' check (status in ('active','expired','pending','cancelled')),
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expiry_date >= start_date)
);
create index if not exists memberships_student_dates_idx on public.memberships(student_id,start_date desc,expiry_date);

create table if not exists public.library_shifts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.library_seats (
  id uuid primary key default gen_random_uuid(),
  seat_number text not null unique,
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seat_assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  seat_id uuid not null references public.library_seats(id) on delete restrict,
  shift_id uuid not null references public.library_shifts(id) on delete restrict,
  start_date date not null,
  end_date date,
  status text not null default 'active' check (status in ('active','pending','ended','cancelled')),
  assigned_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create unique index if not exists seat_assignments_active_seat_shift_unique
  on public.seat_assignments(seat_id,shift_id) where status='active';
create unique index if not exists seat_assignments_active_student_shift_unique
  on public.seat_assignments(student_id,shift_id) where status='active';
create index if not exists seat_assignments_date_idx on public.seat_assignments(start_date,end_date);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  shift_id uuid not null references public.library_shifts(id) on delete restrict,
  attendance_date date not null,
  status text not null check (status in ('present','absent')),
  note text,
  marked_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(student_id,shift_id,attendance_date)
);
create index if not exists attendance_date_shift_idx on public.attendance_records(attendance_date,shift_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  receipt_number text unique,
  student_id uuid not null references public.students(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  payment_method text not null check (payment_method in ('cash','upi','bank_transfer','other')),
  payment_status text not null default 'paid' check (payment_status in ('paid','partial','advance','reversed')),
  paid_at timestamptz not null default now(),
  reference_number text,
  note text,
  recorded_by uuid not null references auth.users(id),
  reversed_at timestamptz,
  reversed_by uuid references auth.users(id),
  reversal_reason text,
  created_at timestamptz not null default now()
);
create index if not exists payments_student_paid_idx on public.payments(student_id,paid_at desc);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  membership_id uuid not null references public.memberships(id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now()
);
create index if not exists payment_allocations_membership_idx on public.payment_allocations(membership_id);

create table if not exists public.library_notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'all' check (audience in ('all','students','staff')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  publish_at timestamptz,
  expires_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at is null or publish_at is null or expires_at >= publish_at)
);
create index if not exists library_notices_public_idx on public.library_notices(status,publish_at,expires_at);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number bigint generated always as identity unique,
  student_id uuid references public.students(id) on delete restrict,
  created_by uuid not null references auth.users(id),
  category text not null default 'other',
  title text not null,
  description text not null,
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  assigned_to uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists support_tickets_status_idx on public.support_tickets(status,created_at desc);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete restrict,
  sender_id uuid not null references auth.users(id),
  message text not null,
  created_at timestamptz not null default now()
);
create index if not exists support_messages_ticket_idx on public.support_messages(ticket_id,created_at);

create table if not exists public.student_documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  document_type text not null,
  storage_path text not null unique,
  original_filename text,
  content_type text,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),
  uploaded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete restrict,
  title text not null,
  body text not null,
  category text not null default 'general',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists user_notifications_recipient_idx on public.user_notifications(recipient_user_id,created_at desc);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id),
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type,entity_id,created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs(actor_user_id,created_at desc);

create table if not exists public.student_preferences (
  student_id uuid primary key references public.students(id) on delete restrict,
  theme text not null default 'system' check (theme in ('system','light','dark')),
  language text not null default 'en' check (language in ('en','hi')),
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Keep every exposed table closed to browser roles. Trusted Edge Functions use service_role
-- only after validating the JWT and app_metadata permissions.
do $$
declare t text;
begin
  foreach t in array array[
    'library_settings','staff_profiles','membership_plans','memberships',
    'library_shifts','library_seats','seat_assignments','attendance_records',
    'payments','payment_allocations','library_notices','support_tickets',
    'support_messages','student_documents','user_notifications','audit_logs',
    'student_preferences','students'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from anon, authenticated',t);
  end loop;
end $$;
