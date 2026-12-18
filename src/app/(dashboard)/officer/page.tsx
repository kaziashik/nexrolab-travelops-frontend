import type { Metadata } from "next";
import { OfficerPortal } from "@/features/officer/officer-portal";

export const metadata: Metadata = {
  title: "Officer Portal | TravelOps",
};

export default function OfficerPortalPage() {
  return <OfficerPortal />;
}
