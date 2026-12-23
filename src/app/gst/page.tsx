import type { Metadata } from "next";
import { GstScreen } from "@/components/screens/gst-screen";

export const metadata: Metadata = { title: "GST" };

export default function GstPage() {
  return <GstScreen />;
}
