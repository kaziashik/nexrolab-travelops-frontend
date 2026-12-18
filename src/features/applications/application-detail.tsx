"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  DollarSign,
  FileCheck2,
  Globe,
  UserCheck,
} from "lucide-react";
import { APPLICATIONS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import {
  ACTIVE_STATUS_STEPS,
  APPLICATION_STATUS_TONE,
  type ApplicationStatus,
  type ChecklistItemStatus,
} from "@/types";
import { cn } from "@/lib/cn";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState, RestrictedAccess } from "@/components/shared/state-views";

const CHECKLIST_TONE: Record<ChecklistItemStatus, BadgeTone> = {
  Required: "neutral",
  Uploaded: "primary",
  Verified: "success",
  "Correction Requested": "warning",
  Rejected: "danger",
};

export function ApplicationDetail({ applicationId }: { applicationId: string }) {
  const { currentUser, canAccessApplication, logEvent } = useApp();
  const initialApp = APPLICATIONS.find((a) => a.id === applicationId);

  const [status, setStatus] = useState<ApplicationStatus>(
    initialApp?.status ?? "Inquiry",
  );
  const [timeline, setTimeline] = useState(initialApp?.timeline ?? []);

  if (!initialApp) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <EmptyState
          title="Application not found"
          description="This visa application reference could not be located."
          action={
            <Link href="/applications">
              <Button variant="outline" size="sm">
                Back to Applications
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (!canAccessApplication(initialApp.id)) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <RestrictedAccess
          title="Unassigned visa application"
          description={`Case ${initialApp.referenceCode} (${initialApp.destinationCountry}) is not assigned to ${currentUser.name}. Country Processing Officers can only view explicitly assigned cases.`}
          action={
            <Link href="/applications">
              <Button variant="outline" size="sm">
                Return to My Assigned Cases
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const currentStepIndex = ACTIVE_STATUS_STEPS.indexOf(status);
  const isTerminal = ["Approved", "Rejected", "Cancelled"].includes(status);
  const nextStatus =
    !isTerminal && currentStepIndex >= 0 && currentStepIndex < ACTIVE_STATUS_STEPS.length - 1
      ? ACTIVE_STATUS_STEPS[currentStepIndex + 1]
      : null;

  const handleAdvanceStatus = () => {
    if (!nextStatus) return;
    logEvent({
      actor: currentUser.name,
      action: `Moved to ${nextStatus}`,
      target: initialApp.referenceCode,
      category: "Application",
    });
    setStatus(nextStatus);
    setTimeline((prev) => [
      {
        id: `tl-live-${Date.now()}`,
        date: "2026-12-18",
        actor: currentUser.name,
        title: `Moved to ${nextStatus}`,
        description: `Status updated from ${status} to ${nextStatus} during case review.`,
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Visa Applications
        </Link>
      </div>

      {/* Header Card */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-primary">
                {initialApp.referenceCode}
              </span>
              <Badge tone={APPLICATION_STATUS_TONE[status]} dot>
                {status}
              </Badge>
            </div>
            <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
              {initialApp.clientName} — {initialApp.visaType}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {initialApp.destinationCountry}
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {initialApp.assignedOfficerName ?? "Unassigned"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Target decision: {initialApp.targetDecisionDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                ${initialApp.feeUsd.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nextStatus && (
              <Button
                size="sm"
                onClick={handleAdvanceStatus}
                icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Move to {nextStatus}
              </Button>
            )}
            <Link href="/documents">
              <Button variant="outline" size="sm">
                Document Center
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Status Stepper */}
      <Card>
        <CardHeader
          title="Application Status Flow"
          description="Inquiry → Documents Pending → Document Verification → Officer Review → Submitted → Processing → Approved / Rejected / Cancelled"
        />
        {status === "Rejected" || status === "Cancelled" ? (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-muted p-4 text-sm">
            <CircleAlert
              className={cn(
                "h-5 w-5 shrink-0",
                status === "Rejected" ? "text-danger" : "text-muted",
              )}
              aria-hidden="true"
            />
            <p className="text-foreground">
              This application ended with status{" "}
              <span className="font-semibold">{status}</span>. Review the event timeline below for details.
            </p>
          </div>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {ACTIVE_STATUS_STEPS.map((step, index) => {
              const completed = index < currentStepIndex || status === "Approved";
              const active = index === currentStepIndex && status !== "Approved";

              return (
                <li
                  key={step}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border p-3 lg:flex-col lg:items-start",
                    completed
                      ? "border-success/30 bg-success-soft/60"
                      : active
                        ? "border-primary bg-primary-soft/70"
                        : "border-border bg-surface",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      completed
                        ? "bg-success text-white"
                        : active
                          ? "bg-primary text-white"
                          : "bg-surface-muted text-muted",
                    )}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-medium leading-tight",
                      completed || active ? "text-foreground" : "text-muted",
                    )}
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      {/* Checklist + Timeline */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Document Checklist"
            description="Required, uploaded, and verified case documents"
            action={<FileCheck2 className="h-4 w-4 text-muted" aria-hidden="true" />}
          />
          <ul className="divide-y divide-border">
            {initialApp.checklist.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      item.status === "Verified" ? "text-success" : "text-slate-300",
                    )}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted">
                      {item.required ? "Mandatory" : "Optional"}
                      {item.updatedAt ? ` · Updated ${item.updatedAt}` : ""}
                    </p>
                  </div>
                </div>
                <Badge tone={CHECKLIST_TONE[item.status]} dot>
                  {item.status}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Case Timeline"
            description="Chronological audit trail of status & document events"
            action={<Clock className="h-4 w-4 text-muted" aria-hidden="true" />}
          />
          <ol className="relative space-y-5 border-l border-border pl-5">
            {timeline.map((event) => (
              <li key={event.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-surface"
                />
                <p className="text-xs font-medium text-muted">
                  {event.date} · {event.actor}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{event.title}</p>
                <p className="mt-0.5 text-xs text-secondary">{event.description}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
