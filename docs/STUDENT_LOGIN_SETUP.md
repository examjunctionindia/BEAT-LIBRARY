# Student mobile login setup

Supabase project: spidy-library (`lrsorrpjtwzjwqclhqwm`).

1. Enable Authentication → Sign In / Providers → Phone in the Supabase Dashboard.
2. Configure phone confirmation according to the library's account provisioning workflow.
3. Create student Auth accounts only through an Owner-controlled process; public self-registration remains disabled.
4. The login form accepts a 10-digit Indian mobile number and normalizes it to +91, or an already country-coded +91 number.

Cloudflare Pages has these public build/runtime values configured for Preview and Production:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

A Supabase publishable key is intended for browser use. Never put a service-role or secret key in a NEXT_PUBLIC variable.

The student route is protected by a signed HttpOnly edge-session cookie. The Pages Function verifies the Supabase access token with Supabase Auth before issuing that cookie; the middleware checks it on protected route requests. The session cookie lasts one hour and is refreshed when Supabase refreshes the access token.

Not yet connected: student profiles, library ID, membership, seat, attendance, payments, live notices, Owner/Staff provisioning, and secure password recovery. Do not treat any sample information in the student dashboard as live account data.
