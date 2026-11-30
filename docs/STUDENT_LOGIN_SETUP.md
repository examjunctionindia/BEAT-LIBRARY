# Student mobile login setup

The student login UI uses Supabase Auth password sign-in with the student's Indian mobile number.

## Supabase project

Project: `spidy-library` (`lrsorrpjtwzjwqclhqwm`)

1. In Supabase Dashboard, open Authentication → Sign In / Providers.
2. Enable the Phone provider.
3. Choose the phone confirmation policy that matches the library's account-provisioning process. A student account must have a confirmed phone identity before password sign-in if confirmations are required.
4. Create student Auth users only through an Owner-controlled provisioning workflow. Do not enable public student sign-up.
5. Set a strong password for each provisioned account and communicate it to the student privately.

The application accepts a 10-digit Indian mobile number and normalizes it to `+91XXXXXXXXXX`. It also accepts an already country-coded +91 number.

## Cloudflare Pages

The following public client configuration is already set for both Preview and Production build environments:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

These values are intended to be public browser configuration. Never put a Supabase service-role or secret key in a `NEXT_PUBLIC_` variable.

After changing Pages build variables, trigger a new deployment so static assets are rebuilt with the new values.

## Current scope / not yet connected

- Login and logout use Supabase Auth.
- Student dashboard access is checked against the current Auth session in the browser.
- The student profile, library ID, membership, seat, attendance, notices, and payment data are not yet backed by database tables.
- Owner/Staff account provisioning and role-based authorization are not yet implemented.
- Password recovery is intentionally directed to the library until a secure recovery workflow is configured.

Do not treat the preview dashboard's informational sample sections as live student records.
