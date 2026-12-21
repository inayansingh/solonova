import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  PricingEstimator,
  type CreatorOption,
  type SavedEstimateRow,
} from "@/components/pricing/pricing-estimator";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Creator Pricing Intelligence",
  description:
    "Transparent multi-factor creator pricing estimator across all 13 deliverable formats.",
};

export default async function PricingIntelligenceWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ creator?: string }>;
}) {
  const viewer = await requireAuthenticatedProfile();
  const { creator } = await searchParams;
  const supabase = await createClient();

  const [{ data: creatorRows }, { data: recentEstimates }] = await Promise.all([
    supabase
      .from("creator_profiles")
      .select("user_id, display_name, primary_category")
      .order("updated_at", { ascending: false })
      .limit(50),
    supabase
      .from("creator_pricing_estimates")
      .select(
        "id, creator_user_id, deliverable_type, indicative_min, indicative_max, suggested_bid, package_estimate, confidence_level, model_version_code, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const creators: CreatorOption[] = (creatorRows ?? []).map((c) => ({
    userId: c.user_id,
    displayName: c.display_name || `Creator ${c.user_id.slice(0, 8)}`,
    category: c.primary_category || "Creator",
  }));

  const defaultCreatorId =
    creator ||
    (viewer.role === "creator" ? viewer.id : creators[0]?.userId || "");

  const navItems =
    viewer.role === "creator"
      ? [
          { label: "Dashboard", href: "/creator" },
          { label: "Social & Intelligence", href: "/creator/intelligence" },
          { label: "Pricing Estimator", href: "/pricing" },
          { label: "Discover Creators", href: "/creators" },
        ]
      : viewer.role === "business"
        ? [
            { label: "Dashboard", href: "/business" },
            { label: "Discover Creators", href: "/creators" },
            { label: "Pricing Estimator", href: "/pricing" },
            { label: "Onboarding & GSTIN", href: "/business/onboarding" },
          ]
        : [
            { label: "Admin Overview", href: "/admin" },
            { label: "Pricing Estimator", href: "/pricing" },
            { label: "Discover Creators", href: "/creators" },
          ];

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="Creator Pricing Intelligence"
      subtitle="Transparent multi-factor commercial estimates across 13 deliverable formats."
      navItems={navItems}
    >
      <PricingEstimator
        creators={creators}
        defaultCreatorId={defaultCreatorId}
        recentEstimates={(recentEstimates ?? []) as SavedEstimateRow[]}
      />
    </AppShell>
  );
}
