import { RoleGuard } from "@/components/layout/role-guard";
import { Card, CardHeader } from "@/components/ui/card";

export default function TasksPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <Card>
        <CardHeader
          title="Task Management"
          description="List view, Kanban board, and task detail drawer with subtasks will be built in Phase 8."
        />
      </Card>
    </RoleGuard>
  );
}
