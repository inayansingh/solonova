"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const submitContentSchema = z.object({
  collaborationId: z.string().uuid(),
  contentType: z.enum([
    "reel_link",
    "video_file_link",
    "image_link",
    "story_evidence",
    "post_url",
    "document_link",
  ]),
  contentUrl: z
    .string()
    .trim()
    .refine(isSafeHttpUrl, "Enter a valid http:// or https:// URL"),
  caption: z.string().trim().max(2200).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

const reviewSubmissionSchema = z.object({
  collaborationId: z.string().uuid(),
  submissionId: z.string().uuid().optional(),
  decision: z.enum(["under_review", "revision_requested", "approved"]),
  notes: z.string().trim().max(1500).optional().or(z.literal("")),
});

const publishCompleteSchema = z.object({
  collaborationId: z.string().uuid(),
  action: z.enum(["published", "completed"]),
  publishedUrl: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (v) => {
        if (!v) return true;
        return isSafeHttpUrl(v);
      },
      { message: "Enter a valid http:// or https:// published URL" },
    ),
});

export interface CollabActionResult {
  error?: string;
  success?: string;
}

export async function markCollaborationInProgressAction(
  collaborationId: string,
): Promise<CollabActionResult> {
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("id, creator_user_id, business_user_id, deliverable_status")
    .eq("id", collaborationId)
    .maybeSingle();

  if (
    !collab ||
    (collab.creator_user_id !== viewer.id && viewer.role !== "admin")
  ) {
    return { error: "Only the assigned creator can start this deliverable." };
  }

  if (
    collab.deliverable_status === "approved" ||
    collab.deliverable_status === "published" ||
    collab.deliverable_status === "completed"
  ) {
    return {
      error: "Approved or completed deliverables cannot be moved back to In Progress.",
    };
  }

  const { error } = await supabase
    .from("campaign_collaborations")
    .update({ deliverable_status: "in_progress" })
    .eq("id", collaborationId);

  if (error) return { error: error.message };

  await supabase.from("collaboration_activity_logs").insert({
    collaboration_id: collaborationId,
    actor_user_id: viewer.id,
    action_type: "status_change",
    summary: "Creator marked deliverable as In Progress.",
  });

  revalidatePath(`/collaborations/${collaborationId}`);
  return { success: "Deliverable marked In Progress." };
}

export async function submitCollaborationContentAction(
  rawInput: z.input<typeof submitContentSchema>,
): Promise<CollabActionResult> {
  const viewer = await requireAuthenticatedProfile();
  const parsed = submitContentSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid submission" };
  }

  const supabase = await createClient();
  const { collaborationId, contentType, contentUrl, caption, notes } =
    parsed.data;

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("id, creator_user_id, business_user_id, deliverable_status")
    .eq("id", collaborationId)
    .maybeSingle();

  if (
    !collab ||
    (collab.creator_user_id !== viewer.id && viewer.role !== "admin")
  ) {
    return { error: "Only the assigned creator can submit content." };
  }

  if (
    collab.deliverable_status === "approved" ||
    collab.deliverable_status === "published" ||
    collab.deliverable_status === "completed"
  ) {
    return {
      error: "This deliverable is already approved and locked from further submissions.",
    };
  }

  const { count } = await supabase
    .from("content_submissions")
    .select("id", { count: "exact", head: true })
    .eq("collaboration_id", collaborationId);

  const version = (count ?? 0) + 1;

  const { error: subErr } = await supabase.from("content_submissions").insert({
    collaboration_id: collaborationId,
    submitted_by: viewer.id,
    content_type: contentType,
    content_url: contentUrl,
    caption: caption || null,
    notes: notes || null,
    version,
  });

  if (subErr) return { error: subErr.message };

  await supabase
    .from("campaign_collaborations")
    .update({ deliverable_status: "submitted", status: "in_review" })
    .eq("id", collaborationId);

  await supabase.from("collaboration_activity_logs").insert({
    collaboration_id: collaborationId,
    actor_user_id: viewer.id,
    action_type: "content_submitted",
    summary: `Creator submitted content version v${version} (${contentType.replace(/_/g, " ")}).`,
  });

  await supabase.from("notifications").insert({
    user_id: collab.business_user_id,
    title: "Deliverable Submitted for Review",
    message: `Creator submitted content v${version} for review.`,
    category: "collaboration",
    action_url: `/collaborations/${collaborationId}`,
  });

  revalidatePath(`/collaborations/${collaborationId}`);
  revalidatePath("/collaborations");
  return { success: `Content v${version} submitted for business review.` };
}

export async function reviewCollaborationSubmissionAction(
  rawInput: z.input<typeof reviewSubmissionSchema>,
): Promise<CollabActionResult> {
  const viewer = await requireAuthenticatedProfile();
  const parsed = reviewSubmissionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review" };
  }

  const supabase = await createClient();
  const { collaborationId, submissionId, decision, notes } = parsed.data;

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("id, creator_user_id, business_user_id")
    .eq("id", collaborationId)
    .maybeSingle();

  if (
    !collab ||
    (collab.business_user_id !== viewer.id && viewer.role !== "admin")
  ) {
    return { error: "Only the campaign business can review deliverables." };
  }

  if (decision === "revision_requested") {
    if (!notes?.trim()) {
      return {
        error: "Please provide clear revision instructions for the creator.",
      };
    }
    await supabase.from("revision_requests").insert({
      collaboration_id: collaborationId,
      submission_id: submissionId ?? null,
      requested_by: viewer.id,
      instructions: notes.trim(),
    });
  } else if (decision === "approved") {
    await supabase.from("approvals").insert({
      collaboration_id: collaborationId,
      submission_id: submissionId ?? null,
      approved_by: viewer.id,
      notes: notes || null,
    });
  }

  const { error } = await supabase
    .from("campaign_collaborations")
    .update({ deliverable_status: decision })
    .eq("id", collaborationId);

  if (error) return { error: error.message };

  const summaryMap = {
    under_review: "Business marked submission as Under Review.",
    revision_requested: `Business requested revisions: ${notes}`,
    approved: `Business approved the deliverable${notes ? `: ${notes}` : "."}`,
  };

  await supabase.from("collaboration_activity_logs").insert({
    collaboration_id: collaborationId,
    actor_user_id: viewer.id,
    action_type: decision,
    summary: summaryMap[decision],
  });

  await supabase.from("notifications").insert({
    user_id: collab.creator_user_id,
    title: "Deliverable Review Update",
    message: summaryMap[decision],
    category: "collaboration",
    action_url: `/collaborations/${collaborationId}`,
  });

  revalidatePath(`/collaborations/${collaborationId}`);
  revalidatePath("/collaborations");
  return { success: `Deliverable updated to ${decision.replace(/_/g, " ")}.` };
}

export async function markPublishedOrCompletedAction(
  rawInput: z.input<typeof publishCompleteSchema>,
): Promise<CollabActionResult> {
  const viewer = await requireAuthenticatedProfile();
  const parsed = publishCompleteSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid action" };
  }

  const supabase = await createClient();
  const { collaborationId, action, publishedUrl } = parsed.data;

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("id, creator_user_id, business_user_id, deliverable_status")
    .eq("id", collaborationId)
    .maybeSingle();

  if (!collab) return { error: "Collaboration not found." };

  if (action === "published") {
    if (collab.creator_user_id !== viewer.id && viewer.role !== "admin") {
      return { error: "Only the creator can mark content as published." };
    }
    if (
      collab.deliverable_status !== "approved" &&
      collab.deliverable_status !== "published"
    ) {
      return {
        error: "Deliverables must be approved by the business before publishing.",
      };
    }
    const { error } = await supabase
      .from("campaign_collaborations")
      .update({
        deliverable_status: "published",
        published_url: publishedUrl || null,
      })
      .eq("id", collaborationId);
    if (error) return { error: error.message };

    await supabase.from("collaboration_activity_logs").insert({
      collaboration_id: collaborationId,
      actor_user_id: viewer.id,
      action_type: "published",
      summary: `Creator marked deliverable as Published${publishedUrl ? ` (${publishedUrl})` : "."}`,
    });

    await supabase.from("notifications").insert({
      user_id: collab.business_user_id,
      title: "Campaign Content Published",
      message: `The creator published the approved deliverable.`,
      category: "collaboration",
      action_url: `/collaborations/${collaborationId}`,
    });

    revalidatePath(`/collaborations/${collaborationId}`);
    revalidatePath("/collaborations");
    return { success: "Deliverable marked as Published." };
  }

  if (collab.business_user_id !== viewer.id && viewer.role !== "admin") {
    return { error: "Only the business owner can mark collaboration Completed." };
  }

  if (
    collab.deliverable_status !== "approved" &&
    collab.deliverable_status !== "published" &&
    collab.deliverable_status !== "completed"
  ) {
    return {
      error: "Approve the deliverable before marking the collaboration Completed.",
    };
  }

  const { error } = await supabase
    .from("campaign_collaborations")
    .update({
      deliverable_status: "completed",
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", collaborationId);

  if (error) return { error: error.message };

  await supabase.from("collaboration_activity_logs").insert({
    collaboration_id: collaborationId,
    actor_user_id: viewer.id,
    action_type: "completed",
    summary: "Business marked collaboration as Completed.",
  });

  await supabase.from("notifications").insert({
    user_id: collab.creator_user_id,
    title: "Collaboration Completed",
    message: "The business marked your collaboration as Completed.",
    category: "collaboration",
    action_url: `/collaborations/${collaborationId}`,
  });

  revalidatePath(`/collaborations/${collaborationId}`);
  revalidatePath("/collaborations");
  return { success: "Collaboration marked as Completed." };
}
