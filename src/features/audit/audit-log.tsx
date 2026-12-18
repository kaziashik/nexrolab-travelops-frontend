"use client";

import { useMemo, useState } from "react";
import { Download, History, RotateCcw } from "lucide-react";
import { useApp } from "@/hooks/use-app-context";
import type { AuditCategory, AuditEvent } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/state-views";

const CATEGORY_TONE: Record<AuditCategory, BadgeTone> = {
  Application: "primary",
  Document: "info",
  Task: "warning",
  Permission: "danger",
  Team: "success",
  Client: "neutral",
};

const CATEGORIES: AuditCategory[] = ["Application", "Document", "Task", "Permission", "Team", "Client"];
const PAGE_SIZE = 8;

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export function AuditLog() {
  const { auditLog } = useApp();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return auditLog.filter((event) => {
      const matchesCategory = !category || event.category === category;
      const matchesQuery =
        !query ||
        [event.actor, event.action, event.target].some((v) => v.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [auditLog, search, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = Boolean(search || category);

  const reset = () => {
    setSearch("");
    setCategory("");
    setPage(1);
  };

  const exportCsv = () => {
    const header = ["Timestamp", "Actor", "Action", "Target", "Category"];
    const lines = filtered.map((e) =>
      [e.timestamp, e.actor, e.action, e.target, e.category].map(escapeCsv).join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "travelops-audit-log.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns: TableColumn<AuditEvent>[] = [
    {
      key: "actor",
      header: "Actor",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.actor} size="sm" />
          <span className="truncate font-medium text-foreground">{row.actor}</span>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      cell: (row) => <span className="text-foreground">{row.action}</span>,
    },
    {
      key: "target",
      header: "Target",
      cell: (row) => <span className="text-secondary">{row.target}</span>,
    },
    {
      key: "category",
      header: "Category",
      cell: (row) => <Badge tone={CATEGORY_TONE[row.category]}>{row.category}</Badge>,
    },
    {
      key: "timestamp",
      header: "Timestamp",
      cell: (row) => <span className="font-mono text-xs text-muted">{row.timestamp}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Audit Logs</h1>
          <p className="mt-1 text-sm text-muted">
            Every approval, status change, permission edit, and task update across the agency.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="primary" dot>
            <History className="h-3 w-3" aria-hidden="true" />
            {auditLog.length} events recorded
          </Badge>
          <Button
            variant="outline"
            size="sm"
            icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={exportCsv}
            disabled={filtered.length === 0}
          >
            Export CSV
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-7">
            <SearchInput
              aria-label="Search audit events"
              placeholder="Search by actor, action, or target..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Filter by category"
              placeholder="All categories"
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-center md:col-span-1 md:justify-end">
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={reset}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        emptyState={
          <EmptyState
            icon={History}
            title="No audit events match"
            description="Try a different search term or category."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={reset}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        }
      />

      {filtered.length > 0 && (
        <Pagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={filtered.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
