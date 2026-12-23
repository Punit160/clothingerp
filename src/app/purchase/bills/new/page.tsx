import type { Metadata } from "next";
import { InvoiceScreen } from "@/components/screens/invoice-screen";

export const metadata: Metadata = { title: "New purchase bill" };

export default function NewPurchasePage() {
  return <InvoiceScreen kind="purchase" mode="create" />;
}
