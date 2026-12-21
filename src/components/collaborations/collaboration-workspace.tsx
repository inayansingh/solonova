"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  markCollaborationInProgressAction,
  markPublishedOrCompletedAction,
  reviewCollaborationSubmissionAction,
  submitCollaborationContentAction,
} from "@/app/actions/collaborations";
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
  Textarea,
} from "@/components/ui";
import { formatInr } from "@/services/pricing/pricing-engine";
import type { DeliverableStatus } from "@/types/domain";

const STATUS_ORDER: DeliverableStatus[] = [
  "not_started",
  "in_progress",
  "submitted",
  "under_review",
  "revision_requested",
  "approved",
  "published",
  "completed",
];

export interface SubmissionRow {
  id: string;
  content_type: string;
  content_url: string;
  caption: string | null;
  notes: string | null;
  version: number;
  created_at: string;
}

export interface RevisionRow {
  id: string;
  instructions: string;
  created_at: string;
}

export interface ApprovalRow {
  id: string;
  notes: string | null;
  approved_at: string;
}

export interface ActivityRow {
  id: string;
  action_type: string;
  summary: string;
  created_at: string;
}

export function CollaborationWorkspace({
  collaborationId,
  viewerRole,
  isCreatorParticipant,
  isBusinessParticipant,
  deliverableStatus,
  agreedDeliverables,
  agreedPrice,
  submissionDeadline,
  publishedUrl,
  campaignTitle,
  brandName,
  campaignDescription,
  submissions,
  revisions,
  approvals,
  activities,
}: {
  collaborationId: string;
  viewerRole: string;
  isCreatorParticipant: boolean;
  isBusinessParticipant: boolean;
  deliverableStatus: DeliverableStatus;
  agreedDeliverables: string;
  agreedPrice: number;
  submissionDeadline: string | null;
  publishedUrl: string | null;
  campaignTitle: string;
  brandName: string;
  campaignDescription: string;
  submissions: SubmissionRow[];
  revisions: RevisionRow[];
  approvals: ApprovalRow[];
  activities: ActivityRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Creator submission state
  const [contentType, setContentType] = useState<
    | "reel_link"
    | "video_file_link"
    | "image_link"
    | "story_evidence"
    | "post_url"
    | "document_link"
  >("reel_link");
  const [contentUrl, setContentUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [notes, setNotes] = useState("");

  // Business review state
  const [reviewNotes, setReviewNotes] = useState("");

  // Publish state
  const [liveUrl, setLiveUrl] = useState(publishedUrl ?? "");

  const latestSubmission = submissions[0] ?? null;

  function runAction(fn: () => Promise<{ error?: string; success?: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({ type: "success", text: res.success ?? "Updated" });
      router.refresh();
    });
  }

  return (
    <div className="max-w-5xl space-y-6">
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "error" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      {/* Overview & Agreed Terms */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{campaignTitle}</CardTitle>
              <p className="mt-0.5 text-xs text-ink-muted">
                Brand: {brandName} · Role view: {viewerRole}
              </p>
            </div>
            <Badge
              variant={
                deliverableStatus === "completed" ||
                deliverableStatus === "approved"
                  ? "success"
                  : deliverableStatus === "revision_requested"
                    ? "warning"
                    : "forest"
              }
            >
              {deliverableStatus.replace(/_/g, " ").toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-ink-secondary">{campaignDescription}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border p-3">
              <div className="text-xs text-ink-muted">Agreed Deliverables</div>
              <div className="mt-1 text-sm font-semibold text-ink-primary">
                {agreedDeliverables}
              </div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="text-xs text-ink-muted">Agreed Fee</div>
              <div className="mt-1 text-sm font-semibold text-ink-primary">
                {formatInr(agreedPrice)}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                Settlement / escrow is a future-phase feature
              </div>
            </div>
            <div className="rounded-lg border border-border p-3">
              <div className="text-xs text-ink-muted">Submission Deadline</div>
              <div className="mt-1 text-sm font-semibold text-ink-primary">
                {submissionDeadline || "As agreed in brief"}
              </div>
            </div>
          </div>

          {/* 8-State Deliverable Checklist */}
          <div className="flex flex-wrap gap-2 pt-2">
            {STATUS_ORDER.map((st) => {
              const active = st === deliverableStatus;
              return (
                <span
                  key={st}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    active
                      ? "border-forest bg-forest text-white"
                      : "border-border bg-surface-secondary text-ink-muted"
                  }`}
                >
                  {st.replace(/_/g, " ")}
                </span>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Creator Actions */}
      {isCreatorParticipant && deliverableStatus !== "completed" ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Creator Content Delivery</CardTitle>
              {deliverableStatus === "not_started" ? (
                <Button
                  size="sm"
                  variant="outline"
                  isLoading={isPending}
                  onClick={() =>
                    runAction(() =>
                      markCollaborationInProgressAction(collaborationId),
                    )
                  }
                >
                  Mark In Progress
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {deliverableStatus === "approved" ? (
              <div className="space-y-3 rounded-lg border border-forest/30 bg-forest-soft p-4">
                <div className="text-sm font-medium text-forest-deep">
                  Deliverable approved! Publish your content and record the live
                  URL below.
                </div>
                <div className="flex flex-wrap gap-3">
                  <Input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://instagram.com/reel/..."
                    className="flex-1"
                  />
                  <Button
                    isLoading={isPending}
                    onClick={() =>
                      runAction(() =>
                        markPublishedOrCompletedAction({
                          collaborationId,
                          action: "published",
                          publishedUrl: liveUrl,
                        }),
                      )
                    }
                  >
                    Mark as Published
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(async () => {
                    const res = await submitCollaborationContentAction({
                      collaborationId,
                      contentType,
                      contentUrl,
                      caption,
                      notes,
                    });
                    if (!res.error) {
                      setContentUrl("");
                      setCaption("");
                      setNotes("");
                    }
                    return res;
                  });
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field htmlFor="subType" label="Submission Type" required>
                    <Select
                      id="subType"
                      value={contentType}
                      onChange={(e) =>
                        setContentType(e.target.value as "reel_link")
                      }
                    >
                      <option value="reel_link">Reel Draft / Link</option>
                      <option value="video_file_link">Video File Link</option>
                      <option value="image_link">Image / Carousel Link</option>
                      <option value="story_evidence">Story Evidence Link</option>
                      <option value="post_url">Post URL</option>
                      <option value="document_link">Supporting Document</option>
                    </Select>
                  </Field>

                  <Field
                    htmlFor="subUrl"
                    label="Content / Preview URL"
                    required
                  >
                    <Input
                      id="subUrl"
                      type="url"
                      value={contentUrl}
                      onChange={(e) => setContentUrl(e.target.value)}
                      placeholder="https://drive.google.com/... or https://instagram.com/..."
                      required
                    />
                  </Field>
                </div>

                <Field htmlFor="subCaption" label="Proposed Caption (Optional)">
                  <Textarea
                    id="subCaption"
                    rows={2}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Caption, hashtags, and brand disclosures..."
                  />
                </Field>

                <Field htmlFor="subNotes" label="Notes for Brand (Optional)">
                  <Input
                    id="subNotes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Summary of changes or context..."
                  />
                </Field>

                <div className="flex justify-end">
                  <Button type="submit" isLoading={isPending}>
                    Submit Deliverable for Review
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* Business Review Controls */}
      {isBusinessParticipant && deliverableStatus !== "completed" ? (
        <Card>
          <CardHeader>
            <CardTitle>Business Review &amp; Approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {deliverableStatus === "published" ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-forest/30 bg-forest-soft p-4">
                <div className="text-sm text-forest-deep">
                  Creator marked deliverable as Published
                  {publishedUrl ? (
                    <>
                      {" "}
                      —{" "}
                      <a
                        href={publishedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold underline"
                      >
                        View Live Post
                      </a>
                    </>
                  ) : null}
                  .
                </div>
                <Button
                  isLoading={isPending}
                  onClick={() =>
                    runAction(() =>
                      markPublishedOrCompletedAction({
                        collaborationId,
                        action: "completed",
                      }),
                    )
                  }
                >
                  Mark Collaboration Completed
                </Button>
              </div>
            ) : !latestSubmission ? (
              <p className="text-sm text-ink-secondary">
                Waiting for the creator to submit the first deliverable version.
              </p>
            ) : (
              <>
                <Textarea
                  rows={2}
                  placeholder="Add approval notes or clear revision instructions..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    isLoading={isPending}
                    onClick={() =>
                      runAction(() =>
                        reviewCollaborationSubmissionAction({
                          collaborationId,
                          submissionId: latestSubmission.id,
                          decision: "approved",
                          notes: reviewNotes,
                        }),
                      )
                    }
                  >
                    Approve Deliverable
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={isPending}
                    onClick={() =>
                      runAction(() =>
                        reviewCollaborationSubmissionAction({
                          collaborationId,
                          submissionId: latestSubmission.id,
                          decision: "under_review",
                          notes: reviewNotes,
                        }),
                      )
                    }
                  >
                    Mark Under Review
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    isLoading={isPending}
                    onClick={() =>
                      runAction(() =>
                        reviewCollaborationSubmissionAction({
                          collaborationId,
                          submissionId: latestSubmission.id,
                          decision: "revision_requested",
                          notes: reviewNotes,
                        }),
                      )
                    }
                    className="text-status-warning"
                  >
                    Request Revision
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* Submission Versions & Revision/Approval History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Submitted Content ({submissions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {submissions.length === 0 ? (
              <EmptyState
                title="No submissions yet"
                description="Submitted links, captions, and versions will appear here."
              />
            ) : (
              submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-lg border border-border p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="forest">v{sub.version}</Badge>
                    <span className="text-xs text-ink-muted">
                      {new Date(sub.created_at).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <a
                    href={sub.content_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 block break-all text-sm font-medium text-forest hover:underline"
                  >
                    {sub.content_url}
                  </a>
                  {sub.caption ? (
                    <p className="mt-1.5 text-xs text-ink-secondary">
                      <strong>Caption:</strong> {sub.caption}
                    </p>
                  ) : null}
                  {sub.notes ? (
                    <p className="mt-1 text-xs text-ink-muted">
                      <strong>Notes:</strong> {sub.notes}
                    </p>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity, Revisions &amp; Approvals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {revisions.map((rev) => (
              <Alert key={rev.id} variant="warning" title="Revision Requested">
                {rev.instructions}
              </Alert>
            ))}
            {approvals.map((app) => (
              <Alert key={app.id} variant="success" title="Approved">
                {app.notes || "Deliverable approved."}{" "}
                <span className="block text-[11px] opacity-80">
                  {new Date(app.approved_at).toLocaleString("en-IN")}
                </span>
              </Alert>
            ))}
            {activities.length === 0 ? (
              <p className="text-sm text-ink-secondary">
                No activity recorded yet.
              </p>
            ) : (
              <div className="space-y-2 border-t border-border pt-3">
                {activities.map((act) => (
                  <div key={act.id} className="text-xs text-ink-secondary">
                    <span className="font-medium text-ink-primary">
                      {new Date(act.created_at).toLocaleString("en-IN")}:
                    </span>{" "}
                    {act.summary}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
