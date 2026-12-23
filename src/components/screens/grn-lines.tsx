"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Money } from "@/components/erp/money";
import { SearchSelect, type SelectOption } from "@/components/erp/search-select";
import { Button } from "@/components/ui/button";
import { splitLine } from "@/lib/gst";
import type { GrnValues } from "@/lib/schemas";
import { toast } from "@/stores/ui-store";
import { Select } from "@/components/ui/select";

const head = "h-row border-r border-primary-foreground/15 px-2 text-left text-label font-semibold uppercase text-primary-foreground last:border-r-0";
const input = "h-control w-full rounded-md border border-input bg-card px-2 text-erp outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70 aria-[invalid=true]:border-destructive";

function BarcodeCell({
  index,
  locked,
  register,
  onBarcode,
}: {
  index: number;
  locked: boolean;
  register: UseFormRegister<GrnValues>;
  onBarcode: (index: number, code: string) => boolean;
}) {
  const field = register(`lines.${index}.barcode`);
  return (
    <input
      aria-label={`Barcode, line ${index + 1}`}
      disabled={locked}
      data-grn-cell="barcode"
      className={input}
      {...field}
      onBlur={(event) => {
        field.onBlur(event);
        onBarcode(index, event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        const known = onBarcode(index, event.currentTarget.value);
        if (event.currentTarget.value.trim() && !known) {
          event.preventDefault();
          event.stopPropagation();
          toast("No item for this barcode", "destructive");
        }
      }}
    />
  );
}

function cellError(errors: FieldErrors<GrnValues>, index: number, key: "qty" | "rate" | "itemId" | "bin") {
  const row = errors.lines?.[index];
  if (!row || typeof row !== "object") return undefined;
  const message = row[key]?.message;
  return typeof message === "string" ? message : undefined;
}

export function GrnLines({
  lines,
  errors,
  options,
  bins,
  intra,
  locked,
  register,
  onPick,
  onBin,
  onBarcode,
  onAdd,
  onRemove,
}: {
  lines: GrnValues["lines"];
  errors: FieldErrors<GrnValues>;
  options: SelectOption[];
  bins: string[];
  intra: boolean;
  locked: boolean;
  register: UseFormRegister<GrnValues>;
  onPick: (index: number, itemId: string) => void;
  onBin: (index: number, bin: string) => void;
  onBarcode: (index: number, code: string) => boolean;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  const pending = useRef(false);
  const add = () => {
    if (locked) return;
    pending.current = true;
    onAdd();
  };

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    const nodes = document.querySelectorAll<HTMLElement>("[data-grn-cell='barcode']");
    nodes[nodes.length - 1]?.focus();
  }, [lines.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Insert" || locked) return;
      event.preventDefault();
      pending.current = true;
      onAdd();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, onAdd]);

  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter") return;
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>("[data-grn-cell]");
    if (!cell || !event.currentTarget.contains(cell)) return;
    event.preventDefault();
    const cells = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-grn-cell]"));
    const next = cells[cells.indexOf(cell) + 1];
    if (next) next.focus();
    else add();
  };

  const summary = errors.lines && !Array.isArray(errors.lines) ? errors.lines.message : undefined;

  return (
    <div className="grn-lines overflow-hidden rounded-lg border border-border bg-card shadow-soft" onKeyDown={onGridKeyDown}>
      <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-10" />
          <col className="w-36" />
          <col />
          <col className="w-20" />
          <col className="w-32" />
          <col className="w-20" />
          <col className="w-24" />
          <col className="w-20" />
          <col className="w-20" />
          <col className="w-28" />
          <col className="w-12" />
        </colgroup>
        <thead className="sticky top-0 z-10 bg-primary">
          <tr className="border-b border-border">
            <th className={head}>#</th>
            <th className={head}>Barcode</th>
            <th className={`${head} min-w-[var(--size-field)]`}>Item</th>
            <th className={head}>Size</th>
            <th className={head}>Bin</th>
            <th className={`${head} text-right`}>Qty</th>
            <th className={`${head} text-right`}>Rate</th>
            <th className={`${head} text-right`}>Disc %</th>
            <th className={`${head} text-right`}>Tax %</th>
            <th className={`${head} text-right`}>Amount</th>
            <th className={head} />
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const split = splitLine(line, intra);
            return (
              <tr key={line.id || index} className="border-b border-border even:bg-muted/70">
                <td className="px-2 text-muted-foreground">{index + 1}</td>
                <td className="px-2 py-2">
                  <input type="hidden" {...register(`lines.${index}.id`)} />
                  <input type="hidden" {...register(`lines.${index}.sku`)} />
                  <input type="hidden" {...register(`lines.${index}.name`)} />
                  <input type="hidden" {...register(`lines.${index}.hsn`)} />
                  <input type="hidden" {...register(`lines.${index}.uom`)} />
                  <input type="hidden" {...register(`lines.${index}.itemId`)} />
                  <BarcodeCell index={index} locked={locked} register={register} onBarcode={onBarcode} />
                </td>
                <td className="px-2 py-2">
                  <SearchSelect marker="item" value={line.itemId} options={options} placeholder="Item" disabled={locked} onChange={(itemId) => onPick(index, itemId)} />
                  {cellError(errors, index, "itemId") ? <span className="px-2 text-micro text-destructive">{cellError(errors, index, "itemId")}</span> : null}
                </td>
                <td className="px-2 py-2">
                  <input aria-label={`Size, line ${index + 1}`} disabled={locked} data-grn-cell="size" className={input} {...register(`lines.${index}.size`)} />
                </td>
                <td className="px-2 py-2">
                  <Select aria-label={`Bin, line ${index + 1}`} disabled={locked} value={line.bin} onChange={(event) => onBin(index, event.target.value)}>
                    <option value="">Select bin</option>
                    {bins.map((bin) => <option key={bin}>{bin}</option>)}
                  </Select>
                  {cellError(errors, index, "bin") ? <span className="px-2 text-micro text-destructive">{cellError(errors, index, "bin")}</span> : null}
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="any" aria-label={`Quantity, line ${index + 1}`} disabled={locked} data-grn-cell="qty" aria-invalid={Boolean(cellError(errors, index, "qty"))} title={cellError(errors, index, "qty")} className={`${input} text-right`} {...register(`lines.${index}.qty`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`Rate, line ${index + 1}`} disabled={locked} data-grn-cell="rate" aria-invalid={Boolean(cellError(errors, index, "rate"))} title={cellError(errors, index, "rate")} className={`${input} text-right`} {...register(`lines.${index}.rate`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`Discount percent, line ${index + 1}`} disabled={locked} data-grn-cell="discount" className={`${input} text-right`} {...register(`lines.${index}.discountPct`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 py-2">
                  <input type="number" step="0.01" aria-label={`Tax percent, line ${index + 1}`} disabled={locked} data-grn-cell="tax" className={`${input} text-right`} {...register(`lines.${index}.gstRate`, { valueAsNumber: true })} />
                </td>
                <td className="px-2 text-right"><Money value={split.amount} /></td>
                <td className="px-1 text-right">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove line ${index + 1}`} disabled={locked} onClick={() => onRemove(index)}>
                    <Trash2 size={14} />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex items-center gap-3 px-4 py-3">
        <Button type="button" variant="outline" onClick={add} disabled={locked}>
          <Plus size={14} /> Add line
        </Button>
        {summary ? <span className="text-micro text-destructive">{summary}</span> : null}
        <span className="text-micro text-muted-foreground">Tab or Enter moves across the row. Insert adds a row.</span>
      </div>
      </div>
    </div>
  );
}
