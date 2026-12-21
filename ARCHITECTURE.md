# SoloNova Technical Architecture

## 1. Environment Baseline (Inspected)

- **OS:** macOS Monterey 12.7.6 (Build 21H1320)
- **Hardware:** Intel Core i5-5350U (`x86_64`), 1.80 GHz, 8 GiB RAM
- **Storage:** 113 GiB total, ~57 GiB available
- **Node.js:** v20.20.2 (via nvm)
- **npm:** 10.8.2
- **Git:** 2.37.1 (Apple Git)
- **Not installed (and intentionally avoided):** Docker, pnpm, yarn, Homebrew

Because the development machine is an Intel MacBook Air with 8 GiB RAM running macOS 12, the architecture intentionally avoids Docker and heavy local services. Local development runs a single lightweight Next.js process.

## 2. Layered Application Architecture

```
SoloNova (Next.js 15 App Router + TypeScript)
├── src/app/                   # Routes: Corporate website, Marketplace, Intelligence, Admin, API
│   ├── api/health/route.ts    # Phase 1 health check endpoint
│   ├── layout.tsx             # Root layout with Inter + Playfair Display font variables
│   ├── globals.css            # Design tokens & base accessible styles
│   ├── page.tsx               # Entry route (Phase 1 placeholder -> Phase 2 full homepage)
│   ├── loading.tsx            # Global loading state
│   ├── error.tsx              # Global error boundary
│   └── not-found.tsx          # Branded 404 page
├── src/components/
│   ├── ui/                    # Reusable design system primitives (Phase 2)
│   └── layout/                # Shared Header, Footer, Sidebars, Shells (Phase 2+)
├── src/config/
│   └── brand.ts               # Official brand constants & colour tokens
├── src/lib/
│   ├── utils.ts               # Shared class merging & helpers
│   ├── validation/            # Zod schemas (Phase 3+)
│   └── ai/                    # Provider-independent AI abstraction layer (Phase 7/10)
├── src/services/              # Domain services (verification, GSTIN, pricing, social data)
├── src/hooks/                 # Client hooks
├── src/types/
│   └── domain.ts              # Shared TypeScript domain enums & types
└── supabase/
    └── migrations/            # Versioned PostgreSQL + RLS migrations (Phase 3+)
```

## 3. Architectural Boundaries

| Concern | Layer | Approach |
|---|---|---|
| Public website | Frontend (RSC + static/SSR) | Fast SEO-friendly marketing pages sharing the design system |
| Auth & roles | Server + DB (Supabase Auth + RLS) | Server-side role checks (`business`, `creator`, `freelancer`, `admin`); never rely solely on UI hiding |
| Verification (Identity / Liveness / GSTIN) | `src/services/` adapters | Provider-independent interfaces with clearly labelled Demo Mode until authorised provider keys are supplied |
| Social data | `src/services/` adapters | Official Meta API / authorised providers or creator-submitted media kits; every metric stores `source` and `updatedAt` |
| Pricing engine | `src/services/` domain module | Deterministic, versioned rules-based model initially; structured for historical calibration later |
| AI assistance | `src/lib/ai/` adapter | Provider-independent interface, structured outputs, prompt versioning, confidence labels, usage logging |
| File storage | Supabase Storage (planned) | Protected buckets with MIME/size validation; private buckets for sensitive submissions |

## 4. Current State (Phase 1)

Only the core Next.js foundation, design token configuration, brand constants, health endpoint, error/loading boundaries, and documentation suite are implemented. External services (Supabase, verification providers, Meta API, AI providers) are not yet connected.
