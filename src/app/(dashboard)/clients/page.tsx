import type { Metadata } from "next";
import { RoleGuard } from "@/components/layout/role-guard";
import { ClientsDirectory } from "@/features/clients/clients-directory";

export const metadata: Metadata = {
  title: "Clients | TravelOps",
};

export default function ClientsPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <ClientsDirectory />
    </RoleGuard>
  );
}
