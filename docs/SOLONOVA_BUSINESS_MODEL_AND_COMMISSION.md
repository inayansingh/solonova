# SoloNova — Business Model & Platform Commission Architecture

**Platform:** SoloNova (*Where Influence Meets Intelligence.*)  
**Document Type:** Internal Commercial & Financial Reference (Owner Approval Required)  
**Currency:** INR (₹)  
**Status:** Configurable via `public.commission_configs` (`/admin/payments`). Live payment collection is **disabled** (`is_live_payments_approved = false`) until the platform owner approves the final commercial rates and connects Razorpay credentials.

> [!IMPORTANT]
> **Illustrative Assumptions Notice:** All rates, payment gateway percentages, and monthly revenue projections below are **illustrative scenarios** for owner decision-making. They are **not** claims about industry averages, nor do they imply that SoloNova holds a specific GST or tax registration. Confirm GST, SAC, and TDS applicability with a qualified Chartered Accountant before enabling live transactions.

---

## 1. How SoloNova Earns Revenue

SoloNova operates as a B2B2C influencer marketing marketplace and intelligence platform. Revenue can be generated through one or a combination of four configurable levers implemented in `src/services/payments/commission-engine.ts`:

1. **Business-Side Marketplace Fee (`business_fee_pct`)**: Percentage fee added on top of the creator's gross compensation, paid by the business at checkout.
2. **Creator-Side Platform Commission (`creator_commission_pct`)**: Percentage deducted from the creator's gross compensation for platform discovery, collaboration workspace, and payout administration.
3. **Fixed Platform Fee (`fixed_platform_fee_inr`)**: Optional flat per-collaboration fee (e.g., ₹0 or ₹199) for small-ticket gigs.
4. **Future Subscription / Intelligence Tiers**: Optional SaaS plans for high-volume brands/agencies (not yet enabled in code).

---

## 2. Comparison of Commission Models

| Model | Business Fee | Creator Deduction | Pros | Cons |
|---|---|---|---|---|
| **Option A: Combined Split (Recommended)** | **5%** | **10%** | Balanced unit economics (15% total take rate); lower friction for both sides than a single 15% charge | Requires transparent breakdown on both checkout and creator earnings screens |
| **Option B: Creator-Only Commission** | 0% | 15% | Zero markup for businesses; simpler brand invoicing | Creators may inflate base rates to offset 15% deduction |
| **Option C: Business-Only Fee** | 12% | 0% | Creators keep 100% of quoted rate (before statutory TDS if applicable) | Higher visible checkout total for businesses |
| **Option D: Low-Ticket Hybrid** | 5% + ₹199 fixed | 10% | Protects margin on ₹5,000 micro-campaigns | Fixed fee feels heavy on very small gigs |

---

## 3. Illustrative Transaction Calculations (Recommended Model: 5% Business + 10% Creator)

**Illustrative assumptions used in this table:**
- Business-side fee: `5%` of Creator Gross Compensation
- Creator-side deduction: `10%` of Creator Gross Compensation
- Fixed platform fee: `₹0`
- Illustrative GST on SoloNova platform service fee: `18%` (applicable only if/when SoloNova is GST-registered; shown separately from platform revenue)
- Illustrative TDS deduction: `0%` (configurable via `tds_rate_pct` based on CA guidance under Section 194C/194J/194O)
- Illustrative Razorpay domestic payment gateway charge: `~2.36%` (`2% + 18% GST on gateway fee`) of Business Total Payable

| Scenario | Creator Gross (₹) | Business Fee 5% (₹) | Creator Deduction 10% (₹) | Total Platform Revenue (₹) | GST on Platform Fee 18% (₹) | Business Total Cost (₹) | Illustrative Gateway Fee ~2.36% (₹) | Creator Net Payout (₹) |
|---|---|---|---|---|---|---|---|---|
| **Micro Gig** | ₹5,000 | ₹250 | ₹500 | **₹750** | ₹135 | ₹5,385 | ₹127 | **₹4,500** |
| **Starter Reel** | ₹10,000 | ₹500 | ₹1,000 | **₹1,500** | ₹270 | ₹10,770 | ₹254 | **₹9,000** |
| **Mid-Tier Campaign** | ₹25,000 | ₹1,250 | ₹2,500 | **₹3,750** | ₹675 | ₹26,925 | ₹635 | **₹22,500** |
| **Multi-Deliverable** | ₹50,000 | ₹2,500 | ₹5,000 | **₹7,500** | ₹1,350 | ₹53,850 | ₹1,271 | **₹45,000** |
| **Hero Brand Campaign** | ₹1,00,000 | ₹5,000 | ₹10,000 | **₹15,000** | ₹2,700 | ₹1,07,700 | ₹2,542 | **₹90,000** |

*Note: Who bears the payment gateway fee (platform absorption vs. checkout convenience fee) is an owner policy decision. In the table above, gateway fees are shown as an operating expense against platform revenue.*

---

## 4. Illustrative Monthly Revenue Projections

*(Illustrative assumptions only — actuals depend on customer acquisition and average order value.)*

| Stage | Monthly Completed Collaborations | Avg. Gross Value (₹) | Gross Merchandise Value (GMV) | Platform Revenue (15% Combined) | Est. Gateway Fees (~2.36% of Business Total) | Net Contribution Before Infra/Tax |
|---|---|---|---|---|---|---|
| **Early Launch (Month 1–3)** | 20 | ₹15,000 | ₹3,00,000 | ₹45,000 | ~₹7,635 | ~₹37,365 |
| **Growth (Month 6)** | 100 | ₹20,000 | ₹20,00,000 | ₹3,00,000 | ~₹50,900 | ~₹2,49,100 |
| **Scale (Month 12)** | 350 | ₹25,000 | ₹87,50,000 | ₹13,12,500 | ~₹2,22,700 | ~₹10,89,800 |

---

## 5. Payment Settlement, Refund & Financial Controls

1. **Order Creation:** Business initiates payment from `/business/payments` → Server verifies collaboration ownership and creates a `payment_orders` row + Razorpay Order (`RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`).
2. **Webhook Verification:** `/api/webhooks/razorpay` verifies `x-razorpay-signature` via HMAC-SHA256 before marking an order `paid` and generating an invoice reference (`SN-...`). Browser redirects alone never mark an order as paid.
3. **Payout Eligibility:** Creators can request payout from `/creator/earnings` **only when**:
   - `payment_orders.status === 'paid'`
   - `campaign_collaborations.deliverable_status` is `approved`, `published`, or `completed`
   - `creator_net_inr >= min_payout_inr` (configurable, default ₹500)
4. **Admin Settlement:** Administrators review `payout_requests` in `/admin/payments`, settle via bank/UPI/RazorpayX, and record the `provider_payout_id`. Every action writes to `admin_audit_logs`.
5. **Refunds:** Businesses can submit `refund_requests`; admins review and process refunds with full audit trails. SoloNova does **not** claim to operate a regulated escrow account; funds are collected via the licensed payment gateway (Razorpay) and settled per marketplace terms.

---

## 6. Owner Approval Checklist Before Activating Live Payments

- [ ] Approve `business_fee_pct`, `creator_commission_pct`, `fixed_platform_fee_inr`, and `min_payout_inr`.
- [ ] Confirm GST & TDS configuration (`gst_rate_pct`, `tds_rate_pct`) with your Chartered Accountant.
- [ ] Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` to `.env.local` and Vercel.
- [ ] Toggle **"Owner approved commercial rates & live payment initiation"** in `/admin/payments`.
