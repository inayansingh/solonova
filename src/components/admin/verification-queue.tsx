"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { reviewCreatorVerificationAction } from "@/app/actions/admin-verification";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Select,
  Textarea,
} from "@/components/ui";
import { VERIFICATION_STATUS_META } from "@/services/verification/types";
import type { VerificationStatus } from "@/types/domain";

export interface VerificationQueueItem {
  id: string;
  userId: string;
  kind: "identity" | "liveness";
  creatorName: string;
  providerName: string;
  isDemo: boolean;
  providerReferenceId: string | null;
  status: VerificationStatus;
  submittedAt: string | null;
  reviewNotes: string | null;
}

export function AdminVerificationQueue({
  identityItems,
  livenessItems,
}: {
  identityItems: VerificationQueueItem[];
  livenessItems: VerificationQueueItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"identity" | "liveness">("identity");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [notesById, setNotesById] = React.useState<Record<string, string>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const activeItems = tab === "identity" ? identityItems : livenessItems;
  const filteredItems =
    statusFilter === "all"
      ? activeItems
      : activeItems.filter((item) => item.status === statusFilter);

  async function handleReview(
    item: VerificationQueueItem,
    decision: "verified" | "failed" | "manual_review_required",
  ) {
    setBusyId(item.id);
    setFeedback(null);
    const res = await reviewCreatorVerificationAction({
      kind: item.kind,
      recordId: item.id,
      userId: item.userId,
      decision,
      notes: notesById[item.id] ?? item.reviewNotes ?? "",
    });
    setBusyId(null);

    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }

    setFeedback({
      type: "success",
      text: res.success ?? "Verification updated.",
    });
    router.refresh();
  }

  return (
    <div className="max-w-5xl space-y-6">
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "error" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("identity")}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              tab === "identity"
                ? "border-forest bg-forest text-white"
                : "border-border-default bg-white text-ink-secondary hover:bg-surface-hover"
            }`}
          >
            Identity Queue ({identityItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("liveness")}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              tab === "liveness"
                ? "border-forest bg-forest text-white"
                : "border-border-default bg-white text-ink-secondary hover:bg-surface-hover"
            }`}
          >
            Face / Liveness Queue ({livenessItems.length})
          </button>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter verification status"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="manual_review_required">
              Manual Review Required
            </option>
            <option value="verified">Verified</option>
            <option value="failed">Failed</option>
            <option value="not_started">Not Started</option>
          </Select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          title="No verification requests match this filter"
          description="Requests initiated from Creator Onboarding will appear here for authorised administrator review."
        />
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const meta = VERIFICATION_STATUS_META[item.status];
            const isBusy = busyId === item.id;

            return (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">
                        {item.creatorName}
                      </CardTitle>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Provider: <code>{item.providerName}</code> • Ref:{" "}
                        <code>{item.providerReferenceId ?? "—"}</code>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isDemo ? (
                        <Badge variant="warning">Demo Mode</Badge>
                      ) : null}
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-xs text-ink-secondary">
                    Submitted:{" "}
                    {item.submittedAt
                      ? new Date(item.submittedAt).toLocaleString("en-IN")
                      : "Not submitted yet"}
                  </div>

                  <Textarea
                    rows={2}
                    placeholder="Optional review notes (sent to creator notification on decision)..."
                    value={notesById[item.id] ?? item.reviewNotes ?? ""}
                    onChange={(e) =>
                      setNotesById((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleReview(item, "verified")}
                    >
                      Approve (Mark Verified)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() =>
                        handleReview(item, "manual_review_required")
                      }
                    >
                      Flag Manual Review
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isBusy}
                      onClick={() => handleReview(item, "failed")}
                      className="text-status-error hover:bg-status-error/10"
                    >
                      Reject / Mark Failed
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
