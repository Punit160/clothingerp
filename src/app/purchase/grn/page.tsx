import type { Metadata } from "next";
import { GrnList } from "@/components/screens/grn-list";

export const metadata: Metadata = { title: "Goods receipt notes" };

export default function GrnPage() {
  return <GrnList />;
}
