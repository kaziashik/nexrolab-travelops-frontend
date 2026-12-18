"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileText,
  Folder,
  FolderOpen,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { DOCUMENT_FOLDERS, DOCUMENTS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import { cn } from "@/lib/cn";
import type { DocumentItem, DocumentReviewStatus } from "@/types";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Drawer } from "@/components/ui/drawer";
import { SearchInput } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/shared/state-views";
import { PermissionModal } from "./permission-modal";

const DOC_STATUS_TONE: Record<DocumentReviewStatus, BadgeTone> = {
  "Pending Review": "warning",
  Approved: "success",
  Rejected: "danger",
  "Correction Requested": "warning",
};

export function DocumentCenter() {
  const { role, currentUser, globalSearch, canAccessApplication, logEvent } = useApp();

  const [docs, setDocs] = useState<DocumentItem[]>(DOCUMENTS);
  const [activeFolderId, setActiveFolderId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(DOCUMENTS[0]?.id ?? null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<DocumentItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleDocs = useMemo(
    () => docs.filter((doc) => canAccessApplication(doc.applicationId)),
    [docs, canAccessApplication],
  );

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const folderDocs = useMemo(() => {
    return visibleDocs.filter((doc) => {
      const inFolder = activeFolderId === "all" || doc.folderId === activeFolderId;
      const matchesQuery =
        !effectiveQuery ||
        doc.name.toLowerCase().includes(effectiveQuery) ||
        doc.clientName.toLowerCase().includes(effectiveQuery) ||
        doc.category.toLowerCase().includes(effectiveQuery);
      return inFolder && matchesQuery;
    });
  }, [visibleDocs, activeFolderId, effectiveQuery]);

  const selectedDoc =
    folderDocs.find((d) => d.id === selectedDocId) ?? folderDocs[0] ?? null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2500);
  };

  const updateDocStatus = (docId: string, status: DocumentReviewStatus, note?: string) => {
    const target = docs.find((d) => d.id === docId);
    logEvent(
      { actor: currentUser.name, action: `Marked as ${status}`, target: target?.name ?? docId, category: "Document" },
      {
        kind: status === "Approved" ? "approval" : "alert",
        title: `Document ${status.toLowerCase()}`,
        body: `${target?.name ?? docId} is now ${status.toLowerCase()}.`,
      },
    );
    setDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status, reviewNote: note ?? d.reviewNote } : d)),
    );
    notify(`Document marked as ${status}.`);
  };

  const handleReplace = (doc: DocumentItem) => {
    logEvent({ actor: currentUser.name, action: "Replaced document", target: doc.name, category: "Document" });
    setDocs((prev) =>
      prev.map((d) =>
        d.id === doc.id
          ? { ...d, uploadedAt: "2026-12-18", status: "Pending Review", reviewNote: "Replaced with revised upload." }
          : d,
      ),
    );
    notify(`Replaced ${doc.name} (version updated).`);
  };

  const handleDelete = () => {
    if (!confirmDeleteDoc) return;
    logEvent(
      { actor: currentUser.name, action: "Deleted document", target: confirmDeleteDoc.name, category: "Document" },
      { kind: "alert", title: "Document deleted", body: `${confirmDeleteDoc.name} was removed from the dossier.` },
    );
    setDocs((prev) => prev.filter((d) => d.id !== confirmDeleteDoc.id));
    setConfirmDeleteDoc(null);
    setMobileDetailOpen(false);
    notify("Document deleted.");
  };

  const handleSavePermissions = (
    docId: string,
    nextPermissions: DocumentItem["permissions"],
  ) => {
    const target = docs.find((d) => d.id === docId);
    logEvent({
      actor: currentUser.name,
      action: "Updated permissions",
      target: target?.name ?? docId,
      category: "Permission",
    });
    setDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, permissions: nextPermissions } : d)),
    );
    notify("Document permissions updated.");
  };

  const renderDetails = (doc: DocumentItem) => (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="break-all text-sm font-semibold text-foreground">{doc.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge tone={DOC_STATUS_TONE[doc.status]} dot>
              {doc.status}
            </Badge>
            <span className="text-xs text-muted">
              {doc.fileType} · {(doc.sizeKb / 1024).toFixed(2)} MB
            </span>
          </div>
        </div>
      </div>

      <dl className="space-y-2.5 border-y border-border py-4 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Client</dt>
          <dd className="font-medium text-foreground">{doc.clientName}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Category</dt>
          <dd className="font-medium text-foreground">{doc.category}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Uploaded by</dt>
          <dd className="font-medium text-foreground">{doc.uploadedBy}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Uploaded on</dt>
          <dd className="font-medium text-foreground">{doc.uploadedAt}</dd>
        </div>
      </dl>

      {doc.reviewNote && (
        <div className="rounded-lg bg-surface-muted p-3 text-xs text-secondary">
          <p className="font-semibold text-foreground">Review Note</p>
          <p className="mt-1">{doc.reviewNote}</p>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Actions</p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => updateDocStatus(doc.id, "Approved", `Approved by ${currentUser.name}.`)}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={<XCircle className="h-3.5 w-3.5 text-danger" aria-hidden="true" />}
            onClick={() => updateDocStatus(doc.id, "Rejected", `Rejected by ${currentUser.name}.`)}
          >
            Reject
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => handleReplace(doc)}
          >
            Replace
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={<Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
            onClick={() => setPermModalOpen(true)}
          >
            Permissions
          </Button>
        </div>
        {role === "owner" && (
          <Button
            size="sm"
            variant="danger"
            fullWidth
            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => setConfirmDeleteDoc(doc)}
          >
            Delete Document
          </Button>
        )}
      </div>

      {/* Active Permissions Summary */}
      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Officer Permissions
        </p>
        <div className="flex flex-wrap gap-1.5">
          {doc.permissions.officer.map((perm) => (
            <Badge key={perm} tone="neutral">
              {perm}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Secure Document Center
          </h1>
          <p className="mt-1 text-sm text-muted">
            {role === "owner"
              ? "Manage agency-wide client dossiers, verification status, and granular permissions."
              : `Showing documents only for cases assigned to ${currentUser.name}.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {feedback && <Badge tone="success">{feedback}</Badge>}
          {role === "officer" && (
            <Badge tone="info" dot>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Assigned Only
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Folder Navigation */}
        <Card className="p-3 lg:col-span-3">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Folders
          </p>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => setActiveFolderId("all")}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors",
                  activeFolderId === "all"
                    ? "bg-primary-soft text-primary"
                    : "text-secondary hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-2 truncate">
                  <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  All Documents
                </span>
                <span className="text-xs">{visibleDocs.length}</span>
              </button>
            </li>
            {DOCUMENT_FOLDERS.map((folder) => {
              const count = visibleDocs.filter((d) => d.folderId === folder.id).length;
              const active = activeFolderId === folder.id;
              return (
                <li key={folder.id}>
                  <button
                    type="button"
                    onClick={() => setActiveFolderId(folder.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors",
                      active
                        ? "bg-primary-soft text-primary"
                        : "text-secondary hover:bg-surface-muted hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{folder.name}</span>
                    </span>
                    <span className="text-xs">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Center: Document List */}
        <div className="space-y-4 lg:col-span-5">
          <SearchInput
            aria-label="Search documents"
            placeholder="Filter documents by file name, client, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {folderDocs.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="This folder is empty"
              description="No documents match your current folder or search filter."
            />
          ) : (
            <ul className="space-y-2">
              {folderDocs.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        setMobileDetailOpen(true);
                      }}
                      className={cn(
                        "flex w-full items-start justify-between gap-3 rounded-xl border bg-surface p-3.5 text-left transition-colors",
                        isSelected
                          ? "border-primary bg-primary-soft/30"
                          : "border-border hover:bg-surface-muted",
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <FileText
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {doc.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {doc.clientName} · {doc.category}
                          </p>
                        </div>
                      </div>
                      <Badge tone={DOC_STATUS_TONE[doc.status]} dot className="shrink-0">
                        {doc.status}
                      </Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right: Desktop Details Panel */}
        <Card className="hidden lg:col-span-4 lg:block">
          {selectedDoc ? (
            renderDetails(selectedDoc)
          ) : (
            <EmptyState
              icon={FileText}
              title="Select a document"
              description="Choose a file from the list to inspect details and manage permissions."
            />
          )}
        </Card>
      </div>

      {/* Mobile Details Drawer */}
      <div className="lg:hidden">
        <Drawer
          open={mobileDetailOpen && Boolean(selectedDoc)}
          onClose={() => setMobileDetailOpen(false)}
          title="Document Details"
          description={selectedDoc?.clientName}
        >
          {selectedDoc && renderDetails(selectedDoc)}
        </Drawer>
      </div>

      {/* Permission Modal */}
      <PermissionModal
        open={permModalOpen}
        document={selectedDoc}
        onClose={() => setPermModalOpen(false)}
        onSave={handleSavePermissions}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(confirmDeleteDoc)}
        onClose={() => setConfirmDeleteDoc(null)}
        size="sm"
        title="Delete document?"
        description="This action permanently removes the file from the client dossier."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDeleteDoc(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              Confirm Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-secondary">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-foreground">{confirmDeleteDoc?.name}</span>?
        </p>
      </Modal>
    </div>
  );
}
