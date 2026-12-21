# SoloNova Deployment Guide

**Status:** Pre-Deployment Planning (Phase 1). Do **not** purchase hosting, domains, or paid services without explicit user approval.

## Hosting Evaluation Criteria (For Phase 13)

Before recommending a production host, verify:
1. Commercial usage permitted under the selected tier's current terms of service
2. Full Next.js 15 App Router (SSR + API routes + image optimization) compatibility
3. Low-latency connectivity to PostgreSQL/Supabase (prefer India region such as Mumbai `ap-south-1` for initial market)
4. HTTPS, secret environment variable management, preview deployments, and log visibility
5. Predictable ongoing cost at early-stage traffic

Candidate options to evaluate in Phase 13:
- Vercel (Pro plan for commercial use — check current pricing/terms)
- Self-managed / containerized Node host (e.g., Render, Railway, Fly.io, AWS Lightsail/App Runner, or DigitalOcean App Platform)
- Supabase (check free vs. Pro tier commercial suitability, backups, and project pausing policies)

## Domain

- Proposed domain: `solonova.ai` (not yet purchased; connect only after purchase and authorisation in Phase 13).

## Required Production Environment Variables

See `.env.example` for the complete list covering app URL, demo mode toggle, Supabase, identity/liveness verification provider, GSTIN verification provider, Meta API, and AI provider settings.
