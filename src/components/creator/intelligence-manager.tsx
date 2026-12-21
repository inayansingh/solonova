"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addCollaborationAction,
  deleteCollaborationAction,
  saveSocialMetricsAction,
  upsertSocialAccountAction,
} from "@/app/actions/creator-intelligence";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Field,
  Input,
  LinkButton,
  Select,
  Textarea,
} from "@/components/ui";
import {
  DATA_SOURCE_LABELS,
  type SocialDataProviderStatus,
  type SocialDataSource,
} from "@/services/social";
import type { RiskIndicator } from "@/services/intelligence/creator-intelligence";

export interface SocialAccountRow {
  id: string;
  platform: string;
  username: string;
  profile_url: string;
  connection_status: string;
  data_source: string;
  metrics_connected: boolean;
  last_synced_at: string | null;
}

export interface SocialMetricsRow {
  platform: string;
  data_source: string;
  source_label: string;
  followers_count: number | null;
  avg_reel_views: number | null;
  avg_story_views: number | null;
  avg_post_reach: number | null;
  avg_likes: number | null;
  avg_comments: number | null;
  avg_shares: number | null;
  avg_saves: number | null;
  engagement_rate: number | null;
  posts_per_week: number | null;
  top_audience_locations: string[];
  audience_age_summary: string | null;
  audience_gender_summary: string | null;
  evidence_url: string | null;
  recorded_at: string;
}

export interface IntelligenceSummaryRow {
  performance_summary: string;
  engagement_tier: string;
  content_consistency_label: string;
  data_completeness_score: number;
  confidence_level: "low" | "medium" | "high";
  primary_data_source: string;
  risk_indicators: RiskIndicator[];
  methodology_notes: string;
  calculated_at: string;
}

export interface CollaborationRow {
  id: string;
  brand_name: string;
  campaign_title: string;
  deliverable_type: string;
  collaboration_year: number | null;
  outcome_summary: string | null;
  proof_url: string | null;
  is_platform_verified: boolean;
}

export function CreatorIntelligenceManager({
  userId,
  providerStatus,
  accounts,
  primaryMetrics,
  intelligence,
  collaborations,
}: {
  userId: string;
  providerStatus: SocialDataProviderStatus;
  accounts: SocialAccountRow[];
  primaryMetrics: SocialMetricsRow | null;
  intelligence: IntelligenceSummaryRow | null;
  collaborations: CollaborationRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Social account form
  const [accountPlatform, setAccountPlatform] = useState<
    "instagram" | "youtube" | "linkedin" | "x" | "other"
  >("instagram");
  const [username, setUsername] = useState("");
  const [profileUrl, setProfileUrl] = useState("");

  // Metrics form
  const [metricsPlatform, setMetricsPlatform] = useState<
    "instagram" | "youtube" | "linkedin" | "x" | "other"
  >((primaryMetrics?.platform as "instagram") || "instagram");
  const [dataSource, setDataSource] = useState<SocialDataSource>(
    (primaryMetrics?.data_source as SocialDataSource) || "creator_submitted",
  );
  const [followersCount, setFollowersCount] = useState(
    primaryMetrics?.followers_count?.toString() ?? "",
  );
  const [avgReelViews, setAvgReelViews] = useState(
    primaryMetrics?.avg_reel_views?.toString() ?? "",
  );
  const [avgStoryViews, setAvgStoryViews] = useState(
    primaryMetrics?.avg_story_views?.toString() ?? "",
  );
  const [avgPostReach, setAvgPostReach] = useState(
    primaryMetrics?.avg_post_reach?.toString() ?? "",
  );
  const [avgLikes, setAvgLikes] = useState(
    primaryMetrics?.avg_likes?.toString() ?? "",
  );
  const [avgComments, setAvgComments] = useState(
    primaryMetrics?.avg_comments?.toString() ?? "",
  );
  const [avgShares, setAvgShares] = useState(
    primaryMetrics?.avg_shares?.toString() ?? "",
  );
  const [avgSaves, setAvgSaves] = useState(
    primaryMetrics?.avg_saves?.toString() ?? "",
  );
  const [engagementRate, setEngagementRate] = useState(
    primaryMetrics?.engagement_rate?.toString() ?? "",
  );
  const [postsPerWeek, setPostsPerWeek] = useState(
    primaryMetrics?.posts_per_week?.toString() ?? "",
  );
  const [topLocations, setTopLocations] = useState(
    primaryMetrics?.top_audience_locations?.join(", ") ?? "",
  );
  const [ageSummary, setAgeSummary] = useState(
    primaryMetrics?.audience_age_summary ?? "",
  );
  const [genderSummary, setGenderSummary] = useState(
    primaryMetrics?.audience_gender_summary ?? "",
  );
  const [evidenceUrl, setEvidenceUrl] = useState(
    primaryMetrics?.evidence_url ?? "",
  );

  // Collaboration form
  const [brandName, setBrandName] = useState("");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [deliverableType, setDeliverableType] = useState("Instagram Reel");
  const [collabYear, setCollabYear] = useState("2026");
  const [outcomeSummary, setOutcomeSummary] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await upsertSocialAccountAction({
        platform: accountPlatform,
        username,
        profileUrl,
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({ type: "success", text: res.success ?? "Saved" });
      setUsername("");
      setProfileUrl("");
      router.refresh();
    });
  }

  function handleSaveMetrics(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await saveSocialMetricsAction({
        platform: metricsPlatform,
        dataSource,
        followersCount,
        avgReelViews,
        avgStoryViews,
        avgPostReach,
        avgLikes,
        avgComments,
        avgShares,
        avgSaves,
        engagementRate,
        postsPerWeek,
        topAudienceLocations: topLocations,
        audienceAgeSummary: ageSummary,
        audienceGenderSummary: genderSummary,
        evidenceUrl,
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({ type: "success", text: res.success ?? "Metrics saved" });
      router.refresh();
    });
  }

  function handleAddCollab(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await addCollaborationAction({
        brandName,
        campaignTitle,
        deliverableType,
        collaborationYear: collabYear,
        outcomeSummary,
        proofUrl,
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({ type: "success", text: res.success ?? "Added" });
      setBrandName("");
      setCampaignTitle("");
      setOutcomeSummary("");
      setProofUrl("");
      router.refresh();
    });
  }

  const completeness = intelligence?.data_completeness_score ?? 0;
  const confidence = intelligence?.confidence_level ?? "low";
  const sourceMeta =
    DATA_SOURCE_LABELS[
      (primaryMetrics?.data_source as SocialDataSource) || "creator_submitted"
    ];

  return (
    <div className="max-w-5xl space-y-6">
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "error" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      <Alert
        variant={providerStatus.isConfigured ? "success" : "info"}
        title="Social Data Attribution & Compliance"
      >
        {providerStatus.statusMessage} Every metric displays its data source and
        last-updated timestamp; missing metrics are never fabricated.
      </Alert>

      {/* Intelligence Summary */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>SoloNova Creator Intelligence Summary</CardTitle>
              <p className="mt-1 text-xs text-ink-muted">
                {intelligence?.calculated_at
                  ? `Last computed: ${new Date(intelligence.calculated_at).toLocaleString("en-IN")}`
                  : "Submit metrics below to compute your intelligence summary."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={sourceMeta.badgeVariant}>
                {sourceMeta.label}
              </Badge>
              <Badge
                variant={
                  confidence === "high"
                    ? "success"
                    : confidence === "medium"
                      ? "forest"
                      : "warning"
                }
              >
                {confidence.toUpperCase()} Confidence
              </Badge>
              <LinkButton
                href={`/creators/${userId}`}
                variant="outline"
                size="sm"
              >
                View Public Profile
              </LinkButton>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-ink-primary">
            {intelligence?.performance_summary ||
              "No intelligence summary computed yet. Submit your social metrics below."}
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-surface-secondary p-3.5">
              <div className="text-xs font-medium text-ink-muted">
                Data Completeness
              </div>
              <div className="mt-1 text-xl font-semibold text-ink-primary">
                {completeness}%
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-forest transition-all"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface-secondary p-3.5">
              <div className="text-xs font-medium text-ink-muted">
                Engagement Tier
              </div>
              <div className="mt-1 text-lg font-semibold capitalize text-ink-primary">
                {(intelligence?.engagement_tier ?? "insufficient_data").replace(
                  /_/g,
                  " ",
                )}
              </div>
              <div className="mt-1 text-xs text-ink-secondary">
                {primaryMetrics?.engagement_rate !== null &&
                primaryMetrics?.engagement_rate !== undefined
                  ? `${primaryMetrics.engagement_rate}% effective engagement`
                  : "Awaiting interaction data"}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface-secondary p-3.5">
              <div className="text-xs font-medium text-ink-muted">
                Content Consistency
              </div>
              <div className="mt-1 text-sm font-semibold text-ink-primary">
                {intelligence?.content_consistency_label ?? "Not assessed"}
              </div>
            </div>
          </div>

          {intelligence?.risk_indicators &&
          intelligence.risk_indicators.length > 0 ? (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Transparency &amp; Risk Signals
              </div>
              {intelligence.risk_indicators.map((signal) => (
                <Alert
                  key={signal.code}
                  variant={signal.severity === "caution" ? "warning" : "info"}
                  title={signal.title}
                >
                  {signal.explanation}
                </Alert>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Connected / Submitted Social Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Social Accounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {accounts.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold uppercase text-ink-primary">
                        {acc.platform}
                      </span>
                      <Badge
                        variant={acc.metrics_connected ? "success" : "neutral"}
                      >
                        {acc.metrics_connected
                          ? "Metrics Recorded"
                          : "Profile Linked"}
                      </Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-ink-secondary">
                      @{acc.username}
                    </div>
                  </div>
                  <a
                    href={acc.profile_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-forest hover:underline"
                  >
                    Open
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No social accounts added yet"
              description="Link your Instagram, YouTube, LinkedIn, or X profile below."
            />
          )}

          <form
            onSubmit={handleSaveAccount}
            className="grid gap-3 border-t border-border pt-4 sm:grid-cols-4"
          >
            <Field htmlFor="accPlatform" label="Platform" required>
              <Select
                id="accPlatform"
                value={accountPlatform}
                onChange={(e) =>
                  setAccountPlatform(e.target.value as "instagram")
                }
              >
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="linkedin">LinkedIn</option>
                <option value="x">X (Twitter)</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field htmlFor="accUsername" label="Username / Handle" required>
              <Input
                id="accUsername"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@yourhandle"
                required
              />
            </Field>
            <Field htmlFor="accUrl" label="Profile URL" required>
              <Input
                id="accUrl"
                type="url"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                required
              />
            </Field>
            <div className="flex items-end">
              <Button type="submit" isLoading={isPending} className="w-full">
                Save Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Metrics Submission Form */}
      <Card>
        <CardHeader>
          <CardTitle>Submit / Update Source-Attributed Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveMetrics} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field htmlFor="mPlatform" label="Platform" required>
                <Select
                  id="mPlatform"
                  value={metricsPlatform}
                  onChange={(e) =>
                    setMetricsPlatform(e.target.value as "instagram")
                  }
                >
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="x">X (Twitter)</option>
                </Select>
              </Field>

              <Field htmlFor="mSource" label="Data Source" required>
                <Select
                  id="mSource"
                  value={dataSource}
                  onChange={(e) =>
                    setDataSource(e.target.value as SocialDataSource)
                  }
                >
                  <option value="creator_submitted">
                    Creator-Submitted Analytics
                  </option>
                  <option value="media_kit">Creator Media Kit</option>
                  <option
                    value="official_api"
                    disabled={!providerStatus.supportsDirectSync}
                  >
                    Official Platform API (Requires OAuth)
                  </option>
                </Select>
              </Field>

              <Field htmlFor="mFollowers" label="Followers / Subscribers">
                <Input
                  id="mFollowers"
                  type="number"
                  min={0}
                  value={followersCount}
                  onChange={(e) => setFollowersCount(e.target.value)}
                  placeholder="e.g., 45000"
                />
              </Field>

              <Field htmlFor="mReelViews" label="Avg Reel / Short Views">
                <Input
                  id="mReelViews"
                  type="number"
                  min={0}
                  value={avgReelViews}
                  onChange={(e) => setAvgReelViews(e.target.value)}
                  placeholder="e.g., 18000"
                />
              </Field>

              <Field htmlFor="mStoryViews" label="Avg Story Views">
                <Input
                  id="mStoryViews"
                  type="number"
                  min={0}
                  value={avgStoryViews}
                  onChange={(e) => setAvgStoryViews(e.target.value)}
                  placeholder="e.g., 3200"
                />
              </Field>

              <Field htmlFor="mReach" label="Avg Post Reach">
                <Input
                  id="mReach"
                  type="number"
                  min={0}
                  value={avgPostReach}
                  onChange={(e) => setAvgPostReach(e.target.value)}
                  placeholder="e.g., 15000"
                />
              </Field>

              <Field htmlFor="mLikes" label="Avg Likes">
                <Input
                  id="mLikes"
                  type="number"
                  min={0}
                  value={avgLikes}
                  onChange={(e) => setAvgLikes(e.target.value)}
                  placeholder="e.g., 1400"
                />
              </Field>

              <Field htmlFor="mComments" label="Avg Comments">
                <Input
                  id="mComments"
                  type="number"
                  min={0}
                  value={avgComments}
                  onChange={(e) => setAvgComments(e.target.value)}
                  placeholder="e.g., 65"
                />
              </Field>

              <Field htmlFor="mShares" label="Avg Shares">
                <Input
                  id="mShares"
                  type="number"
                  min={0}
                  value={avgShares}
                  onChange={(e) => setAvgShares(e.target.value)}
                  placeholder="e.g., 120"
                />
              </Field>

              <Field htmlFor="mSaves" label="Avg Saves">
                <Input
                  id="mSaves"
                  type="number"
                  min={0}
                  value={avgSaves}
                  onChange={(e) => setAvgSaves(e.target.value)}
                  placeholder="e.g., 210"
                />
              </Field>

              <Field
                htmlFor="mEr"
                label="Engagement Rate (%)"
                hint="Auto-calculated when likes & followers are provided"
              >
                <Input
                  id="mEr"
                  type="number"
                  step="0.01"
                  min={0}
                  value={engagementRate}
                  onChange={(e) => setEngagementRate(e.target.value)}
                  placeholder="e.g., 3.95"
                />
              </Field>

              <Field htmlFor="mFreq" label="Posting Frequency (posts/week)">
                <Input
                  id="mFreq"
                  type="number"
                  step="0.5"
                  min={0}
                  value={postsPerWeek}
                  onChange={(e) => setPostsPerWeek(e.target.value)}
                  placeholder="e.g., 3.5"
                />
              </Field>

              <Field
                htmlFor="mLocs"
                label="Top Audience Locations (comma-separated)"
              >
                <Input
                  id="mLocs"
                  value={topLocations}
                  onChange={(e) => setTopLocations(e.target.value)}
                  placeholder="Mumbai, Delhi, Bengaluru"
                />
              </Field>

              <Field htmlFor="mAge" label="Primary Audience Age Group">
                <Input
                  id="mAge"
                  value={ageSummary}
                  onChange={(e) => setAgeSummary(e.target.value)}
                  placeholder="e.g., 18-34 (74%)"
                />
              </Field>

              <Field htmlFor="mGender" label="Audience Gender Split">
                <Input
                  id="mGender"
                  value={genderSummary}
                  onChange={(e) => setGenderSummary(e.target.value)}
                  placeholder="e.g., 62% Women, 38% Men"
                />
              </Field>
            </div>

            <Field
              htmlFor="mEvidence"
              label="Media Kit or Insights Screenshot Link (Optional)"
            >
              <Input
                id="mEvidence"
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
              />
            </Field>

            <div className="flex justify-end">
              <Button type="submit" isLoading={isPending}>
                Save Metrics &amp; Recompute Intelligence
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Historical Collaborations */}
      <Card>
        <CardHeader>
          <CardTitle>Previous Brand Collaborations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {collaborations.length > 0 ? (
            <div className="space-y-3">
              {collaborations.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-primary">
                        {c.brand_name} — {c.campaign_title}
                      </span>
                      <Badge variant="neutral">{c.deliverable_type}</Badge>
                      {c.collaboration_year ? (
                        <Badge variant="champagne">
                          {c.collaboration_year}
                        </Badge>
                      ) : null}
                    </div>
                    {c.outcome_summary ? (
                      <p className="mt-1 text-xs text-ink-secondary">
                        {c.outcome_summary}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteCollaborationAction(c.id);
                        router.refresh();
                      })
                    }
                    className="text-status-error"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No past collaborations recorded yet"
              description="Add previous brand partnerships to strengthen your creator credibility."
            />
          )}

          <form
            onSubmit={handleAddCollab}
            className="space-y-3 border-t border-border pt-4"
          >
            <div className="grid gap-3 sm:grid-cols-4">
              <Field htmlFor="cBrand" label="Brand Name" required>
                <Input
                  id="cBrand"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Brand name"
                  required
                />
              </Field>
              <Field htmlFor="cTitle" label="Campaign Title" required>
                <Input
                  id="cTitle"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  placeholder="e.g., Summer Launch"
                  required
                />
              </Field>
              <Field htmlFor="cDeliv" label="Deliverable" required>
                <Input
                  id="cDeliv"
                  value={deliverableType}
                  onChange={(e) => setDeliverableType(e.target.value)}
                  required
                />
              </Field>
              <Field htmlFor="cYear" label="Year">
                <Input
                  id="cYear"
                  type="number"
                  value={collabYear}
                  onChange={(e) => setCollabYear(e.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field htmlFor="cOutcome" label="Outcome / Notes (Optional)">
                <Textarea
                  id="cOutcome"
                  rows={2}
                  value={outcomeSummary}
                  onChange={(e) => setOutcomeSummary(e.target.value)}
                  placeholder="Brief summary of deliverables or results..."
                />
              </Field>
              <Field htmlFor="cProof" label="Campaign / Post URL (Optional)">
                <Input
                  id="cProof"
                  type="url"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://instagram.com/reel/..."
                />
              </Field>
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="outline" isLoading={isPending}>
                Add Collaboration
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
