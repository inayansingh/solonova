# SoloNova Data Model

**Status:** Design Specification (Phase 1). SQL migrations will be created in `supabase/migrations/` starting in Phase 3 once the database environment is connected.

## Core Design Principles

1. **Relational Integrity:** PostgreSQL with strict foreign keys, enums/check constraints, indexes, and `created_at` / `updated_at` timestamps.
2. **Separation of Sensitive Data:** Identity verification records, liveness records, consent logs, and provider callbacks are stored separately from public `creator_profiles` and `business_profiles`.
3. **Row Level Security (RLS):** Enabled on all application tables. Public reads expose only permitted profile fields; admin tables require verified server-side admin role checks.
4. **Future-Ready Roles:** Supports `business`, `creator`, `freelancer` (future), and `admin`.

## Planned Entity Groups

### User & Account Management
- `users` — Core user account linked to auth provider ID
- `user_roles` — Role assignments (`business`, `creator`, `freelancer`, `admin`)
- `user_sessions` — Optional application session metadata
- `notifications` — In-app notifications for applications, revisions, verification, deadlines

### Creator Management
- `creator_profiles` — Public display name, bio, niche, category, location, languages, completion status
- `creator_categories` — Configurable creator category taxonomy
- `creator_portfolios` — Portfolio items and media kits
- `creator_social_accounts` — Connected/submitted handles, URLs, connection status, data source
- `creator_social_metrics` — Source-attributed metrics (followers, views, engagement, reach) with timestamps
- `creator_collaborations` — Historical brand collaborations

### Business Management
- `business_profiles` — Brand/trading name, industry, website, description, city/state
- `business_verifications` — Legal business name, GSTIN status, provider reference, timestamps (restricted)
- `business_contacts` — Authorised business contact details

### Verification & Consent (Restricted Access)
- `identity_verifications` — Status, provider reference ID, minimal permitted attributes, timestamps
- `liveness_verifications` — Separate face/liveness status, provider reference ID, timestamps
- `verification_provider_events` — Raw webhook/callback audit trail (redacted secrets/PII)
- `consent_records` — Informed consent version, purpose, IP/timestamp

### Pricing Intelligence
- `pricing_model_versions` — Versioned parameters & documentation reference
- `pricing_inputs` — Snapshot of creator & campaign inputs used for an estimate
- `creator_pricing_estimates` — Min/indicative/premium range, suggested bid, confidence, factors
- `pricing_history` — Accepted proposals & completed campaign prices for future calibration

### Marketplace
- `campaigns` — Draft/published/closed briefs, objectives, budgets, dates, requirements
- `campaign_deliverables` — Required deliverable types, quantities, usage rights
- `campaign_applications` — Creator applications linked to campaigns
- `creator_proposals` — Bid amounts, approach, timeline, revision/negotiation history
- `campaign_shortlists` — Business shortlisted creators
- `campaign_collaborations` — Active agreements created upon proposal acceptance

### Campaign Execution
- `content_submissions` — Files/links/captions submitted by creators
- `revision_requests` — Business feedback and revision instructions
- `approvals` — Timestamped approval records
- `campaign_reports` — Aggregated metrics derived strictly from available data

### Administration
- `admin_audit_logs` — Immutable log of sensitive administrative actions
- `reported_profiles` — User-submitted reports for review
- `platform_settings` — Configurable platform defaults
- `integration_logs` — External provider health and error telemetry
