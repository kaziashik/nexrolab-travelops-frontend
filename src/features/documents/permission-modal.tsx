"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import {
  ALL_DOCUMENT_PERMISSIONS,
  type DocumentItem,
  type DocumentPermission,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface PermissionModalProps {
  open: boolean;
  document: DocumentItem | null;
  onClose: () => void;
  onSave: (docId: string, nextPermissions: DocumentItem["permissions"]) => void;
}

const ROLE_ROWS: { key: keyof DocumentItem["permissions"]; label: string }[] = [
  { key: "owner", label: "Agency Owner" },
  { key: "officer", label: "Country Officer" },
  { key: "client", label: "Client Applicant" },
];

export function PermissionModal({
  open,
  document,
  onClose,
  onSave,
}: PermissionModalProps) {
  const [draft, setDraft] = useState<DocumentItem["permissions"]>(
    document?.permissions ?? { owner: [], officer: [], client: [] },
  );

  // Sync draft whenever modal opens for a different document
  const [lastDocId, setLastDocId] = useState<string | null>(null);
  if (document && document.id !== lastDocId) {
    setLastDocId(document.id);
    setDraft({
      owner: [...document.permissions.owner],
      officer: [...document.permissions.officer],
      client: [...document.permissions.client],
    });
  }

  if (!document) return null;

  const togglePermission = (
    roleKey: keyof DocumentItem["permissions"],
    perm: DocumentPermission,
  ) => {
    setDraft((prev) => {
      const exists = prev[roleKey].includes(perm);
      return {
        ...prev,
        [roleKey]: exists
          ? prev[roleKey].filter((p) => p !== perm)
          : [...prev[roleKey], perm],
      };
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Document Permissions"
      description={`Configure granular access controls for ${document.name}`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="sm"
            icon={<Shield className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => {
              onSave(document.id, draft);
              onClose();
            }}
          >
            Save Permissions
          </Button>
        </>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-muted text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Role</th>
              {ALL_DOCUMENT_PERMISSIONS.map((perm) => (
                <th key={perm} className="px-2 py-2.5 text-center font-semibold">
                  {perm}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {ROLE_ROWS.map((row) => (
              <tr key={row.key}>
                <td className="whitespace-nowrap px-3 py-3 font-medium text-foreground">
                  {row.label}
                </td>
                {ALL_DOCUMENT_PERMISSIONS.map((perm) => {
                  const checked = draft[row.key].includes(perm);
                  return (
                    <td key={perm} className="px-2 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePermission(row.key, perm)}
                        aria-label={`${row.label} ${perm}`}
                        className="h-4 w-4 cursor-pointer rounded border-border-strong accent-primary"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
