import type { Metadata } from "next";
import { RoleGuard } from "@/components/layout/role-guard";
import { TaskManagement } from "@/features/tasks/task-management";

export const metadata: Metadata = {
  title: "Task Management | TravelOps",
};

export default function TasksPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <TaskManagement />
    </RoleGuard>
  );
}
