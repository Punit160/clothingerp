import { Money } from "@/components/erp/money";
import { isIntraState } from "@/lib/gst";
import { grnFigures } from "@/lib/grn";
import { company } from "@/mocks/company";
import type { DocLine } from "@/types";

export function GrnFooter({ lines, stateCode }: { lines: DocLine[]; stateCode: string }) {
  const figures = grnFigures(lines, company.stateCode, stateCode);
  const intra = isIntraState(company.stateCode, stateCode);
  const tax = !stateCode
    ? [
        ["CGST", figures.cgst],
        ["SGST", figures.sgst],
        ["IGST", figures.igst],
      ]
    : intra
      ? [
          ["CGST", figures.cgst],
          ["SGST", figures.sgst],
        ]
      : [["IGST", figures.igst]];
  const cells: [string, number, boolean?][] = [
    ["Subtotal", figures.subtotal],
    ["Discount", figures.discount],
    ...tax.map(([label, value]) => [String(label), Number(value)] as [string, number]),
    ["Round off", figures.roundOff],
    ["Grand total", figures.total, true],
  ];

  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-end gap-4 rounded-lg border border-border bg-card px-4 py-3 shadow-soft">
      {cells.map(([label, value, strong]) => (
        <div key={label} className="min-w-[var(--size-date)] text-right">
          <p className="text-micro text-muted-foreground">{label}</p>
          <p className={strong ? "text-title font-semibold" : ""}>
            <Money value={value} />
          </p>
        </div>
      ))}
    </footer>
  );
}
