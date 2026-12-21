import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import { AccountProfileForm } from "@/components/auth/account-profile-form";
import { Alert, Badge } from "@/components/ui";
import {
  getHomePathForRole,
  requireAuthenticatedProfile,
} from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Account Settings",
  description: "Manage your SoloNova account details and preferences.",
};

export default async function AccountPage() {
  const profile = await requireAuthenticatedProfile();
  const dashboardHref = getHomePathForRole(profile.role);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Account Settings"
      subtitle="Manage your personal contact information and notification preferences."
      navItems={[
        { label: "Dashboard", href: dashboardHref },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={profile.emailVerified ? "success" : "warning"}>
            {profile.emailVerified
              ? "Email Verified"
              : "Email Verification Pending"}
          </Badge>
          <Badge variant="neutral">
            Role: {profile.role ?? "Unassigned"}
          </Badge>
        </div>

        {!profile.role ? (
          <Alert variant="warning" title="Account type not selected">
            Choose your account type to unlock your workspace.
          </Alert>
        ) : null}

        <AccountProfileForm profile={profile} />
      </div>
    </AppShell>
  );
}
