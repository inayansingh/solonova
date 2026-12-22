# SoloNova Creator & Influencer User Guide

**Platform:** SoloNova (*Where Influence Meets Intelligence.*)  
**Audience:** Content Creators & Influencers  
**Key Routes:** `/register`, `/login`, `/creator`, `/creator/onboarding`, `/creator/intelligence`, `/creator/earnings`, `/campaigns`, `/collaborations`, `/pricing`, `/notifications`

---

## 1. Welcome to SoloNova

SoloNova connects verified Indian creators with verified businesses for structured brand collaborations, transparent pricing intelligence, and trackable deliverable approvals.

---

## 2. Registration, Login & Role Selection

1. **Register (`/register`):** Enter your full name, email address, and a strong password. Check your inbox if email confirmation is enabled.
2. **Select Role (`/onboarding/role`):** Choose **Creator / Influencer** to activate your creator workspace.
3. **Log In (`/login`):** Sign in anytime with your email and password. Use `/forgot-password` if you need to reset your password.

---

## 3. Completing Creator Onboarding & Verification (`/creator/onboarding`)

Your onboarding wizard has **7 saved steps**:
1. **Basic Profile:** Display name, bio, city, state, languages, primary category, and niche.
2. **Social Accounts:** Add your Instagram handle (and optional YouTube/LinkedIn links). SoloNova strips `@` prefixes and validates `https://` URLs.
3. **Portfolio Links:** Add up to your best content links to showcase your style.
4. **Consent:** Review and accept verification consent before submitting identity or liveness checks.
5. **Identity Verification:** Submit your identity verification request. *(Note: While Demo Mode is active, submissions enter the Admin Review Queue rather than automated UIDAI/OKYC checks; SoloNova never stores raw Aadhaar biometrics.)*
6. **Liveness Verification:** Submit your separate liveness check request.
7. **Review & Submit:** Finalise onboarding so your public profile (`/creators/[your-id]`) is discoverable by businesses.

> [!NOTE]
> **Understanding Badges:** SoloNova clearly separates **Identity Verified**, **Liveness Verified**, **Instagram Linked**, and **Metrics Connected**. Having a linked Instagram handle is not the same as having verified identity or live Graph API metrics.

---

## 4. Social Metrics & Creator Intelligence (`/creator/intelligence`)

- When Meta Graph API OAuth is not yet connected, you can submit your follower count, average views, likes, comments, and media kit links.
- SoloNova labels every metric with its exact source (`Creator-Submitted Analytics`, `Creator Media Kit`, or `Official Platform API`).
- Your **Data Completeness Score** and **Engagement Rate** update automatically without fabricating missing numbers.

---

## 5. Understanding Creator Pricing (`/pricing`)

Visit **Pricing Estimator (`/pricing`)** to calculate transparent compensation ranges across **13 deliverable formats** (Reels, Stories, Static Posts, Carousels, YouTube Integrations, Shorts, UGC, Bundles).
- Pricing considers reach, average views, engagement quality, production effort, paid-ad usage rights, exclusivity, and turnaround urgency.
- Estimates include a **Confidence Level** (`low`, `medium`, `high`) based on how complete your metrics are.

---

## 6. Discovering Campaigns, Applying & Collaborating

1. **Discover Campaigns (`/campaigns`):** Browse published brand campaigns filtered by category, platform, budget, and deliverables.
2. **Apply / Submit a Bid (`/campaigns/[id]`):** Enter your proposed compensation (INR), pitch note, and estimated turnaround. Track your application status (`submitted`, `shortlisted`, `selected`, `rejected`).
3. **Collaboration Workspace (`/collaborations/[id]`):** Once selected:
   - Review the agreed deliverables, price, and deadline.
   - Submit draft content links (`https://...`) for business review.
   - If the business requests revisions, review their notes and submit an updated link.
   - Once approved, mark as published with your live post URL.

---

## 7. Earnings, Commission & Payouts (`/creator/earnings`)

1. View all funded campaign orders, your **Gross Compensation**, **Platform Commission Deduction**, **TDS (if applicable)**, and **Net Payout**.
2. **Requesting a Payout:** You can request a payout once:
   - The business payment is **paid**
   - Your deliverable status is **approved**, **published**, or **completed**
   - Your net payout meets the minimum threshold (configured in platform settings, default ₹500)
3. Enter your masked UPI ID or Bank Account reference and submit. Track status from `requested` → `processing` → `settled`.

---

## 8. Notifications & Account Settings

- Check **`/notifications`** for verification updates, application shortlists, revision requests, and payout confirmations.
- Update your contact details or email notification preferences anytime in **`/account`**.
