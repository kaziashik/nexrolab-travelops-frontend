import { CLIENTS } from "@/data";
import { RoleGuard } from "@/components/layout/role-guard";
import { ClientProfile } from "@/features/clients/client-profile";

export function generateStaticParams() {
  return CLIENTS.map((client) => ({ id: client.id }));
}

export default async function ClientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RoleGuard allowedRoles={["owner"]}>
      <ClientProfile clientId={id} />
    </RoleGuard>
  );
}
