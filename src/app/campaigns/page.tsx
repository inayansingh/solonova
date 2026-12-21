import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  LinkButton,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { formatInr } from "@/services/pricing/pricing-engine";

export const metadata: Metadata = {
  title: "Campaign Marketplace",
  description:
    "Browse live influencer marketing campaigns and manage drafts on SoloNova.",
};

export default async function CampaignsMarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    platform?: string;
    category?: string;
    location?: string;
  }>;
}) {
  const viewer = await requireAuthenticatedProfile();
  const { q = "", platform = "", category = "", location = "" } =
    await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(40);

  if (viewer.role === "creator") {
    query = query.eq("status", "published");
  } else if (viewer.role === "business") {
    query = query.or(
      `business_user_id.eq.${viewer.id},status.eq.published`,
    );
  }

  if (platform) {
    query = query.eq("required_platform", platform);
  }
  if (category) {
    query = query.eq("preferred_category", category);
  }
  if (location.trim()) {
    query = query.ilike("preferred_location", `%${location.trim()}%`);
  }
  if (q.trim()) {
    query = query.or(
      `title.ilike.%${q.trim()}%,brand_name.ilike.%${q.trim()}%,preferred_niche.ilike.%${q.trim()}%`,
    );
  }

  const [{ data: campaigns }, { data: cats }] = await Promise.all([
    query,
    supabase
      .from("creator_categories")
      .select("name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  const navItems =
    viewer.role === "business"
      ? [
          { label: "Dashboard", href: "/business" },
          { label: "Campaigns", href: "/campaigns" },
          { label: "Create Campaign", href: "/campaigns/new" },
          { label: "Discover Creators", href: "/creators" },
          { label: "Pricing Estimator", href: "/pricing" },
        ]
      : viewer.role === "creator"
        ? [
            { label: "Dashboard", href: "/creator" },
            { label: "Campaigns", href: "/campaigns" },
            { label: "Social & Intelligence", href: "/creator/intelligence" },
            { label: "Pricing Estimator", href: "/pricing" },
          ]
        : [
            { label: "Admin Overview", href: "/admin" },
            { label: "Campaigns", href: "/campaigns" },
            { label: "Discover Creators", href: "/creators" },
          ];

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="Campaign Marketplace"
      subtitle="Discover brand briefs, submit proposals, and manage active campaigns."
      navItems={navItems}
    >
      <div className="max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form className="flex flex-1 flex-wrap gap-2.5">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search campaigns, brands, or niches..."
              className="h-10 min-w-[200px] flex-1 rounded-lg border border-border bg-white px-3.5 text-sm text-ink-primary focus:border-forest focus:outline-none"
            />
            <select
              name="platform"
              defaultValue={platform}
              className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-ink-primary"
            >
              <option value="">All Platforms</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="linkedin">LinkedIn</option>
              <option value="x">X</option>
              <option value="multi_platform">Multi-Platform</option>
            </select>
            <select
              name="category"
              defaultValue={category}
              className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-ink-primary"
            >
              <option value="">All Categories</option>
              {(cats ?? []).map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              name="location"
              defaultValue={location}
              placeholder="Location..."
              className="h-10 w-36 rounded-lg border border-border bg-white px-3 text-sm text-ink-primary"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-forest px-4 text-sm font-medium text-white hover:bg-forest-deep"
            >
              Filter
            </button>
          </form>

          {viewer.role === "business" || viewer.role === "admin" ? (
            <LinkButton href="/campaigns/new" size="md">
              + New Campaign
            </LinkButton>
          ) : null}
        </div>

        {!campaigns || campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns match your filters"
            description={
              viewer.role === "business"
                ? "Create your first campaign brief to start receiving creator proposals."
                : "New published brand campaigns will appear here as businesses launch briefs."
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {campaigns.map((camp) => (
              <Card key={camp.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          camp.status === "published"
                            ? "success"
                            : camp.status === "draft"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {camp.status}
                      </Badge>
                      <Badge variant="forest">
                        {camp.required_platform.replace(/_/g, " ")}
                      </Badge>
                      {camp.preferred_category ? (
                        <Badge variant="neutral">
                          {camp.preferred_category}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  <CardTitle className="mt-2 text-base">{camp.title}</CardTitle>
                  <p className="text-xs text-ink-muted">
                    {camp.brand_name} · {camp.objective}
                    {camp.preferred_location
                      ? ` · ${camp.preferred_location}`
                      : ""}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <p className="line-clamp-3 text-sm text-ink-secondary">
                    {camp.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <span className="font-semibold text-ink-primary">
                      Budget: {formatInr(camp.budget_min)} –{" "}
                      {formatInr(camp.budget_max)}
                    </span>
                    <span className="text-ink-muted">
                      {camp.deliverable_type.replace(/_/g, " ")}
                    </span>
                  </div>
                  <LinkButton
                    href={`/campaigns/${camp.id}`}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    {viewer.id === camp.business_user_id
                      ? "Manage Brief & Proposals"
                      : "View Brief & Apply"}
                  </LinkButton>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
