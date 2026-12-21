# SoloNova Verification Architecture

**Status:** Architectural Specification (Phase 1). Implementation scheduled for Phase 4 (Creators) and Phase 5 (Businesses).

## Core Compliance Rules

- **No raw Aadhaar biometrics** captured or stored by SoloNova.
- **No fabricated verification results:** Demo mode must always be explicitly labelled in UI and API responses.
- **Separate badges:** Identity verification never implies genuine followers or authentic engagement.
- **Format check != GST verification:** A GSTIN regex/checksum check only validates format; authoritative verification requires an authorised provider response.

## Status State Machines

### Identity & Face/Liveness Verification (Separate Workflows)
- `not_started`
- `pending`
- `in_progress`
- `verified`
- `failed`
- `manual_review_required`

### Business GSTIN Verification
- `not_submitted`
- `format_invalid`
- `pending_verification`
- `verified`
- `verification_failed`
- `manual_review_required`

## Provider-Independent Adapter Design

In `src/services/verification/`:
- `IdentityVerificationProvider` interface (create session, handle signed callback, fetch status)
- `LivenessVerificationProvider` interface (separate session & callback contract)
- `GstinVerificationProvider` interface (format validator + authorised lookup adapter)
- Default `demo` implementation returning explicitly flagged demo states until authorised credentials are provided via environment variables.

## Creator Verification Badges

1. Identity Verified
2. Face/Liveness Verified
3. Instagram Profile Connected
4. Social Metrics Connected
5. SoloNova Creator Verified

Each badge displays a short tooltip/explanation clarifying exactly what it verifies and what it does not guarantee.
