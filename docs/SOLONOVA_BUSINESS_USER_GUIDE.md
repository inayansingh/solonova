# SoloNova Business & Brand User Guide

**Platform:** SoloNova (*Where Influence Meets Intelligence.*)  
**Audience:** Businesses, Brands & Marketing Teams  
**Key Routes:** `/register`, `/login`, `/business`, `/business/onboarding`, `/campaigns/new`, `/campaigns`, `/creators`, `/collaborations`, `/business/payments`, `/intelligence`, `/pricing`, `/notifications`

---

## 1. Welcome to SoloNova

SoloNova helps Indian businesses discover verified creators, plan data-backed influencer campaigns, manage deliverables and revisions in one workspace, and track transparent campaign payments.

---

## 2. Registration, Login & Business Onboarding (`/business/onboarding`)

1. **Register (`/register`) & Select Role (`/onboarding/role`):** Choose **Business / Brand**.
2. **Complete 4-Step Business Onboarding (`/business/onboarding`):**
   - **Company Details:** Brand name, industry, city, state, website, and description.
   - **Primary Contact:** Authorised contact person's name, role, and business email/phone.
   - **GSTIN Submission:** Enter your 15-character Indian GSTIN and legal business name. SoloNova validates format, state code, and Mod-36 check digit immediately.
   - **Submit for Verification:** Your GSTIN enters the verification queue (`pending_verification` / `demo` mode until live GSTIN API is connected, reviewed by SoloNova Admins).

---

## 3. Discovering Creators & Intelligence (`/creators`, `/intelligence`, `/pricing`)

- **Creator Directory (`/creators`):** Filter creators by category, city, platform, and verification badges. View each creator's **Data Completeness Score** and **Source-Attributed Metrics** (`/creators/[id]`).
- **SoloNova Intelligence (`/intelligence`):**
  - *Creator Discovery Assistant:* Type natural language queries (e.g., *"Skincare creators in Mumbai on Instagram"*) to query matching database profiles.
  - *Campaign Strategist & Content Strategist:* Generate structured campaign structures, budget allocations, hooks, and editable briefs (powered by Gemini when configured, or deterministic rules otherwise).
- **Pricing Estimator (`/pricing`):** Benchmark fair creator compensation across 13 deliverable formats, usage rights, and exclusivity before sending offers.

---

## 4. Worked Example: Creating & Running a Campaign

1. **Create Campaign (`/campaigns/new`):**
   - Title: *Summer Hydration Serum Launch*
   - Category: *Beauty & Skincare*, Platform: *Instagram*
   - Deliverables: *1 Instagram Reel + 2 Stories*
   - Budget Range: *₹15,000 – ₹30,000*
   - Target Audience & Timeline → Save as **Draft** or **Publish** immediately.
2. **Review Applications (`/campaigns/[id]`):**
   - Inspect incoming creator applications, proposed bids, and intelligence match scores.
   - Shortlist candidates or click **Select Creator** to launch a Collaboration Workspace.
3. **Fund Collaboration (`/business/payments`):**
   - Review the transparent breakdown: Creator Compensation + Business Platform Fee + GST on Fee = Total Payable.
   - Once live payments are enabled, create and complete the Razorpay payment order. Invoices (`SN-...`) are generated automatically upon webhook confirmation.
4. **Review Deliverables & Approve (`/collaborations/[id]`):**
   - Review creator-submitted draft URLs.
   - Click **Request Revision** with clear instructions, or **Approve Deliverable** when satisfied.
   - Track final published post URLs and mark the collaboration **Completed**.

---

## 5. Payments, Refunds & Notifications

- View all collaboration payment breakdowns, statuses, and invoice numbers in **`/business/payments`**.
- Stay updated on new creator applications and content submissions in **`/notifications`**.
- Manage your account profile and notification preferences in **`/account`**.
