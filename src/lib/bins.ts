import { readDb } from "@/services/memory";

export const BIN_CODES = ["A-01-CLO", "A-02-TOY", "B-04-FAB", "C-01-BOX"];

export function suggestBin(name: string, kind = "") {
  const text = `${name} ${kind}`.toLowerCase();
  if (text.includes("toy") || text.includes("plush") || text.includes("block")) return "A-02-TOY";
  if (text.includes("fabric") || text.includes("shirting") || text.includes("gsm")) return "B-04-FAB";
  if (text.includes("carton") || text.includes("pack")) return "C-01-BOX";
  return "A-01-CLO";
}

export function binChoices(warehouse = "") {
  const rows = readDb().registers.filter((row) => row.module === "bins" && row.status !== "inactive");
  const local = rows.filter((row) => !warehouse || !row.values.warehouse || row.values.warehouse === warehouse).map((row) => row.values.code);
  const rest = rows.map((row) => row.values.code);
  return Array.from(new Set([...local, ...rest, ...BIN_CODES].filter(Boolean)));
}
