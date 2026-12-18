"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Play, Plus, Trash2, Zap } from "lucide-react";
import { APPLICATIONS, USERS } from "@/data";
import { APPLICATION_STATUS_FLOW, type VisaApplication } from "@/types";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/state-views";

const TRIGGERS = [
  { value: "status_changed", label: "Application status changes" },
  { value: "document_uploaded", label: "Document is uploaded" },
  { value: "task_overdue", label: "Task becomes overdue" },
] as const;

const CONDITION_FIELDS = [
  { value: "country", label: "Destination country" },
  { value: "status", label: "Application status" },
  { value: "officer", label: "Assigned officer" },
] as const;

const ACTIONS = [
  { value: "create_task", label: "Create follow-up task" },
  { value: "assign_officer", label: "Assign to country officer" },
  { value: "notify_client", label: "Notify client by email" },
  { value: "flag_owner", label: "Flag for owner review" },
] as const;

type TriggerValue = (typeof TRIGGERS)[number]["value"];
type ConditionField = (typeof CONDITION_FIELDS)[number]["value"];
type ActionValue = (typeof ACTIONS)[number]["value"];

interface WorkflowRule {
  id: string;
  name: string;
  trigger: TriggerValue;
  field: ConditionField;
  value: string;
  action: ActionValue;
  enabled: boolean;
}

interface LogEntry {
  id: string;
  ruleName: string;
  reference: string;
  message: string;
  time: string;
}

interface Option {
  value: string;
  label: string;
}

const UNASSIGNED = "Unassigned";
const COUNTRY_OPTIONS: Option[] = Array.from(
  new Set(APPLICATIONS.map((a) => a.destinationCountry)),
)
  .sort()
  .map((c) => ({ value: c, label: c }));
const OFFICER_OPTIONS: Option[] = [
  { value: UNASSIGNED, label: "Unassigned" },
  ...USERS.filter((u) => u.role === "officer").map((u) => ({ value: u.name, label: u.name })),
];

const SEED_RULES: WorkflowRule[] = [
  {
    id: "rule-seed-1",
    name: "Canada case follow-up",
    trigger: "status_changed",
    field: "country",
    value: "Canada",
    action: "create_task",
    enabled: true,
  },
  {
    id: "rule-seed-2",
    name: "Escalate unassigned cases",
    trigger: "status_changed",
    field: "officer",
    value: UNASSIGNED,
    action: "flag_owner",
    enabled: true,
  },
];

function fieldOptions(field: ConditionField): Option[] {
  if (field === "country") return COUNTRY_OPTIONS;
  if (field === "status") return APPLICATION_STATUS_FLOW.map((s) => ({ value: s, label: s }));
  return OFFICER_OPTIONS;
}

function matchesCondition(app: VisaApplication, field: ConditionField, value: string) {
  if (field === "country") return app.destinationCountry === value;
  if (field === "status") return app.status === value;
  if (value === UNASSIGNED) return !app.assignedOfficerName;
  return app.assignedOfficerName === value;
}

function labelOf(items: readonly Option[], value: string) {
  return items.find((item) => item.value === value)?.label ?? value;
}

function describeAction(action: ActionValue, app: VisaApplication) {
  switch (action) {
    case "create_task":
      return `Created follow-up task for ${app.referenceCode}`;
    case "assign_officer":
      return `Assigned country officer to ${app.referenceCode}`;
    case "notify_client":
      return `Queued email notification to ${app.clientName}`;
    case "flag_owner":
      return `Flagged ${app.referenceCode} for owner review`;
  }
}

function Chip({ label, tone, children }: { label: string; tone: "primary" | "info" | "success"; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs",
        tone === "primary" && "bg-primary-soft text-primary",
        tone === "info" && "bg-info-soft text-info",
        tone === "success" && "bg-success-soft text-success",
      )}
    >
      <span className="font-semibold uppercase tracking-wide">{label}</span>
      <span className="font-medium text-foreground">{children}</span>
    </span>
  );
}

function RuleSentence({ rule }: { rule: Pick<WorkflowRule, "trigger" | "field" | "value" | "action"> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Chip label="When" tone="primary">
        {labelOf(TRIGGERS, rule.trigger)}
      </Chip>
      <ArrowRight className="h-3 w-3 text-muted" aria-hidden="true" />
      <Chip label="If" tone="info">
        {`${labelOf(CONDITION_FIELDS, rule.field)} = ${labelOf(fieldOptions(rule.field), rule.value)}`}
      </Chip>
      <ArrowRight className="h-3 w-3 text-muted" aria-hidden="true" />
      <Chip label="Then" tone="success">
        {labelOf(ACTIONS, rule.action)}
      </Chip>
    </div>
  );
}

export function WorkflowAutomation() {
  const [rules, setRules] = useState<WorkflowRule[]>(SEED_RULES);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [lastRunCount, setLastRunCount] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({
    name: "",
    trigger: "status_changed" as TriggerValue,
    field: "country" as ConditionField,
    value: "",
    action: "create_task" as ActionValue,
  });

  const draftMatches = useMemo(
    () =>
      draft.value
        ? APPLICATIONS.filter((app) => matchesCondition(app, draft.field, draft.value))
        : [],
    [draft.field, draft.value],
  );

  const enabledCount = rules.filter((r) => r.enabled).length;

  const addRule = () => {
    if (!draft.name.trim()) {
      setError("Give the rule a name.");
      return;
    }
    if (!draft.value) {
      setError("Choose a value for the If condition.");
      return;
    }
    setRules((prev) => [
      ...prev,
      {
        id: `rule-${Date.now()}`,
        name: draft.name.trim(),
        trigger: draft.trigger,
        field: draft.field,
        value: draft.value,
        action: draft.action,
        enabled: true,
      },
    ]);
    setDraft((prev) => ({ ...prev, name: "", value: "" }));
    setError("");
  };

  const toggleRule = (id: string) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const runSimulation = () => {
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const entries: LogEntry[] = [];

    rules
      .filter((rule) => rule.enabled)
      .forEach((rule) => {
        APPLICATIONS.filter((app) => matchesCondition(app, rule.field, rule.value)).forEach((app) => {
          entries.push({
            id: `${rule.id}-${app.id}-${entries.length}`,
            ruleName: rule.name,
            reference: app.referenceCode,
            message: describeAction(rule.action, app),
            time,
          });
        });
      });

    setLog((prev) => [...entries, ...prev].slice(0, 40));
    setLastRunCount(entries.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Workflow Automation
          </h1>
          <p className="mt-1 text-sm text-muted">
            Build When → If → Then rules that react to visa, document, and task events.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lastRunCount !== null && (
            <Badge tone="success">Last run: {lastRunCount} actions</Badge>
          )}
          <Badge tone="primary" dot>
            {enabledCount} of {rules.length} rules active
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Rule Builder */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Rule Builder"
            description="Define a trigger, a condition, and an action"
            action={<Zap className="h-4 w-4 text-primary" aria-hidden="true" />}
          />

          <div className="space-y-4">
            <Input
              label="Rule name"
              placeholder="e.g. Notify on Canada approvals"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
            />

            <div className="rounded-xl border border-border bg-surface-muted/50 p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-primary">When</p>
              <Select
                aria-label="Trigger event"
                options={TRIGGERS.map((t) => ({ value: t.value, label: t.label }))}
                value={draft.trigger}
                onChange={(e) => setDraft((prev) => ({ ...prev, trigger: e.target.value as TriggerValue }))}
              />
            </div>

            <div className="rounded-xl border border-border bg-surface-muted/50 p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-info">If</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  aria-label="Condition field"
                  options={CONDITION_FIELDS.map((f) => ({ value: f.value, label: f.label }))}
                  value={draft.field}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      field: e.target.value as ConditionField,
                      value: "",
                    }))
                  }
                />
                <Select
                  aria-label="Condition value"
                  placeholder="Choose value"
                  options={fieldOptions(draft.field)}
                  value={draft.value}
                  onChange={(e) => setDraft((prev) => ({ ...prev, value: e.target.value }))}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-muted/50 p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-success">Then</p>
              <Select
                aria-label="Action"
                options={ACTIONS.map((a) => ({ value: a.value, label: a.label }))}
                value={draft.action}
                onChange={(e) => setDraft((prev) => ({ ...prev, action: e.target.value as ActionValue }))}
              />
            </div>

            {/* Live preview of the draft */}
            <div className="rounded-xl border border-dashed border-border-strong p-3 text-xs">
              {draft.value ? (
                <>
                  <p className="font-semibold text-foreground">
                    {draftMatches.length} application{draftMatches.length === 1 ? "" : "s"} match this condition
                  </p>
                  <p className="mt-1 text-muted">
                    {draftMatches.length > 0
                      ? draftMatches.slice(0, 3).map((a) => a.referenceCode).join(", ")
                      : "No cases yet — the rule will still be saved."}
                  </p>
                </>
              ) : (
                <p className="text-muted">Choose an If value to preview matching cases.</p>
              )}
            </div>

            {error && <p className="text-xs text-danger">{error}</p>}

            <Button
              fullWidth
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={addRule}
            >
              Add Rule
            </Button>
          </div>
        </Card>

        {/* Rules + Execution Log */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader
              title="Active Rules"
              description="Toggle a rule on or off, or delete it"
              action={
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={runSimulation}
                  disabled={enabledCount === 0}
                >
                  Run Simulation
                </Button>
              }
            />

            {rules.length === 0 ? (
              <EmptyState
                icon={Zap}
                title="No automation rules yet"
                description="Create your first When → If → Then rule using the builder."
              />
            ) : (
              <ul className="space-y-3">
                {rules.map((rule) => (
                  <li
                    key={rule.id}
                    className={cn(
                      "rounded-xl border border-border bg-surface p-4 transition-opacity",
                      !rule.enabled && "opacity-60",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-2.5">
                        <p className="text-sm font-semibold text-foreground">{rule.name}</p>
                        <RuleSentence rule={rule} />
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={rule.enabled}
                          aria-label={`Toggle ${rule.name}`}
                          onClick={() => toggleRule(rule.id)}
                          className={cn(
                            "relative h-5 w-9 rounded-full transition-colors",
                            rule.enabled ? "bg-primary" : "bg-slate-300",
                          )}
                        >
                          <span
                            className={cn(
                              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                              rule.enabled ? "left-[18px]" : "left-0.5",
                            )}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRule(rule.id)}
                          aria-label={`Delete ${rule.name}`}
                          className="rounded-lg p-1.5 text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Execution Log"
              description="Simulated actions from the latest runs (newest first)"
              action={
                log.length > 0 ? (
                  <Button variant="ghost" size="sm" onClick={() => setLog([])}>
                    Clear
                  </Button>
                ) : undefined
              }
            />
            {log.length === 0 ? (
              <EmptyState
                icon={Zap}
                title="No executions yet"
                description="Run a simulation to see which rules fire against the current cases."
              />
            ) : (
              <ul className="divide-y divide-border">
                {log.map((entry) => (
                  <li key={entry.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm text-foreground">{entry.message}</p>
                      <p className="text-xs text-muted">Rule: {entry.ruleName}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone="neutral">{entry.reference}</Badge>
                      <span className="text-xs text-muted">{entry.time}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
