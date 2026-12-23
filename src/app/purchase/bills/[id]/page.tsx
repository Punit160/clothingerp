import type { Metadata } from "next";
import { InvoiceScreen } from "@/components/screens/invoice-screen";

export const metadata: Metadata = { title: "Purchase bill" };

export default function EditPurchasePage() {
  return <InvoiceScreen kind="purchase" mode="edit" />;
}
