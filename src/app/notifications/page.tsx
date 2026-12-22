import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  NotificationList,
  type NotificationItem,
} from "@/components/notifications/notification-list";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Your SoloNova activity and status notifications.",
};

export default async function NotificationsPage() {
  const profile = await requireAuthenticatedProfile();
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("notifications")
    .select("id, title, message, category, is_read, link_url, created_at")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const dashboardHref =
    profile.role === "admin"
      ? "/admin"
      : profile.role === "business"
        ? "/business"
        : "/creator";

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Notifications"
      subtitle="Platform alerts, verification updates, and collaboration activity"
      navItems={[
        { label: "Dashboard", href: dashboardHref },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-3xl">
        <NotificationList items={(rows ?? []) as NotificationItem[]} />
      </div>
    </AppShell>
  );
}
