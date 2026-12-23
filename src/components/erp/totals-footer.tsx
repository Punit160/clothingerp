import { Money } from "@/components/erp/money";
import type { DocTotals } from "@/types";

const cells: { key: keyof DocTotals; label: string; strong?: boolean }[] = [
  { key: "taxable", label: "Taxable" },
  { key: "cgst", label: "CGST" },
  { key: "sgst", label: "SGST" },
  { key: "igst", label: "IGST" },
  { key: "roundOff", label: "Round off" },
  { key: "total", label: "Grand total", strong: true },
];

export function TotalsFooter({ totals }: { totals: DocTotals }) {
  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-end gap-6 rounded-lg border border-border bg-secondary px-6 py-4 shadow-soft">
      {cells.map((cell) => (
        <div key={cell.key} className={cell.strong ? "min-w-[9rem] rounded-md bg-primary px-4 py-2 text-right text-primary-foreground" : "min-w-[var(--size-date)] text-right"}>
          <p className={cell.strong ? "text-micro text-primary-foreground/80" : "text-micro text-muted-foreground"}>{cell.label}</p>
          <p className={cell.strong ? "text-title font-semibold" : "font-medium"}>
            <Money value={totals[cell.key]} />
          </p>
        </div>
      ))}
    </footer>
  );
}
