"use client";

import { useState, useTransition } from "react";
import {
  runCampaignStrategistAction,
  runContentStrategistAction,
  runCreatorDiscoveryAssistantAction,
  type MatchedCreatorCard,
} from "@/app/actions/intelligence";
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
import { formatInr } from "@/services/pricing/pricing-engine";
import type { AiServiceStatus, StructuredAiResponse } from "@/services/ai/types";
import type {
  CampaignStrategyPlan,
  ContentStrategyDraft,
  DiscoveryFilters,
  GrowthRecommendation,
} from "@/services/intelligence/assistants";

type TabKey =
  | "overview"
  | "discovery"
  | "strategist"
  | "content"
  | "analytics";

export interface AnalyticsSnapshot {
  totalCampaigns: number;
  publishedCampaigns: number;
  totalApplications: number;
  activeCollaborations: number;
  completedCollaborations: number;
  totalCommittedBudgetInr: number;
  deliverableStatusCounts: Array<{ status: string; count: number }>;
  growthInsights: StructuredAiResponse<GrowthRecommendation[]>;
}

export function SoloNovaIntelligenceHub({
  aiStatus,
  viewerRole,
  creatorCount,
  recentCreators,
  analytics,
}: {
  aiStatus: AiServiceStatus;
  viewerRole: string;
  creatorCount: number;
  recentCreators: MatchedCreatorCard[];
  analytics: AnalyticsSnapshot;
}) {
  const [tab, setTab] = useState<TabKey>("overview");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Discovery Assistant state
  const [nlQuery, setNlQuery] = useState(
    "I need food and lifestyle creators in Chandigarh with a strong local audience for a restaurant launch.",
  );
  const [discoveryResult, setDiscoveryResult] = useState<{
    interpreted: StructuredAiResponse<DiscoveryFilters>;
    matches: MatchedCreatorCard[];
  } | null>(null);

  // Campaign Strategist state
  const [stratObjective, setStratObjective] = useState("Product Launch");
  const [stratBudget, setStratBudget] = useState(100000);
  const [stratPlatform, setStratPlatform] = useState<
    "instagram" | "youtube" | "linkedin" | "multi_platform"
  >("instagram");
  const [stratAudience, setStratAudience] = useState(
    "Urban Gen-Z & Millennial consumers in Metro India",
  );
  const [strategyPlan, setStrategyPlan] =
    useState<StructuredAiResponse<CampaignStrategyPlan> | null>(null);

  // Content Strategist state
  const [contentBrand, setContentBrand] = useState("");
  const [contentTopic, setContentTopic] = useState("");
  const [contentObjective, setContentObjective] = useState("Product Launch");
  const [contentTone, setContentTone] = useState("Authentic & Informative");
  const [contentDraft, setContentDraft] =
    useState<StructuredAiResponse<ContentStrategyDraft> | null>(null);
  const [editableBriefText, setEditableBriefText] = useState("");

  function handleDiscovery(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await runCreatorDiscoveryAssistantAction({ query: nlQuery });
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      if ("matches" in res && res.interpreted) {
        setDiscoveryResult({
          interpreted: res.interpreted,
          matches: res.matches,
        });
      }
    });
  }

  function handleStrategist(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await runCampaignStrategistAction({
        objective: stratObjective,
        budgetInr: stratBudget,
        platform: stratPlatform,
        targetAudience: stratAudience,
      });
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      if ("plan" in res && res.plan) {
        setStrategyPlan(res.plan);
      }
    });
  }

  function handleContent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await runContentStrategistAction({
        brandName: contentBrand,
        productOrTopic: contentTopic,
        objective: contentObjective,
        tone: contentTone,
      });
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      if ("draft" in res && res.draft) {
        setContentDraft(res.draft);
        setEditableBriefText(res.draft.data.editableBrief);
      }
    });
  }

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "overview", label: "Overview & Creators" },
    { key: "discovery", label: "Discovery Assistant" },
    { key: "strategist", label: "Campaign Strategist" },
    { key: "content", label: "Content Strategist" },
    { key: "analytics", label: "Analytics & Growth" },
  ];

  return (
    <div className="max-w-6xl space-y-6">
      <Alert variant="info" title="SoloNova Intelligence Architecture">
        {aiStatus.modeLabel}. All creator matches, analytics, and growth insights
        are grounded strictly in real SoloNova PostgreSQL records.
      </Alert>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setError(null);
              setTab(t.key);
            }}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "border-forest bg-forest text-white"
                : "border-border bg-white text-ink-secondary hover:bg-surface-hover"
            }`}
          >
            {t.label}
          </button>
        ))}
        <LinkButton href="/pricing" variant="outline" size="md">
          Pricing Intelligence →
        </LinkButton>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {/* 1. Overview & Influencer Intelligence */}
      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <div className="text-xs text-ink-muted">Public Creators</div>
                <CardTitle className="mt-1 text-2xl">{creatorCount}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-ink-secondary">
                <LinkButton href="/creators" variant="outline" size="sm">
                  Open Directory
                </LinkButton>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="text-xs text-ink-muted">Campaigns Tracked</div>
                <CardTitle className="mt-1 text-2xl">
                  {analytics.totalCampaigns}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-ink-secondary">
                {analytics.publishedCampaigns} published ·{" "}
                {analytics.totalApplications} proposals
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="text-xs text-ink-muted">
                  Active Collaborations
                </div>
                <CardTitle className="mt-1 text-2xl">
                  {analytics.activeCollaborations}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-ink-secondary">
                {analytics.completedCollaborations} completed
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="text-xs text-ink-muted">
                  Committed Fee Volume
                </div>
                <CardTitle className="mt-1 text-2xl">
                  {formatInr(analytics.totalCommittedBudgetInr)}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-ink-secondary">
                From accepted proposals
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Influencer Intelligence Snapshots</CardTitle>
                {viewerRole === "creator" ? (
                  <LinkButton href="/creator/intelligence" size="sm">
                    Update My Metrics
                  </LinkButton>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              {recentCreators.length === 0 ? (
                <EmptyState
                  title="No public creator profiles yet"
                  description="Onboarded creators with public profiles will appear here with completeness and engagement indicators."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentCreators.map((c) => (
                    <div
                      key={c.userId}
                      className="rounded-lg border border-border p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink-primary">
                          {c.displayName}
                        </span>
                        <Badge variant="forest">{c.primaryCategory}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {c.mainNiche || "General"} ·{" "}
                        {[c.city, c.state].filter(Boolean).join(", ") || "India"}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-secondary">
                        <span>
                          Followers:{" "}
                          {c.followersCount !== null
                            ? c.followersCount.toLocaleString("en-IN")
                            : "—"}
                        </span>
                        <span>·</span>
                        <span>
                          ER:{" "}
                          {c.engagementRate !== null
                            ? `${c.engagementRate}%`
                            : "—"}
                        </span>
                        <span>·</span>
                        <span>
                          Data:{" "}
                          {c.dataCompletenessScore !== null
                            ? `${c.dataCompletenessScore}%`
                            : "0%"}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <LinkButton
                          href={`/creators/${c.userId}`}
                          variant="outline"
                          size="sm"
                        >
                          Profile
                        </LinkButton>
                        <LinkButton
                          href={`/pricing?creator=${c.userId}`}
                          variant="ghost"
                          size="sm"
                        >
                          Price
                        </LinkButton>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* 2. Creator Discovery Assistant */}
      {tab === "discovery" ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Creator Discovery Assistant</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDiscovery} className="space-y-4">
                <Field
                  htmlFor="nlDiscovery"
                  label="Describe the creators you are looking for"
                  hint="SoloNova translates your request into structured database filters and searches only verified/onboarded records."
                >
                  <Textarea
                    id="nlDiscovery"
                    rows={2}
                    value={nlQuery}
                    onChange={(e) => setNlQuery(e.target.value)}
                    required
                  />
                </Field>
                <div className="flex justify-end">
                  <Button type="submit" isLoading={isPending}>
                    Find Matching Creators
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {discoveryResult ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>
                    Database Results ({discoveryResult.matches.length})
                  </CardTitle>
                  <Badge variant="champagne">
                    {discoveryResult.interpreted.promptVersion}
                  </Badge>
                </div>
                <p className="text-xs text-ink-secondary">
                  {discoveryResult.interpreted.data.explanation}
                </p>
              </CardHeader>
              <CardContent>
                {discoveryResult.matches.length === 0 ? (
                  <EmptyState
                    title="No matching creators found in database"
                    description={discoveryResult.interpreted.limitations}
                  />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {discoveryResult.matches.map((m) => (
                      <div
                        key={m.userId}
                        className="rounded-lg border border-border p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-ink-primary">
                            {m.displayName}
                          </span>
                          <Badge variant="forest">{m.primaryCategory}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">
                          {m.mainNiche} · {m.city}, {m.state}
                        </p>
                        <div className="mt-3">
                          <LinkButton
                            href={`/creators/${m.userId}`}
                            variant="outline"
                            size="sm"
                          >
                            View Intelligence Profile
                          </LinkButton>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* 3. Campaign Strategist */}
      {tab === "strategist" ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Strategist</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStrategist} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field htmlFor="sObj" label="Campaign Objective" required>
                    <Select
                      id="sObj"
                      value={stratObjective}
                      onChange={(e) => setStratObjective(e.target.value)}
                    >
                      <option value="Product Launch">Product Launch</option>
                      <option value="Brand Awareness">Brand Awareness</option>
                      <option value="UGC Asset Creation">
                        UGC Asset Creation
                      </option>
                      <option value="Sales & Conversions">
                        Sales &amp; Conversions
                      </option>
                    </Select>
                  </Field>
                  <Field htmlFor="sBud" label="Total Budget (₹ INR)" required>
                    <Input
                      id="sBud"
                      type="number"
                      min={5000}
                      value={stratBudget}
                      onChange={(e) =>
                        setStratBudget(Number(e.target.value) || 5000)
                      }
                      required
                    />
                  </Field>
                  <Field htmlFor="sPlat" label="Primary Platform" required>
                    <Select
                      id="sPlat"
                      value={stratPlatform}
                      onChange={(e) =>
                        setStratPlatform(e.target.value as "instagram")
                      }
                    >
                      <option value="instagram">Instagram</option>
                      <option value="youtube">YouTube</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="multi_platform">Multi-Platform</option>
                    </Select>
                  </Field>
                </div>
                <Field htmlFor="sAud" label="Target Audience">
                  <Input
                    id="sAud"
                    value={stratAudience}
                    onChange={(e) => setStratAudience(e.target.value)}
                  />
                </Field>
                <div className="flex justify-end">
                  <Button type="submit" isLoading={isPending}>
                    Generate Campaign Plan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {strategyPlan ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Recommended Campaign Structure</CardTitle>
                  <Badge variant="champagne">
                    {strategyPlan.promptVersion}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  {strategyPlan.limitations}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-4">
                    <div className="text-xs font-semibold uppercase text-ink-muted">
                      Suggested Deliverables &amp; Formats
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink-primary">
                      {strategyPlan.data.suggestedDeliverables}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {strategyPlan.data.recommendedFormats.map((f) => (
                        <Badge key={f} variant="forest">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-4">
                    <div className="text-xs font-semibold uppercase text-ink-muted">
                      Budget Allocation
                    </div>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {strategyPlan.data.budgetAllocation.map((b) => (
                        <li
                          key={b.item}
                          className="flex justify-between text-ink-primary"
                        >
                          <span>
                            {b.item} ({b.sharePct}%)
                          </span>
                          <strong>{formatInr(b.amountInr)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase text-ink-muted">
                    Execution Timeline
                  </div>
                  <ul className="mt-2 space-y-1 text-sm text-ink-secondary">
                    {strategyPlan.data.campaignStructure.map((step) => (
                      <li key={step}>• {step}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* 4. Content Strategist */}
      {tab === "content" ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content Strategist (Editable Drafts)</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContent} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field htmlFor="ctBrand" label="Brand Name" required>
                    <Input
                      id="ctBrand"
                      value={contentBrand}
                      onChange={(e) => setContentBrand(e.target.value)}
                      placeholder="e.g., Verdant Botanics"
                      required
                    />
                  </Field>
                  <Field htmlFor="ctTopic" label="Product / Campaign Focus" required>
                    <Input
                      id="ctTopic"
                      value={contentTopic}
                      onChange={(e) => setContentTopic(e.target.value)}
                      placeholder="e.g., Vitamin C Daily Serum"
                      required
                    />
                  </Field>
                  <Field htmlFor="ctObj" label="Objective" required>
                    <Input
                      id="ctObj"
                      value={contentObjective}
                      onChange={(e) => setContentObjective(e.target.value)}
                      required
                    />
                  </Field>
                  <Field htmlFor="ctTone" label="Tone of Voice">
                    <Input
                      id="ctTone"
                      value={contentTone}
                      onChange={(e) => setContentTone(e.target.value)}
                    />
                  </Field>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" isLoading={isPending}>
                    Generate Editable Content Ideas
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {contentDraft ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated Content Strategy</CardTitle>
                  <Badge variant="champagne">Editable Draft</Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  {contentDraft.limitations}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-3.5">
                    <div className="text-xs font-semibold uppercase text-ink-muted">
                      Campaign Concepts
                    </div>
                    <ul className="mt-2 space-y-1.5 text-sm text-ink-secondary">
                      {contentDraft.data.campaignConcepts.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-border p-3.5">
                    <div className="text-xs font-semibold uppercase text-ink-muted">
                      Hooks &amp; Story Sequence
                    </div>
                    <ul className="mt-2 space-y-1.5 text-sm text-ink-secondary">
                      {contentDraft.data.hooks.map((h) => (
                        <li key={h}>• {h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Field
                  htmlFor="editableBrief"
                  label="Editable Creator Brief (customize before copying into Campaign Marketplace)"
                >
                  <Textarea
                    id="editableBrief"
                    rows={6}
                    value={editableBriefText}
                    onChange={(e) => setEditableBriefText(e.target.value)}
                  />
                </Field>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* 5. Marketing Analytics & Business Growth Assistant */}
      {tab === "analytics" ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Marketing Analytics (Platform Data Only)</CardTitle>
              <p className="text-xs text-ink-muted">
                SoloNova reports only verified database counts and does not
                calculate ROI or conversions without external attribution data.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {analytics.deliverableStatusCounts.length === 0 ? (
                <EmptyState
                  title="No collaboration deliverables recorded yet"
                  description="Deliverable completion analytics will populate automatically as campaigns move into collaborations."
                />
              ) : (
                <div className="flex flex-wrap gap-3">
                  {analytics.deliverableStatusCounts.map((row) => (
                    <div
                      key={row.status}
                      className="rounded-lg border border-border px-4 py-3"
                    >
                      <div className="text-xs uppercase text-ink-muted">
                        {row.status.replace(/_/g, " ")}
                      </div>
                      <div className="mt-1 text-xl font-semibold text-ink-primary">
                        {row.count}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Business Growth Assistant</CardTitle>
                <Badge variant="champagne">
                  {analytics.growthInsights.promptVersion}
                </Badge>
              </div>
              <p className="text-xs text-ink-muted">
                {analytics.growthInsights.limitations}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics.growthInsights.data.map((rec) => (
                <Alert key={rec.title} variant="info" title={rec.title}>
                  <p>{rec.recommendation}</p>
                  <p className="mt-1 text-xs opacity-85">
                    <strong>Supporting data:</strong> {rec.supportingData} ·{" "}
                    <strong>Limitation:</strong> {rec.limitation}
                  </p>
                </Alert>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
