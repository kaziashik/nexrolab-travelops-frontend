import { RoleGuard } from "@/components/layout/role-guard";
import { Card, CardHeader } from "@/components/ui/card";

export default function ClientsPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <Card>
        <CardHeader
          title="Client Directory"
          description="Searchable, filterable, paginated client directory and profile pages will be built in Phase 5."
        />
      </Card>
    </RoleGuard>
  );
}
