import type { Metadata } from "next";
import { InvoiceScreen } from "@/components/screens/invoice-screen";

export const metadata: Metadata = { title: "Sales invoice" };

export default function EditSalesInvoicePage() {
  return <InvoiceScreen kind="sale" mode="edit" />;
}
