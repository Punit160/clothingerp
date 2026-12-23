import { calcDocument } from "@/lib/gst";
import { company } from "@/mocks/company";
import { seedItems } from "@/mocks/items";
import { seedParties } from "@/mocks/parties";
import type { DocKind, DocLine, DocStatus, Invoice } from "@/types";

export type SeedLine = { itemId: string; qty: number; discountPct?: number; rate?: number };

export type SeedDoc = {
  number: string;
  date: string;
  partyId: string;
  warehouse: string;
  status: DocStatus;
  notes?: string;
  lines: SeedLine[];
};

export function buildSeed(kind: DocKind, spec: SeedDoc): Invoice {
  const party = seedParties.find((row) => row.id === spec.partyId);
  if (!party) throw new Error(`Unknown party ${spec.partyId}`);
  const lines: DocLine[] = spec.lines.map((line, index) => {
    const item = seedItems.find((row) => row.id === line.itemId);
    if (!item) throw new Error(`Unknown item ${line.itemId}`);
    return {
      id: `${spec.number}-${index + 1}`,
      itemId: item.id,
      sku: item.sku,
      name: item.name,
      hsn: item.hsn,
      qty: line.qty,
      uom: item.uom,
      rate: line.rate ?? (kind === "sale" ? item.salePrice : item.purchasePrice),
      discountPct: line.discountPct ?? 0,
      gstRate: item.gstRate,
    };
  });
  return {
    id: spec.number.replaceAll("/", "-"),
    number: spec.number,
    date: spec.date,
    partyId: party.id,
    partyName: party.name,
    gstin: party.gstin,
    placeOfSupply: party.state,
    stateCode: party.stateCode,
    warehouse: spec.warehouse,
    status: spec.status,
    notes: spec.notes ?? "",
    lines,
    ...calcDocument(lines, company.stateCode, party.stateCode),
  };
}
