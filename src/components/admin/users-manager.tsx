"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUserAccountStatusAction } from "@/app/actions/admin-platform";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
} from "@/components/ui";

export interface AdminUserItem {
  id: string;
  email: string;
  fullName: string;
  role: string;
  accountStatus: string;
  city: string;
  state: string;
  createdAt: string;
}

export function AdminUsersManager({ users }: { users: AdminUserItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.email.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  function handleStatusToggle(user: AdminUserItem) {
    const nextStatus = user.accountStatus === "active" ? "suspended" : "active";
    setFeedback(null);
    startTransition(async () => {
      const res = await updateUserAccountStatusAction({
        targetUserId: user.id,
        nextStatus,
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      setFeedback({ type: "success", text: res.success ?? "Updated" });
      router.refresh();
    });
  }

  return (
    <div className="max-w-5xl space-y-6">
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "error" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by email, name, or city..."
          className="flex-1"
        />
        <div className="w-full sm:w-48">
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="creator">Creator</option>
            <option value="business">Business</option>
            <option value="admin">Admin</option>
            <option value="unassigned">Unassigned</option>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No user accounts match your filter"
          description="Registered SoloNova accounts will appear here."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Accounts ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {filtered.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3.5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink-primary">
                      {u.fullName || u.email}
                    </span>
                    <Badge variant="forest">{u.role}</Badge>
                    <Badge
                      variant={
                        u.accountStatus === "active" ? "success" : "error"
                      }
                    >
                      {u.accountStatus}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {u.email} · {[u.city, u.state].filter(Boolean).join(", ") || "India"} · Joined{" "}
                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>

                {u.role !== "admin" ? (
                  <Button
                    size="sm"
                    variant={u.accountStatus === "active" ? "ghost" : "outline"}
                    disabled={isPending}
                    onClick={() => handleStatusToggle(u)}
                    className={
                      u.accountStatus === "active" ? "text-status-error" : ""
                    }
                  >
                    {u.accountStatus === "active" ? "Suspend" : "Reactivate"}
                  </Button>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
