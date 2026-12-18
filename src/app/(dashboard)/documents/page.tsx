import type { Metadata } from "next";
import { DocumentCenter } from "@/features/documents/document-center";

export const metadata: Metadata = {
  title: "Document Center | TravelOps",
};

export default function DocumentsPage() {
  return <DocumentCenter />;
}
