import type { Metadata } from "next";
import { ItemFormScreen } from "@/components/screens/item-form-screen";

export const metadata: Metadata = { title: "New item" };

export default function NewItemPage() {
  return <ItemFormScreen mode="create" />;
}
