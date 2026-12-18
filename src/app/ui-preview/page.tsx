"use client";

import { useState, type ReactNode } from "react";
import { Bell, Briefcase, FileCheck2, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, SearchInput } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Tabs } from "@/components/ui/tabs";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card, CardHeader, KpiCard } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, RestrictedAccess } from "@/components/shared/state-views";

// Temporary preview route to verify Phase 1 components. Delete before submission.

type SampleRow = { id: string; client: string; country: string; status: BadgeTone; statusLabel: string };

const rows: SampleRow[] = [
  { id: "1", client: "Amara Okafor", country: "Nigeria", status: "success", statusLabel: "Approved" },
  { id: "2", client: "Lucas Almeida", country: "Brazil", status: "warning", statusLabel: "Processing" },
  { id: "3", client: "Priya Raman", country: "India", status: "danger", statusLabel: "Rejected" },
  { id: "4", client: "Hiroshi Tanaka", country: "Japan", status: "info", statusLabel: "Officer Review" },
];

const columns: TableColumn<SampleRow>[] = [
  {
    key: "client",
    header: "Client",
    cell: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.client} size="sm" />
        <span className="font-medium">{row.client}</span>
      </div>
    ),
  },
  { key: "country", header: "Country", cell: (row) => row.country },
  {
    key: "status",
    header: "Status",
    cell: (row) => (
      <Badge tone={row.status} dot>
        {row.statusLabel}
      </Badge>
    ),
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="border-b border-border pb-2 text-sm font-semibold uppercase tracking-wide text-muted">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function UiPreviewPage() {
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showError, setShowError] = useState(false);

  const filtered = rows.filter((row) => row.client.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-4 sm:p-8">
      <header>
        <h1 className="text-2xl font-semibold text-foreground">UI Components</h1>
        <p className="mt-1 text-sm text-muted">Phase 1 reusable component library.</p>
      </header>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>Small</Button>
          <Button size="lg" loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Inputs, Search & Select">
        <div className="grid gap-4 md:grid-cols-3">
          <Input label="Client name" placeholder="e.g. Amara Okafor" hint="Full legal name" />
          <Input label="Passport no." defaultValue="A1234" error="Passport number is invalid" />
          <Select
            label="Country"
            placeholder="Select country"
            options={[
              { value: "ng", label: "Nigeria" },
              { value: "br", label: "Brazil" },
              { value: "jp", label: "Japan" },
            ]}
          />
          <div className="md:col-span-2">
            <SearchInput
              aria-label="Search clients"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
      </Section>

      <Section title="Avatars & Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name="Amara Okafor" size="sm" />
          <Avatar name="Lucas Almeida" />
          <Avatar name="Priya Raman" size="lg" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="primary">Primary</Badge>
          <Badge tone="success" dot>Approved</Badge>
          <Badge tone="warning" dot>Document Verification</Badge>
          <Badge tone="danger" dot>Rejected</Badge>
          <Badge tone="info" dot>Officer Review</Badge>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "all", label: "All", count: 24 },
            { value: "active", label: "Active", count: 12 },
            { value: "pending", label: "Pending", count: 7 },
            { value: "closed", label: "Closed", count: 5 },
          ]}
        />
      </Section>

      <Section title="Cards & KPI cards">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Active Clients" value={128} icon={Users} delta={{ value: "+8.2%", trend: "up" }} hint="vs last month" />
          <KpiCard label="Open Applications" value={47} icon={Briefcase} tone="info" delta={{ value: "-2.1%", trend: "down" }} hint="vs last week" />
          <KpiCard label="Documents Pending" value={19} icon={FileCheck2} tone="warning" delta={{ value: "0%", trend: "flat" }} />
          <KpiCard label="Reminders" value={6} icon={Bell} tone="danger" hint="Due this week" />
        </div>
        <Card>
          <CardHeader title="Recent applications" description="Latest visa cases across all countries" action={<Button variant="outline" size="sm">View all</Button>} />
          <p className="text-sm text-secondary">Card body content goes here.</p>
        </Card>
      </Section>

      <Section title="Table (table on desktop, cards on mobile)">
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(row) => row.id}
          onRowClick={(row) => console.info("open", row.client)}
          emptyState={<EmptyState title="No clients match your search" description="Try a different name or clear the search." />}
        />
        <Pagination page={page} pageSize={2} total={filtered.length || 1} onPageChange={setPage} />
      </Section>

      <Section title="Modal & Drawer">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setModalOpen(true)}>Open modal</Button>
          <Button variant="outline" onClick={() => setDrawerOpen(true)}>Open drawer</Button>
        </div>
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Delete document?"
          description="This action cannot be undone."
          footer={
            <>
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button variant="danger" onClick={() => setModalOpen(false)}>Delete</Button>
            </>
          }
        >
          <p className="text-sm text-secondary">Passport_scan_amara.pdf will be removed from this application.</p>
        </Modal>
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Task details"
          description="Full screen on mobile"
          footer={<Button onClick={() => setDrawerOpen(false)}>Done</Button>}
        >
          <p className="text-sm text-secondary">Priority, assignees, due date and subtasks go here.</p>
        </Drawer>
      </Section>

      <Section title="Loading, error, empty & restricted states">
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-4 flex-1" />
          </div>
        </div>
        <SkeletonTable rows={3} />
        <div className="grid gap-4 md:grid-cols-2">
          {showError ? (
            <ErrorState onRetry={() => setShowError(false)} />
          ) : (
            <div>
              <Button variant="outline" onClick={() => setShowError(true)}>Show error state</Button>
            </div>
          )}
          <RestrictedAccess />
        </div>
      </Section>
    </main>
  );
}
