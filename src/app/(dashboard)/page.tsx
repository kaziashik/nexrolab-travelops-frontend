import { RoleGuard } from "@/components/layout/role-guard";
import { OwnerDashboard } from "@/features/dashboard/owner-dashboard";

export default function OwnerDashboardPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <OwnerDashboard />
    </RoleGuard>
  );
}
