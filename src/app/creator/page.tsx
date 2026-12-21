import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LinkButton,
} from "@/components/ui";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Creator Dashboard",
  description: "SoloNova creator workspace.",
};

export default async function CreatorDashboardPage() {
  const profile = await requireRole(["creator", "admin"]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title={`Welcome${profile.fullName ? `, ${profile.fullName}` : ""}`}
      subtitle="SoloNova Creator Workspace"
      navItems={[
        { label: "Dashboard", href: "/creator" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Alert variant="info" title="Phase 3 Authenticated Workspace Active">
          Your Creator role is verified server-side. The multi-step creator
          onboarding wizard and identity/liveness verification layer launch in{" "}
          <strong>Phase 4</strong>.
        </Alert>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                Not Started
              </Badge>
              <CardTitle className="mt-3 text-base">
                Identity &amp; Liveness
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-sm text-ink-secondary">
              Provider-independent verification workflows connect in Phase 4.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="neutral" className="w-fit">
                Phase 6–7
              </Badge>
              <CardTitle className="mt-3 text-base">
                Intelligence &amp; Pricing
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-sm text-ink-secondary">
              Source-attributed social metrics and deliverable pricing guidance.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="forest" className="w-fit">
                Active
              </Badge>
              <CardTitle className="mt-3 text-base">Account Profile</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <LinkButton href="/account" variant="outline" size="sm">
                Manage Account
              </LinkButton>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
