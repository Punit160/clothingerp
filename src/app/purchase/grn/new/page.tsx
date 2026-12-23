import type { Metadata } from "next";
import { GrnScreen } from "@/components/screens/grn-screen";

export const metadata: Metadata = { title: "New goods receipt" };

export default function NewGrnPage() {
  return <GrnScreen mode="create" />;
}
