import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import { CampaignCreationForm } from "@/components/campaigns/campaign-form";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Create Campaign",
  description: "Publish a new influencer campaign brief on SoloNova.",
};

export default async function NewCampaignPage() {
  const business = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const [{ data: bp }, { data: cats }] = await Promise.all([
    supabase
      .from("business_profiles")
      .select("brand_name, industry")
      .eq("user_id", business.id)
      .maybeSingle(),
    supabase
      .from("creator_categories")
      .select("name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <AppShell
      role={business.role}
      email={business.email}
      title="Create New Campaign"
      subtitle="Draft or publish a structured influencer brief to the SoloNova Marketplace."
      navItems={[
        { label: "Dashboard", href: "/business" },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Discover Creators", href: "/creators" },
        { label: "Pricing Estimator", href: "/pricing" },
      ]}
    >
      <CampaignCreationForm
        defaultBrandName={bp?.brand_name ?? ""}
        defaultIndustry={bp?.industry ?? ""}
        categories={(cats ?? []).map((c) => c.name)}
      />
    </AppShell>
  );
}
