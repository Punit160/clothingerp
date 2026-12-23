import type { Metadata } from "next";
import { ItemFormScreen } from "@/components/screens/item-form-screen";

export const metadata: Metadata = { title: "Item" };

export default function EditItemPage() {
  return <ItemFormScreen mode="edit" />;
}
