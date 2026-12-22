import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LinkButton,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { getSocialDataProviderStatus } from "@/services/social";
import { getAiServiceStatus } from "@/services/ai";
import { getPaymentGatewayStatus } from "@/services/payments/razorpay";

export const metadata: Metadata = {
  title: "SoloNova Administration",
  description: "Protected internal administration workspace.",
};

export default async function AdminDashboardPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();
  const socialStatus = getSocialDataProviderStatus();
  const aiStatus = getAiServiceStatus();
  const paymentStatus = getPaymentGatewayStatus();

  const [
    { count: pendingIdentityCount },
    { count: pendingLivenessCount },
    { count: pendingGstinCount },
    { count: userCount },
    { count: creatorCount },
    { count: businessCount },
    { count: campaignCount },
    { count: openReportCount },
    { count: approvedCreatorCount },
    { count: approvedBusinessCount },
    { count: activeCampaignCount },
    { count: pendingApplicationCount },
    { count: paidOrderCount },
    { count: pendingPayoutCount },
  ] = await Promise.all([
    supabase
      .from("identity_verifications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "manual_review_required"]),
    supabase
      .from("liveness_verifications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "manual_review_required"]),
    supabase
      .from("business_verifications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending_verification", "manual_review_required"]),
    supabase.from("users").select("id", { count: "exact", head: true }),
    supabase
      .from("creator_profiles")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("business_profiles")
      .select("id", { count: "exact", head: true }),
    supabase.from("campaigns").select("id", { count: "exact", head: true }),
    supabase
      .from("reported_profiles")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "under_review"]),
    supabase
      .from("identity_verifications")
      .select("id", { count: "exact", head: true })
      .eq("status", "verified"),
    supabase
      .from("business_verifications")
      .select("id", { count: "exact", head: true })
      .eq("status", "verified"),
    supabase
      .from("campaigns")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("campaign_applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "submitted"),
    supabase
      .from("payment_orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "paid"),
    supabase
      .from("payout_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["requested", "processing"]),
  ]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Administration Console"
      subtitle="Protected internal platform management"
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Payments", href: "/admin/payments" },
        { label: "Settings & Audit", href: "/admin/settings" },
        { label: "Notifications", href: "/notifications" },
        { label: "SoloNova Intelligence", href: "/intelligence" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Alert variant="success" title="Server-Side Admin Access Verified">
          Only accounts assigned the <code>admin</code> role in{" "}
          <code>public.user_roles</code> can access <code>/admin</code> routes.
          All administrative actions are recorded in{" "}
          <code>admin_audit_logs</code>.
        </Alert>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                {pendingIdentityCount ?? 0} Pending
              </Badge>
              <CardTitle className="mt-3 text-base">
                Identity Review Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Review creator identity verification requests.</p>
              <LinkButton href="/admin/verifications" size="sm">
                Open Queue
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                {pendingLivenessCount ?? 0} Pending
              </Badge>
              <CardTitle className="mt-3 text-base">
                Liveness Review Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Separate face and liveness verification queue.</p>
              <LinkButton
                href="/admin/verifications"
                variant="outline"
                size="sm"
              >
                Review Requests
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                {pendingGstinCount ?? 0} Pending
              </Badge>
              <CardTitle className="mt-3 text-base">
                Business GSTIN Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Review mandatory business GSTIN verification submissions.</p>
              <LinkButton
                href="/admin/verifications"
                variant="outline"
                size="sm"
              >
                Review GSTINs
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="forest" className="w-fit">
                {userCount ?? 0} Users
              </Badge>
              <CardTitle className="mt-3 text-base">User Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>
                {creatorCount ?? 0} creator profiles · {businessCount ?? 0}{" "}
                business profiles.
              </p>
              <LinkButton href="/admin/users" variant="outline" size="sm">
                Manage Users
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="forest" className="w-fit">
                {campaignCount ?? 0} Campaigns ({activeCampaignCount ?? 0} Live)
              </Badge>
              <CardTitle className="mt-3 text-base">
                Campaign Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>
                {pendingApplicationCount ?? 0} pending applications ·{" "}
                {approvedCreatorCount ?? 0} verified creators ·{" "}
                {approvedBusinessCount ?? 0} verified businesses.
              </p>
              <LinkButton href="/admin/campaigns" variant="outline" size="sm">
                Monitor Campaigns
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge
                variant={(pendingPayoutCount ?? 0) > 0 ? "warning" : "forest"}
                className="w-fit"
              >
                {paidOrderCount ?? 0} Paid · {pendingPayoutCount ?? 0} Payouts
              </Badge>
              <CardTitle className="mt-3 text-base">
                Payments &amp; Commissions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Configure commission rates, verify orders, and settle creator payouts.</p>
              <LinkButton href="/admin/payments" size="sm">
                Open Payments
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge
                variant={(openReportCount ?? 0) > 0 ? "error" : "success"}
                className="w-fit"
              >
                {openReportCount ?? 0} Open Reports
              </Badge>
              <CardTitle className="mt-3 text-base">
                Settings, Reports &amp; Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Categories, platform settings, reports, and audit logs.</p>
              <LinkButton href="/admin/settings" variant="outline" size="sm">
                Open Settings &amp; Audit
              </LinkButton>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              External Integrations &amp; System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-lg border border-border p-3">
              <div className="font-semibold text-ink-primary">
                Supabase PostgreSQL &amp; Auth
              </div>
              <div className="mt-1 text-status-success">Connected</div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="font-semibold text-ink-primary">
                Identity, Liveness &amp; GSTIN Providers
              </div>
              <div className="mt-1 text-status-warning">
                Demo Mode (No live provider keys configured)
              </div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="font-semibold text-ink-primary">
                Social Data Sync
              </div>
              <div className="mt-1 text-ink-secondary">
                {socialStatus.providerName} (
                {socialStatus.isConfigured ? "Configured" : "Manual / Media Kit"}
                )
              </div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="font-semibold text-ink-primary">
                AI Service Layer
              </div>
              <div className="mt-1 text-ink-secondary">
                {aiStatus.provider} ({aiStatus.model})
              </div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="font-semibold text-ink-primary">
                Payment Gateway (Razorpay)
              </div>
              <div className="mt-1 text-ink-secondary">
                {paymentStatus.provider} (
                {paymentStatus.isConfigured
                  ? paymentStatus.isTestMode
                    ? "Test Mode"
                    : "Live Mode"
                  : "Credentials Missing"}
                )
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
