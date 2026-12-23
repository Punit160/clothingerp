"use client";

import { ScanLine } from "lucide-react";
import type { RefObject } from "react";
import { Skeleton } from "@/components/erp/skeleton";
import { formatINR } from "@/lib/format";
import type { Item } from "@/types";

const tile: Record<string, string> = {
  Apparel: "bg-primary-soft text-primary",
  Grocery: "bg-success/15 text-success",
  Lifestyle: "bg-info/15 text-info",
};

export function PosCatalog({
  scanRef,
  code,
  items,
  onCode,
  onScan,
  onAdd,
}: {
  scanRef: RefObject<HTMLInputElement>;
  code: string;
  items: Item[];
  onCode: (value: string) => void;
  onScan: (value: string) => void;
  onAdd: (item: Item) => void;
}) {
  const needle = code.trim().toLowerCase();
  const active = items.filter((item) => item.status === "active");
  const shown = (needle
    ? active.filter((item) => `${item.name} ${item.sku} ${item.barcode} ${item.brand}`.toLowerCase().includes(needle))
    : active
  ).slice(0, 24);

  return (
    <section className="flex min-h-0 flex-col bg-background">
      <form
        className="px-4 pb-3 pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          onScan(code);
        }}
      >
        <label className="mb-2 block text-label font-medium uppercase text-muted-foreground" htmlFor="barcode">Scan or search</label>
        <div className="relative">
          <ScanLine className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary" />
          <input
            id="barcode"
            ref={scanRef}
            autoFocus
            value={code}
            aria-label="Barcode"
            placeholder="Barcode, name or SKU"
            className="h-touch w-full rounded-lg border border-input bg-card pl-11 pr-3 text-title shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => onCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              onScan(event.currentTarget.value);
            }}
          />
        </div>
      </form>
      <div className="min-h-0 flex-1 overflow-auto px-4 pb-4">
        {items.length === 0 ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {Array.from({ length: 9 }, (_, index) => <Skeleton key={index} className="h-28 rounded-lg" />)}
          </div>
        ) : shown.length === 0 ? (
          <p className="px-2 py-10 text-center text-muted-foreground">Nothing matches “{code.trim()}”.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {shown.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onAdd(item)}
                className="flex min-h-[7.25rem] flex-col justify-between rounded-lg border border-border bg-card p-3 text-left shadow-soft transition-shadow duration-150 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-label font-semibold ${tile[item.category] ?? "bg-muted text-foreground"}`}>
                    {item.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-erp font-medium">{item.name}</span>
                    <span className="block truncate text-micro text-muted-foreground">{item.sku}</span>
                  </span>
                </span>
                <span className="mt-3 text-section font-semibold tabular-nums">{formatINR(item.salePrice)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
