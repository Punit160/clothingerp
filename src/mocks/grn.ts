import { suggestBin } from "@/lib/bins";
import { grnFigures } from "@/lib/grn";
import { company } from "@/mocks/company";
import type { Grn, GrnLine } from "@/types";

function line(partial: Omit<GrnLine, "bin"> & { bin?: string }): GrnLine {
  return { ...partial, bin: partial.bin || suggestBin(partial.name) };
}

function note(input: Omit<Grn, "subtotal" | "discount" | "taxable" | "cgst" | "sgst" | "igst" | "roundOff" | "total">): Grn {
  return { ...input, ...grnFigures(input.lines, company.stateCode, input.stateCode) };
}

export const seedGrns: Grn[] = [
  note({
    id: "grn_0012",
    number: "GRN/26-27/00012",
    date: "2026-11-18",
    supplierId: "pty_surat",
    supplierName: "Surat Textile Hub",
    gstin: "24AABCS9012G1Z8",
    placeOfSupply: "Gujarat",
    stateCode: "24",
    poRef: "PO/26-27/0018",
    invoiceNo: "STH/8841",
    invoiceDate: "2026-11-17",
    warehouse: "Main Godown",
    status: "posted",
    lines: [
      line({ id: "gl_12a", barcode: "8901001000421", itemId: "itm_shirt", sku: "APP-SHT-0042", name: "Men's Oxford Shirt · Sky · M", hsn: "620520", size: "M", qty: 20, uom: "PCS", rate: 540, discountPct: 0, gstRate: 5 }),
      line({ id: "gl_12b", barcode: "8901001001188", itemId: "itm_kurta", sku: "APP-KRT-0118", name: "Women's Cotton Kurta · Ivory", hsn: "620442", size: "M", qty: 12, uom: "PCS", rate: 760, discountPct: 5, gstRate: 5 }),
    ],
  }),
  note({
    id: "grn_0013",
    number: "GRN/26-27/00013",
    date: "2026-11-20",
    supplierId: "pty_lohar",
    supplierName: "Lohar Mills",
    gstin: "27AABCL4455P1Z9",
    placeOfSupply: "Maharashtra",
    stateCode: "27",
    poRef: "PO/26-27/0021",
    invoiceNo: "LM/102",
    invoiceDate: "2026-11-19",
    warehouse: "Andheri Store",
    status: "draft",
    lines: [
      line({ id: "gl_13a", barcode: "8901001002048", itemId: "itm_jeans", sku: "APP-JNS-0204", name: "Denim Jeans · Indigo · 32", hsn: "620342", size: "32", qty: 8, uom: "PCS", rate: 980, discountPct: 0, gstRate: 12 }),
    ],
  }),
  note({
    id: "grn_0011",
    number: "GRN/26-27/00011",
    date: "2026-11-08",
    supplierId: "pty_kolkata",
    supplierName: "Kolkata Wholesale Co.",
    gstin: "19AABCK5566M1Z7",
    placeOfSupply: "West Bengal",
    stateCode: "19",
    poRef: "PO/26-27/0011",
    invoiceNo: "KW/55",
    invoiceDate: "2026-11-07",
    warehouse: "Bhiwandi WH",
    status: "cancelled",
    lines: [
      line({ id: "gl_11a", barcode: "8901001001553", itemId: "itm_linen", sku: "APP-LIN-0155", name: "Linen Shirt · White · L", hsn: "620590", size: "L", qty: 6, uom: "PCS", rate: 880, discountPct: 0, gstRate: 12 }),
    ],
  }),
];
