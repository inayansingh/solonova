# SoloNova Release Notes

## Release: Production Hardening & QA (`qa/production-readiness`)
**Date:** 2026-12-21

### Security & State-Machine Hardening
- Locked `campaign_collaborations` deliverables once `approved`, `published`, or `completed` so creators cannot overwrite approved submissions or revert status to `in_progress`.
- Enforced `published` (requires `approved`) and `completed` (requires `approved` or `published`) workflow transitions in `src/app/actions/collaborations.ts`.
- Added strict `http:` / `https:` URL protocol validation on collaboration content submissions, published URLs, and creator social profile URLs to block `javascript:` and `data:` URIs.
- Expanded `PROTECTED_PREFIXES` in `src/lib/supabase/middleware.ts` to include `/campaigns`, `/collaborations`, `/creators`, `/intelligence`, and `/pricing`.
- Added defense-in-depth `notFound()` ownership/participant checks on `/campaigns/[id]` (for drafts/archived) and `/collaborations/[id]`.
- Hardened `/auth/callback` against backslash open redirects (`/\`).

### Content & UX Polish
- Removed all visible development phase references (`Phase 2`, `Phase 3`, `Phase 6`, `Phase 7`, `Phase 8`, `Phase 10`, `1-foundation`) from public pages, dashboards, `/api/health`, footer, and error messages.
- Updated the Business Dashboard Campaigns card to link directly to `/campaigns/new` and `/campaigns`.
- Refined `/contact` form validation notices and footer domain wording for commercial readiness.

### SEO & Metadata
- Added `src/app/icon.svg` (SoloNova monogram favicon).
- Added `src/app/robots.ts` to index public pages and disallow private routes.
- Added `src/app/sitemap.ts` for all public corporate routes.
- Added `metadataBase`, `openGraph`, and `twitter` metadata in `src/app/layout.tsx`.

### Testing
- Added `tests/security-and-validation.test.ts` covering campaign budget validation, proposal bid/UUID validation, XSS URL rejection, missing-metric pricing confidence, and demo provider defaults (`10/10` tests passing).
