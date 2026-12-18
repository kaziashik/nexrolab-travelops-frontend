"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Briefcase, Globe, RotateCcw, ShieldCheck } from "lucide-react";
import { APPLICATIONS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import {
  APPLICATION_STATUS_FLOW,
  APPLICATION_STATUS_TONE,
  type VisaApplication,
} from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/state-views";

const PAGE_SIZE = 8;

export function ApplicationsList() {
  const router = useRouter();
  const { role, currentUser, globalSearch, canAccessApplication } = useApp();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [page, setPage] = useState(1);

  const visibleApplications = useMemo(
    () => APPLICATIONS.filter((app) => canAccessApplication(app.id)),
    [canAccessApplication],
  );

  const countries = useMemo(
    () =>
      Array.from(new Set(visibleApplications.map((a) => a.destinationCountry)))
        .sort()
        .map((c) => ({ value: c, label: c })),
    [visibleApplications],
  );

  const statusOptions = useMemo(
    () => APPLICATION_STATUS_FLOW.map((s) => ({ value: s, label: s })),
    [],
  );

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return visibleApplications.filter((app) => {
      const matchesQuery =
        !effectiveQuery ||
        app.referenceCode.toLowerCase().includes(effectiveQuery) ||
        app.clientName.toLowerCase().includes(effectiveQuery) ||
        app.visaType.toLowerCase().includes(effectiveQuery) ||
        app.destinationCountry.toLowerCase().includes(effectiveQuery);

      const matchesStatus = !statusFilter || app.status === statusFilter;
      const matchesCountry = !countryFilter || app.destinationCountry === countryFilter;

      return matchesQuery && matchesStatus && matchesCountry;
    });
  }, [visibleApplications, effectiveQuery, statusFilter, countryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasFilters = Boolean(search || statusFilter || countryFilter);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setCountryFilter("");
    setPage(1);
  };

  const columns: TableColumn<VisaApplication>[] = [
    {
      key: "ref",
      header: "Reference & Client",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.clientName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{row.clientName}</p>
            <p className="truncate text-xs text-primary">{row.referenceCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: "visa",
      header: "Visa Type",
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.visaType}</p>
          <p className="flex items-center gap-1 text-xs text-muted">
            <Globe className="h-3 w-3" aria-hidden="true" />
            {row.destinationCountry}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <Badge tone={APPLICATION_STATUS_TONE[row.status]} dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: "officer",
      header: "Assigned Officer",
      cell: (row) =>
        row.assignedOfficerName ? (
          <span className="text-sm text-foreground">{row.assignedOfficerName}</span>
        ) : (
          <span className="text-xs text-muted">Unassigned</span>
        ),
    },
    {
      key: "target",
      header: "Target Decision",
      hideOnMobile: true,
      cell: (row) => <span className="text-secondary">{row.targetDecisionDate}</span>,
    },
    {
      key: "action",
      header: "",
      hideOnMobile: true,
      className: "text-right",
      cell: () => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
          Open <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Visa Applications
          </h1>
          <p className="mt-1 text-sm text-muted">
            {role === "owner"
              ? "Track every application from initial inquiry through final embassy decision."
              : `Showing only applications explicitly assigned to ${currentUser.name}.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {role === "officer" && (
            <Badge tone="info" dot>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Assigned Only ({visibleApplications.length})
            </Badge>
          )}
          <Badge tone="primary">{filtered.length} shown</Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchInput
              aria-label="Search applications"
              placeholder="Search by reference, client, visa type, or country..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by status"
              placeholder="All statuses"
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by destination"
              placeholder="All countries"
              options={countries}
              value={countryFilter}
              onChange={(e) => {
                setCountryFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-center md:col-span-1 md:justify-end">
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={paginatedRows}
        rowKey={(row) => row.id}
        onRowClick={(row) => router.push(`/applications/${row.id}`)}
        emptyState={
          <EmptyState
            icon={Briefcase}
            title="No applications found"
            description="Try clearing your search or status filter."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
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
