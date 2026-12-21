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
  title: "Business Dashboard",
  description: "SoloNova business workspace.",
};

export default async function BusinessDashboardPage() {
  const profile = await requireRole(["business", "admin"]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title={`Welcome${profile.fullName ? `, ${profile.fullName}` : ""}`}
      subtitle="SoloNova Business Workspace"
      navItems={[
        { label: "Dashboard", href: "/business" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Alert variant="info" title="Phase 3 Authenticated Workspace Active">
          Your Business role is verified server-side. Mandatory GSTIN onboarding
          activates in <strong>Phase 5</strong>, creator intelligence in{" "}
          <strong>Phase 6</strong>, pricing intelligence in{" "}
          <strong>Phase 7</strong>, and campaigns in <strong>Phase 8</strong>.
        </Alert>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                Not Submitted
              </Badge>
              <CardTitle className="mt-3 text-base">
                GSTIN Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-sm text-ink-secondary">
              Mandatory business verification workflow launches in Phase 5.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="neutral" className="w-fit">
                Phase 8
              </Badge>
              <CardTitle className="mt-3 text-base">Campaigns</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-sm text-ink-secondary">
              Create briefs, shortlist creators and compare proposals.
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
