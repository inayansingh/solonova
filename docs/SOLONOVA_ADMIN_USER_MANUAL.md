# SoloNova Administrator Handbook

**Platform:** SoloNova (*Where Influence Meets Intelligence.*)  
**Audience:** Authorised Platform Administrators  
**Routes Covered:** `/admin`, `/admin/verifications`, `/admin/users`, `/admin/campaigns`, `/admin/payments`, `/admin/settings`, `/notifications`

---

## 1. Introduction & Admin Security Model

SoloNova's administration console is a protected internal system for managing creator and business verifications, user accounts, campaigns, payments, commissions, and platform configuration.

- **Server-Side Access Control:** Every `/admin` page and Server Action enforces `requireRole(["admin"])`, which checks `public.user_roles` in Supabase. Ordinary `creator` or `business` accounts cannot access `/admin` routes even by modifying URLs or client state.
- **Immutable Audit Trail:** All sensitive administrative actions (verifications, account suspensions, commission changes, payout settlements) are recorded in `public.admin_audit_logs`.

---

## 2. Admin Access & Login

1. Navigate to `/login` and sign in with an account that has been assigned the `admin` role in `public.user_roles`.
2. After login, you are routed to `/admin` (or navigate directly to `/admin`).
3. If an account without the `admin` role visits `/admin`, it is redirected to its own workspace.

---

## 3. Admin Dashboard Overview (`/admin`)

The overview page displays live database counts across:
- **Identity Review Queue:** Pending or manual-review creator identity submissions.
- **Liveness Review Queue:** Pending or manual-review creator liveness checks.
- **Business GSTIN Queue:** Pending business GSTIN verifications.
- **Users:** Total registered accounts, creators, and businesses.
- **Campaign Monitoring:** Total campaigns, active (`published`) campaigns, pending applications, verified creators, and verified businesses.
- **Payments & Commissions:** Paid orders and pending creator payout requests.
- **Settings, Reports & Audit:** Open profile reports and system health cards (Supabase, Verification Providers, Meta Social Sync, Gemini AI, Razorpay).

---

## 4. Managing Verifications (`/admin/verifications`)

SoloNova separates **Identity Verification**, **Liveness Verification**, and **Business GSTIN Verification** into distinct queues:

1. **Creator Identity Queue:**
   - Review the creator's submitted identity request and provider reference.
   - Click **Approve** to set status to `verified`, **Request Resubmission** (`resubmission_required`) with clear feedback notes, or **Reject**.
2. **Creator Liveness Queue:**
   - Independently review face/liveness check status.
3. **Business GSTIN Queue:**
   - Inspect the business's Mod-36 validated GSTIN, legal business name, and state.
   - Note whether the submission was processed in **Demo Mode** (`is_demo = true`) or via an authorised live GSTIN provider.
   - Approve, reject, or request resubmission with notes. The business receives an automatic in-app notification.

---

## 5. Managing Users (`/admin/users`)

1. Open `/admin/users` to search and filter registered users by role (`creator`, `business`, `admin`) or account status (`active`, `suspended`).
2. Review onboarding completion and verification status.
3. **Suspend / Reactivate Account:** Use the action button to suspend a non-compliant account or reactivate a resolved account. Every status change is logged in `admin_audit_logs`.

---

## 6. Monitoring Campaigns (`/admin/campaigns`)

1. Open `/admin/campaigns` to view all platform campaigns across `draft`, `published`, `paused`, and `closed` statuses.
2. Inspect campaign budgets, deliverables, and application counts.
3. Moderate or pause inappropriate campaigns if required.

---

## 7. Payments, Commissions & Payouts (`/admin/payments`)

1. **Commission Configuration:**
   - Adjust `Business Fee (%)`, `Creator Commission (%)`, `Fixed Platform Fee (₹)`, `Minimum Payout (₹)`, `GST on Platform Fee (%)`, and `TDS Deduction (%)`.
   - Keep **"Owner approved commercial rates & live payment initiation"** unchecked until commercial terms and Razorpay credentials are approved.
   - Click **Save Commission Configuration** (writes to `commission_configs` and `admin_audit_logs`).
2. **Creator Payout Requests:**
   - Review eligible payout requests (only created after business payment is `paid` and deliverables are `approved`/`published`/`completed`).
   - Transition requests through **Mark Processing** → **Mark Settled** (or **Reject** with notes). Creators are automatically notified.
3. **Payment Orders Ledger:**
   - Monitor gross amount, platform commission, net creator payout, invoice number, and payment status (`pending_payment`, `paid`, `failed`, `refunded`).
   - Completed payment records cannot be arbitrarily edited; adjustments require auditable refund/payout workflows.

---

## 8. Platform Settings, Reports & Audit Logs (`/admin/settings`)

- Manage creator categories (`creator_categories`) and platform settings (`platform_settings`).
- Review user-submitted `reported_profiles` (`open`, `under_review`, `resolved`, `dismissed`).
- Inspect immutable `admin_audit_logs` and `integration_logs` for compliance and troubleshooting.

---

## 9. Daily, Weekly & Monthly Operating Procedures

- **Daily:** Clear `/admin/verifications` queues; review open `reported_profiles`; process `requested` creator payouts in `/admin/payments`.
- **Weekly:** Audit `admin_audit_logs` and `integration_logs` for failed webhooks or provider errors; review pending `contact_inquiries`.
- **Monthly:** Reconcile `payment_orders` against Razorpay settlement reports; review commission revenue and creator payout totals.
