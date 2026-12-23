import { company } from "@/mocks/company";
import { calcDocument } from "@/lib/gst";
import { round2 } from "@/lib/utils";
import type { DocLine, PosLine, PosTender, TenderMode } from "@/types";

const warehouses: Record<string, string> = {
  kalbadevi: "Main Godown",
  andheri: "Andheri Store",
  bhiwandi: "Bhiwandi WH",
};

export function warehouseFor(branchId: string) {
  return warehouses[branchId] ?? company.warehouses[0];
}

export function toDocLine(line: PosLine): DocLine {
  return {
    id: line.id,
    itemId: line.itemId,
    sku: line.sku,
    name: line.name,
    hsn: line.hsn,
    qty: line.qty,
    uom: line.uom,
    rate: line.rate,
    discountPct: line.discountPct,
    gstRate: line.gstRate,
  };
}

export function posTotals(lines: PosLine[], stateCode: string) {
  return calcDocument(lines.map(toDocLine), company.stateCode, stateCode || company.stateCode);
}

export function pointsEarned(total: number) {
  return total > 0 ? Math.floor(total / 100) : 0;
}

export function settlement(total: number, tenders: PosTender[]) {
  const cash = round2(tenders.filter((tender) => tender.mode === "cash").reduce((sum, tender) => sum + tender.amount, 0));
  const card = round2(tenders.filter((tender) => tender.mode !== "cash").reduce((sum, tender) => sum + tender.amount, 0));
  if (total < 0) {
    const refund = round2(-total);
    return { cash, card, change: 0, balance: round2(Math.max(0, refund - cash)), ready: card === 0 && cash + 0.001 >= refund, refund: true };
  }
  const afterCard = round2(total - card);
  const over = afterCard < -0.001;
  const change = round2(Math.max(0, cash - Math.max(afterCard, 0)));
  const balance = over ? 0 : round2(Math.max(0, afterCard - cash));
  return { cash, card, change, balance, ready: !over && balance === 0, refund: false };
}

export function tenderLabel(mode: TenderMode) {
  if (mode === "upi") return "UPI";
  return mode[0].toUpperCase() + mode.slice(1);
}
