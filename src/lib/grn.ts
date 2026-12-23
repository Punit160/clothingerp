import { company } from "@/mocks/company";
import { todayISO } from "@/lib/format";
import { calcDocument } from "@/lib/gst";
import type { GrnValues } from "@/lib/schemas";
import { round2, uid } from "@/lib/utils";
import type { DocLine, Grn } from "@/types";

export function emptyGrnLine(): GrnValues["lines"][number] {
  return { id: uid("ln"), barcode: "", itemId: "", sku: "", name: "", hsn: "", size: "", bin: "", qty: 1, uom: "PCS", rate: 0, discountPct: 0, gstRate: 0 };
}

export function blankGrn(): GrnValues {
  return {
    date: todayISO(),
    supplierId: "",
    stateCode: "",
    poRef: "",
    invoiceNo: "",
    invoiceDate: todayISO(),
    warehouse: company.warehouses[0],
    status: "draft",
    lines: [emptyGrnLine()],
  };
}

export function grnToForm(doc: Grn): GrnValues {
  return {
    date: doc.date,
    supplierId: doc.supplierId,
    stateCode: doc.stateCode,
    poRef: doc.poRef,
    invoiceNo: doc.invoiceNo,
    invoiceDate: doc.invoiceDate,
    warehouse: doc.warehouse,
    status: doc.status,
    lines: doc.lines.map((line) => ({ ...line, bin: line.bin ?? "" })),
  };
}

export function grnFigures(lines: DocLine[], companyCode: string, partyCode: string) {
  const tax = calcDocument(lines, companyCode, partyCode);
  const subtotal = round2(lines.reduce((sum, line) => sum + (Number(line.qty) || 0) * (Number(line.rate) || 0), 0));
  return { subtotal, discount: round2(subtotal - tax.taxable), ...tax };
}
