"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { adminReviewSchema } from "@/lib/validation/creator";

export interface AdminReviewResult {
  error?: string;
  success?: string;
}

export async function reviewCreatorVerificationAction(input: {
  kind: "identity" | "liveness";
  recordId: string;
  userId: string;
  decision: "verified" | "failed" | "manual_review_required";
  notes?: string;
}): Promise<AdminReviewResult> {
  const admin = await requireRole(["admin"]);
  const parsed = adminReviewSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review input" };
  }

  const supabase = await createClient();
  const table =
    parsed.data.kind === "identity"
      ? "identity_verifications"
      : "liveness_verifications";

  const now = new Date().toISOString();
  const updatePayload: Record<string, string | null> = {
    status: parsed.data.decision,
    review_notes: parsed.data.notes || null,
    reviewed_by: admin.id,
    reviewed_at: now,
  };

  if (parsed.data.decision === "verified") {
    updatePayload.verified_at = now;
    updatePayload.failure_reason = null;
  } else if (parsed.data.decision === "failed") {
    updatePayload.failure_reason =
      parsed.data.notes || "Verification could not be approved. Please retry.";
  }

  const { error } = await supabase
    .from(table)
    .update(updatePayload)
    .eq("id", parsed.data.recordId);

  if (error) {
    return { error: error.message };
  }

  const label =
    parsed.data.kind === "identity"
      ? "Identity Verification"
      : "Face / Liveness Verification";
  const decisionLabel =
    parsed.data.decision === "verified"
      ? "approved"
      : parsed.data.decision === "failed"
        ? "marked as failed"
        : "flagged for manual review";

  await supabase.from("notifications").insert({
    user_id: parsed.data.userId,
    title: `${label} Update`,
    message: `Your ${label.toLowerCase()} status was ${decisionLabel}${parsed.data.notes ? `: ${parsed.data.notes}` : "."}`,
    category: "verification",
    action_url: "/creator/onboarding",
  });

  revalidatePath("/admin/verifications");
  revalidatePath("/admin");
  revalidatePath("/creator");
  revalidatePath("/creator/onboarding");

  return { success: `${label} updated to ${parsed.data.decision}.` };
}
