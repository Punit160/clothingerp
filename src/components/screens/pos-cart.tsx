"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Money } from "@/components/erp/money";
import { Button } from "@/components/ui/button";
import { splitLine } from "@/lib/gst";
import type { PosLine } from "@/types";

const step = "!h-touch !w-touch shrink-0";

export function PosCart({
  lines,
  intra,
  onBump,
  onDiscount,
  onRemove,
}: {
  lines: PosLine[];
  intra: boolean;
  onBump: (id: string, delta: number) => void;
  onDiscount: (id: string, value: number) => void;
  onRemove: (id: string) => void;
}) {
  if (lines.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <ShoppingBag />
        </span>
        <p className="mt-3 text-section font-semibold">Bill is empty</p>
        <p className="mt-1 text-erp text-muted-foreground">Tap a product or scan a barcode.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2 p-3">
      {lines.map((line) => {
        const amount = splitLine({ ...line, id: line.id, itemId: line.itemId, sku: line.sku, name: line.name, hsn: line.hsn, uom: line.uom }, intra).amount;
        return (
          <li key={line.id} className="rounded-lg border border-border bg-card p-3 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{line.name}</p>
                <p className="truncate text-micro text-muted-foreground">{line.size ? `Size ${line.size} · ` : ""}{line.sku}</p>
              </div>
              <p className="shrink-0 text-section font-semibold"><Money value={amount} /></p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button className={step} variant="outline" aria-label={`Decrease ${line.name}`} onClick={() => onBump(line.id, -1)}><Minus /></Button>
              <span className="w-8 text-center text-title font-semibold tabular-nums">{line.qty}</span>
              <Button className={step} variant="outline" aria-label={`Increase ${line.name}`} onClick={() => onBump(line.id, 1)}><Plus /></Button>
              <input
                aria-label={`Discount percent, ${line.name}`}
                inputMode="decimal"
                value={line.discountPct}
                className="h-touch w-16 rounded-md border border-input bg-card text-center text-title outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => onDiscount(line.id, Number(event.target.value))}
              />
              <span className="text-micro text-muted-foreground">%</span>
              <Button className={`${step} ml-auto text-destructive`} variant="ghost" aria-label={`Remove ${line.name}`} onClick={() => onRemove(line.id)}><Trash2 /></Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
