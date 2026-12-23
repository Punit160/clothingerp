import type { Metadata } from "next";
import { PartiesScreen } from "@/components/screens/parties-screen";

export const metadata: Metadata = { title: "Parties" };

export default function PartiesPage() {
  return <PartiesScreen />;
}
