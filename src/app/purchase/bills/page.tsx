import type { Metadata } from "next";
import { DocumentList } from "@/components/screens/document-list";

export const metadata: Metadata = { title: "Purchase bills" };

export default function PurchasePage() {
  return <DocumentList kind="purchase" />;
}
