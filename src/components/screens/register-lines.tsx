"use client";

import { Plus, Trash2 } from "lucide-react";
import { Money } from "@/components/erp/money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { suggestBin } from "@/lib/bins";
import { lineGross } from "@/lib/modules";
import { uid } from "@/lib/utils";
import { readDb } from "@/services/memory";
import type { RegisterLine } from "@/types/registers";

function blank(itemName: string, pricing: "sale" | "purchase"): RegisterLine {
  const item = readDb().items.find((entry) => entry.name === itemName);
  return {
    id: uid("ln"),
    item: itemName,
    sku: item?.sku ?? "",
    hsn: item?.hsn ?? "",
    uom: item?.uom ?? "PCS",
    qty: "1",
    rate: String(item ? (pricing === "sale" ? item.salePrice : item.purchasePrice) : 0),
    discount: "0",
    gst: String(item?.gstRate ?? 0),
    bin: "",
  };
}

export function RegisterLines({ lines, pricing, bins, onChange }: { lines: RegisterLine[]; pricing: "sale" | "purchase"; bins?: string[]; onChange: (lines: RegisterLine[]) => void }) {
  const names = Array.from(new Set([...readDb().items.map((item) => item.name), ...lines.map((line) => line.item).filter(Boolean)])).sort();
  const totals = lines.reduce(
    (sum, line) => {
      const gross = lineGross(line);
      return { taxable: sum.taxable + gross.taxable, gst: sum.gst + gross.gst, total: sum.total + gross.total };
    },
    { taxable: 0, gst: 0, total: 0 },
  );

  function update(id: string, patch: Partial<RegisterLine>) {
    onChange(lines.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function pickItem(id: string, name: string) {
    const item = readDb().items.find((entry) => entry.name === name);
    update(id, item ? { item: name, sku: item.sku, hsn: item.hsn, uom: item.uom, rate: String(pricing === "sale" ? item.salePrice : item.purchasePrice), gst: String(item.gstRate), ...(bins ? { bin: suggestBin(item.name, item.line ?? item.category) } : {}) } : { item: name });
  }

  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${bins ? "min-w-[1040px]" : "min-w-[920px]"}`}>
        <thead className="bg-primary text-primary-foreground">
          <tr className="text-label font-semibold uppercase">
            <th className="h-row border-r border-primary-foreground/15 px-5 text-left font-semibold">Item</th>
            <th className="w-36 border-r border-primary-foreground/15 px-3 text-left font-semibold">SKU</th>
            <th className="w-24 border-r border-primary-foreground/15 px-3 text-left font-semibold">HSN</th>
            <th className="w-16 border-r border-primary-foreground/15 px-3 text-left font-semibold">UOM</th>
            {bins ? <th className="w-32 border-r border-primary-foreground/15 px-3 text-left font-semibold">Bin</th> : null}
            <th className="w-20 border-r border-primary-foreground/15 px-3 text-right font-semibold">Qty</th>
            <th className="w-24 border-r border-primary-foreground/15 px-3 text-right font-semibold">Rate</th>
            <th className="w-20 border-r border-primary-foreground/15 px-3 text-right font-semibold">Disc %</th>
            <th className="w-20 border-r border-primary-foreground/15 px-3 text-right font-semibold">GST %</th>
            <th className="w-32 border-r border-primary-foreground/15 px-5 text-right font-semibold">Amount</th>
            <th className="w-12 px-2"><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {lines.length === 0 ? (
            <tr>
              <td colSpan={bins ? 11 : 10} className="h-row px-5 text-muted-foreground">Add a line. SKU, HSN and GST come from the item master.</td>
            </tr>
          ) : null}
          {lines.map((line) => (
            <tr key={line.id} className="border-b border-border even:bg-muted/70 last:border-0">
              <td className="px-5 py-3">
                <Select aria-label="Item" value={line.item} onChange={(event) => pickItem(line.id, event.target.value)}>
                  <option value="">Select item</option>
                  {names.map((name) => <option key={name}>{name}</option>)}
                </Select>
              </td>
              <td className="px-3 py-3 text-erp tabular-nums text-muted-foreground">{line.sku || "—"}</td>
              <td className="px-3 py-3 text-erp tabular-nums">{line.hsn || "—"}</td>
              <td className="px-3 py-3 text-erp">{line.uom || "—"}</td>
              {bins ? (
                <td className="px-3 py-3">
                  <Select aria-label="Bin" value={line.bin ?? ""} onChange={(event) => update(line.id, { bin: event.target.value })}>
                    <option value="">Select bin</option>
                    {bins.map((bin) => <option key={bin}>{bin}</option>)}
                  </Select>
                </td>
              ) : null}
              <td className="px-3 py-3"><Input aria-label="Quantity" className="text-right tabular-nums" inputMode="decimal" value={line.qty} onChange={(event) => update(line.id, { qty: event.target.value })} /></td>
              <td className="px-3 py-3"><Input aria-label="Rate" className="text-right tabular-nums" inputMode="decimal" value={line.rate} onChange={(event) => update(line.id, { rate: event.target.value })} /></td>
              <td className="px-3 py-3"><Input aria-label="Discount percent" className="text-right tabular-nums" inputMode="decimal" value={line.discount} onChange={(event) => update(line.id, { discount: event.target.value })} /></td>
              <td className="px-3 py-3"><Input aria-label="GST percent" className="text-right tabular-nums" inputMode="decimal" value={line.gst} onChange={(event) => update(line.id, { gst: event.target.value })} /></td>
              <td className="px-5 text-right"><Money value={lineGross(line).total} /></td>
              <td className="px-2 text-right">
                <Button type="button" variant="ghost" size="icon" aria-label="Remove line" onClick={() => onChange(lines.filter((entry) => entry.id !== line.id))}>
                  <Trash2 />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-4">
        <Button type="button" variant="outline" onClick={() => {
          const next = blank(names[0] ?? "", pricing);
          if (bins && next.item) next.bin = suggestBin(next.item);
          onChange([...lines, next]);
        }}>
          <Plus /> Add line
        </Button>
        <div className="flex gap-6 text-right">
          <p className="text-erp"><span className="mr-2 text-muted-foreground">Taxable</span><Money value={totals.taxable} /></p>
          <p className="text-erp"><span className="mr-2 text-muted-foreground">GST</span><Money value={totals.gst} /></p>
          <p className="text-erp font-semibold"><span className="mr-2 font-medium text-muted-foreground">Total</span><Money value={totals.total} /></p>
        </div>
      </div>
    </div>
  );
}
