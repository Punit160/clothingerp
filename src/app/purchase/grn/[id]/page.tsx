import type { Metadata } from "next";
import { GrnScreen } from "@/components/screens/grn-screen";

export const metadata: Metadata = { title: "Goods receipt" };

export default function GrnDetailPage() {
  return <GrnScreen mode="edit" />;
}
