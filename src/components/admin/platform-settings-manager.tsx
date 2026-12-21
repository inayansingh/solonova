"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createCreatorCategoryAction,
  resolveReportedProfileAction,
  toggleCreatorCategoryAction,
  updatePlatformSettingAction,
} from "@/app/actions/admin-platform";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Field,
  Input,
} from "@/components/ui";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface SettingRow {
  key: string;
  value: unknown;
  description: string;
}

export interface ReportRow {
  id: string;
  reported_user_id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  action_type: string;
  target_entity: string;
  summary: string;
  created_at: string;
}

export function PlatformSettingsManager({
  categories,
  settings,
  reports,
  auditLogs,
}: {
  categories: CategoryRow[];
  settings: SettingRow[];
  reports: ReportRow[];
  auditLogs: AuditLogRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");

  function run(fn: () => Promise<{ error?: string; success?: string }>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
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

      {/* Platform Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {settings.map((s) => {
            const isBool = typeof s.value === "boolean";
            return (
              <div
                key={s.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3.5"
              >
                <div>
                  <div className="font-mono text-sm font-medium text-ink-primary">
                    {s.key}
                  </div>
                  <p className="text-xs text-ink-secondary">{s.description}</p>
                </div>
                {isBool ? (
                  <Button
                    size="sm"
                    variant={s.value ? "primary" : "outline"}
                    disabled={isPending}
                    onClick={() =>
                      run(() =>
                        updatePlatformSettingAction({
                          key: s.key,
                          value: !s.value,
                        }),
                      )
                    }
                  >
                    {s.value ? "Enabled" : "Disabled"}
                  </Button>
                ) : (
                  <Badge variant="neutral">{String(s.value)}</Badge>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Creator Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Creator Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                disabled={isPending}
                onClick={() =>
                  run(() =>
                    toggleCreatorCategoryAction(cat.id, !cat.is_active),
                  )
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  cat.is_active
                    ? "border-forest bg-forest-soft text-forest-deep"
                    : "border-border bg-surface-secondary text-ink-muted line-through"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                const res = await createCreatorCategoryAction({
                  name: newCategoryName,
                  description: newCategoryDesc,
                });
                if (!res.error) {
                  setNewCategoryName("");
                  setNewCategoryDesc("");
                }
                return res;
              });
            }}
            className="grid gap-3 border-t border-border pt-4 sm:grid-cols-3"
          >
            <Field htmlFor="catName" label="New Category Name" required>
              <Input
                id="catName"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g., Gaming & Esports"
                required
              />
            </Field>
            <Field htmlFor="catDesc" label="Description (Optional)">
              <Input
                id="catDesc"
                value={newCategoryDesc}
                onChange={(e) => setNewCategoryDesc(e.target.value)}
                placeholder="Short category description"
              />
            </Field>
            <div className="flex items-end">
              <Button type="submit" isLoading={isPending} className="w-full">
                Add Category
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Reported Profiles */}
      <Card>
        <CardHeader>
          <CardTitle>Reported Profiles ({reports.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {reports.length === 0 ? (
            <EmptyState
              title="No reported profiles"
              description="User-submitted profile or suspicious activity reports will appear here."
            />
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink-primary">
                      {rep.reason}
                    </span>
                    <Badge
                      variant={
                        rep.status === "resolved"
                          ? "success"
                          : rep.status === "open"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {rep.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    User: {rep.reported_user_id.slice(0, 8)} ·{" "}
                    {rep.details || "No extra details"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() =>
                      run(() =>
                        resolveReportedProfileAction({
                          reportId: rep.id,
                          status: "resolved",
                        }),
                      )
                    }
                  >
                    Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() =>
                      run(() =>
                        resolveReportedProfileAction({
                          reportId: rep.id,
                          status: "dismissed",
                        }),
                      )
                    }
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Immutable Audit Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Audit Logs (Latest 30)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {auditLogs.length === 0 ? (
            <EmptyState
              title="No audit events logged yet"
              description="Sensitive administrator actions (verification reviews, user status changes, settings updates) are logged automatically."
            />
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 py-2 text-xs last:border-0"
              >
                <div>
                  <Badge variant="neutral" className="mr-2">
                    {log.action_type}
                  </Badge>
                  <span className="text-ink-primary">{log.summary}</span>
                </div>
                <span className="text-ink-muted">
                  {new Date(log.created_at).toLocaleString("en-IN")}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
