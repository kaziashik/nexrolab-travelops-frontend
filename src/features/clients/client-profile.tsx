"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  FileText,
  Globe,
  Mail,
  Phone,
  Save,
  Shield,
} from "lucide-react";
import { APPLICATIONS, CLIENTS, DOCUMENTS } from "@/data";
import { APPLICATION_STATUS_TONE, type ClientStatus } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/state-views";

const CLIENT_STATUS_TONE: Record<ClientStatus, BadgeTone> = {
  Active: "success",
  Onboarding: "warning",
  Inactive: "neutral",
};

export function ClientProfile({ clientId }: { clientId: string }) {
  const client = CLIENTS.find((c) => c.id === clientId);
  const [tab, setTab] = useState("applications");
  const [notes, setNotes] = useState(client?.notes ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  if (!client) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <EmptyState
          title="Client not found"
          description="The requested client profile does not exist in this agency."
          action={
            <Link href="/clients">
              <Button variant="outline" size="sm">
                Back to Client Directory
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const clientApps = APPLICATIONS.filter((a) => a.clientId === client.id);
  const clientDocs = DOCUMENTS.filter((d) => d.clientId === client.id);

  const handleSaveNotes = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Client Directory
        </Link>
      </div>

      {/* Profile Header Card */}
      <Card>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={client.fullName} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-foreground">{client.fullName}</h1>
                <Badge tone={CLIENT_STATUS_TONE[client.status]} dot>
                  {client.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted">
                {client.nationality} → {client.destinationCountry} · Client since {client.createdAt}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/applications">
              <Button variant="outline" size="sm">
                All Applications
              </Button>
            </Link>
            <Link href="/documents">
              <Button size="sm">Open Document Center</Button>
            </Link>
          </div>
        </div>

        {/* Key Metadata Grid */}
        <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-muted">Email</dt>
              <dd className="truncate text-sm font-medium text-foreground">{client.email}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Phone</dt>
              <dd className="text-sm font-medium text-foreground">{client.phone}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Shield className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Passport Number</dt>
              <dd className="text-sm font-medium text-foreground">{client.passportNumber}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Passport Expiry</dt>
              <dd className="text-sm font-medium text-foreground">{client.passportExpiry}</dd>
            </div>
          </div>
        </dl>
      </Card>

      {/* Tabs */}
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "applications", label: "Visa Applications", count: clientApps.length },
          { value: "documents", label: "Documents", count: clientDocs.length },
          { value: "notes", label: "Case Notes" },
        ]}
      />

      {tab === "applications" && (
        <div className="space-y-3">
          {clientApps.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No visa applications yet"
              description="This client has not initiated a visa application."
            />
          ) : (
            clientApps.map((app) => (
              <Card key={app.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-primary">{app.referenceCode}</span>
                    <Badge tone={APPLICATION_STATUS_TONE[app.status]} dot>
                      {app.status}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{app.visaType}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    {app.destinationCountry} · Target decision: {app.targetDecisionDate}
                    {app.assignedOfficerName ? ` · Officer: ${app.assignedOfficerName}` : " · Unassigned"}
                  </p>
                </div>
                <Link href={`/applications/${app.id}`}>
                  <Button variant="outline" size="sm">
                    View Application
                  </Button>
                </Link>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "documents" && (
        <div className="space-y-3">
          {clientDocs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No documents uploaded"
              description="Uploaded identity, sponsorship, and financial documents will appear here."
            />
          ) : (
            clientDocs.map((doc) => (
              <Card key={doc.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted">
                      {doc.category} · {doc.fileType} · {Math.round(doc.sizeKb / 10) / 100} MB · Uploaded {doc.uploadedAt}
                    </p>
                  </div>
                </div>
                <Badge
                  tone={
                    doc.status === "Approved"
                      ? "success"
                      : doc.status === "Rejected"
                        ? "danger"
                        : "warning"
                  }
                  dot
                >
                  {doc.status}
                </Badge>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "notes" && (
        <Card>
          <CardHeader
            title="Internal Case Notes"
            description="Visible to agency staff for relocation and compliance coordination."
            action={
              <Button
                size="sm"
                icon={<Save className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleSaveNotes}
              >
                {savedNotice ? "Saved" : "Save Notes"}
              </Button>
            }
          />
          <textarea
            rows={5}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-label="Internal case notes"
            className="w-full rounded-lg border border-border-strong bg-surface p-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </Card>
      )}
    </div>
  );
}
