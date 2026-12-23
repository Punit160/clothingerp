"use client";

import type { RefObject } from "react";
import type { Party } from "@/types";

const field = "h-touch w-full rounded-lg border border-input bg-card px-3 text-title shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PosCustomer({
  inputRef,
  customers,
  customer,
  points,
  query,
  onQuery,
  onPick,
}: {
  inputRef: RefObject<HTMLInputElement>;
  customers: Party[];
  customer: Party | null;
  points: number;
  query: string;
  onQuery: (value: string) => void;
  onPick: (id: string) => void;
}) {
  const needle = query.trim().toLowerCase();
  const matches = needle
    ? customers.filter((party) => `${party.name} ${party.phone} ${party.code}`.toLowerCase().includes(needle)).slice(0, 5)
    : [];
  const initial = (customer?.name ?? "W").slice(0, 1);

  return (
    <section className="border-b border-border bg-card p-3">
      <label className="mb-2 block text-label font-medium uppercase text-muted-foreground" htmlFor="customer">Customer · F2</label>
      <input id="customer" ref={inputRef} value={query} aria-label="Customer" placeholder="Name or phone" className={field} onChange={(event) => onQuery(event.target.value)} />
      {matches.length > 0 ? (
        <ul className="mt-2 overflow-hidden rounded-lg border border-border shadow-lift">
          {matches.map((party) => (
            <li key={party.id} className="border-b border-border last:border-0">
              <button type="button" className="flex h-touch w-full items-center justify-between px-3 text-left hover:bg-muted" onClick={() => { onPick(party.id); onQuery(""); }}>
                <span className="truncate font-medium">{party.name}</span>
                <span className="text-micro text-muted-foreground">{party.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-section font-semibold text-primary">{initial}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-section font-semibold">{customer?.name ?? "Walk-in"}</p>
          <p className="truncate text-micro text-muted-foreground">{customer?.phone || "Counter sale"}</p>
        </div>
        <span className="shrink-0 rounded-full bg-warning/15 px-2 py-1 text-label font-medium tabular-nums text-warning">{points.toLocaleString("en-IN")} pts</span>
      </div>
    </section>
  );
}
