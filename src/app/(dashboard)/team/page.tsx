import type { Metadata } from "next";
import { RoleGuard } from "@/components/layout/role-guard";
import { TeamManagement } from "@/features/team/team-management";

export const metadata: Metadata = {
  title: "Team & Roles | TravelOps",
};

export default function TeamPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <TeamManagement />
    </RoleGuard>
  );
}
