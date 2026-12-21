import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  PlatformSettingsManager,
  type AuditLogRow,
  type CategoryRow,
  type ReportRow,
  type SettingRow,
} from "@/components/admin/platform-settings-manager";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Admin Settings & Audit Logs",
  description:
    "Manage SoloNova platform settings, categories, reported profiles, and audit logs.",
};

export default async function AdminSettingsPage() {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const [
    { data: categories },
    { data: settings },
    { data: reports },
    { data: auditLogs },
  ] = await Promise.all([
    supabase
      .from("creator_categories")
      .select("id, name, slug, is_active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("platform_settings")
      .select("key, value, description")
      .order("key", { ascending: true }),
    supabase
      .from("reported_profiles")
      .select("id, reported_user_id, reason, details, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("admin_audit_logs")
      .select("id, action_type, target_entity, summary, created_at")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <AppShell
      role={admin.role}
      email={admin.email}
      title="Platform Settings, Reports &amp; Audit Logs"
      subtitle="Configure categories, platform defaults, reported profiles, and review immutable audit trails."
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Settings & Audit", href: "/admin/settings" },
      ]}
    >
      <PlatformSettingsManager
        categories={(categories ?? []) as CategoryRow[]}
        settings={(settings ?? []) as SettingRow[]}
        reports={(reports ?? []) as ReportRow[]}
        auditLogs={(auditLogs ?? []) as AuditLogRow[]}
      />
    </AppShell>
  );
}
