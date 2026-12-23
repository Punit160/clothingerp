import { MODULES } from "@/lib/catalog";
import { round2 } from "@/lib/utils";

export { MODULES };

export function findModule(pathname: string) {
  return MODULES.filter((mod) => pathname === mod.href || pathname.startsWith(`${mod.href}/`)).sort((a, b) => b.href.length - a.href.length)[0] ?? null;
}

export function lineGross(line: { qty: string; rate: string; discount?: string; gst?: string }) {
  const qty = Number(line.qty) || 0;
  const rate = Number(line.rate) || 0;
  const discount = Number(line.discount) || 0;
  const gstRate = Number(line.gst) || 0;
  const taxable = round2(qty * rate * (1 - discount / 100));
  const gst = round2((taxable * gstRate) / 100);
  return { taxable, gst, total: round2(taxable + gst) };
}

export function recordAmount(record: { lines: { qty: string; rate: string; discount?: string; gst?: string }[]; values: Record<string, string> }) {
  if (record.lines.length) return round2(record.lines.reduce((sum, line) => sum + lineGross(line).total, 0));
  return Number(record.values.amount || record.values.sales || record.values.rate || 0) || 0;
}
