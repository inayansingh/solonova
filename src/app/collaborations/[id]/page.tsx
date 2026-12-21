import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/auth/app-shell";
import {
  CollaborationWorkspace,
  type ActivityRow,
  type ApprovalRow,
  type RevisionRow,
  type SubmissionRow,
} from "@/components/collaborations/collaboration-workspace";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import type { DeliverableStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Collaboration Workspace",
  description:
    "Manage campaign deliverables, content submissions, revisions, and approvals on SoloNova.",
};

export default async function CollaborationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!collab) {
    notFound();
  }

  const [
    { data: campaign },
    { data: submissions },
    { data: revisions },
    { data: approvals },
    { data: activities },
  ] = await Promise.all([
    supabase
      .from("campaigns")
      .select("title, brand_name, description")
      .eq("id", collab.campaign_id)
      .maybeSingle(),
    supabase
      .from("content_submissions")
      .select("*")
      .eq("collaboration_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("revision_requests")
      .select("id, instructions, created_at")
      .eq("collaboration_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("approvals")
      .select("id, notes, approved_at")
      .eq("collaboration_id", id)
      .order("approved_at", { ascending: false }),
    supabase
      .from("collaboration_activity_logs")
      .select("id, action_type, summary, created_at")
      .eq("collaboration_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const isCreatorParticipant =
    viewer.id === collab.creator_user_id || viewer.role === "admin";
  const isBusinessParticipant =
    viewer.id === collab.business_user_id || viewer.role === "admin";

  if (!isCreatorParticipant && !isBusinessParticipant) {
    notFound();
  }

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="Collaboration Workspace"
      subtitle={`${campaign?.title ?? "Campaign"} · ${campaign?.brand_name ?? "Brand"}`}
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
      <CollaborationWorkspace
        collaborationId={collab.id}
        viewerRole={viewer.role ?? "user"}
        isCreatorParticipant={isCreatorParticipant}
        isBusinessParticipant={isBusinessParticipant}
        deliverableStatus={
          (collab.deliverable_status as DeliverableStatus) ?? "not_started"
        }
        agreedDeliverables={collab.agreed_deliverables}
        agreedPrice={collab.agreed_price}
        submissionDeadline={collab.submission_deadline}
        publishedUrl={collab.published_url}
        campaignTitle={campaign?.title ?? "Campaign Collaboration"}
        brandName={campaign?.brand_name ?? "Brand"}
        campaignDescription={campaign?.description ?? ""}
        submissions={(submissions ?? []) as SubmissionRow[]}
        revisions={(revisions ?? []) as RevisionRow[]}
        approvals={(approvals ?? []) as ApprovalRow[]}
        activities={(activities ?? []) as ActivityRow[]}
      />
    </AppShell>
  );
}
