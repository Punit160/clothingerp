import type { Metadata } from "next";
import { InvoiceScreen } from "@/components/screens/invoice-screen";

export const metadata: Metadata = { title: "New sales invoice" };

export default function NewSalesInvoicePage() {
  return <InvoiceScreen kind="sale" mode="create" />;
}
