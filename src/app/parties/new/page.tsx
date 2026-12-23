import type { Metadata } from "next";
import { PartyFormScreen } from "@/components/screens/party-form-screen";

export const metadata: Metadata = { title: "New party" };

export default function NewPartyPage() {
  return <PartyFormScreen mode="create" />;
}
