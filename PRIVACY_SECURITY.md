# SoloNova Privacy and Security Architecture

## 1. Foundational Controls (Built In from Phase 1)

- Strict TypeScript compilation (`strict: true`)
- `poweredByHeader: false` in `next.config.ts`
- Secrets restricted to server-side environment variables; `.env*` excluded in `.gitignore`
- Safe error boundaries (`error.tsx`) that never leak stack traces or private data to users
- Brand-led public identity keeping internal admin accounts private

## 2. Planned Controls (Phases 3–12)

- **Authentication:** Secure session management via Supabase Auth (HTTP-only cookies, SSR middleware).
- **Authorisation:** Server-side role checks and PostgreSQL Row Level Security (RLS) on every table.
- **Data Isolation:**
  - Businesses see only creator verification statuses and public profile information, never identity documents or legal-only records.
  - Creators cannot view other creators' private metrics, contact info, or verification records.
  - Normal users can never read or mutate admin routes or tables.
- **Input Validation:** Zod validation on all client forms and server API/action boundaries.
- **File Uploads:** MIME type validation, file size limits, private storage buckets with signed URLs.
- **Webhook Security:** HMAC/signature verification on all external verification provider callbacks.
- **Audit Logging:** Timestamped `admin_audit_logs` for every sensitive action.
- **Consent & Compliance:** Explicit informed consent prior to identity/liveness verification; designed for alignment with applicable Indian data protection law (DPDP Act principles), UIDAI guidelines, GST verification norms, and Meta platform terms.
- **Data Retention & Deletion:** Clear retention limits for verification metadata and account deletion workflows.
