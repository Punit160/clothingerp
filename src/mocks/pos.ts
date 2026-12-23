import { company } from "@/mocks/company";
import { calcDocument } from "@/lib/gst";
import { posTotals, warehouseFor } from "@/lib/pos";
import type { PosBill, PosLine, TenderMode } from "@/types";

const lines: PosLine[] = [
  {
    id: "posln_hold",
    itemId: "itm_polo",
    sku: "APP-PLO-0088",
    barcode: "8901001000884",
    name: "Kids Polo · Navy · 8Y",
    size: "8Y",
    hsn: "610910",
    uom: "PCS",
    qty: 1,
    rate: 549,
    discountPct: 0,
    gstRate: 5,
  },
];

export const seedLoyalty: Record<string, number> = {
  pty_mehta: 1240,
  pty_kirana: 380,
  pty_loom: 860,
  pty_walkin: 40,
  pty_nagpur: 210,
};

export const seedHolds: PosBill[] = [
  {
    id: "hold_00001",
    number: "HLD/26-27/00001",
    date: "2026-11-21",
    branchId: "kalbadevi",
    warehouse: "Main Godown",
    customerId: "pty_walkin",
    customerName: "Walk-in Counter",
    stateCode: "27",
    lines,
    tenders: [],
    status: "held",
    ...calcDocument(lines, company.stateCode, "27"),
  },
];

function bill(serial: number, date: string, branchId: string, customerId: string, customerName: string, stateCode: string, mode: TenderMode, rows: PosLine[]): PosBill {
  const totals = posTotals(rows, stateCode);
  return {
    id: `pos_${serial}`,
    number: `POS/26-27/${String(serial).padStart(5, "0")}`,
    date,
    branchId,
    warehouse: warehouseFor(branchId),
    customerId,
    customerName,
    stateCode,
    lines: rows,
    tenders: [{ id: `tn_${serial}`, mode, amount: totals.total }],
    status: "paid",
    ...totals,
  };
}

const shirt: PosLine = { id: "posln_1", itemId: "itm_shirt", sku: "APP-SHT-0042", barcode: "8901001000421", name: "Men's Oxford Shirt · Sky · M", size: "M", hsn: "620520", uom: "PCS", qty: 1, rate: 899, discountPct: 0, gstRate: 5 };
const jeans: PosLine = { id: "posln_2", itemId: "itm_jeans", sku: "APP-JNS-0204", barcode: "8901001002048", name: "Denim Jeans · Indigo · 32", size: "32", hsn: "620342", uom: "PCS", qty: 1, rate: 1699, discountPct: 0, gstRate: 12 };
const rice: PosLine = { id: "posln_3", itemId: "itm_rice", sku: "GRO-RIC-0005", barcode: "8902002000056", name: "Basmati Rice 5 kg", size: "", hsn: "100630", uom: "PCS", qty: 2, rate: 640, discountPct: 0, gstRate: 5 };
const watch: PosLine = { id: "posln_4", itemId: "itm_watch", sku: "LIF-WCH-0101", barcode: "8903003001017", name: "Analog Watch · Classic", size: "", hsn: "910211", uom: "PCS", qty: 1, rate: 2790, discountPct: 5, gstRate: 18 };

export const seedPaid: PosBill[] = [
  bill(1, "2026-11-21", "kalbadevi", "pty_walkin", "Walk-in Counter", "27", "cash", [{ ...shirt, id: "posln_1" }]),
  bill(2, "2026-11-21", "andheri", "pty_walkin", "Walk-in Counter", "27", "upi", [{ ...jeans, id: "posln_2" }]),
  bill(3, "2026-11-20", "kalbadevi", "pty_kirana", "Kalbadevi Kirana", "27", "cash", [{ ...rice, id: "posln_3" }]),
  bill(4, "2026-11-18", "kalbadevi", "pty_mehta", "Mehta Garments", "27", "card", [{ ...watch, id: "posln_4" }]),
];
