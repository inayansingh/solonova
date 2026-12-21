import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "SoloNova Administration",
  description: "Protected internal administration workspace.",
};

export default async function AdminDashboardPage() {
  const profile = await requireRole(["admin"]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Administration Console"
      subtitle="Protected internal platform management"
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        <Alert variant="success" title="Server-Side Admin Access Verified">
          Only accounts assigned the <code>admin</code> role in{" "}
          <code>public.user_roles</code> can access this route. Full review
          queues and audit logs launch in Phases 4, 5 and 11.
        </Alert>

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { title: "Identity Review Queue", note: "Activates in Phase 4" },
            { title: "GSTIN Review Queue", note: "Activates in Phase 5" },
            { title: "Audit Logs & Settings", note: "Activates in Phase 11" },
          ].map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <Badge variant="neutral" className="w-fit">
                  Planned
                </Badge>
                <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-sm text-ink-secondary">
                {item.note}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
