import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  AdminUsersManager,
  type AdminUserItem,
} from "@/components/admin/users-manager";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Admin User Management",
  description: "Search and manage SoloNova user accounts and roles.",
};

export default async function AdminUsersPage() {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const [{ data: usersRows }, { data: roleRows }] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, full_name, city, state, account_status, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("user_roles").select("user_id, role"),
  ]);

  const roleMap = new Map<string, string>();
  for (const r of roleRows ?? []) {
    roleMap.set(r.user_id, r.role);
  }

  const users: AdminUserItem[] = (usersRows ?? []).map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.full_name || "",
    role: roleMap.get(u.id) ?? "unassigned",
    accountStatus: u.account_status || "active",
    city: u.city || "",
    state: u.state || "",
    createdAt: u.created_at,
  }));

  return (
    <AppShell
      role={admin.role}
      email={admin.email}
      title="User Management"
      subtitle="Search registered accounts, inspect roles, and manage account status."
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Settings & Audit", href: "/admin/settings" },
      ]}
    >
      <AdminUsersManager users={users} />
    </AppShell>
  );
}
