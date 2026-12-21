import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/auth/app-shell";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  LinkButton,
} from "@/components/ui";
import { VerificationBadges } from "@/components/verification/verification-badges";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { DATA_SOURCE_LABELS, type SocialDataSource } from "@/services/social";
import type { CreatorVerificationBadgeState } from "@/services/verification";
import type { RiskIndicator } from "@/services/intelligence/creator-intelligence";

export const metadata: Metadata = {
  title: "Creator Profile",
  description:
    "SoloNova creator profile with verification badges, source-attributed metrics, portfolio, and intelligence summary.",
};

export default async function CreatorPublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: cp } = await supabase
    .from("creator_profiles")
    .select("*")
    .eq("user_id", id)
    .maybeSingle();

  if (!cp) {
    notFound();
  }

  const [
    { data: badgeRow },
    { data: accounts },
    { data: metrics },
    { data: intelligence },
    { data: portfolio },
    { data: collaborations },
  ] = await Promise.all([
    supabase
      .rpc("get_creator_verification_badges", { target_user_id: id })
      .maybeSingle(),
    supabase
      .from("creator_social_accounts")
      .select("id, platform, username, profile_url, metrics_connected")
      .eq("user_id", id),
    supabase
      .from("creator_social_metrics")
      .select("*")
      .eq("user_id", id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("creator_intelligence_summaries")
      .select("*")
      .eq("user_id", id)
      .maybeSingle(),
    supabase
      .from("creator_portfolios")
      .select("id, title, item_type, url, brand_name, description")
      .eq("user_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("creator_collaborations")
      .select(
        "id, brand_name, campaign_title, deliverable_type, collaboration_year, outcome_summary, proof_url",
      )
      .eq("user_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const typedBadgeRow = badgeRow as {
    identity_verified?: boolean;
    liveness_verified?: boolean;
    instagram_connected?: boolean;
    metrics_connected?: boolean;
    solonova_creator_verified?: boolean;
    is_demo_verification?: boolean;
  } | null;

  const badges: CreatorVerificationBadgeState = typedBadgeRow
    ? {
        identityVerified: Boolean(typedBadgeRow.identity_verified),
        livenessVerified: Boolean(typedBadgeRow.liveness_verified),
        instagramConnected: Boolean(typedBadgeRow.instagram_connected),
        metricsConnected: Boolean(typedBadgeRow.metrics_connected),
        solonovaCreatorVerified: Boolean(
          typedBadgeRow.solonova_creator_verified,
        ),
        isDemoVerification: Boolean(typedBadgeRow.is_demo_verification),
      }
    : {
        identityVerified: false,
        livenessVerified: false,
        instagramConnected: false,
        metricsConnected: false,
        solonovaCreatorVerified: false,
        isDemoVerification: true,
      };

  const sourceMeta =
    DATA_SOURCE_LABELS[
      (metrics?.data_source as SocialDataSource) || "creator_submitted"
    ];
  const riskIndicators =
    (intelligence?.risk_indicators as RiskIndicator[] | null) ?? [];

  const navItems =
    viewer.role === "creator"
      ? [
          { label: "Dashboard", href: "/creator" },
          { label: "Social & Intelligence", href: "/creator/intelligence" },
          { label: "Creator Directory", href: "/creators" },
        ]
      : viewer.role === "business"
        ? [
            { label: "Dashboard", href: "/business" },
            { label: "Discover Creators", href: "/creators" },
            { label: "Onboarding & GSTIN", href: "/business/onboarding" },
          ]
        : [
            { label: "Admin Overview", href: "/admin" },
            { label: "Discover Creators", href: "/creators" },
          ];

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title={cp.display_name || "Creator Profile"}
      subtitle={`${cp.primary_category || "Creator"} · ${cp.main_niche || "General"} · ${[cp.city, cp.state].filter(Boolean).join(", ") || cp.country}`}
      navItems={navItems}
    >
      <div className="max-w-5xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <CardTitle>{cp.display_name || "Unnamed Creator"}</CardTitle>
                <p className="mt-1 text-sm text-ink-secondary">
                  {cp.primary_category} · {cp.main_niche} · Content Language:{" "}
                  {cp.content_language}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <LinkButton
                  href={`/pricing?creator=${id}`}
                  variant="outline"
                  size="sm"
                >
                  Estimate Pricing
                </LinkButton>
                {viewer.id === id ? (
                  <LinkButton href="/creator/intelligence" size="sm">
                    Edit Metrics &amp; Socials
                  </LinkButton>
                ) : null}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-ink-primary">
              {cp.bio || "Creator bio has not been added yet."}
            </p>
            <div className="flex flex-wrap gap-2">
              {(cp.primary_platforms ?? []).map((p: string) => (
                <Badge key={p} variant="forest">
                  {p}
                </Badge>
              ))}
              {cp.primary_audience_location ? (
                <Badge variant="neutral">
                  Audience: {cp.primary_audience_location}
                </Badge>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <VerificationBadges badges={badges} />

        {/* Source-Attributed Metrics & Intelligence */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Social Metrics &amp; Intelligence</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={sourceMeta.badgeVariant}>
                  {sourceMeta.label}
                </Badge>
                {intelligence ? (
                  <Badge
                    variant={
                      intelligence.confidence_level === "high"
                        ? "success"
                        : intelligence.confidence_level === "medium"
                          ? "forest"
                          : "warning"
                    }
                  >
                    {intelligence.confidence_level.toUpperCase()} Confidence ·{" "}
                    {intelligence.data_completeness_score}% Complete
                  </Badge>
                ) : null}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {metrics ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-ink-muted">Followers</div>
                    <div className="mt-1 text-lg font-semibold text-ink-primary">
                      {metrics.followers_count !== null
                        ? metrics.followers_count.toLocaleString("en-IN")
                        : "Not provided"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-ink-muted">Avg Reel Views</div>
                    <div className="mt-1 text-lg font-semibold text-ink-primary">
                      {metrics.avg_reel_views !== null
                        ? metrics.avg_reel_views.toLocaleString("en-IN")
                        : "Not provided"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-ink-muted">
                      Avg Story Views
                    </div>
                    <div className="mt-1 text-lg font-semibold text-ink-primary">
                      {metrics.avg_story_views !== null
                        ? metrics.avg_story_views.toLocaleString("en-IN")
                        : "Not provided"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <div className="text-xs text-ink-muted">
                      Engagement Rate
                    </div>
                    <div className="mt-1 text-lg font-semibold text-ink-primary">
                      {metrics.engagement_rate !== null
                        ? `${metrics.engagement_rate}%`
                        : "Not provided"}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-ink-muted">
                  Last updated:{" "}
                  {new Date(metrics.recorded_at).toLocaleString("en-IN")} ·
                  Source: {metrics.source_label}
                </div>
              </>
            ) : (
              <EmptyState
                title="No social metrics submitted yet"
                description="SoloNova never fabricates follower or engagement metrics. Data will appear once the creator submits insights or connects an authorised API."
              />
            )}

            {intelligence?.performance_summary ? (
              <p className="rounded-lg bg-surface-secondary p-3.5 text-sm text-ink-primary">
                {intelligence.performance_summary}
              </p>
            ) : null}

            {riskIndicators.map((sig) => (
              <Alert
                key={sig.code}
                variant={sig.severity === "caution" ? "warning" : "info"}
                title={sig.title}
              >
                {sig.explanation}
              </Alert>
            ))}
          </CardContent>
        </Card>

        {/* Social Accounts */}
        <Card>
          <CardHeader>
            <CardTitle>Linked Social Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            {accounts && accounts.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {accounts.map((acc) => (
                  <a
                    key={acc.id}
                    href={acc.profile_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-border p-3.5 hover:bg-surface-hover"
                  >
                    <div>
                      <div className="text-xs font-semibold uppercase text-ink-muted">
                        {acc.platform}
                      </div>
                      <div className="text-sm font-medium text-ink-primary">
                        @{acc.username}
                      </div>
                    </div>
                    <Badge
                      variant={acc.metrics_connected ? "success" : "neutral"}
                    >
                      {acc.metrics_connected ? "Metrics Added" : "Linked"}
                    </Badge>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-secondary">
                No social accounts linked yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Portfolio & Collaborations */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {portfolio && portfolio.length > 0 ? (
                portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ink-primary">
                        {item.title}
                      </span>
                      <Badge variant="neutral">{item.item_type}</Badge>
                    </div>
                    {item.brand_name ? (
                      <div className="mt-0.5 text-xs text-ink-muted">
                        Brand: {item.brand_name}
                      </div>
                    ) : null}
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-block text-xs font-medium text-forest hover:underline"
                    >
                      View Work →
                    </a>
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-secondary">
                  No portfolio items added yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Previous Brand Collaborations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {collaborations && collaborations.length > 0 ? (
                collaborations.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ink-primary">
                        {c.brand_name} — {c.campaign_title}
                      </span>
                      <Badge variant="champagne">{c.deliverable_type}</Badge>
                    </div>
                    {c.outcome_summary ? (
                      <p className="mt-1 text-xs text-ink-secondary">
                        {c.outcome_summary}
                      </p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-secondary">
                  No past collaborations listed yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
