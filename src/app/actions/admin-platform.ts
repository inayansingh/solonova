"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";

export interface AdminPlatformResult {
  error?: string;
  success?: string;
}

export async function recordAdminAuditLog(input: {
  adminId: string;
  actionType: string;
  targetEntity: string;
  targetId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  await supabase.from("admin_audit_logs").insert({
    actor_admin_id: input.adminId,
    action_type: input.actionType,
    target_entity: input.targetEntity,
    target_id: input.targetId ?? null,
    summary: input.summary,
    metadata: input.metadata ?? {},
  });
}

const userStatusSchema = z.object({
  targetUserId: z.string().uuid(),
  nextStatus: z.enum(["active", "suspended"]),
  reason: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function updateUserAccountStatusAction(
  rawInput: z.input<typeof userStatusSchema>,
): Promise<AdminPlatformResult> {
  const admin = await requireRole(["admin"]);
  const parsed = userStatusSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (parsed.data.targetUserId === admin.id) {
    return { error: "You cannot suspend your own administrator account." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({ account_status: parsed.data.nextStatus })
    .eq("id", parsed.data.targetUserId);

  if (error) return { error: error.message };

  await recordAdminAuditLog({
    adminId: admin.id,
    actionType: `user_${parsed.data.nextStatus}`,
    targetEntity: "users",
    targetId: parsed.data.targetUserId,
    summary: `Administrator set account status to ${parsed.data.nextStatus}${parsed.data.reason ? `: ${parsed.data.reason}` : "."}`,
    metadata: { nextStatus: parsed.data.nextStatus },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  return { success: `User account marked as ${parsed.data.nextStatus}.` };
}

const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  description: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function createCreatorCategoryAction(
  rawInput: z.input<typeof categorySchema>,
): Promise<AdminPlatformResult> {
  const admin = await requireRole(["admin"]);
  const parsed = categorySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category" };
  }

  const slug = parsed.data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const supabase = await createClient();
  const { data: created, error } = await supabase
    .from("creator_categories")
    .insert({
      slug,
      name: parsed.data.name,
      description: parsed.data.description || null,
      is_active: true,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await recordAdminAuditLog({
    adminId: admin.id,
    actionType: "category_created",
    targetEntity: "creator_categories",
    targetId: created.id,
    summary: `Created creator category "${parsed.data.name}".`,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/creators");
  return { success: `Category "${parsed.data.name}" added.` };
}

export async function toggleCreatorCategoryAction(
  categoryId: string,
  isActive: boolean,
): Promise<AdminPlatformResult> {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("creator_categories")
    .update({ is_active: isActive })
    .eq("id", categoryId);

  if (error) return { error: error.message };

  await recordAdminAuditLog({
    adminId: admin.id,
    actionType: "category_toggled",
    targetEntity: "creator_categories",
    targetId: categoryId,
    summary: `Set category active status to ${isActive}.`,
  });

  revalidatePath("/admin/settings");
  return { success: `Category ${isActive ? "enabled" : "disabled"}.` };
}

export async function updatePlatformSettingAction(input: {
  key: string;
  value: boolean | number | string;
}): Promise<AdminPlatformResult> {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("platform_settings")
    .update({
      value: input.value,
      updated_by: admin.id,
      updated_at: new Date().toISOString(),
    })
    .eq("key", input.key);

  if (error) return { error: error.message };

  await recordAdminAuditLog({
    adminId: admin.id,
    actionType: "setting_updated",
    targetEntity: "platform_settings",
    targetId: input.key,
    summary: `Updated platform setting "${input.key}" to ${JSON.stringify(input.value)}.`,
  });

  revalidatePath("/admin/settings");
  return { success: `Updated "${input.key}".` };
}

export async function resolveReportedProfileAction(input: {
  reportId: string;
  status: "under_review" | "resolved" | "dismissed";
  adminNotes?: string;
}): Promise<AdminPlatformResult> {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("reported_profiles")
    .update({
      status: input.status,
      admin_notes: input.adminNotes || null,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", input.reportId);

  if (error) return { error: error.message };

  await recordAdminAuditLog({
    adminId: admin.id,
    actionType: `report_${input.status}`,
    targetEntity: "reported_profiles",
    targetId: input.reportId,
    summary: `Marked reported profile #${input.reportId.slice(0, 8)} as ${input.status}.`,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { success: `Report marked as ${input.status}.` };
}
