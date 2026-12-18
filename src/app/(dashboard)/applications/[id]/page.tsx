import { APPLICATIONS } from "@/data";
import { ApplicationDetail } from "@/features/applications/application-detail";

export function generateStaticParams() {
  return APPLICATIONS.map((app) => ({ id: app.id }));
}

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ApplicationDetail applicationId={id} />;
}
