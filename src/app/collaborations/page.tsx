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
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { formatInr } from "@/services/pricing/pricing-engine";

export const metadata: Metadata = {
  title: "Collaborations",
  description:
    "Track active campaign collaborations, content submissions, and approvals on SoloNova.",
};

export default async function CollaborationsListPage() {
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: collabs } = await supabase
    .from("campaign_collaborations")
    .select("*")
    .order("updated_at", { ascending: false });

  const campaignIds = Array.from(
    new Set((collabs ?? []).map((c) => c.campaign_id)),
  );
  const { data: campaigns } =
    campaignIds.length > 0
      ? await supabase
          .from("campaigns")
          .select("id, title, brand_name")
          .in("id", campaignIds)
      : { data: [] };

  const campMap = new Map<string, { title: string; brandName: string }>();
  for (const c of campaigns ?? []) {
    campMap.set(c.id, { title: c.title, brandName: c.brand_name });
  }

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="Campaign Collaborations"
      subtitle="Active agreements, content submissions, revisions, and approvals."
      navItems={[
        {
          label: "Dashboard",
          href:
            viewer.role === "business"
              ? "/business"
              : viewer.role === "creator"
                ? "/creator"
                : "/admin",
        },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Campaigns", href: "/campaigns" },
      ]}
    >
      <div className="max-w-5xl space-y-6">
        {!collabs || collabs.length === 0 ? (
          <EmptyState
            title="No active collaborations yet"
            description="Collaborations are created automatically when a business accepts a creator's proposal in the Campaign Marketplace."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {collabs.map((c) => {
              const info = campMap.get(c.campaign_id);
              return (
                <Card key={c.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          c.status === "completed" ? "success" : "forest"
                        }
                      >
                        {c.status}
                      </Badge>
                      <Badge variant="champagne">
                        {(c.deliverable_status || "not_started").replace(
                          /_/g,
                          " ",
                        )}
                      </Badge>
                    </div>
                    <CardTitle className="mt-2 text-base">
                      {info?.title ?? "Campaign Collaboration"}
                    </CardTitle>
                    <p className="text-xs text-ink-muted">
                      {info?.brandName ?? "Brand"} · {c.agreed_deliverables}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="text-sm font-semibold text-ink-primary">
                      Agreed Fee: {formatInr(c.agreed_price)}
                    </div>
                    <LinkButton
                      href={`/collaborations/${c.id}`}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Open Workspace
                    </LinkButton>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
