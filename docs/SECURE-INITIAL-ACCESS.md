# Secure Initial Password Gate (Cloudflare Pages)

The initial shared-password gate is implemented with Cloudflare Pages Functions. It is separate from the future Owner/Staff login.

## Required Cloudflare secrets
In Cloudflare Dashboard → Workers & Pages → your Pages project → Settings → Variables and Secrets, add these as **Secrets** for Production (and Preview separately if needed):

- `SPIDY_GATE_PASSWORD`: a long, unique access password shared only with authorized library operators.
- `SPIDY_SESSION_SECRET`: a cryptographically random secret of at least 32 bytes. Generate it locally using a password manager or a secure random generator. Never commit either secret to GitHub.

## How it works
- Unauthenticated page requests redirect to `/gate`.
- Login posts the password to a Pages Function; the password is checked server-side.
- Successful login receives a 12-hour signed, HttpOnly, Secure, SameSite=Lax cookie.
- The signing secret is never sent to the browser.
- Logout endpoint clears the cookie.
- API paths are denied with 401 until a valid session exists.

## Important limitations
- This is a temporary shared-password gate, not individual Owner/Staff accounts.
- A shared password cannot identify which person performed an action. Replace it with real accounts and server-side role permissions before using real student/financial records.
- Add Cloudflare rate limiting/WAF rules to `/api/session/login` before public exposure. The function itself does not implement persistent IP-based throttling.
- Cloudflare Pages Functions must be deployed with the static site output. Do not use GitHub Pages for this protected build because GitHub Pages cannot execute these functions.
- Do not use a static export host that ignores the `functions/` directory.
- After setting the two secrets, deploy and test: private route redirects, wrong password rejected, correct password accepted, cookie survives refresh, expired cookie rejected, logout redirects back to gate.
- Database remains intentionally unconnected.
