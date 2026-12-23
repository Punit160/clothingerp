import { api } from "@/services/http";

export type TallyLink = { host: string; port: string; company: string };
export type TallyPing = { ok: boolean; companies: string[]; loaded: boolean; company: string; host: string; port: string };
export type TallyImport = { created: number; altered: number; ignored: number; errors: number; detail: string };

export function getTally() {
  return api<TallyLink>("/api/tally");
}

export function saveTally(link: TallyLink) {
  return api<TallyLink>("/api/tally", { method: "PUT", body: JSON.stringify(link) });
}

export function pingTally() {
  return api<TallyPing>("/api/tally/ping", { method: "POST", body: "{}" });
}

export function pushTally(kind: "masters" | "vouchers") {
  return api<TallyImport>("/api/tally/push", { method: "POST", body: JSON.stringify({ kind }) });
}

export function pullTallyTrial() {
  return api<{ accounts: string[]; count: number }>("/api/tally/trial", { method: "POST", body: "{}" });
}
