import { RoleGuard } from "@/components/layout/role-guard";
import { ClientsDirectory } from "@/features/clients/clients-directory";

export default function ClientsPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <ClientsDirectory />
    </RoleGuard>
  );
}
