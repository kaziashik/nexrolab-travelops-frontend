import { RoleGuard } from "@/components/layout/role-guard";
import { TaskManagement } from "@/features/tasks/task-management";

export default function TasksPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <TaskManagement />
    </RoleGuard>
  );
}
