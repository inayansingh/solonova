# SoloNova Privacy and Security Architecture

## 1. Foundational Controls (Built In from Phase 1)

- Strict TypeScript compilation (`strict: true`)
- `poweredByHeader: false` in `next.config.ts`
- Secrets restricted to server-side environment variables; `.env*` excluded in `.gitignore`
- Safe error boundaries (`error.tsx`) that never leak stack traces or private data to users
- Brand-led public identity keeping internal admin accounts private

## 2. Implemented & Verified Controls (Phases 3–12)

- **Authentication:** Secure session management via Supabase Auth (HTTP-only cookies, SSR middleware in `src/middleware.ts`).
- **Authorisation:** Server-side role checks (`requireRole()`, `requireAuthenticatedProfile()` — 87 usages across `src/app/`) and PostgreSQL Row Level Security (RLS) on every application table.
- **Data Isolation (Live-Verified):**
  - Businesses see only creator verification boolean badges (`get_creator_verification_badges()`) and public profile information, never `identity_verifications`, `liveness_verifications`, or `consent_records`.
  - `business_contacts` and `business_verifications` (raw GSTIN) are restricted to the owner and verified admins; public summaries use `get_business_verification_summary()`.
  - Anonymous REST requests to all 9 private/restricted tables return `0` rows under RLS.
- **Input Validation:** Zod validation on all client forms and server action boundaries (`src/lib/validation/`).
- **Webhook Security:** `/api/webhooks/verification` rejects Demo Mode mutations and validates provider callback structure.
- **Audit Logging:** Immutable `admin_audit_logs` recorded across all verification reviews, user status changes, category updates, report resolutions, and platform settings mutations.
- **Consent & Compliance:** Explicit informed consent stored in `consent_records` prior to identity, liveness, and GSTIN verification; zero raw Aadhaar biometrics or templates captured or stored.
