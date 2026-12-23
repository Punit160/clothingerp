"use client";

import { Plus, Trash2 } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { SearchSelect, type SelectOption } from "@/components/erp/search-select";
import { Money } from "@/components/erp/money";
import { splitLine } from "@/lib/gst";
import type { InvoiceValues } from "@/lib/schemas";
import { formatQty } from "@/lib/format";
import type { DocLine } from "@/types";

function cellError(errors: FieldErrors<InvoiceValues>, index: number, key: keyof DocLine) {
  const row = errors.lines?.[index];
  if (!row || !("message" in (row[key] ?? {}))) return undefined;
  const message = row[key]?.message;
  return typeof message === "string" ? message : undefined;
}

const head = "h-row border-r border-primary-foreground/15 px-2 text-left text-label font-semibold uppercase text-primary-foreground last:border-r-0";
const input = "h-control w-full rounded-md border border-input bg-card px-2 text-right text-erp outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive";

export function LineItemsGrid({
  lines,
  register,
  errors,
  options,
  intra,
  onPick,
  onAdd,
  onRemove,
}: {
  lines: InvoiceValues["lines"];
  register: UseFormRegister<InvoiceValues>;
  errors: FieldErrors<InvoiceValues>;
  options: SelectOption[];
  intra: boolean;
  onPick: (index: number, itemId: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  const summary = errors.lines && !Array.isArray(errors.lines) ? errors.lines.message : undefined;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-12" />
          <col />
          <col className="w-24" />
          <col className="w-24" />
          <col className="w-16" />
          <col className="w-28" />
          <col className="w-24" />
          <col className="w-24" />
          <col className="w-28" />
          <col className="w-32" />
          <col className="w-12" />
        </colgroup>
        <thead className="sticky top-0 z-10 bg-primary">
          <tr>
            <th className={head}>#</th>
            <th className={head}>Item</th>
            <th className={head}>HSN</th>
            <th className={`${head} text-right`}>Qty</th>
            <th className={head}>UOM</th>
            <th className={`${head} text-right`}>Rate</th>
            <th className={`${head} text-right`}>Disc %</th>
            <th className={`${head} text-right`}>GST %</th>
            <th className={`${head} text-right`}>Taxable</th>
            <th className={`${head} text-right`}>Amount</th>
            <th className={head}><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const split = splitLine(line, intra);
            return (
              <tr key={line.id} className="border-b border-border even:bg-muted/70">
                <td className="px-2 text-center text-muted-foreground">{index + 1}</td>
                <td className="px-2 py-2">
                  <input type="hidden" {...register(`lines.${index}.itemId`)} />
                  <input type="hidden" {...register(`lines.${index}.sku`)} />
                  <input type="hidden" {...register(`lines.${index}.name`)} />
                  <input type="hidden" {...register(`lines.${index}.hsn`)} />
                  <input type="hidden" {...register(`lines.${index}.uom`)} />
                  <SearchSelect
                    value={line.itemId}
                    options={options}
                    placeholder="Select item"
                    onChange={(itemId) => onPick(index, itemId)}
                  />
                </td>
                <td className="px-2">{line.hsn}</td>
                <td className="px-2 py-2">
                  <input type="number" step="any" aria-label={`Quantity, line ${index + 1}`} aria-invalid={Boolean(cellError(errors, index, "qty"))} title={cellError(errors, index, "qty")} className={input} {...register(`lines.${index}.qty`, { valueAsNumber: true })} />
                </td>
                <td className="px-2">{line.uom}</td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`Rate, line ${index + 1}`} aria-invalid={Boolean(cellError(errors, index, "rate"))} title={cellError(errors, index, "rate")} className={input} {...register(`lines.${index}.rate`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`Discount percent, line ${index + 1}`} className={input} {...register(`lines.${index}.discountPct`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`GST percent, line ${index + 1}`} className={input} {...register(`lines.${index}.gstRate`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 text-right"><Money value={split.taxable} /></td>
                <td className="px-2 text-right"><Money value={split.amount} /></td>
                <td className="px-1 text-center">
                  <Button variant="ghost" size="icon" aria-label={`Remove line ${index + 1}`} onClick={() => onRemove(index)}>
                    <Trash2 size={14} />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex items-center gap-3 px-4 py-3">
        <Button variant="outline" onClick={onAdd}>
          <Plus size={14} /> Add line
        </Button>
        {summary ? <span className="text-micro text-destructive">{summary}</span> : null}
        <span className="text-micro text-muted-foreground">{formatQty(lines.reduce((sum, line) => sum + (Number.isFinite(line.qty) ? line.qty : 0), 0))} units</span>
      </div>
      </div>
    </div>
  );
}
