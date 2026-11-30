alter table public.staff_profiles add column if not exists auth_login_email text;
create unique index if not exists staff_profiles_auth_login_email_unique
  on public.staff_profiles(auth_login_email) where auth_login_email is not null;
