# SoloNova — Owner Action Required & Launch Checklist

**Platform:** SoloNova (*Where Influence Meets Intelligence.*)  
**Repository:** `https://github.com/inayansingh/solonova`  
**Target Production URL:** `https://solonova-ai.vercel.app`  
**Last Updated:** 2026-12-22

> [!IMPORTANT]
> **Security Rule:** Never paste secret keys into GitHub, source code, documentation, or ordinary chat messages. Configure secrets only in your local `.env.local` file and in **Vercel Dashboard → Project Settings → Environment Variables** (marked as Sensitive).

---

## 1. API Keys & External Service Credentials Inventory

| Service | Purpose | Credential | Type | Environment | Where to Obtain | Configuration Location | Status | Blocking Status |
|---|---|---|---|---|---|---|---|---|
| **Supabase** | Database, Auth, RLS, Storage | `NEXT_PUBLIC_SUPABASE_URL` | Public | Local, Preview, Prod | Supabase Dashboard → Project Settings → API | `.env.local` & Vercel | Configured locally | **Blocks Launch** if missing in Vercel |
| **Supabase** | Client Auth & RLS queries | `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or Publishable Key) | Public | Local, Preview, Prod | Supabase Dashboard → Project Settings → API | `.env.local` & Vercel | Configured locally | **Blocks Launch** if missing in Vercel |
| **Supabase** | Server-side admin/webhook DB ops | `SUPABASE_SERVICE_ROLE_KEY` (or Secret Key) | Secret | Local, Preview, Prod | Supabase Dashboard → Project Settings → API | `.env.local` & Vercel (Sensitive) | Configured locally | **Blocks Launch** if missing in Vercel |
| **Google Gemini API** | AI Strategist, Creator/Campaign Intelligence, Brief Analysis | `GEMINI_API_KEY` (or `AI_API_KEY` + `AI_PROVIDER=gemini`) | Secret | Local, Preview, Prod | Google AI Studio (`aistudio.google.com`) → Get API Key | `.env.local` & Vercel (Sensitive) | **Missing** | **Blocks Live AI** (falls back to Structured Rules Mode) |
| **Razorpay** | Business campaign payments, platform commission, payouts, refunds | `RAZORPAY_KEY_ID` | Public | Local (Test), Prod (Live) | Razorpay Dashboard → Account & Settings → API Keys | `.env.local` & Vercel | **Missing** | **Blocks Live Payments** |
| **Razorpay** | Server-side order creation & payment verification | `RAZORPAY_KEY_SECRET` | Secret | Local (Test), Prod (Live) | Razorpay Dashboard → Account & Settings → API Keys | `.env.local` & Vercel (Sensitive) | **Missing** | **Blocks Live Payments** |
| **Razorpay** | HMAC-SHA256 webhook signature verification | `RAZORPAY_WEBHOOK_SECRET` | Secret | Preview, Prod | Razorpay Dashboard → Account & Settings → Webhooks | `.env.local` & Vercel (Sensitive) | **Missing** | **Blocks Live Payments** |
| **Meta / Instagram Graph API** | Creator-authorised Instagram OAuth & professional insights | `META_APP_ID` | Public | Local, Preview, Prod | Meta for Developers (`developers.facebook.com`) → App Settings → Basic | `.env.local` & Vercel | **Missing** | **Blocks Live IG Sync** (manual/media-kit attribution works) |
| **Meta / Instagram Graph API** | OAuth token exchange | `META_APP_SECRET` | Secret | Local, Preview, Prod | Meta for Developers → App Settings → Basic | `.env.local` & Vercel (Sensitive) | **Missing** | **Blocks Live IG Sync** |
| **Meta / Instagram Graph API** | OAuth callback URL | `META_REDIRECT_URI` | Public | Local, Preview, Prod | Set to `https://solonova-ai.vercel.app/api/auth/instagram/callback` | `.env.local` & Vercel | **Missing** | **Blocks Live IG Sync** |
| **Authorised KYC / Aadhaar & Liveness Provider** (e.g. HyperVerge, Signzy, Digio, Karza) | Authorised Aadhaar/OKYC & face liveness verification (no raw biometrics stored) | `VERIFICATION_API_BASE_URL`, `VERIFICATION_API_KEY`, `VERIFICATION_WEBHOOK_SECRET` | Secret | Preview, Prod | Sign enterprise agreement with UIDAI-compliant KYC provider | `.env.local` & Vercel (Sensitive) | **Missing** (`demo` active) | **Blocks Live Automated KYC** (Admin manual review works) |
| **Authorised GSTIN Verification Provider** (e.g. Cashfree Verification, Karza, ClearTax, MasterGST) | Official GSTIN status & legal entity verification | `GSTIN_API_BASE_URL`, `GSTIN_API_KEY` | Secret | Preview, Prod | Sign API agreement with GSTIN verification provider | `.env.local` & Vercel (Sensitive) | **Missing** (`demo` active) | **Blocks Live Automated GSTIN** (Mod-36 + Admin review works) |
| **Transactional Email Provider** (e.g. Resend, Postmark, AWS SES) | Contact enquiries, verification alerts, payment receipts, OTP/email | `RESEND_API_KEY`, `EMAIL_FROM` | Secret / Public | Preview, Prod | Resend (`resend.com`) → API Keys + DNS Domain Verification | `.env.local` & Vercel (Sensitive) | **Missing** | **Optional for MVP** (Supabase Auth sends auth emails; contact enquiries save to DB) |

---

## 2. Prioritised Owner Action Stages

### Stage A — Immediate (Unlocks Live AI & Payments Testing)
1. **Google Gemini API Key (`GEMINI_API_KEY`)**:
   - **Why:** Enables live Gemini intelligence for campaign strategy, creator discovery parsing, and brief analysis.
   - **Where:** `https://aistudio.google.com/apikey` → Create API key.
   - **Action:** Add `GEMINI_API_KEY` and `AI_PROVIDER=gemini` to `.env.local` and Vercel.
2. **Razorpay Test Credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`)**:
   - **Why:** Enables end-to-end testing of business payments, commission ledger, and webhooks in Test Mode.
   - **Where:** `https://dashboard.razorpay.com/` → Switch to Test Mode → Settings → API Keys & Webhooks (`https://solonova-ai.vercel.app/api/webhooks/razorpay`).
   - **Action:** Add test keys to `.env.local` and Vercel Preview.

### Stage B — Business & Commercial Policy Decisions (Required Before Live Money)
Approve or specify values for `docs/SOLONOVA_BUSINESS_MODEL_AND_COMMISSION.md`:
- [ ] **Business-side platform fee (%)**: e.g., 0%, 5%, or 10% (illustrative default in config: `5%`, inactive until approved).
- [ ] **Creator-side platform commission (%)**: e.g., 10% or 15% (illustrative default in config: `10%`, inactive until approved).
- [ ] **Minimum creator payout threshold (INR)**: e.g., ₹500 or ₹1,000.
- [ ] **Payout release trigger & frequency**: e.g., upon Business deliverable approval + T+3 / weekly settlement.
- [ ] **Refund & cancellation policy**: Conditions for full/partial refund before/after deliverable submission.
- [ ] **Dispute resolution SLA**: e.g., 48-hour admin review window.
- [ ] **Creator & Business eligibility rules**: Minimum followers, mandatory GSTIN vs unregistered small business policy.

### Stage C — External Provider Onboarding & Approvals (Required for Automated Verification & Live IG)
- [ ] **KYC / Aadhaar & Liveness Provider:** Select and onboard with an authorised Indian KYC vendor (e.g., Digio, HyperVerge, Signzy).
- [ ] **GSTIN Verification Provider:** Select and onboard with an authorised GSTIN API vendor.
- [ ] **Meta Developer App Review:** Create Meta App, configure Instagram Graph API permissions (`instagram_basic`, `instagram_manage_insights`), and submit for App Review.
- [ ] **Transactional Email (`RESEND_API_KEY`):** Verify sending domain (`solonova.ai`) SPF/DKIM records.

### Stage D — Legal, Compliance & Hosting Upgrades (Required Before Commercial Public Launch)
- [ ] **Legal Pages & Policies:** Publish approved Terms & Conditions, Privacy Policy, Creator Agreement, Business Agreement, Refund Policy, and Data Retention Policy.
- [ ] **Indian Tax & Invoicing:** Confirm GST registration status, SAC code for marketplace services, and TDS (Section 194C / 194J / 194O) applicability with your Chartered Accountant.
- [ ] **Support Contact:** Confirm official support email (e.g., `hello@solonova.ai` / `support@solonova.ai`) and grievance officer details.
- [ ] **Hosting & DB Tiers:** Upgrade Vercel Hobby → **Vercel Pro** (required for commercial use) and review **Supabase Pro** (automated backups, no auto-pause).
- [ ] **Supabase Auth URLs & Admin Role:** Confirm `https://solonova-ai.vercel.app/auth/callback` is in Supabase Redirect URLs, apply migration `20261221000009_payments_commissions_and_payouts.sql`, and assign your internal `admin` role in `public.user_roles`.
