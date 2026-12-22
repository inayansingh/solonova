"use client";

import { useState } from "react";
import { Alert, Badge, Card, CardContent } from "@/components/ui";
import { cn } from "@/lib/utils";

interface DeliverableScenario {
  id: string;
  label: string;
  description: string;
  usageMultiplier: string;
  complexity: string;
  confidence: "Moderate" | "Low–Moderate";
  rangeNote: string;
  drivers: string[];
}

const SCENARIOS: DeliverableScenario[] = [
  {
    id: "reel",
    label: "Instagram Reel",
    description: "Short-form vertical video deliverable with organic posting.",
    usageMultiplier: "1.0x base format",
    complexity: "Standard production",
    confidence: "Moderate",
    rangeNote: "Calculated from average Reel views, engagement quality & niche.",
    drivers: [
      "Average Reel views (last 90 days)",
      "Engagement quality (saves + shares weight)",
      "Audience relevance & geography",
      "Production & scripting effort",
    ],
  },
  {
    id: "reel-stories",
    label: "Reel + Stories Package",
    description: "1 Instagram Reel paired with a 3-frame Story sequence.",
    usageMultiplier: "Bundle uplift",
    complexity: "Multi-format sequence",
    confidence: "Moderate",
    rangeNote: "Combines discovery reach from Reels with Story link-click intent.",
    drivers: [
      "Average Reel views + Story views",
      "Multi-touch call-to-action format",
      "Story retention indicators",
      "Sequential briefing effort",
    ],
  },
  {
    id: "ugc-paid",
    label: "UGC + Paid Usage Rights",
    description: "Brand-licensed video asset cleared for paid social amplification.",
    usageMultiplier: "Rights adjustment",
    complexity: "Commercial licensing",
    confidence: "Low–Moderate",
    rangeNote: "Separates creative asset value from organic audience distribution.",
    drivers: [
      "Usage rights duration (30 / 90 / 180 days)",
      "Paid advertising whitelisting scope",
      "Revision rounds included",
      "Category exclusivity impact",
    ],
  },
  {
    id: "retainer",
    label: "Monthly Creator Retainer",
    description: "Ongoing multi-deliverable partnership across a campaign month.",
    usageMultiplier: "Continuity pricing",
    complexity: "Strategic partnership",
    confidence: "Low–Moderate",
    rangeNote: "Factors commitment volume, exclusivity and historical consistency.",
    drivers: [
      "Deliverable volume & cadence",
      "Brand exclusivity window",
      "Content consistency score",
      "Historical campaign outcomes (when available)",
    ],
  },
];

export function PricingPreviewCard() {
  const [selectedId, setSelectedId] = useState(SCENARIOS[0].id);
  const scenario =
    SCENARIOS.find((item) => item.id === selectedId) ?? SCENARIOS[0];

  return (
    <Card className="overflow-hidden border-border shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3.5">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-deep">
          Pricing Factor Explorer
        </span>
        <Badge variant="champagne">Demonstration Preview</Badge>
      </div>
      <CardContent className="p-5 sm:p-6">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Select deliverable scenario"
        >
          {SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-forest bg-forest text-white"
                    : "border-border bg-surface-white text-ink-secondary hover:bg-surface-hover hover:text-forest-deep",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-border bg-surface-secondary p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-semibold text-forest-deep">
                {scenario.label}
              </h4>
              <p className="mt-1 text-sm text-ink-secondary">
                {scenario.description}
              </p>
            </div>
            <Badge variant="neutral">Confidence: {scenario.confidence}</Badge>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-surface-white p-3">
              <p className="text-xs text-ink-muted">Adjustment Layer</p>
              <p className="mt-1 text-sm font-semibold text-forest-deep">
                {scenario.usageMultiplier}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface-white p-3">
              <p className="text-xs text-ink-muted">Effort Profile</p>
              <p className="mt-1 text-sm font-semibold text-forest-deep">
                {scenario.complexity}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Primary Factors Evaluated
          </p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {scenario.drivers.map((driver) => (
              <li
                key={driver}
                className="flex items-center gap-2 text-sm text-ink-primary"
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-champagne"
                  aria-hidden="true"
                />
                {driver}
              </li>
            ))}
          </ul>
        </div>

        <Alert variant="demo" className="mt-4">
          No synthetic INR figures are shown here. Live range calculations run
          inside the SoloNova Pricing Estimator using creator metrics, campaign
          requirements and documented pricing rules.
        </Alert>
      </CardContent>
    </Card>
  );
}
