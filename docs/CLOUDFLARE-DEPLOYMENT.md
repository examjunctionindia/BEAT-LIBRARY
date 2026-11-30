# Cloudflare Pages deployment

## GitHub Actions secrets required
Add these repository Actions secrets before merging/deploying:

- `CLOUDFLARE_API_TOKEN`: Cloudflare API token with Cloudflare Pages edit/deploy permissions for the target account.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `CF_PAGES_PROJECT`: the exact existing Cloudflare Pages project name.

The workflow builds the static Next.js export, runs typecheck and lint, then deploys the `out/` directory with Wrangler. Cloudflare Pages automatically includes the repository `functions/` directory when deploying via Wrangler.

## Pages environment secrets
Separately, in the Cloudflare Pages project settings, add the following as encrypted **Production Secrets** (and Preview Secrets if previews are enabled):
- `SPIDY_GATE_PASSWORD`
- `SPIDY_SESSION_SECRET`

Do not store these in GitHub source files or frontend environment variables. Use a unique strong password and a randomly generated session secret.

## Build settings
- Framework: Next.js (static export)
- Build command: `npm run build`
- Build output directory: `out`
- Root directory: repository root
- Node: 22

Do not deploy this protected build to GitHub Pages. GitHub Pages cannot run Cloudflare Pages Functions, so it would not enforce the password gate.

## Current limitations
This is only the temporary shared-password gate. It does not yet implement individual Owner/Staff accounts. Cloudflare Pages deployment cannot be completed until the Cloudflare project exists and the GitHub/Pages secrets are configured. Validate typecheck, lint, deployment, password rejection/acceptance, session cookie, logout and direct URL access after setup.
