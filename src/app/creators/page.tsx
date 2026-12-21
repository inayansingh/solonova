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

export const metadata: Metadata = {
  title: "Discover Creators",
  description:
    "Browse verified and onboarded SoloNova creators with source-attributed metrics.",
};

export default async function CreatorsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const viewer = await requireAuthenticatedProfile();
  const { q = "", category = "" } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("creator_profiles")
    .select(
      "user_id, display_name, primary_category, main_niche, city, state, primary_platforms, bio",
    )
    .eq("onboarding_completed", true)
    .eq("profile_visibility", "public")
    .order("updated_at", { ascending: false })
    .limit(36);

  if (category) {
    query = query.eq("primary_category", category);
  }
  if (q.trim()) {
    query = query.or(
      `display_name.ilike.%${q.trim()}%,main_niche.ilike.%${q.trim()}%,city.ilike.%${q.trim()}%`,
    );
  }

  const [{ data: creators }, { data: categories }] = await Promise.all([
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
          { label: "Discover Creators", href: "/creators" },
          { label: "Onboarding & GSTIN", href: "/business/onboarding" },
        ]
      : viewer.role === "creator"
        ? [
            { label: "Dashboard", href: "/creator" },
            { label: "Social & Intelligence", href: "/creator/intelligence" },
            { label: "Discover Creators", href: "/creators" },
          ]
        : [
            { label: "Admin Overview", href: "/admin" },
            { label: "Discover Creators", href: "/creators" },
          ];

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="Creator Directory"
      subtitle="Explore onboarded creators with transparent, source-attributed intelligence."
      navItems={navItems}
    >
      <div className="max-w-5xl space-y-6">
        <form className="flex flex-wrap gap-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by name, niche, or city..."
            className="h-10 flex-1 rounded-lg border border-border bg-white px-3.5 text-sm text-ink-primary focus:border-forest focus:outline-none"
          />
          <select
            name="category"
            defaultValue={category}
            className="h-10 rounded-lg border border-border bg-white px-3 text-sm text-ink-primary focus:border-forest focus:outline-none"
          >
            <option value="">All Categories</option>
            {(categories ?? []).map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-10 rounded-lg bg-forest px-5 text-sm font-medium text-white hover:bg-forest-deep"
          >
            Filter
          </button>
        </form>

        {!creators || creators.length === 0 ? (
          <EmptyState
            title="No public creator profiles match your filter"
            description="Creators appear here once they complete onboarding and set their profile visibility to Public."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((c) => (
              <Card key={c.user_id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="forest">
                      {c.primary_category || "Creator"}
                    </Badge>
                    {c.city ? (
                      <Badge variant="neutral">{c.city}</Badge>
                    ) : null}
                  </div>
                  <CardTitle className="mt-2 text-base">
                    {c.display_name || "Creator"}
                  </CardTitle>
                  <p className="text-xs text-ink-muted">{c.main_niche}</p>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <p className="line-clamp-3 text-sm text-ink-secondary">
                    {c.bio || "No biography provided."}
                  </p>
                  <LinkButton
                    href={`/creators/${c.user_id}`}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    View Intelligence Profile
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
