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
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "SoloNova Administration",
  description: "Protected internal administration workspace.",
};

export default async function AdminDashboardPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();

  const [
    { count: pendingIdentityCount },
    { count: pendingLivenessCount },
    { count: creatorCount },
  ] = await Promise.all([
    supabase
      .from("identity_verifications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "manual_review_required"]),
    supabase
      .from("liveness_verifications")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "manual_review_required"]),
    supabase
      .from("creator_profiles")
      .select("id", { count: "exact", head: true }),
  ]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Administration Console"
      subtitle="Protected internal platform management"
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Alert variant="success" title="Server-Side Admin Access Verified">
          Only accounts assigned the <code>admin</code> role in{" "}
          <code>public.user_roles</code> can access this route. Creator identity
          and face/liveness review queues are active below.
        </Alert>

        <div className="grid gap-5 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                {pendingIdentityCount ?? 0} Pending
              </Badge>
              <CardTitle className="mt-3 text-base">
                Identity Review Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Review creator identity verification requests.</p>
              <LinkButton href="/admin/verifications" size="sm">
                Open Queue
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">
                {pendingLivenessCount ?? 0} Pending
              </Badge>
              <CardTitle className="mt-3 text-base">
                Liveness Review Queue
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm text-ink-secondary">
              <p>Separate face and liveness verification queue.</p>
              <LinkButton
                href="/admin/verifications"
                variant="outline"
                size="sm"
              >
                Review Requests
              </LinkButton>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="forest" className="w-fit">
                {creatorCount ?? 0} Profiles
              </Badge>
              <CardTitle className="mt-3 text-base">Creator Profiles</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-sm text-ink-secondary">
              Active creator profiles saved in PostgreSQL. GSTIN queue launches
              in Phase 5.
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
