import type { Metadata } from "next";
import { RoleGuard } from "@/components/layout/role-guard";
import { AuditLog } from "@/features/audit/audit-log";

export const metadata: Metadata = {
  title: "Audit Logs | TravelOps",
};

export default function AuditPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <AuditLog />
    </RoleGuard>
  );
}
