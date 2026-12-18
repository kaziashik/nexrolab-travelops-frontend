"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CheckSquare,
  Columns3,
  GripVertical,
  List,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { TASKS } from "@/data";
import { useApp } from "@/hooks/use-app-context";
import { cn } from "@/lib/cn";
import type { TaskItem, TaskPriority, TaskStatus } from "@/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/state-views";
import { PRIORITY_TONE, TaskDetailDrawer } from "./task-detail-drawer";

const KANBAN_COLUMNS: TaskStatus[] = ["To Do", "In Progress", "Review", "Done"];

export function TaskManagement() {
  const { globalSearch, currentUser, logEvent } = useApp();

  const [tasks, setTasks] = useState<TaskItem[]>(TASKS);
  const [view, setView] = useState<"kanban" | "list" | "calendar">("kanban");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);
  const [moveNotice, setMoveNotice] = useState<string | null>(null);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesQuery =
        !effectiveQuery ||
        task.title.toLowerCase().includes(effectiveQuery) ||
        (task.clientName?.toLowerCase().includes(effectiveQuery) ?? false) ||
        task.assignees.some((a) => a.toLowerCase().includes(effectiveQuery));
      const matchesPriority = !priorityFilter || task.priority === priorityFilter;
      return matchesQuery && matchesPriority;
    });
  }, [tasks, effectiveQuery, priorityFilter]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const hasFilters = Boolean(search || priorityFilter);

  const updateStatus = (taskId: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    logEvent({
      actor: currentUser.name,
      action: `Moved task to ${status}`,
      target: target?.title ?? taskId,
      category: "Task",
    });
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    setMoveNotice(`Task moved to ${status}`);
    setTimeout(() => setMoveNotice(null), 2000);
  };

  const updatePriority = (taskId: string, priority: TaskPriority) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, priority } : t)));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s,
              ),
            }
          : t,
      ),
    );
  };

  const triggerRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 550);
  };

  const listColumns: TableColumn<TaskItem>[] = [
    {
      key: "title",
      header: "Task",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.title}</p>
          {row.clientName && <p className="text-xs text-muted">{row.clientName}</p>}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <Badge tone={row.status === "Done" ? "success" : "primary"}>{row.status}</Badge>,
    },
    {
      key: "priority",
      header: "Priority",
      cell: (row) => (
        <Badge tone={PRIORITY_TONE[row.priority]} dot>
          {row.priority}
        </Badge>
      ),
    },
    {
      key: "assignees",
      header: "Assignees",
      cell: (row) => (
        <div className="flex -space-x-1.5">
          {row.assignees.map((name) => (
            <Avatar key={name} name={name} size="sm" className="ring-2 ring-surface" />
          ))}
        </div>
      ),
    },
    {
      key: "subtasks",
      header: "Subtasks",
      cell: (row) => {
        const done = row.subtasks.filter((s) => s.completed).length;
        return (
          <span className="text-xs text-secondary">
            {done}/{row.subtasks.length} done
          </span>
        );
      },
    },
    {
      key: "dueDate",
      header: "Due Date",
      cell: (row) => <span className="text-secondary">{row.dueDate}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Task Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Coordinate visa compliance checklists, officer reviews, and client follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {moveNotice && <Badge tone="success">{moveNotice}</Badge>}
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={triggerRefresh}
          >
            Refresh
          </Button>
          <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                view === "kanban" ? "bg-primary text-white" : "text-secondary hover:text-foreground",
              )}
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                view === "list" ? "bg-primary text-white" : "text-secondary hover:text-foreground",
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                view === "calendar"
                  ? "bg-primary text-white"
                  : "text-secondary hover:text-foreground",
              )}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <SearchInput
              aria-label="Search tasks"
              placeholder="Search tasks by title, client, or assignee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Filter by priority"
              placeholder="All priorities"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={[
                { value: "Urgent", label: "Urgent" },
                { value: "High", label: "High" },
                { value: "Medium", label: "Medium" },
                { value: "Low", label: "Low" },
              ]}
            />
          </div>
          <div className="flex items-center md:col-span-2 md:justify-end">
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => {
                  setSearch("");
                  setPriorityFilter("");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match your filters"
          description="Try clearing your search or priority filter."
          action={
            hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setPriorityFilter("");
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : view === "list" ? (
        <DataTable
          columns={listColumns}
          rows={filteredTasks}
          rowKey={(row) => row.id}
          onRowClick={(row) => setSelectedTaskId(row.id)}
        />
      ) : view === "calendar" ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">December 2026</h2>
              <p className="text-xs text-muted">Click any scheduled task to inspect details &amp; dependencies</p>
            </div>
            <Badge tone="primary">{filteredTasks.length} scheduled</Badge>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-muted">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {Array.from({ length: 31 }, (_, i) => {
              const day = i + 1;
              const iso = `2026-12-${String(day).padStart(2, "0")}`;
              const dayTasks = filteredTasks.filter((t) => t.dueDate === iso);
              return (
                <div
                  key={iso}
                  className={cn(
                    "min-h-24 rounded-lg border p-2 text-left",
                    day === 18
                      ? "border-primary bg-primary-soft/30"
                      : "border-border bg-surface",
                  )}
                >
                  <p className="text-xs font-semibold text-muted">{day}</p>
                  <div className="mt-1 space-y-1">
                    {dayTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => setSelectedTaskId(task.id)}
                        className="block w-full truncate rounded bg-primary-soft px-1.5 py-1 text-left text-[11px] font-medium text-primary hover:bg-blue-100"
                        title={task.title}
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        /* Kanban Board with Drag & Drop */
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col);
            const isDropTarget = dragOverCol === col;
            return (
              <div
                key={col}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col);
                }}
                onDragLeave={() => setDragOverCol((prev) => (prev === col ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
                  if (taskId) updateStatus(taskId, col);
                  setDraggedTaskId(null);
                  setDragOverCol(null);
                }}
                className={cn(
                  "flex flex-col rounded-xl border p-3 transition-colors",
                  isDropTarget
                    ? "border-primary bg-primary-soft/40"
                    : "border-border bg-surface-muted/60",
                )}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-secondary">
                    {col}
                  </h2>
                  <Badge tone="neutral">{colTasks.length}</Badge>
                </div>

                <div className="min-h-24 space-y-2.5">
                  {colTasks.map((task) => {
                    const done = task.subtasks.filter((s) => s.completed).length;
                    const isDragging = draggedTaskId === task.id;
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", task.id);
                          setDraggedTaskId(task.id);
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverCol(null);
                        }}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedTaskId(task.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedTaskId(task.id);
                          }
                        }}
                        className={cn(
                          "w-full cursor-grab rounded-xl border border-border bg-surface p-3.5 text-left shadow-card transition-all hover:border-primary/50 active:cursor-grabbing",
                          isDragging && "opacity-50",
                        )}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical
                              className="h-3.5 w-3.5 text-muted"
                              aria-hidden="true"
                            />
                            <Badge tone={PRIORITY_TONE[task.priority]} dot>
                              {task.priority}
                            </Badge>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {task.dueDate}
                          </span>
                        </div>

                        <p className="text-sm font-medium text-foreground">{task.title}</p>
                        {task.clientName && (
                          <p className="mt-1 text-xs text-muted">{task.clientName}</p>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                          <div className="flex -space-x-1.5">
                            {task.assignees.map((name) => (
                              <Avatar
                                key={name}
                                name={name}
                                size="sm"
                                className="h-6 w-6 text-[10px] ring-2 ring-surface"
                              />
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            {done}/{task.subtasks.length}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskDetailDrawer
        task={selectedTask}
        allTasks={tasks}
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        onSelectTask={(id) => setSelectedTaskId(id)}
        onUpdateStatus={updateStatus}
        onUpdatePriority={updatePriority}
        onToggleSubtask={toggleSubtask}
      />
    </div>
  );
}
