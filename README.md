# BEAT-LIBRARY

Frontend foundation for a single physical study library management workspace.

## Hosting
- Source: https://github.com/examjunctionindia/BEAT-LIBRARY
- GitHub Pages static preview is configured through GitHub Actions.
- Expected project URL after Pages is enabled and workflow succeeds: https://examjunctionindia.github.io/BEAT-LIBRARY/
- Later hosting target: Cloudflare with a compatible Next.js/OpenNext deployment.

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS and open-source UI/data libraries. The manifest currently uses npm latest tags; first successful dependency install must generate and commit package-lock.json to pin exact compatible versions.

## Run locally
`npm install` then `npm run dev`.

## Important
The current website is a frontend preview with illustrative sample data. Authentication, real role enforcement, database persistence, financial transactions, backup/restore and operational security are not connected. Database selection is deferred. See docs/PROJECT-ARCHITECTURE.md.

GitHub Pages serves static files only. Dynamic Next.js server features and API routes must be hosted later on a compatible server platform (planned: Cloudflare).
