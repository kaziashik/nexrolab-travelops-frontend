"use client";

import { useState } from "react";
import { Shield, Users } from "lucide-react";
import { USERS } from "@/data";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import type { User } from "@/types";

const MATRIX_PERMISSIONS = [
  "View Owner Dashboard",
  "Manage Clients",
  "View All Applications",
  "View Assigned Applications",
  "Approve / Reject Documents",
  "Delete Documents",
  "Manage Team & Roles",
] as const;

type MatrixRole = "Agency Owner" | "Country Officer" | "Operations Coordinator";

const INITIAL_MATRIX: Record<MatrixRole, Record<string, boolean>> = {
  "Agency Owner": {
    "View Owner Dashboard": true,
    "Manage Clients": true,
    "View All Applications": true,
    "View Assigned Applications": true,
    "Approve / Reject Documents": true,
    "Delete Documents": true,
    "Manage Team & Roles": true,
  },
  "Country Officer": {
    "View Owner Dashboard": false,
    "Manage Clients": false,
    "View All Applications": false,
    "View Assigned Applications": true,
    "Approve / Reject Documents": true,
    "Delete Documents": false,
    "Manage Team & Roles": false,
  },
  "Operations Coordinator": {
    "View Owner Dashboard": true,
    "Manage Clients": true,
    "View All Applications": true,
    "View Assigned Applications": true,
    "Approve / Reject Documents": false,
    "Delete Documents": false,
    "Manage Team & Roles": false,
  },
};

export function TeamManagement() {
  const [matrix, setMatrix] = useState(INITIAL_MATRIX);
  const [savedToast, setSavedToast] = useState(false);

  const toggle = (role: MatrixRole, perm: string) => {
    setMatrix((prev) => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[role][perm] },
    }));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const columns: TableColumn<User>[] = [
    {
      key: "member",
      header: "Team Member",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.name}</p>
            <p className="truncate text-xs text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (row) => (
        <Badge tone={row.role === "owner" ? "primary" : "info"} dot>
          {row.role === "owner" ? "Agency Owner" : "Country Officer"}
        </Badge>
      ),
    },
    {
      key: "title",
      header: "Title",
      cell: (row) => <span className="text-secondary">{row.title}</span>,
    },
    {
      key: "cases",
      header: "Assigned Cases",
      cell: (row) =>
        row.role === "owner" ? (
          <Badge tone="neutral">All cases</Badge>
        ) : (
          <Badge tone="primary">{row.assignedApplicationIds.length} assigned</Badge>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Team &amp; Roles
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage agency staff, country processing officers, and role-based access control.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedToast && <Badge tone="success">Matrix updated</Badge>}
          <Badge tone="primary" dot>
            <Users className="h-3 w-3" aria-hidden="true" />
            {USERS.length} active members
          </Badge>
        </div>
      </div>

      <DataTable columns={columns} rows={USERS} rowKey={(row) => row.id} />

      <Card>
        <CardHeader
          title="Roles & Permissions Matrix"
          description="Toggle granular workspace capabilities per role (Owner, Officer, Coordinator)"
          action={<Shield className="h-4 w-4 text-primary" aria-hidden="true" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Capability</th>
                {(Object.keys(matrix) as MatrixRole[]).map((roleName) => (
                  <th key={roleName} className="px-4 py-3 text-center font-semibold">
                    {roleName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MATRIX_PERMISSIONS.map((perm) => (
                <tr key={perm}>
                  <td className="px-4 py-3 font-medium text-foreground">{perm}</td>
                  {(Object.keys(matrix) as MatrixRole[]).map((roleName) => (
                    <td key={roleName} className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={matrix[roleName][perm]}
                        onChange={() => toggle(roleName, perm)}
                        aria-label={`${roleName} — ${perm}`}
                        className="h-4 w-4 cursor-pointer rounded border-border-strong accent-primary"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
