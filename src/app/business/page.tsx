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
import { maskGstin } from "@/lib/validation/business";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { GSTIN_STATUS_META } from "@/services/verification/types";
import type { GstinStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Business Dashboard",
  description: "SoloNova business workspace.",
};

export default async function BusinessDashboardPage() {
  const profile = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const [{ data: bp }, { data: gstin }] = await Promise.all([
    supabase
      .from("business_profiles")
      .select(
        "brand_name, industry, city, state, onboarding_step, onboarding_completed",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("business_verifications")
      .select("gstin, legal_business_name, status, is_demo, review_notes")
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);

  const gstinStatus: GstinStatus =
    (gstin?.status as GstinStatus | undefined) ?? "not_submitted";
  const statusMeta = GSTIN_STATUS_META[gstinStatus];
  const isDemo = gstin?.is_demo ?? true;
  const onboardingCompleted = Boolean(bp?.onboarding_completed);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title={`Welcome${bp?.brand_name ? `, ${bp.brand_name}` : profile.fullName ? `, ${profile.fullName}` : ""}`}
      subtitle="SoloNova Business Workspace"
      navItems={[
        { label: "Dashboard", href: "/business" },
        { label: "SoloNova Intelligence", href: "/intelligence" },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Payments & Invoices", href: "/business/payments" },
        { label: "Notifications", href: "/notifications" },
        { label: "Discover Creators", href: "/creators" },
        { label: "Pricing Estimator", href: "/pricing" },
        { label: "Onboarding & GSTIN", href: "/business/onboarding" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        {!onboardingCompleted ? (
          <Alert variant="warning" title="Complete Business Onboarding & GSTIN">
            Mandatory GSTIN submission and business onboarding must be completed
            before launching campaigns on SoloNova.
          </Alert>
        ) : gstinStatus !== "verified" ? (
          <Alert variant="info" title="GSTIN Verification In Progress">
            Your business onboarding is complete and your GSTIN status is{" "}
            <strong>{statusMeta.label}</strong>
            {isDemo ? " (Demo Mode — awaiting admin review)" : ""}.
          </Alert>
        ) : (
          <Alert variant="success" title="Business Verified">
            Your business profile and GSTIN verification are active. You can
            create campaigns, discover creators, and manage collaborations.
          </Alert>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                {gstin && isDemo ? (
                  <Badge variant="champagne">Demo</Badge>
                ) : null}
              </div>
              <CardTitle className="mt-3 text-base">
                GSTIN Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>{statusMeta.description}</p>
              {gstin?.gstin ? (
                <p className="font-mono text-xs text-ink-primary">
                  {maskGstin(gstin.gstin)} · {gstin.legal_business_name}
                </p>
              ) : null}
              <LinkButton href="/business/onboarding" size="sm">
                {gstinStatus === "not_submitted"
                  ? "Submit GSTIN"
                  : "View / Update GSTIN"}
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge
                variant={onboardingCompleted ? "success" : "warning"}
                className="w-fit"
              >
                {onboardingCompleted
                  ? "Completed"
                  : `Step ${bp?.onboarding_step ?? 1} of 4`}
              </Badge>
              <CardTitle className="mt-3 text-base">
                Business Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>
                {bp?.brand_name
                  ? `${bp.brand_name} (${bp.industry || "Industry pending"})`
                  : "Set up your brand details and authorised contact."}
              </p>
              <LinkButton
                href="/business/onboarding"
                variant="outline"
                size="sm"
              >
                {onboardingCompleted ? "Edit Onboarding" : "Continue Onboarding"}
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="forest" className="w-fit">
                Marketplace
              </Badge>
              <CardTitle className="mt-3 text-base">Campaigns</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>
                Create campaign briefs, discover creators, and review submitted
                proposals in one workspace.
              </p>
              <div className="flex flex-wrap gap-2">
                <LinkButton href="/campaigns/new" size="sm">
                  New Campaign
                </LinkButton>
                <LinkButton href="/campaigns" variant="outline" size="sm">
                  View Campaigns
                </LinkButton>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
