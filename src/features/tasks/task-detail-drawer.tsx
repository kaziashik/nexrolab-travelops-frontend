"use client";

import { Calendar, CheckSquare, GitBranch, User } from "lucide-react";
import type { TaskItem, TaskPriority, TaskStatus } from "@/types";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Select } from "@/components/ui/select";

export const PRIORITY_TONE: Record<TaskPriority, BadgeTone> = {
  Low: "neutral",
  Medium: "primary",
  High: "warning",
  Urgent: "danger",
};

interface TaskDetailDrawerProps {
  task: TaskItem | null;
  allTasks: TaskItem[];
  open: boolean;
  onClose: () => void;
  onSelectTask: (taskId: string) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onUpdatePriority: (taskId: string, priority: TaskPriority) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  allTasks,
  open,
  onClose,
  onSelectTask,
  onUpdateStatus,
  onUpdatePriority,
  onToggleSubtask,
}: TaskDetailDrawerProps) {
  if (!task) return null;

  const doneCount = task.subtasks.filter((s) => s.completed).length;
  const totalCount = task.subtasks.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="lg"
      title={task.title}
      description={task.clientName ? `Client: ${task.clientName}` : "Agency Operations Task"}
      footer={
        <Button size="sm" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-6">
        <p className="text-sm leading-relaxed text-secondary">{task.description}</p>

        {/* Status & Priority controls */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            value={task.status}
            onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
            options={[
              { value: "To Do", label: "To Do" },
              { value: "In Progress", label: "In Progress" },
              { value: "Review", label: "Review" },
              { value: "Done", label: "Done" },
            ]}
          />
          <Select
            label="Priority"
            value={task.priority}
            onChange={(e) => onUpdatePriority(task.id, e.target.value as TaskPriority)}
            options={[
              { value: "Low", label: "Low" },
              { value: "Medium", label: "Medium" },
              { value: "High", label: "High" },
              { value: "Urgent", label: "Urgent" },
            ]}
          />
        </div>

        {/* Metadata */}
        <dl className="grid gap-4 rounded-xl border border-border bg-surface-muted/50 p-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Due Date</dt>
              <dd className="text-sm font-medium text-foreground">{task.dueDate}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <User className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-xs text-muted">Assignees</dt>
              <dd className="mt-1 flex flex-wrap gap-2">
                {task.assignees.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-foreground shadow-xs"
                  >
                    <Avatar name={name} size="sm" className="h-5 w-5 text-[10px]" />
                    {name}
                  </span>
                ))}
              </dd>
            </div>
          </div>
        </dl>

        {/* Dependencies */}
        {task.dependsOn && task.dependsOn.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <GitBranch className="h-4 w-4 text-primary" aria-hidden="true" />
              Task Dependencies
            </h3>
            <ul className="space-y-2">
              {task.dependsOn.map((depId) => {
                const dep = allTasks.find((t) => t.id === depId);
                if (!dep) return null;
                const resolved = dep.status === "Done";
                return (
                  <li key={dep.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTask(dep.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface p-2.5 text-left text-xs transition-colors hover:bg-surface-muted"
                    >
                      <span className="truncate font-medium text-foreground">
                        {dep.title}
                      </span>
                      <Badge tone={resolved ? "success" : "warning"} dot>
                        {resolved ? "Resolved" : `Blocked (${dep.status})`}
                      </Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Subtasks */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CheckSquare className="h-4 w-4 text-primary" aria-hidden="true" />
              Subtasks ({doneCount}/{totalCount})
            </h3>
            <Badge tone={pct === 100 ? "success" : "primary"}>{pct}%</Badge>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>

          <ul className="space-y-2">
            {task.subtasks.map((sub) => (
              <li key={sub.id}>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:bg-surface-muted">
                  <input
                    type="checkbox"
                    checked={sub.completed}
                    onChange={() => onToggleSubtask(task.id, sub.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-border-strong accent-primary"
                  />
                  <span
                    className={cn(
                      "text-sm",
                      sub.completed ? "text-muted line-through" : "text-foreground",
                    )}
                  >
                    {sub.title}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Drawer>
  );
}
