"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { generateAndSavePricingEstimateAction } from "@/app/actions/pricing";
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
  Select,
} from "@/components/ui";
import { formatInr } from "@/services/pricing/pricing-engine";
import {
  DELIVERABLE_FORMATS,
  type DeliverableFormat,
  type ExclusivityOption,
  type PricingEstimateOutput,
  type ProductionEffortOption,
  type UrgencyOption,
  type UsageRightsOption,
} from "@/services/pricing/types";

export interface CreatorOption {
  userId: string;
  displayName: string;
  category: string;
}

export interface SavedEstimateRow {
  id: string;
  creator_user_id: string;
  deliverable_type: string;
  indicative_min: number;
  indicative_max: number;
  suggested_bid: number;
  package_estimate: number;
  confidence_level: string;
  model_version_code: string;
  created_at: string;
}

export function PricingEstimator({
  creators,
  defaultCreatorId,
  recentEstimates,
}: {
  creators: CreatorOption[];
  defaultCreatorId: string;
  recentEstimates: SavedEstimateRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [creatorUserId, setCreatorUserId] = useState(
    defaultCreatorId || creators[0]?.userId || "",
  );
  const [deliverableType, setDeliverableType] =
    useState<DeliverableFormat>("instagram_reel");
  const [quantity, setQuantity] = useState(1);
  const [usageRights, setUsageRights] =
    useState<UsageRightsOption>("organic_only");
  const [paidAdsUsage, setPaidAdsUsage] = useState(false);
  const [exclusivity, setExclusivity] = useState<ExclusivityOption>("none");
  const [productionEffort, setProductionEffort] =
    useState<ProductionEffortOption>("standard");
  const [revisionRounds, setRevisionRounds] = useState(2);
  const [travelRequired, setTravelRequired] = useState(false);
  const [urgency, setUrgency] = useState<UrgencyOption>("standard");

  const [result, setResult] = useState<PricingEstimateOutput | null>(null);
  const [comparisons, setComparisons] = useState<
    Array<{
      deliverableType: string;
      label: string;
      indicativeMin: number;
      indicativeMax: number;
      suggestedBid: number;
    }>
  >([]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await generateAndSavePricingEstimateAction({
        creatorUserId,
        deliverableType,
        quantity,
        usageRights,
        paidAdsUsage,
        exclusivity,
        productionEffort,
        revisionRounds,
        travelRequired,
        urgency,
        campaignDurationDays: 30,
      });

      if (res.error) {
        setError(res.error);
        return;
      }

      if (res.estimate) setResult(res.estimate);
      if (res.comparisons) setComparisons(res.comparisons);
      router.refresh();
    });
  }

  return (
    <div className="max-w-5xl space-y-6">
      <Alert variant="info" title="AI-Assisted Indicative Pricing (Rules Model v1.0)">
        SoloNova estimates commercial value using reach, average views,
        engagement quality, niche, deliverable effort, usage rights, and
        exclusivity — never follower count alone. All figures are{" "}
        <strong>indicative estimates</strong> for guidance, not guaranteed
        market rates. Creators retain full control over their final bid.
      </Alert>

      {error ? (
        <Alert variant="error" title="Could not generate estimate">
          {error}
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Configure Creator &amp; Campaign Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          {creators.length === 0 ? (
            <EmptyState
              title="No creator profiles available yet"
              description="Complete creator onboarding and add social metrics to generate creator-specific pricing estimates."
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field htmlFor="pCreator" label="Creator" required>
                  <Select
                    id="pCreator"
                    value={creatorUserId}
                    onChange={(e) => setCreatorUserId(e.target.value)}
                    required
                  >
                    {creators.map((c) => (
                      <option key={c.userId} value={c.userId}>
                        {c.displayName} ({c.category || "Creator"})
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field htmlFor="pDeliverable" label="Deliverable Format" required>
                  <Select
                    id="pDeliverable"
                    value={deliverableType}
                    onChange={(e) =>
                      setDeliverableType(e.target.value as DeliverableFormat)
                    }
                  >
                    {DELIVERABLE_FORMATS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field htmlFor="pQty" label="Quantity" required>
                  <Input
                    id="pQty"
                    type="number"
                    min={1}
                    max={24}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                  />
                </Field>

                <Field htmlFor="pUsage" label="Usage Rights">
                  <Select
                    id="pUsage"
                    value={usageRights}
                    onChange={(e) =>
                      setUsageRights(e.target.value as UsageRightsOption)
                    }
                  >
                    <option value="organic_only">Organic Repost Only</option>
                    <option value="30_days">30 Days Brand Usage</option>
                    <option value="90_days">90 Days Brand Usage</option>
                    <option value="6_months">6 Months Brand Usage</option>
                    <option value="12_months_perpetual">
                      12 Months / Extended Usage
                    </option>
                  </Select>
                </Field>

                <Field htmlFor="pExcl" label="Category Exclusivity">
                  <Select
                    id="pExcl"
                    value={exclusivity}
                    onChange={(e) =>
                      setExclusivity(e.target.value as ExclusivityOption)
                    }
                  >
                    <option value="none">No Exclusivity</option>
                    <option value="30_days">30 Days Exclusivity</option>
                    <option value="60_days">60 Days Exclusivity</option>
                    <option value="90_days">90 Days Exclusivity</option>
                  </Select>
                </Field>

                <Field htmlFor="pProd" label="Production Effort">
                  <Select
                    id="pProd"
                    value={productionEffort}
                    onChange={(e) =>
                      setProductionEffort(
                        e.target.value as ProductionEffortOption,
                      )
                    }
                  >
                    <option value="standard">Standard Creator Setup</option>
                    <option value="studio_scripted">
                      Scripted / Studio Lighting
                    </option>
                    <option value="high_production">
                      High Production / Multi-Location
                    </option>
                  </Select>
                </Field>

                <Field htmlFor="pRevisions" label="Revision Rounds">
                  <Input
                    id="pRevisions"
                    type="number"
                    min={0}
                    max={10}
                    value={revisionRounds}
                    onChange={(e) =>
                      setRevisionRounds(Number(e.target.value) || 0)
                    }
                  />
                </Field>

                <Field htmlFor="pUrgency" label="Turnaround Urgency">
                  <Select
                    id="pUrgency"
                    value={urgency}
                    onChange={(e) =>
                      setUrgency(e.target.value as UrgencyOption)
                    }
                  >
                    <option value="standard">Standard (10+ days)</option>
                    <option value="priority_7_days">
                      Priority (≤7 days)
                    </option>
                    <option value="rush_72_hours">Rush (≤72 hours)</option>
                  </Select>
                </Field>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-ink-primary">
                  <input
                    type="checkbox"
                    checked={paidAdsUsage}
                    onChange={(e) => setPaidAdsUsage(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-forest"
                  />
                  Include Paid Ads / Whitelisting Rights (+25%)
                </label>

                <label className="flex items-center gap-2 text-sm text-ink-primary">
                  <input
                    type="checkbox"
                    checked={travelRequired}
                    onChange={(e) => setTravelRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-forest"
                  />
                  On-Location Travel Required (+20%)
                </label>
              </div>

              <div className="flex justify-end">
                <Button type="submit" isLoading={isPending}>
                  Generate &amp; Save Estimate
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {result ? (
        <>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Indicative Pricing Output</CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="champagne">AI Indicative Estimate</Badge>
                  <Badge
                    variant={
                      result.confidenceLevel === "high"
                        ? "success"
                        : result.confidenceLevel === "medium"
                          ? "forest"
                          : "warning"
                    }
                  >
                    {result.confidenceLevel.toUpperCase()} Confidence ·{" "}
                    {result.dataCompletenessScore}% Data
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-border bg-surface-secondary p-4">
                  <div className="text-xs text-ink-muted">Estimated Minimum</div>
                  <div className="mt-1 text-lg font-semibold text-ink-primary">
                    {formatInr(result.estimatedMin)}
                  </div>
                </div>
                <div className="rounded-lg border border-forest/30 bg-forest-soft p-4">
                  <div className="text-xs font-medium text-forest-deep">
                    Indicative Market Range
                  </div>
                  <div className="mt-1 text-lg font-semibold text-forest-deep">
                    {formatInr(result.indicativeMin)} –{" "}
                    {formatInr(result.indicativeMax)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-secondary p-4">
                  <div className="text-xs text-ink-muted">Suggested Bid</div>
                  <div className="mt-1 text-lg font-semibold text-ink-primary">
                    {formatInr(result.suggestedBid)}
                  </div>
                </div>
                <div className="rounded-lg border border-champagne/40 bg-champagne-soft p-4">
                  <div className="text-xs font-medium text-ink-primary">
                    Package Total ({quantity}×)
                  </div>
                  <div className="mt-1 text-lg font-semibold text-ink-primary">
                    {formatInr(result.packageEstimate)}
                  </div>
                </div>
              </div>

              <p className="text-sm text-ink-secondary">{result.explanation}</p>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Pricing Factor Breakdown ({result.modelVersionCode})
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.factors.map((f, idx) => (
                    <div
                      key={`${f.label}-${idx}`}
                      className="rounded-lg border border-border p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink-primary">
                          {f.label}
                        </span>
                        <Badge variant="neutral">{f.impact}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-secondary">
                        {f.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {comparisons.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Deliverable Comparison (Per Unit)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs uppercase text-ink-muted">
                        <th className="py-2 pr-4">Deliverable</th>
                        <th className="py-2 pr-4">Indicative Range</th>
                        <th className="py-2">Suggested Bid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisons.map((row) => (
                        <tr
                          key={row.deliverableType}
                          className="border-b border-border/60 last:border-0"
                        >
                          <td className="py-2.5 pr-4 font-medium text-ink-primary">
                            {row.label}
                          </td>
                          <td className="py-2.5 pr-4 text-ink-secondary">
                            {formatInr(row.indicativeMin)} –{" "}
                            {formatInr(row.indicativeMax)}
                          </td>
                          <td className="py-2.5 font-semibold text-forest-deep">
                            {formatInr(row.suggestedBid)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}

      {recentEstimates.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Recent Saved Pricing Estimates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-ink-muted">
                    <th className="py-2 pr-4">Deliverable</th>
                    <th className="py-2 pr-4">Indicative Range</th>
                    <th className="py-2 pr-4">Package</th>
                    <th className="py-2 pr-4">Confidence</th>
                    <th className="py-2">Model</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEstimates.map((est) => (
                    <tr
                      key={est.id}
                      className="border-b border-border/60 last:border-0"
                    >
                      <td className="py-2.5 pr-4 font-medium text-ink-primary">
                        {est.deliverable_type.replace(/_/g, " ")}
                      </td>
                      <td className="py-2.5 pr-4 text-ink-secondary">
                        {formatInr(est.indicative_min)} –{" "}
                        {formatInr(est.indicative_max)}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold text-ink-primary">
                        {formatInr(est.package_estimate)}
                      </td>
                      <td className="py-2.5 pr-4 uppercase text-xs">
                        {est.confidence_level}
                      </td>
                      <td className="py-2.5 text-xs text-ink-muted">
                        {est.model_version_code}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
