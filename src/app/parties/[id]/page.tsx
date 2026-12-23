import type { Metadata } from "next";
import { PartyFormScreen } from "@/components/screens/party-form-screen";

export const metadata: Metadata = { title: "Party" };

export default function EditPartyPage() {
  return <PartyFormScreen mode="edit" />;
}
