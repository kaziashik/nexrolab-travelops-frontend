"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Globe, RotateCcw, Users } from "lucide-react";
import { APPLICATIONS, CLIENTS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/state-views";
import type { Client, ClientStatus } from "@/types";

const CLIENT_STATUS_TONE: Record<ClientStatus, BadgeTone> = {
  Active: "success",
  Onboarding: "warning",
  Inactive: "neutral",
};

const PAGE_SIZE = 8;

export function ClientsDirectory() {
  const router = useRouter();
  const { globalSearch } = useApp();

  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const countries = useMemo(
    () =>
      Array.from(new Set(CLIENTS.map((c) => c.destinationCountry)))
        .sort()
        .map((country) => ({ value: country, label: country })),
    [],
  );

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredClients = useMemo(() => {
    return CLIENTS.filter((client) => {
      const matchesQuery =
        !effectiveQuery ||
        client.fullName.toLowerCase().includes(effectiveQuery) ||
        client.email.toLowerCase().includes(effectiveQuery) ||
        client.passportNumber.toLowerCase().includes(effectiveQuery) ||
        client.nationality.toLowerCase().includes(effectiveQuery) ||
        client.destinationCountry.toLowerCase().includes(effectiveQuery);

      const matchesCountry =
        !countryFilter || client.destinationCountry === countryFilter;

      const matchesStatus = !statusFilter || client.status === statusFilter;

      return matchesQuery && matchesCountry && matchesStatus;
    });
  }, [effectiveQuery, countryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredClients.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasFilters = Boolean(search || countryFilter || statusFilter);

  const clearFilters = () => {
    setSearch("");
    setCountryFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const columns: TableColumn<Client>[] = [
    {
      key: "client",
      header: "Client",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.fullName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.fullName}</p>
            <p className="truncate text-xs text-muted">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "nationality",
      header: "Nationality",
      cell: (row) => row.nationality,
    },
    {
      key: "destination",
      header: "Destination",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-foreground">
          <Globe className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          {row.destinationCountry}
        </span>
      ),
    },
    {
      key: "cases",
      header: "Applications",
      cell: (row) => {
        const count = APPLICATIONS.filter((a) => a.clientId === row.id).length;
        return (
          <Badge tone={count > 0 ? "primary" : "neutral"}>
            {count} {count === 1 ? "case" : "cases"}
          </Badge>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <Badge tone={CLIENT_STATUS_TONE[row.status]} dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      hideOnMobile: true,
      cell: (row) => <span className="text-secondary">{row.phone}</span>,
    },
    {
      key: "action",
      header: "",
      hideOnMobile: true,
      className: "text-right",
      cell: () => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
          Profile <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Client Directory
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage corporate and individual visa applicants across all destination countries.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="primary" dot>
            {CLIENTS.length} total clients
          </Badge>
        </div>
      </div>

      {/* Filters bar */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchInput
              aria-label="Search clients"
              placeholder="Search by name, email, passport, or country..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by destination country"
              placeholder="All destinations"
              options={countries}
              value={countryFilter}
              onChange={(e) => {
                setCountryFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by status"
              placeholder="All statuses"
              options={[
                { value: "Active", label: "Active" },
                { value: "Onboarding", label: "Onboarding" },
                { value: "Inactive", label: "Inactive" },
              ]}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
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

      {/* Table + Pagination */}
      <DataTable
        columns={columns}
        rows={paginatedRows}
        rowKey={(row) => row.id}
        onRowClick={(row) => router.push(`/clients/${row.id}`)}
        emptyState={
          <EmptyState
            icon={Users}
            title="No clients match your filters"
            description="Try adjusting your search query, destination country, or status filter."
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

      {filteredClients.length > 0 && (
        <Pagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={filteredClients.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
