import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  AdminVerificationQueue,
  type GstinQueueItem,
  type VerificationQueueItem,
} from "@/components/admin/verification-queue";
import { Alert } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import type { GstinStatus, VerificationStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Admin Verification Queue",
  description:
    "Protected SoloNova administrator review queues for creator identity, liveness, and business GSTIN verifications.",
};

export default async function AdminVerificationsPage() {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const [
    { data: identityRows },
    { data: livenessRows },
    { data: profiles },
    { data: gstinRows },
    { data: businessProfiles },
  ] = await Promise.all([
    supabase
      .from("identity_verifications")
      .select(
        "id, user_id, legal_name_for_verification, provider_name, is_demo, provider_reference_id, status, submitted_at, review_notes",
      )
      .order("updated_at", { ascending: false }),
    supabase
      .from("liveness_verifications")
      .select(
        "id, user_id, provider_name, is_demo, provider_reference_id, status, submitted_at, review_notes",
      )
      .order("updated_at", { ascending: false }),
    supabase.from("creator_profiles").select("user_id, display_name"),
    supabase
      .from("business_verifications")
      .select(
        "id, user_id, gstin, legal_business_name, format_valid, provider_name, is_demo, provider_reference_id, status, submitted_at, review_notes",
      )
      .order("updated_at", { ascending: false }),
    supabase.from("business_profiles").select("user_id, brand_name"),
  ]);

  const nameByUserId = new Map<string, string>();
  for (const row of profiles ?? []) {
    if (row.display_name) {
      nameByUserId.set(row.user_id, row.display_name);
    }
  }

  const brandByUserId = new Map<string, string>();
  for (const row of businessProfiles ?? []) {
    if (row.brand_name) {
      brandByUserId.set(row.user_id, row.brand_name);
    }
  }

  const identityItems: VerificationQueueItem[] = (identityRows ?? []).map(
    (row) => ({
      id: row.id,
      userId: row.user_id,
      kind: "identity",
      creatorName:
        row.legal_name_for_verification ||
        nameByUserId.get(row.user_id) ||
        `Creator ${row.user_id.slice(0, 8)}`,
      providerName: row.provider_name,
      isDemo: Boolean(row.is_demo),
      providerReferenceId: row.provider_reference_id,
      status: row.status as VerificationStatus,
      submittedAt: row.submitted_at,
      reviewNotes: row.review_notes,
    }),
  );

  const livenessItems: VerificationQueueItem[] = (livenessRows ?? []).map(
    (row) => ({
      id: row.id,
      userId: row.user_id,
      kind: "liveness",
      creatorName:
        nameByUserId.get(row.user_id) || `Creator ${row.user_id.slice(0, 8)}`,
      providerName: row.provider_name,
      isDemo: Boolean(row.is_demo),
      providerReferenceId: row.provider_reference_id,
      status: row.status as VerificationStatus,
      submittedAt: row.submitted_at,
      reviewNotes: row.review_notes,
    }),
  );

  const gstinItems: GstinQueueItem[] = (gstinRows ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    brandName:
      brandByUserId.get(row.user_id) || `Business ${row.user_id.slice(0, 8)}`,
    legalBusinessName: row.legal_business_name || "",
    gstin: row.gstin,
    formatValid: Boolean(row.format_valid),
    providerName: row.provider_name,
    isDemo: Boolean(row.is_demo),
    providerReferenceId: row.provider_reference_id,
    status: row.status as GstinStatus,
    submittedAt: row.submitted_at,
    reviewNotes: row.review_notes,
  }));

  return (
    <AppShell
      role={admin.role}
      email={admin.email}
      title="Verification Review Queues"
      subtitle="Separate review workflows for creator identity, face/liveness, and business GSTIN checks."
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Settings & Audit", href: "/admin/settings" },
      ]}
    >
      <div className="space-y-6">
        <Alert variant="info" title="Compliance & Access Control">
          This route is restricted to accounts with the <code>admin</code> role
          in <code>public.user_roles</code>. Demo Mode records are clearly
          tagged so test approvals are never confused with live Aadhaar,
          biometric, or GSTN verification.
        </Alert>

        <AdminVerificationQueue
          identityItems={identityItems}
          livenessItems={livenessItems}
          gstinItems={gstinItems}
        />
      </div>
    </AppShell>
  );
}
