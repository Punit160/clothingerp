"use client";

import { Money } from "@/components/erp/money";
import { formatDate } from "@/lib/format";
import type { PosBill } from "@/types";

export function PosBills({
  title,
  bills,
  onPick,
}: {
  title: string;
  bills: PosBill[];
  onPick: (bill: PosBill) => void;
}) {
  return (
    <section className="flex min-h-0 flex-col p-3">
      <h2 className="mb-2 text-label font-medium uppercase text-muted-foreground">{title}</h2>
      {bills.length === 0 ? <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-muted-foreground">Nothing waiting.</p> : null}
      <ul className="flex flex-col gap-2">
        {bills.map((bill) => (
          <li key={bill.id}>
            <button type="button" className="flex min-h-touch w-full items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 text-left shadow-soft transition-shadow duration-150 hover:shadow-lift" onClick={() => onPick(bill)}>
              <span className="min-w-0">
                <span className="block truncate font-medium">{bill.number}</span>
                <span className="block truncate text-micro text-muted-foreground">{bill.customerName} · {formatDate(bill.date)}</span>
              </span>
              <span className="shrink-0 text-section font-semibold"><Money value={bill.total} /></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
