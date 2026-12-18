import { RoleGuard } from "@/components/layout/role-guard";
import { Card, CardHeader } from "@/components/ui/card";

export default function OwnerDashboardPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <Card>
        <CardHeader
          title="Owner Dashboard"
          description="KPI cards, application status chart, recent activity, and upcoming deadlines will be built in Phase 4."
        />
        <p className="text-sm text-secondary">
          Use the Role Switcher in the header to test switching between Agency Owner and Country Processing Officer.
        </p>
      </Card>
    </RoleGuard>
  );
}
