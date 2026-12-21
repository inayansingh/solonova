import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/auth/app-shell";
import {
  BusinessCampaignStatusControls,
  BusinessProposalReviewList,
  CreatorApplicationForm,
  type ProposalReviewItem,
} from "@/components/campaigns/campaign-detail-actions";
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
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { evaluateCreatorCampaignMatch } from "@/services/matching/creator-matching";
import { formatInr } from "@/services/pricing/pricing-engine";

export const metadata: Metadata = {
  title: "Campaign Brief",
  description: "SoloNova campaign brief, creator matching, and proposals.",
};

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: camp } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!camp) {
    notFound();
  }

  const isOwner =
    viewer.id === camp.business_user_id || viewer.role === "admin";

  if ((camp.status === "draft" || camp.status === "archived") && !isOwner) {
    notFound();
  }

  // Fetch proposals if owner, or own application if creator
  const [
    { data: applications },
    { data: proposals },
    { data: collaborations },
    { data: creatorProfiles },
  ] = await Promise.all([
    isOwner
      ? supabase
          .from("campaign_applications")
          .select("id, creator_user_id, status")
          .eq("campaign_id", id)
          .order("applied_at", { ascending: false })
      : supabase
          .from("campaign_applications")
          .select("id, creator_user_id, status")
          .eq("campaign_id", id)
          .eq("creator_user_id", viewer.id),
    isOwner
      ? supabase
          .from("creator_proposals")
          .select("*")
          .eq("campaign_id", id)
          .order("created_at", { ascending: false })
      : supabase
          .from("creator_proposals")
          .select("*")
          .eq("campaign_id", id)
          .eq("creator_user_id", viewer.id),
    supabase
      .from("campaign_collaborations")
      .select("id, application_id, creator_user_id")
      .eq("campaign_id", id),
    supabase
      .from("creator_profiles")
      .select(
        "user_id, display_name, primary_category, main_niche, city, state, primary_platforms",
      )
      .eq("onboarding_completed", true)
      .limit(25),
  ]);

  const nameMap = new Map<string, string>();
  for (const cp of creatorProfiles ?? []) {
    nameMap.set(cp.user_id, cp.display_name || `Creator ${cp.user_id.slice(0, 8)}`);
  }

  const collabByAppId = new Map<string, string>();
  for (const col of collaborations ?? []) {
    collabByAppId.set(col.application_id, col.id);
  }

  const proposalItems: ProposalReviewItem[] = (applications ?? []).map((app) => {
    const prop = (proposals ?? []).find((p) => p.application_id === app.id);
    return {
      applicationId: app.id,
      campaignId: id,
      creatorUserId: app.creator_user_id,
      creatorName:
        nameMap.get(app.creator_user_id) ??
        `Creator ${app.creator_user_id.slice(0, 8)}`,
      status: app.status,
      bidAmount: prop?.bid_amount ?? 0,
      estimatedTimelineDays: prop?.estimated_timeline_days ?? 7,
      proposedDeliverables:
        prop?.proposed_deliverables ?? camp.deliverable_type,
      pitchSummary: prop?.pitch_summary ?? "",
      suggestedApproach: prop?.suggested_approach ?? "",
      businessFeedback: prop?.business_feedback ?? null,
      collaborationId: collabByAppId.get(app.id) ?? null,
    };
  });

  // Explainable creator recommendations for business owners
  const recommendations = isOwner
    ? (creatorProfiles ?? [])
        .map((cp) =>
          evaluateCreatorCampaignMatch(
            {
              userId: cp.user_id,
              displayName: cp.display_name || "Creator",
              primaryCategory: cp.primary_category || "",
              mainNiche: cp.main_niche || "",
              city: cp.city || "",
              state: cp.state || "",
              primaryPlatforms: cp.primary_platforms ?? ["Instagram"],
              dataCompletenessScore: 50,
              engagementRate: null,
              isVerifiedCreator: false,
            },
            {
              preferredCategory: camp.preferred_category || "",
              preferredNiche: camp.preferred_niche || "",
              preferredLocation: camp.preferred_location || "",
              requiredPlatform: camp.required_platform || "instagram",
              budgetMax: camp.budget_max ?? 0,
            },
          ),
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
    : [];

  const ownApplication =
    viewer.role === "creator" ? (applications ?? [])[0] : null;
  const ownCollabId = ownApplication
    ? collabByAppId.get(ownApplication.id)
    : null;

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title={camp.title}
      subtitle={`${camp.brand_name} · ${camp.objective}`}
      navItems={[
        {
          label: "Dashboard",
          href:
            viewer.role === "business"
              ? "/business"
              : viewer.role === "creator"
                ? "/creator"
                : "/admin",
        },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Pricing Estimator", href: "/pricing" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                <Badge variant="champagne">
                  {camp.deliverable_type.replace(/_/g, " ")}
                </Badge>
              </div>
              {isOwner ? (
                <BusinessCampaignStatusControls
                  campaignId={camp.id}
                  status={camp.status}
                />
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed text-ink-primary">
              {camp.description}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-ink-muted">Budget / Creator</div>
                <div className="mt-1 font-semibold text-ink-primary">
                  {formatInr(camp.budget_min)} – {formatInr(camp.budget_max)}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-ink-muted">Target Audience</div>
                <div className="mt-1 text-sm font-medium text-ink-primary">
                  {camp.target_audience || "Open"}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-ink-muted">
                  Preferred Category / Niche
                </div>
                <div className="mt-1 text-sm font-medium text-ink-primary">
                  {camp.preferred_category || "Any"}{" "}
                  {camp.preferred_niche ? `· ${camp.preferred_niche}` : ""}
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="text-xs text-ink-muted">
                  Usage &amp; Exclusivity
                </div>
                <div className="mt-1 text-sm font-medium text-ink-primary">
                  {camp.usage_rights.replace(/_/g, " ")} ·{" "}
                  {camp.exclusivity === "none"
                    ? "No exclusivity"
                    : `${camp.exclusivity.replace(/_/g, " ")} excl.`}
                </div>
              </div>
            </div>
            {camp.additional_instructions ? (
              <div className="rounded-lg bg-surface-secondary p-3 text-sm text-ink-secondary">
                <strong>Additional Instructions:</strong>{" "}
                {camp.additional_instructions}
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Creator Application / Status */}
        {viewer.role === "creator" ? (
          ownApplication ? (
            <Alert
              variant={
                ownApplication.status === "accepted"
                  ? "success"
                  : ownApplication.status === "rejected"
                    ? "error"
                    : "info"
              }
              title={`Application Status: ${ownApplication.status.replace(/_/g, " ").toUpperCase()}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  Your proposal has been submitted for this campaign.
                </span>
                {ownCollabId ? (
                  <LinkButton href={`/collaborations/${ownCollabId}`} size="sm">
                    Open Collaboration Workspace
                  </LinkButton>
                ) : null}
              </div>
            </Alert>
          ) : camp.status === "published" ? (
            <div className="space-y-4">
              <div className="flex justify-end">
                <LinkButton
                  href={`/pricing?creator=${viewer.id}`}
                  variant="outline"
                  size="sm"
                >
                  Check Indicative Pricing Before Bidding
                </LinkButton>
              </div>
              <CreatorApplicationForm
                campaignId={camp.id}
                defaultDeliverables={`1× ${camp.deliverable_type.replace(/_/g, " ")}`}
                defaultBid={camp.budget_min || 10000}
              />
            </div>
          ) : null
        ) : null}

        {/* Business Owner: Proposals & Matched Creators */}
        {isOwner ? (
          <>
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-ink-primary">
                Creator Proposals ({proposalItems.length})
              </h2>
              {proposalItems.length === 0 ? (
                <EmptyState
                  title="No proposals received yet"
                  description="Once creators apply to your published campaign, their proposals and bids will appear here."
                />
              ) : (
                <BusinessProposalReviewList items={proposalItems} />
              )}
            </div>

            {recommendations.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Recommended Creator Matches (Explainable)</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.creatorUserId}
                      className="rounded-lg border border-border p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink-primary">
                          {rec.displayName}
                        </span>
                        <Badge
                          variant={
                            rec.fitLabel === "Strong Fit"
                              ? "success"
                              : rec.fitLabel === "Good Fit"
                                ? "forest"
                                : "neutral"
                          }
                        >
                          {rec.fitLabel} ({rec.score}%)
                        </Badge>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-ink-secondary">
                        {rec.reasons.map((r) => (
                          <li key={r.criterion}>
                            • <strong>{r.criterion}:</strong> {r.detail}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3">
                        <LinkButton
                          href={`/creators/${rec.creatorUserId}`}
                          variant="outline"
                          size="sm"
                        >
                          View Creator Profile
                        </LinkButton>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
