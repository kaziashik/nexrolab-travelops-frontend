"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileCheck2,
  FileText,
  RefreshCw,
  UserPlus,
  Users,
} from "lucide-react";
import {
  APPLICATIONS,
  CLIENTS,
  DOCUMENTS,
  RECENT_ACTIVITY,
  UPCOMING_DEADLINES,
} from "@/data";
import { useApp } from "@/hooks/use-app-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, KpiCard } from "@/components/ui/card";
import { SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/state-views";
import type { ActivityItem, TaskPriority } from "@/types";
import { ApplicationStatusChart } from "./status-chart";

const PRIORITY_TONE: Record<TaskPriority, BadgeTone> = {
  Low: "neutral",
  Medium: "primary",
  High: "warning",
  Urgent: "danger",
};

const ACTIVITY_ICON: Record<ActivityItem["type"], typeof FileText> = {
  application: Briefcase,
  document: FileText,
  task: CheckSquare,
  client: UserPlus,
};

export function OwnerDashboard() {
  const { currentAgency } = useApp();
  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("ready");

  const activeClients = CLIENTS.filter((c) => c.status !== "Inactive").length;
  const activeApplications = APPLICATIONS.filter(
    (a) => !["Approved", "Rejected", "Cancelled"].includes(a.status),
  ).length;
  const pendingDocs = DOCUMENTS.filter(
    (d) => d.status === "Pending Review" || d.status === "Correction Requested",
  ).length;
  const approvedCount = APPLICATIONS.filter((a) => a.status === "Approved").length;
  const decidedCount = APPLICATIONS.filter((a) =>
    ["Approved", "Rejected"].includes(a.status),
  ).length;
  const approvalRate = decidedCount ? Math.round((approvedCount / decidedCount) * 100) : 0;

  const triggerRefresh = () => {
    setViewState("loading");
    setTimeout(() => setViewState("ready"), 650);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {currentAgency.name} — Operations Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Real-time visa pipeline, document verification queue, and upcoming compliance deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={triggerRefresh}
          >
            Refresh
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewState((prev) => (prev === "error" ? "ready" : "error"))}
          >
            {viewState === "error" ? "Restore View" : "Simulate Error"}
          </Button>
          <Link href="/applications">
            <Button size="sm">View All Applications</Button>
          </Link>
        </div>
      </div>

      {viewState === "error" && (
        <ErrorState
          title="Unable to load operations metrics"
          description="The dashboard telemetry service did not respond. Click below to retry."
          onRetry={triggerRefresh}
        />
      )}

      {viewState === "loading" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SkeletonTable rows={5} />
            </div>
            <SkeletonTable rows={5} />
          </div>
        </div>
      )}

      {viewState === "ready" && (
        <>
          {/* KPI cards */}
          <section
            aria-label="Key performance indicators"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <KpiCard
              label="Active Clients"
              value={activeClients}
              icon={Users}
              tone="primary"
              delta={{ value: "+12.4%", trend: "up" }}
              hint="vs last month"
            />
            <KpiCard
              label="Active Applications"
              value={activeApplications}
              icon={Briefcase}
              tone="info"
              delta={{ value: "+4 cases", trend: "up" }}
              hint="across 8 countries"
            />
            <KpiCard
              label="Documents Pending Review"
              value={pendingDocs}
              icon={FileCheck2}
              tone="warning"
              delta={{ value: "2 urgent", trend: "flat" }}
              hint="awaiting officer sign-off"
            />
            <KpiCard
              label="Visa Approval Rate"
              value={`${approvalRate}%`}
              icon={CheckCircle2}
              tone="success"
              delta={{ value: "+3.1%", trend: "up" }}
              hint={`${approvedCount} approved`}
            />
          </section>

          {/* Chart + Deadlines */}
          <section className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Application Status Pipeline"
                description="Distribution across the 9-stage visa lifecycle from Inquiry to final decision"
                action={
                  <Badge tone="primary" dot>
                    {APPLICATIONS.length} total cases
                  </Badge>
                }
              />
              <ApplicationStatusChart applications={APPLICATIONS} />
            </Card>

            <Card>
              <CardHeader
                title="Upcoming Deadlines"
                description="Embassy & biometrics cutoffs"
                action={<CalendarClock className="h-4 w-4 text-muted" aria-hidden="true" />}
              />
              <ul className="divide-y divide-border">
                {UPCOMING_DEADLINES.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.clientName} · Due {item.dueDate}
                        </p>
                      </div>
                      <Badge tone={PRIORITY_TONE[item.priority]} className="shrink-0">
                        {item.daysLeft}d left
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          {/* Recent Activity */}
          <section>
            <Card>
              <CardHeader
                title="Recent Agency Activity"
                description="Latest document approvals, status transitions, and client updates"
                action={
                  <Link href="/documents">
                    <Button variant="outline" size="sm">
                      Open Document Center
                    </Button>
                  </Link>
                }
              />
              <ul className="divide-y divide-border">
                {RECENT_ACTIVITY.map((item) => {
                  const Icon = ACTIVITY_ICON[item.type];
                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar name={item.actor} size="sm" className="mt-0.5" />
                        <div className="min-w-0 text-sm">
                          <p className="text-foreground">
                            <span className="font-semibold">{item.actor}</span>{" "}
                            <span className="text-secondary">{item.action}</span>{" "}
                            <span className="font-medium text-foreground">{item.target}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pl-10 text-xs text-muted sm:shrink-0 sm:pl-0">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.timestamp}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
