"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCampaignAction } from "@/app/actions/campaigns";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { DELIVERABLE_FORMATS } from "@/services/pricing/types";

const OBJECTIVES = [
  "Brand Awareness",
  "Product Launch",
  "Engagement & Community",
  "App Installs / Signups",
  "Sales & Conversions",
  "UGC Asset Creation",
];

export function CampaignCreationForm({
  defaultBrandName,
  defaultIndustry,
  categories,
}: {
  defaultBrandName: string;
  defaultIndustry: string;
  categories: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [brandName, setBrandName] = useState(defaultBrandName);
  const [objective, setObjective] = useState(OBJECTIVES[0]);
  const [industry, setIndustry] = useState(defaultIndustry || "D2C & Consumer");
  const [targetAudience, setTargetAudience] = useState("");
  const [preferredCategory, setPreferredCategory] = useState("");
  const [preferredNiche, setPreferredNiche] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [requiredPlatform, setRequiredPlatform] = useState<
    "instagram" | "youtube" | "linkedin" | "x" | "multi_platform"
  >("instagram");
  const [deliverableType, setDeliverableType] = useState("instagram_reel");
  const [creatorsRequired, setCreatorsRequired] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [submissionDeadline, setSubmissionDeadline] = useState("");
  const [usageRights, setUsageRights] = useState<
    "organic_only" | "30_days" | "90_days" | "6_months" | "12_months_perpetual"
  >("organic_only");
  const [exclusivity, setExclusivity] = useState<
    "none" | "30_days" | "60_days" | "90_days"
  >("none");
  const [revisionRounds, setRevisionRounds] = useState(2);
  const [budgetMin, setBudgetMin] = useState(10000);
  const [budgetMax, setBudgetMax] = useState(30000);
  const [description, setDescription] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  function submitCampaign(publishNow: boolean) {
    setError(null);
    startTransition(async () => {
      const res = await createCampaignAction({
        title,
        brandName,
        description,
        objective,
        industry,
        targetAudience,
        preferredCategory,
        preferredNiche,
        preferredLocation,
        requiredPlatform,
        deliverableType,
        creatorsRequired,
        startDate,
        endDate,
        applicationDeadline,
        submissionDeadline,
        usageRights,
        exclusivity,
        revisionRounds,
        budgetMin,
        budgetMax,
        additionalInstructions,
        publishNow,
      });

      if (res.error) {
        setError(res.error);
        return;
      }

      router.push(res.campaignId ? `/campaigns/${res.campaignId}` : "/campaigns");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitCampaign(true);
      }}
      className="max-w-4xl space-y-6"
    >
      {error ? (
        <Alert variant="error" title="Validation Error">
          {error}
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Campaign Brief &amp; Objectives</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field htmlFor="cTitle" label="Campaign Title" required>
              <Input
                id="cTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Summer Skincare Reel Launch"
                required
              />
            </Field>

            <Field htmlFor="cBrand" label="Brand Name" required>
              <Input
                id="cBrand"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                required
              />
            </Field>

            <Field htmlFor="cObj" label="Campaign Objective" required>
              <Select
                id="cObj"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              >
                {OBJECTIVES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </Field>

            <Field htmlFor="cInd" label="Industry" required>
              <Input
                id="cInd"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                required
              />
            </Field>
          </div>

          <Field htmlFor="cAud" label="Target Audience" required>
            <Input
              id="cAud"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g., Urban skincare shoppers aged 20-35 in Tier-1 Indian cities"
              required
            />
          </Field>

          <Field htmlFor="cDesc" label="Campaign Description" required>
            <Textarea
              id="cDesc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline your campaign story, key talking points, and expected creator angle..."
              required
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Creator Fit, Deliverables &amp; Budget</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field htmlFor="cPlatform" label="Required Platform" required>
              <Select
                id="cPlatform"
                value={requiredPlatform}
                onChange={(e) =>
                  setRequiredPlatform(e.target.value as "instagram")
                }
              >
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="linkedin">LinkedIn</option>
                <option value="x">X (Twitter)</option>
                <option value="multi_platform">Multi-Platform</option>
              </Select>
            </Field>

            <Field htmlFor="cDeliv" label="Primary Deliverable" required>
              <Select
                id="cDeliv"
                value={deliverableType}
                onChange={(e) => setDeliverableType(e.target.value)}
              >
                {DELIVERABLE_FORMATS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field htmlFor="cCount" label="Creators Required" required>
              <Input
                id="cCount"
                type="number"
                min={1}
                max={100}
                value={creatorsRequired}
                onChange={(e) =>
                  setCreatorsRequired(Number(e.target.value) || 1)
                }
              />
            </Field>

            <Field htmlFor="cCat" label="Preferred Category">
              <Select
                id="cCat"
                value={preferredCategory}
                onChange={(e) => setPreferredCategory(e.target.value)}
              >
                <option value="">Any Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </Field>

            <Field htmlFor="cNiche" label="Preferred Niche">
              <Input
                id="cNiche"
                value={preferredNiche}
                onChange={(e) => setPreferredNiche(e.target.value)}
                placeholder="e.g., Clean Beauty, Street Food"
              />
            </Field>

            <Field htmlFor="cLoc" label="Preferred Location">
              <Input
                id="cLoc"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                placeholder="e.g., Mumbai, Pan-India"
              />
            </Field>

            <Field htmlFor="cBMin" label="Min Budget per Creator (₹)" required>
              <Input
                id="cBMin"
                type="number"
                min={0}
                value={budgetMin}
                onChange={(e) => setBudgetMin(Number(e.target.value) || 0)}
                required
              />
            </Field>

            <Field htmlFor="cBMax" label="Max Budget per Creator (₹)" required>
              <Input
                id="cBMax"
                type="number"
                min={0}
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value) || 0)}
                required
              />
            </Field>

            <Field htmlFor="cRev" label="Revision Rounds">
              <Input
                id="cRev"
                type="number"
                min={0}
                max={10}
                value={revisionRounds}
                onChange={(e) =>
                  setRevisionRounds(Number(e.target.value) || 0)
                }
              />
            </Field>

            <Field htmlFor="cUsage" label="Usage Rights">
              <Select
                id="cUsage"
                value={usageRights}
                onChange={(e) => setUsageRights(e.target.value as "organic_only")}
              >
                <option value="organic_only">Organic Repost Only</option>
                <option value="30_days">30 Days</option>
                <option value="90_days">90 Days</option>
                <option value="6_months">6 Months</option>
                <option value="12_months_perpetual">12 Months / Extended</option>
              </Select>
            </Field>

            <Field htmlFor="cExcl" label="Exclusivity">
              <Select
                id="cExcl"
                value={exclusivity}
                onChange={(e) => setExclusivity(e.target.value as "none")}
              >
                <option value="none">None</option>
                <option value="30_days">30 Days</option>
                <option value="60_days">60 Days</option>
                <option value="90_days">90 Days</option>
              </Select>
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timeline &amp; Additional Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field htmlFor="cStart" label="Start Date">
              <Input
                id="cStart"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </Field>
            <Field htmlFor="cEnd" label="End Date">
              <Input
                id="cEnd"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </Field>
            <Field htmlFor="cAppDl" label="Application Deadline">
              <Input
                id="cAppDl"
                type="date"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
              />
            </Field>
            <Field htmlFor="cSubDl" label="Submission Deadline">
              <Input
                id="cSubDl"
                type="date"
                value={submissionDeadline}
                onChange={(e) => setSubmissionDeadline(e.target.value)}
              />
            </Field>
          </div>

          <Field
            htmlFor="cNotes"
            label="Additional Instructions / Dos &amp; Don'ts (Optional)"
          >
            <Textarea
              id="cNotes"
              rows={3}
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="Brand guidelines, mandatory hashtags, or disclosures..."
            />
          </Field>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              isLoading={isPending}
              onClick={() => submitCampaign(false)}
            >
              Save as Draft
            </Button>
            <Button type="submit" isLoading={isPending}>
              Publish Campaign
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
