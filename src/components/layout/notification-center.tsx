"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useApp } from "@/hooks/use-app-context";
import { cn } from "@/lib/cn";
import type { NotificationKind } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const KIND_TONE: Record<NotificationKind, BadgeTone> = {
  approval: "success",
  alert: "danger",
  task: "warning",
  system: "info",
};

const KIND_LABEL: Record<NotificationKind, string> = {
  approval: "Approval",
  alert: "Alert",
  task: "Task",
  system: "System",
};

export function NotificationCenter() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Notifications, ${unreadCount} unread`}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface text-secondary transition-colors hover:bg-surface-muted"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface shadow-dropdown">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            <Button
              variant="ghost"
              size="sm"
              icon={<CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={markAllNotificationsRead}
              disabled={unreadCount === 0}
            >
              Mark all read
            </Button>
          </div>

          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {notifications.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className={cn(
                    "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted",
                    !n.read && "bg-primary-soft/30",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-foreground">{n.title}</p>
                      <Badge tone={KIND_TONE[n.kind]}>{KIND_LABEL[n.kind]}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-secondary">{n.body}</p>
                    <p className="mt-1 text-[11px] text-muted">{n.time}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
