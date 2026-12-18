import type { Metadata } from "next";
import { ApplicationsList } from "@/features/applications/applications-list";

export const metadata: Metadata = {
  title: "Visa Applications | TravelOps",
};

export default function ApplicationsPage() {
  return <ApplicationsList />;
}
