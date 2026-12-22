import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import { VerificationBadges } from "@/components/verification/verification-badges";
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
import { VERIFICATION_STATUS_META } from "@/services/verification/types";
import type { VerificationStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Creator Dashboard",
  description: "SoloNova creator workspace.",
};

export default async function CreatorDashboardPage() {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();

  const [
    { data: creatorProfile },
    { data: instagramAccount },
    { data: identityRow },
    { data: livenessRow },
  ] = await Promise.all([
    supabase
      .from("creator_profiles")
      .select(
        "display_name, primary_category, main_niche, onboarding_step, onboarding_completed",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("creator_social_accounts")
      .select("username, metrics_connected")
      .eq("user_id", profile.id)
      .eq("platform", "instagram")
      .maybeSingle(),
    supabase
      .from("identity_verifications")
      .select("status, is_demo")
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("liveness_verifications")
      .select("status, is_demo")
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);

  const identityStatus =
    (identityRow?.status as VerificationStatus) ?? "not_started";
  const livenessStatus =
    (livenessRow?.status as VerificationStatus) ?? "not_started";
  const identityMeta = VERIFICATION_STATUS_META[identityStatus];
  const livenessMeta = VERIFICATION_STATUS_META[livenessStatus];

  const onboardingCompleted = Boolean(creatorProfile?.onboarding_completed);
  const step = creatorProfile?.onboarding_step ?? 1;
  const completionPct = onboardingCompleted
    ? 100
    : Math.round(((step - 1) / 7) * 100);

  const badgeState = {
    identityVerified: identityStatus === "verified",
    livenessVerified: livenessStatus === "verified",
    instagramConnected: Boolean(instagramAccount?.username),
    metricsConnected: Boolean(instagramAccount?.metrics_connected),
    solonovaCreatorVerified:
      identityStatus === "verified" &&
      livenessStatus === "verified" &&
      Boolean(instagramAccount?.username),
    isDemoVerification:
      (identityRow?.is_demo ?? true) || (livenessRow?.is_demo ?? true),
  };

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title={`Welcome${creatorProfile?.display_name || profile.fullName ? `, ${creatorProfile?.display_name || profile.fullName}` : ""}`}
      subtitle="SoloNova Creator Workspace"
      navItems={[
        { label: "Dashboard", href: "/creator" },
        { label: "SoloNova Intelligence", href: "/intelligence" },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Earnings & Payouts", href: "/creator/earnings" },
        { label: "Notifications", href: "/notifications" },
        { label: "Onboarding & Verification", href: "/creator/onboarding" },
        { label: "Social & Intelligence", href: "/creator/intelligence" },
        { label: "Pricing Estimator", href: "/pricing" },
        { label: "Public Profile", href: `/creators/${profile.id}` },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        {!onboardingCompleted ? (
          <Alert variant="warning" title="Complete Your Creator Onboarding">
            Your onboarding is at <strong>Step {step} of 7</strong> (
            {completionPct}% saved). Finish your profile, social details, and
            verification requests to prepare for campaign discovery.
            <div className="mt-3">
              <LinkButton href="/creator/onboarding" size="sm">
                Continue Onboarding
              </LinkButton>
            </div>
          </Alert>
        ) : (
          <Alert variant="success" title="Creator Onboarding Completed">
            Your public profile is saved. You can update your details, social
            links, portfolio, or verification status anytime.
          </Alert>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant={identityMeta.variant} className="w-fit">
                {identityMeta.label}
              </Badge>
              <CardTitle className="mt-3 text-base">
                Identity Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Separate provider-independent identity check workflow.</p>
              <LinkButton
                href="/creator/onboarding"
                variant="outline"
                size="sm"
              >
                Manage Step
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant={livenessMeta.variant} className="w-fit">
                {livenessMeta.label}
              </Badge>
              <CardTitle className="mt-3 text-base">
                Face / Liveness Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Separate face and liveness verification workflow.</p>
              <LinkButton
                href="/creator/onboarding"
                variant="outline"
                size="sm"
              >
                Manage Step
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="neutral" className="w-fit">
                {instagramAccount?.username ? "Connected" : "Not Submitted"}
              </Badge>
              <CardTitle className="mt-3 text-base">
                Instagram Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>
                {instagramAccount?.username
                  ? `@${instagramAccount.username} (creator-submitted)`
                  : "Submit your Instagram handle during onboarding."}
              </p>
              <LinkButton
                href="/creator/onboarding"
                variant="outline"
                size="sm"
              >
                Update Profile
              </LinkButton>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Verification Badges</CardTitle>
            <p className="text-sm text-ink-secondary">
              Each badge indicates a specific verified milestone. Identity
              verification never implies genuine followers or engagement.
            </p>
          </CardHeader>
          <CardContent>
            <VerificationBadges badges={badgeState} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
