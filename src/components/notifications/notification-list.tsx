"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  link_url: string | null;
  created_at: string;
}

export function NotificationList({
  items,
}: {
  items: NotificationItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusError, setStatusError] = useState<string | null>(null);

  const unreadCount = items.filter((i) => !i.is_read).length;

  function handleMarkRead(id: string) {
    setStatusError(null);
    startTransition(async () => {
      const res = await markNotificationReadAction(id);
      if (!res.ok) {
        setStatusError(res.error ?? "Failed to update notification.");
        return;
      }
      router.refresh();
    });
  }

  function handleMarkAll() {
    setStatusError(null);
    startTransition(async () => {
      const res = await markAllNotificationsReadAction();
      if (!res.ok) {
        setStatusError(res.error ?? "Failed to mark notifications as read.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-secondary">
          {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
        </p>
        {unreadCount > 0 ? (
          <Button
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={handleMarkAll}
          >
            Mark all as read
          </Button>
        ) : null}
      </div>

      {statusError ? (
        <p className="text-sm text-red-600">{statusError}</p>
      ) : null}

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink-secondary">
            You have no notifications yet. Activity from campaigns,
            verifications, collaborations, and payouts will appear here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className={item.is_read ? "opacity-80" : "border-forest/40"}
            >
              <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.is_read ? "neutral" : "forest"}>
                      {item.is_read ? "Read" : "New"}
                    </Badge>
                    <Badge variant="champagne">{item.category}</Badge>
                    <span className="text-xs text-ink-muted">
                      {new Date(item.created_at).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </div>
                {!item.is_read ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => handleMarkRead(item.id)}
                  >
                    Mark read
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="pt-0 text-sm text-ink-secondary">
                <p>{item.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
