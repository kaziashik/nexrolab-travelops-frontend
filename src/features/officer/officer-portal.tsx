"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  FileText,
  Globe,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { APPLICATIONS, DOCUMENTS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import {
  APPLICATION_STATUS_TONE,
  type DocumentItem,
  type DocumentReviewStatus,
} from "@/types";
import { cn } from "@/lib/cn";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, KpiCard } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/shared/state-views";

const DOC_STATUS_TONE: Record<DocumentReviewStatus, BadgeTone> = {
  "Pending Review": "warning",
  Approved: "success",
  Rejected: "danger",
  "Correction Requested": "warning",
};

export function OfficerPortal() {
  const { role, currentUser, officers, setOfficerById, logEvent } = useApp();

  // If Agency Owner previews the Officer Portal, preview the first officer's queue by default
  const activeOfficer = role === "officer" ? currentUser : officers[0];

  const [docs, setDocs] = useState<DocumentItem[]>(DOCUMENTS);
  const [selectedAppId, setSelectedAppId] = useState<string>("all");
  const [reasonModal, setReasonModal] = useState<{
    doc: DocumentItem;
    action: "Rejected" | "Correction Requested";
  } | null>(null);
  const [reasonText, setReasonText] = useState("");
  const [reasonError, setReasonError] = useState("");

  const assignedApps = useMemo(
    () =>
      APPLICATIONS.filter((app) =>
        activeOfficer.assignedApplicationIds.includes(app.id),
      ),
    [activeOfficer],
  );

  const assignedDocs = useMemo(
    () =>
      docs.filter((doc) =>
        activeOfficer.assignedApplicationIds.includes(doc.applicationId),
      ),
    [docs, activeOfficer],
  );

  const visibleDocs = useMemo(
    () =>
      selectedAppId === "all"
        ? assignedDocs
        : assignedDocs.filter((d) => d.applicationId === selectedAppId),
    [assignedDocs, selectedAppId],
  );

  const pendingDocsCount = assignedDocs.filter(
    (d) => d.status === "Pending Review" || d.status === "Correction Requested",
  ).length;
  const approvedDocsCount = assignedDocs.filter((d) => d.status === "Approved").length;

  const handleApprove = (docId: string) => {
    const target = docs.find((d) => d.id === docId);
    const docName = target?.name ?? docId;
    logEvent(
      { actor: activeOfficer.name, action: "Approved document", target: docName, category: "Document" },
      {
        kind: "approval",
        title: "Document approved",
        body: `${docName} was approved by ${activeOfficer.name}.`,
      },
    );
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              status: "Approved",
              reviewNote: `Approved by ${activeOfficer.name} on 2026-12-18.`,
            }
          : d,
      ),
    );
  };

  const openReasonModal = (
    doc: DocumentItem,
    action: "Rejected" | "Correction Requested",
  ) => {
    setReasonModal({ doc, action });
    setReasonText("");
    setReasonError("");
  };

  const submitReason = () => {
    if (!reasonModal) return;
    if (reasonText.trim().length < 5) {
      setReasonError("Please provide a clear reason (at least 5 characters).");
      return;
    }
    const actionLabel = reasonModal.action === "Rejected" ? "Rejected document" : "Requested correction";
    logEvent(
      {
        actor: activeOfficer.name,
        action: actionLabel,
        target: reasonModal.doc.name,
        category: "Document",
      },
      {
        kind: "alert",
        title: reasonModal.action === "Rejected" ? "Document rejected" : "Correction requested",
        body: `${reasonModal.doc.name}: ${reasonText.trim()}`,
      },
    );
    setDocs((prev) =>
      prev.map((d) =>
        d.id === reasonModal.doc.id
          ? {
              ...d,
              status: reasonModal.action,
              reviewNote: `${reasonModal.action} by ${activeOfficer.name}: ${reasonText.trim()}`,
            }
          : d,
      ),
    );
    setReasonModal(null);
    setReasonText("");
    setReasonError("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Welcome, {activeOfficer.name}
            </h1>
            <Badge tone="info" dot>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {activeOfficer.countrySpecialty ?? "Processing Officer"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted">
            Explicitly assigned visa applications and document review queue. Unassigned cases are restricted.
          </p>
        </div>

        {role === "owner" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">Previewing as:</span>
            {officers.map((off) => (
              <Button
                key={off.id}
                size="sm"
                variant={activeOfficer.id === off.id ? "primary" : "outline"}
                onClick={() => setOfficerById(off.id)}
              >
                {off.name}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Assigned Applications"
          value={assignedApps.length}
          icon={Briefcase}
          tone="primary"
          hint="Explicitly assigned to you"
        />
        <KpiCard
          label="Pending Document Reviews"
          value={pendingDocsCount}
          icon={FileCheck2}
          tone="warning"
          hint="Awaiting approve / reject / correction"
        />
        <KpiCard
          label="Approved Documents"
          value={approvedDocsCount}
          icon={CheckCircle2}
          tone="success"
          hint="Verified for submission"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Assigned Applications */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Assigned Applications"
            description="Select a case to filter its documents"
            action={
              selectedAppId !== "all" ? (
                <Button variant="ghost" size="sm" onClick={() => setSelectedAppId("all")}>
                  Show All
                </Button>
              ) : undefined
            }
          />
          <ul className="space-y-2.5">
            {assignedApps.map((app) => {
              const selected = selectedAppId === app.id;
              return (
                <li key={app.id}>
                  <div
                    className={cn(
                      "rounded-xl border p-3.5 transition-colors",
                      selected
                        ? "border-primary bg-primary-soft/30"
                        : "border-border bg-surface hover:bg-surface-muted/60",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedAppId((prev) => (prev === app.id ? "all" : app.id))
                        }
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-primary">
                            {app.referenceCode}
                          </span>
                          <Badge tone={APPLICATION_STATUS_TONE[app.status]} dot>
                            {app.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {app.clientName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                          <Globe className="h-3 w-3" aria-hidden="true" />
                          {app.destinationCountry} · {app.visaType}
                        </p>
                      </button>

                      <Link
                        href={`/applications/${app.id}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs font-medium text-secondary hover:bg-surface-muted hover:text-foreground"
                      >
                        Case <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Right: Document Review Queue */}
        <Card className="lg:col-span-7">
          <CardHeader
            title="Document Review Queue"
            description="Approve, reject, or request corrections with a documented reason"
            action={<Badge tone="primary">{visibleDocs.length} documents</Badge>}
          />

          {visibleDocs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents in this queue"
              description="Select another assigned application or show all assigned documents."
            />
          ) : (
            <ul className="space-y-3">
              {visibleDocs.map((doc) => (
                <li
                  key={doc.id}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold text-foreground">
                          {doc.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {doc.clientName} · {doc.category} · Uploaded {doc.uploadedAt}
                        </p>
                      </div>
                    </div>
                    <Badge tone={DOC_STATUS_TONE[doc.status]} dot className="shrink-0">
                      {doc.status}
                    </Badge>
                  </div>

                  {doc.reviewNote && (
                    <p className="mt-3 rounded-lg bg-surface-muted px-3 py-2 text-xs text-secondary">
                      {doc.reviewNote}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => handleApprove(doc.id)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<AlertTriangle className="h-3.5 w-3.5 text-warning" aria-hidden="true" />}
                      onClick={() => openReasonModal(doc, "Correction Requested")}
                    >
                      Request Correction
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<XCircle className="h-3.5 w-3.5 text-danger" aria-hidden="true" />}
                      onClick={() => openReasonModal(doc, "Rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Reason Modal for Reject / Request Correction */}
      <Modal
        open={Boolean(reasonModal)}
        onClose={() => setReasonModal(null)}
        size="md"
        title={
          reasonModal?.action === "Rejected"
            ? "Reject Document"
            : "Request Document Correction"
        }
        description={reasonModal?.doc.name}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setReasonModal(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant={reasonModal?.action === "Rejected" ? "danger" : "primary"}
              onClick={submitReason}
            >
              Submit {reasonModal?.action === "Rejected" ? "Rejection" : "Correction Request"}
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <label
            htmlFor="review-reason"
            className="block text-sm font-medium text-foreground"
          >
            Reason for {reasonModal?.action === "Rejected" ? "rejection" : "correction"}
          </label>
          <textarea
            id="review-reason"
            rows={4}
            value={reasonText}
            onChange={(e) => {
              setReasonText(e.target.value);
              setReasonError("");
            }}
            placeholder="e.g. Bank statement must cover 28 consecutive days with official bank stamp..."
            className="w-full rounded-lg border border-border-strong bg-surface p-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {reasonError && <p className="text-xs text-danger">{reasonError}</p>}
        </div>
      </Modal>
    </div>
  );
}
