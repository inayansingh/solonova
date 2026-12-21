"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getHomePathForRole } from "@/lib/supabase/auth";
import { profileUpdateSchema } from "@/lib/validation/auth";

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function selectInitialRoleAction(
  selectedRole: "business" | "creator",
): Promise<{ error?: string }> {
  if (selectedRole !== "business" && selectedRole !== "creator") {
    return { error: "Please select a valid account type." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.rpc("set_initial_account_role", {
    selected_role: selectedRole,
  });

  if (error) {
    return {
      error:
        error.message ||
        "Could not assign account type. Ensure the Phase 3 SQL migration has been run in Supabase.",
    };
  }

  revalidatePath("/", "layout");
  redirect(getHomePathForRole(selectedRole));
}

export async function updateProfileAction(
  input: unknown,
): Promise<{ error?: string; success?: boolean }> {
  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update your profile." };
  }

  const { error } = await supabase
    .from("users")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      state: parsed.data.state || null,
      country: parsed.data.country,
      preferred_language: parsed.data.preferredLanguage,
      email_notifications: parsed.data.emailNotifications,
    })
    .eq("id", user.id);

  if (error) {
    return {
      error:
        "Could not save profile changes. Please verify database migrations and try again.",
    };
  }

  revalidatePath("/account");
  revalidatePath("/business");
  revalidatePath("/creator");
  return { success: true };
}
