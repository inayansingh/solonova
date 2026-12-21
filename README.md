# SoloNova

**Where Influence Meets Intelligence.**

SoloNova is an influencer marketing marketplace and marketing intelligence platform designed for the Indian market with an architecture built for international expansion.

- **Official Brand Name:** SoloNova
- **Tagline:** Where Influence Meets Intelligence.
- **Proposed Domain:** solonova.ai (not yet purchased)
- **Public Identity:** Brand-led and anonymous (no founder names, leadership designations, or personal biographies displayed publicly)

## Three Connected Experiences

1. **SoloNova Corporate Website** — Public-facing brand, services, technology, and intelligence showcase.
2. **SoloNova Marketplace** — Operational platform for business onboarding (mandatory GSTIN verification), creator onboarding (identity & liveness verification architecture), discovery, campaigns, bidding, and collaborations.
3. **SoloNova Intelligence** — Source-attributed creator performance insights, authenticity risk indicators, deliverable pricing intelligence, campaign planning, and analytics.

## Technology Stack (Phase 1 Foundation)

- **Framework:** Next.js 15 (App Router) + React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 3.4 with official SoloNova design tokens
- **Validation:** Zod
- **Icons:** lucide-react
- **Planned Backend/Auth/DB:** Supabase (PostgreSQL + Supabase Auth + Row Level Security) — to be configured in Phase 3 without purchasing paid plans until approved.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts

- `npm run dev` — Start the local development server
- `npm run build` — Create a production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run format` — Format code with Prettier

## Documentation Index

- [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) — Phased execution roadmap (Phases 1–13)
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Technical architecture and module boundaries
- [`PROGRESS.md`](./PROGRESS.md) — Live implementation status and verification log
- [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — Colour palette, typography, and component standards
- [`DATA_MODEL.md`](./DATA_MODEL.md) — Planned relational database schema and RLS model
- [`VERIFICATION_ARCHITECTURE.md`](./VERIFICATION_ARCHITECTURE.md) — Identity, liveness, and GSTIN provider-independent integration design
- [`PRICING_ENGINE.md`](./PRICING_ENGINE.md) — Transparent creator pricing methodology
- [`PRIVACY_SECURITY.md`](./PRIVACY_SECURITY.md) — Security controls, privacy principles, and compliance notes
- [`FEATURE_ROADMAP.md`](./FEATURE_ROADMAP.md) — Initial launch vs. future expansion scope
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — Hosting evaluation criteria and production checklist
