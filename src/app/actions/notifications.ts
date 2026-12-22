"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";

export async function markNotificationReadAction(notificationId: string) {
  const profile = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", profile.id);

  if (error) {
    return { ok: false, error: "Could not update notification." };
  }

  revalidatePath("/notifications");
  return { ok: true };
}

export async function markAllNotificationsReadAction() {
  const profile = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", profile.id)
    .eq("is_read", false);

  if (error) {
    return { ok: false, error: "Could not mark notifications as read." };
  }

  revalidatePath("/notifications");
  return { ok: true };
}
