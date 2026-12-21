# SoloNova Production Readiness Checklist

**Brand:** SoloNova — *Where Influence Meets Intelligence.*  
**Last Verified:** 2026-12-21

## Frontend & Design System
- [x] Official SoloNova branding, palette (`#145C45`, `#C6A15B`, `#F7F9F8`, `#202B27`), and typography (`Inter`, `Playfair Display`)
- [x] All internal "Phase X" notes, development checklists, and placeholder copy removed from public/app UI
- [x] Brand-led anonymity preserved (no founder names or personal bios on public pages)
- [ ] Responsive visual verification across 320px–1920px in live Chrome (BLOCKED: requires Chrome remote debugging)

## Backend, Database & RLS
- [x] All 8 SQL migrations (`20261221000001`–`20261221000008`) present with `ENABLE ROW LEVEL SECURITY` on all 35 tables
- [x] Server-side role & ownership checks on all actions and protected pages
- [x] Collaboration state-machine locks prevent post-approval content overwrites
- [x] `http:` / `https:` URL protocol validation enforced on submissions and social links
- [x] `SUPABASE_SERVICE_ROLE_KEY` restricted to server-side only; zero secrets in client bundle or git history

## Authentication & Admin
- [x] Supabase Auth SSR session revalidation via `getUser()` in middleware and server helpers
- [x] Edge middleware protects `/account`, `/onboarding`, `/business`, `/creator`, `/creators`, `/campaigns`, `/collaborations`, `/intelligence`, `/pricing`, `/admin`
- [x] Open-redirect protection in `/auth/callback`
- [x] Admin actions require `requireRole(["admin"])` and write to `admin_audit_logs`

## SEO, Performance & Build
- [x] `src/app/icon.svg` favicon added
- [x] `src/app/robots.ts` disallows private dashboards, auth callbacks, and API routes
- [x] `src/app/sitemap.ts` lists all 12 public marketing/auth routes
- [x] OpenGraph & Twitter metadata configured in `src/app/layout.tsx`
- [x] `npm run typecheck`, `npm run lint`, `npm test` (10/10), and `npm run build` (42 routes) pass
- [ ] Lighthouse Performance/Accessibility/SEO >= 90 audit on live deployment (BLOCKED: requires live browser)

## External Integrations & Deployment
- [x] Demo Mode clearly labelled for Identity, Liveness, GSTIN, and Social Metrics when live credentials are absent
- [ ] Push `qa/production-readiness` / merge to `main` on GitHub (`inayansingh/solonova`) (BLOCKED: no network in sandbox)
- [ ] Deploy and verify preview & production on `https://solonovaai.vercel.app` (BLOCKED: no `vercel` CLI / network)
