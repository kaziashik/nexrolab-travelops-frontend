import type { Metadata } from "next";
import { RoleGuard } from "@/components/layout/role-guard";
import { WorkflowAutomation } from "@/features/automation/workflow-automation";

export const metadata: Metadata = {
  title: "Workflow Automation | TravelOps",
};

export default function AutomationPage() {
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <WorkflowAutomation />
    </RoleGuard>
  );
}
