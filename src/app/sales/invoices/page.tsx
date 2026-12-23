import type { Metadata } from "next";
import { DocumentList } from "@/components/screens/document-list";

export const metadata: Metadata = { title: "Sales invoices" };

export default function SalesPage() {
  return <DocumentList kind="sale" />;
}
