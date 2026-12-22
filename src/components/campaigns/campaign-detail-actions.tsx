"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  reviewProposalAction,
  submitCampaignApplicationAction,
  updateCampaignStatusAction,
} from "@/app/actions/campaigns";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  LinkButton,
  Textarea,
} from "@/components/ui";
import { formatInr } from "@/services/pricing/pricing-engine";

export function BusinessCampaignStatusControls({
  campaignId,
  status,
}: {
  campaignId: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleChange(nextStatus: "published" | "closed") {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateCampaignStatusAction(campaignId, nextStatus);
      setFeedback(res.error ?? res.success ?? null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === "draft" || status === "closed" ? (
        <Button
          size="sm"
          isLoading={isPending}
          onClick={() => handleChange("published")}
        >
          Publish Campaign
        </Button>
      ) : null}
      {status === "published" ? (
        <Button
          size="sm"
          variant="outline"
          isLoading={isPending}
          onClick={() => handleChange("closed")}
        >
          Close Applications
        </Button>
      ) : null}
      {feedback ? (
        <span className="text-xs text-ink-secondary">{feedback}</span>
      ) : null}
    </div>
  );
}

export function CreatorApplicationForm({
  campaignId,
  defaultDeliverables,
  defaultBid,
}: {
  campaignId: string;
  defaultDeliverables: string;
  defaultBid: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [pitchSummary, setPitchSummary] = useState("");
  const [suggestedApproach, setSuggestedApproach] = useState("");
  const [proposedDeliverables, setProposedDeliverables] =
    useState(defaultDeliverables);
  const [bidAmount, setBidAmount] = useState(defaultBid || 10000);
  const [estimatedTimelineDays, setEstimatedTimelineDays] = useState(7);
  const [portfolioLinks, setPortfolioLinks] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const res = await submitCampaignApplicationAction({
        campaignId,
        pitchSummary,
        suggestedApproach,
        proposedDeliverables,
        bidAmount,
        estimatedTimelineDays,
        portfolioLinks,
        additionalNotes,
      });

      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess(res.success ?? "Submitted!");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit Proposal &amp; Bid</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        ) : null}
        {success ? (
          <Alert variant="success" className="mb-4">
            {success}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field htmlFor="appPitch" label="Proposal Pitch" required>
            <Textarea
              id="appPitch"
              rows={3}
              value={pitchSummary}
              onChange={(e) => setPitchSummary(e.target.value)}
              placeholder="Explain why your audience and style are a strong fit for this campaign..."
              required
            />
          </Field>

          <Field
            htmlFor="appApproach"
            label="Suggested Campaign Approach"
            required
          >
            <Textarea
              id="appApproach"
              rows={3}
              value={suggestedApproach}
              onChange={(e) => setSuggestedApproach(e.target.value)}
              placeholder="Share your creative hook, format, and execution plan..."
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              htmlFor="appDeliv"
              label="Proposed Deliverables"
              required
            >
              <Input
                id="appDeliv"
                value={proposedDeliverables}
                onChange={(e) => setProposedDeliverables(e.target.value)}
                required
              />
            </Field>
            <Field htmlFor="appBid" label="Your Bid (₹ INR)" required>
              <Input
                id="appBid"
                type="number"
                min={500}
                value={bidAmount}
                onChange={(e) => setBidAmount(Number(e.target.value) || 0)}
                required
              />
            </Field>
            <Field htmlFor="appDays" label="Timeline (Days)" required>
              <Input
                id="appDays"
                type="number"
                min={1}
                max={180}
                value={estimatedTimelineDays}
                onChange={(e) =>
                  setEstimatedTimelineDays(Number(e.target.value) || 7)
                }
                required
              />
            </Field>
          </div>

          <Field
            htmlFor="appLinks"
            label="Relevant Portfolio Links (one per line or comma-separated)"
          >
            <Textarea
              id="appLinks"
              rows={2}
              value={portfolioLinks}
              onChange={(e) => setPortfolioLinks(e.target.value)}
              placeholder="https://instagram.com/reel/..."
            />
          </Field>

          <Field htmlFor="appNotes" label="Additional Notes (Optional)">
            <Input
              id="appNotes"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Any dependencies, product shipping notes, etc."
            />
          </Field>

          <div className="flex justify-end">
            <Button type="submit" isLoading={isPending}>
              Submit Application
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export interface ProposalReviewItem {
  applicationId: string;
  campaignId: string;
  creatorUserId: string;
  creatorName: string;
  status: string;
  bidAmount: number;
  estimatedTimelineDays: number;
  proposedDeliverables: string;
  pitchSummary: string;
  suggestedApproach: string;
  businessFeedback: string | null;
  collaborationId?: string | null;
}

export function BusinessProposalReviewList({
  items,
}: {
  items: ProposalReviewItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleDecision(
    item: ProposalReviewItem,
    decision:
      | "shortlisted"
      | "clarification_requested"
      | "accepted"
      | "rejected",
  ) {
    setBanner(null);
    startTransition(async () => {
      const res = await reviewProposalAction({
        applicationId: item.applicationId,
        campaignId: item.campaignId,
        decision,
        feedback: feedbackById[item.applicationId] ?? "",
      });
      if (res.error) {
        setBanner({ type: "error", text: res.error });
        return;
      }
      setBanner({
        type: "success",
        text: res.success ?? "Proposal updated.",
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {banner ? (
        <Alert variant={banner.type === "error" ? "error" : "success"}>
          {banner.text}
        </Alert>
      ) : null}

      {items.map((item) => (
        <Card key={item.applicationId}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{item.creatorName}</CardTitle>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Bid: <strong>{formatInr(item.bidAmount)}</strong> ·{" "}
                  {item.estimatedTimelineDays} days ·{" "}
                  {item.proposedDeliverables}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    item.status === "accepted"
                      ? "success"
                      : item.status === "shortlisted"
                        ? "forest"
                        : item.status === "rejected"
                          ? "error"
                          : "warning"
                  }
                >
                  {item.status.replace(/_/g, " ")}
                </Badge>
                <LinkButton
                  href={`/creators/${item.creatorUserId}`}
                  variant="outline"
                  size="sm"
                >
                  Profile
                </LinkButton>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-ink-primary">
              <strong>Pitch:</strong> {item.pitchSummary}
            </div>
            <div className="text-sm text-ink-secondary">
              <strong>Approach:</strong> {item.suggestedApproach}
            </div>

            {item.collaborationId ? (
              <LinkButton href={`/collaborations/${item.collaborationId}`} size="sm">
                Open Collaboration Workspace
              </LinkButton>
            ) : (
              <>
                <Textarea
                  rows={2}
                  placeholder="Optional feedback or clarification request for creator..."
                  value={feedbackById[item.applicationId] ?? ""}
                  onChange={(e) =>
                    setFeedbackById((prev) => ({
                      ...prev,
                      [item.applicationId]: e.target.value,
                    }))
                  }
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleDecision(item, "accepted")}
                  >
                    Accept &amp; Start Collaboration
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleDecision(item, "shortlisted")}
                  >
                    Shortlist
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() =>
                      handleDecision(item, "clarification_requested")
                    }
                  >
                    Request Clarification
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => handleDecision(item, "rejected")}
                    className="text-status-error"
                  >
                    Reject
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
