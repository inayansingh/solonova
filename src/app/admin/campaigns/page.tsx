import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  LinkButton,
} from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { formatInr } from "@/services/pricing/pricing-engine";

export const metadata: Metadata = {
  title: "Admin Campaign Monitoring",
  description: "Monitor all campaigns, budgets, and collaborations on SoloNova.",
};

export default async function AdminCampaignsPage() {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const [{ data: campaigns }, { data: applications }, { data: collabs }] =
    await Promise.all([
      supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("campaign_applications").select("campaign_id"),
      supabase.from("campaign_collaborations").select("campaign_id, status"),
    ]);

  const appCountByCampaign = new Map<string, number>();
  for (const a of applications ?? []) {
    appCountByCampaign.set(
      a.campaign_id,
      (appCountByCampaign.get(a.campaign_id) ?? 0) + 1,
    );
  }

  const collabCountByCampaign = new Map<string, number>();
  for (const c of collabs ?? []) {
    collabCountByCampaign.set(
      c.campaign_id,
      (collabCountByCampaign.get(c.campaign_id) ?? 0) + 1,
    );
  }

  return (
    <AppShell
      role={admin.role}
      email={admin.email}
      title="Campaign Monitoring"
      subtitle="Platform-wide oversight of campaign briefs, proposals, and active collaborations."
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Settings & Audit", href: "/admin/settings" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        {!campaigns || campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns created yet"
            description="Campaign briefs created by businesses will appear here for monitoring."
          />
        ) : (
          <div className="space-y-4">
            {campaigns.map((c) => (
              <Card key={c.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{c.title}</CardTitle>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {c.brand_name} · {c.required_platform} · Budget:{" "}
                        {formatInr(c.budget_min)}–{formatInr(c.budget_max)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          c.status === "published"
                            ? "success"
                            : c.status === "draft"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {c.status}
                      </Badge>
                      <Badge variant="forest">
                        {appCountByCampaign.get(c.id) ?? 0} proposals
                      </Badge>
                      <Badge variant="champagne">
                        {collabCountByCampaign.get(c.id) ?? 0} collaborations
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-0">
                  <p className="line-clamp-2 max-w-2xl text-xs text-ink-secondary">
                    {c.description}
                  </p>
                  <LinkButton
                    href={`/campaigns/${c.id}`}
                    variant="outline"
                    size="sm"
                  >
                    Inspect Brief
                  </LinkButton>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
