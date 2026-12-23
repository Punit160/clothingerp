import { round2 } from "@/lib/utils";
import type { DocLine, DocTotals } from "@/types";

export function lineTaxable(line: Pick<DocLine, "qty" | "rate" | "discountPct">) {
  const qty = Number.isFinite(line.qty) ? line.qty : 0;
  const rate = Number.isFinite(line.rate) ? line.rate : 0;
  const discount = Number.isFinite(line.discountPct) ? line.discountPct : 0;
  const gross = qty * rate;
  return round2(gross - gross * (discount / 100));
}

export function splitLine(line: DocLine, intraState: boolean) {
  const taxable = lineTaxable(line);
  const rate = Number.isFinite(line.gstRate) ? line.gstRate : 0;
  const gst = round2((taxable * rate) / 100);
  const cgst = intraState ? round2(gst / 2) : 0;
  const sgst = intraState ? round2(gst - cgst) : 0;
  const igst = intraState ? 0 : gst;
  return { taxable, cgst, sgst, igst, gst, amount: round2(taxable + gst) };
}

export function isIntraState(companyCode: string, partyCode: string) {
  return Boolean(companyCode) && companyCode === partyCode;
}

export function calcDocument(lines: DocLine[], companyCode: string, partyCode: string): DocTotals {
  const intra = isIntraState(companyCode, partyCode);
  const totals = lines.reduce(
    (sum, line) => {
      const split = splitLine(line, intra);
      return {
        taxable: sum.taxable + split.taxable,
        cgst: sum.cgst + split.cgst,
        sgst: sum.sgst + split.sgst,
        igst: sum.igst + split.igst,
      };
    },
    { taxable: 0, cgst: 0, sgst: 0, igst: 0 },
  );
  const taxable = round2(totals.taxable);
  const cgst = round2(totals.cgst);
  const sgst = round2(totals.sgst);
  const igst = round2(totals.igst);
  const raw = round2(taxable + cgst + sgst + igst);
  const total = Math.round(raw);
  return { taxable, cgst, sgst, igst, roundOff: round2(total - raw), total };
}
