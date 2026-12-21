import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { UserRole } from "@/types/domain";

export interface SessionProfile {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  preferredLanguage: string;
  emailNotifications: boolean;
  role: UserRole | null;
  roles: UserRole[];
  onboardingCompleted: boolean;
}

export function getHomePathForRole(role: UserRole | null): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "business":
      return "/business";
    case "creator":
      return "/creator";
    case "freelancer":
      return "/account";
    default:
      return "/onboarding/role";
  }
}

export async function getCurrentSessionProfile(): Promise<SessionProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const [{ data: profileRow }, { data: roleRows }] = await Promise.all([
    supabase
      .from("users")
      .select(
        "full_name, phone, city, state, country, preferred_language, email_notifications, onboarding_completed",
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role, is_primary")
      .eq("user_id", user.id),
  ]);

  const roles = (roleRows ?? []).map((r) => r.role as UserRole);
  const primary = roleRows?.find((r) => r.is_primary)?.role as
    | UserRole
    | undefined;
  const role: UserRole | null = primary ?? roles[0] ?? null;

  return {
    id: user.id,
    email: user.email ?? "",
    emailVerified: Boolean(user.email_confirmed_at),
    fullName:
      profileRow?.full_name ??
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : ""),
    phone: profileRow?.phone ?? "",
    city: profileRow?.city ?? "",
    state: profileRow?.state ?? "",
    country: profileRow?.country ?? "India",
    preferredLanguage: profileRow?.preferred_language ?? "English",
    emailNotifications: profileRow?.email_notifications ?? true,
    role,
    roles,
    onboardingCompleted: profileRow?.onboarding_completed ?? false,
  };
}

export async function requireAuthenticatedProfile(): Promise<SessionProfile> {
  const profile = await getCurrentSessionProfile();
  if (!profile) {
    redirect("/login");
  }
  return profile;
}

export async function requireRole(
  allowedRoles: UserRole[],
): Promise<SessionProfile> {
  const profile = await requireAuthenticatedProfile();
  if (!profile.role) {
    redirect("/onboarding/role");
  }
  const hasAllowed = profile.roles.some((r) => allowedRoles.includes(r));
  if (!hasAllowed) {
    redirect(getHomePathForRole(profile.role));
  }
  return profile;
}
