import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  CreatorOnboardingWizard,
  type OnboardingInitialData,
} from "@/components/creator/onboarding-wizard";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import type { VerificationStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Creator Onboarding & Verification",
  description:
    "Guided SoloNova creator onboarding with separate identity and face/liveness verification workflows.",
};

export default async function CreatorOnboardingPage() {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();

  const [
    { data: categories },
    { data: creatorProfile },
    { data: instagramAccount },
    { data: identityRow },
    { data: livenessRow },
    { data: portfolioRows },
  ] = await Promise.all([
    supabase
      .from("creator_categories")
      .select("slug, name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("creator_profiles")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("creator_social_accounts")
      .select("username, profile_url, connection_status, metrics_connected")
      .eq("user_id", profile.id)
      .eq("platform", "instagram")
      .maybeSingle(),
    supabase
      .from("identity_verifications")
      .select(
        "status, is_demo, provider_name, provider_reference_id, date_of_birth, failure_reason, review_notes, submitted_at",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("liveness_verifications")
      .select(
        "status, is_demo, provider_name, provider_reference_id, failure_reason, review_notes, submitted_at",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("creator_portfolios")
      .select("id, title, item_type, url, brand_name, description")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const initialData: OnboardingInitialData = {
    user: {
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      city: profile.city,
      state: profile.state,
      country: profile.country,
      preferredLanguage: profile.preferredLanguage,
    },
    profile: {
      displayName: creatorProfile?.display_name ?? "",
      bio: creatorProfile?.bio ?? "",
      primaryCategory: creatorProfile?.primary_category ?? "",
      mainNiche: creatorProfile?.main_niche ?? "",
      primaryPlatforms: Array.isArray(creatorProfile?.primary_platforms)
        ? creatorProfile.primary_platforms
        : ["Instagram"],
      contentLanguage: creatorProfile?.content_language ?? profile.preferredLanguage,
      primaryAudienceLocation: creatorProfile?.primary_audience_location ?? "",
      mediaKitUrl: creatorProfile?.media_kit_url ?? "",
      previousCollaborationsSummary:
        creatorProfile?.previous_collaborations_summary ?? "",
      onboardingStep: creatorProfile?.onboarding_step ?? 1,
      onboardingCompleted: creatorProfile?.onboarding_completed ?? false,
    },
    instagram: {
      username: instagramAccount?.username ?? "",
      profileUrl: instagramAccount?.profile_url ?? "",
      connectionStatus: instagramAccount?.connection_status ?? "not_submitted",
      metricsConnected: Boolean(instagramAccount?.metrics_connected),
    },
    identity: {
      status: (identityRow?.status as VerificationStatus) ?? "not_started",
      isDemo: identityRow?.is_demo ?? true,
      providerName: identityRow?.provider_name ?? "demo_identity",
      providerReferenceId: identityRow?.provider_reference_id ?? null,
      dateOfBirth: identityRow?.date_of_birth ?? "",
      failureReason: identityRow?.failure_reason ?? null,
      reviewNotes: identityRow?.review_notes ?? null,
      submittedAt: identityRow?.submitted_at ?? null,
    },
    liveness: {
      status: (livenessRow?.status as VerificationStatus) ?? "not_started",
      isDemo: livenessRow?.is_demo ?? true,
      providerName: livenessRow?.provider_name ?? "demo_liveness",
      providerReferenceId: livenessRow?.provider_reference_id ?? null,
      failureReason: livenessRow?.failure_reason ?? null,
      reviewNotes: livenessRow?.review_notes ?? null,
      submittedAt: livenessRow?.submitted_at ?? null,
    },
    portfolio: portfolioRows ?? [],
    categories:
      categories && categories.length > 0
        ? categories
        : [
            { slug: "lifestyle", name: "Lifestyle" },
            { slug: "fashion-style", name: "Fashion & Style" },
            { slug: "food-dining", name: "Food & Dining" },
            { slug: "tech-gadgets", name: "Tech & Gadgets" },
          ],
  };

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Creator Onboarding"
      subtitle="Complete your profile, social details, and verification steps."
      navItems={[
        { label: "Dashboard", href: "/creator" },
        { label: "Onboarding & Verification", href: "/creator/onboarding" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <CreatorOnboardingWizard initialData={initialData} />
    </AppShell>
  );
}
