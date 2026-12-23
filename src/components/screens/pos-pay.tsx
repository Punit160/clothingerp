"use client";

import { Banknote, CreditCard, Smartphone } from "lucide-react";
import type { RefObject } from "react";
import { Money } from "@/components/erp/money";
import { Button } from "@/components/ui/button";
import { isIntraState } from "@/lib/gst";
import { pointsEarned, tenderLabel } from "@/lib/pos";
import { cn } from "@/lib/utils";
import { company } from "@/mocks/company";
import type { DocTotals, PosTender, TenderMode } from "@/types";

const field = "h-touch w-full rounded-lg border border-input bg-card px-3 text-title shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-ring";
const modes: { id: TenderMode; label: string; icon: typeof Banknote; className: string }[] = [
  { id: "cash", label: "Cash", icon: Banknote, className: "border-success/30 bg-success/15 text-success hover:bg-success/25" },
  { id: "card", label: "Card", icon: CreditCard, className: "border-info/30 bg-info/15 text-info hover:bg-info/25" },
  { id: "upi", label: "UPI", icon: Smartphone, className: "border-primary/20 bg-primary-soft text-primary hover:bg-primary/15" },
];

export function PosPay({
  amountRef,
  totals,
  stateCode,
  balance,
  change,
  refund,
  tenders,
  preset,
  onPreset,
  onAdd,
  onEdit,
  onRemove,
  onPay,
}: {
  amountRef: RefObject<HTMLInputElement>;
  totals: DocTotals;
  stateCode: string;
  balance: number;
  change: number;
  refund: boolean;
  tenders: PosTender[];
  preset: string;
  onPreset: (value: string) => void;
  onAdd: (mode: TenderMode) => void;
  onEdit: (id: string, amount: number) => void;
  onRemove: (id: string) => void;
  onPay: () => void;
}) {
  const intra = isIntraState(company.stateCode, stateCode);
  const rows: [string, number][] = [
    ["Subtotal", totals.taxable],
    ...(intra ? [["CGST", totals.cgst], ["SGST", totals.sgst]] as [string, number][] : [["IGST", totals.igst] as [string, number]]),
    ["Round off", totals.roundOff],
  ];

  return (
    <section className="border-t border-border bg-card p-3">
      <div className={cn("rounded-lg px-4 py-3", refund ? "bg-destructive/10" : "bg-primary-soft")}>
        <p className="text-label font-medium uppercase text-muted-foreground">{refund ? "Refund" : "To collect"}</p>
        <p className={cn("text-kpi font-semibold", refund && "text-destructive")}><Money value={Math.abs(totals.total)} /></p>
        <p className="text-micro text-muted-foreground">{pointsEarned(totals.total) > 0 ? `Earns ${pointsEarned(totals.total)} points` : totals.total < 0 ? "Cash refund" : "Balance due"}</p>
      </div>
      <div className="mt-2 flex flex-col gap-1">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between text-micro text-muted-foreground">
            <span>{label}</span>
            <Money value={value} />
          </div>
        ))}
      </div>
      <label className="mb-1 mt-3 block text-label font-medium uppercase text-muted-foreground" htmlFor="tender">Amount · F4</label>
      <input id="tender" ref={amountRef} inputMode="decimal" aria-label="Payment amount" placeholder={balance ? String(balance) : "Amount"} value={preset} className={field} onChange={(event) => onPreset(event.target.value)} />
      <div className="mt-2 grid grid-cols-3 gap-2">
        {modes.map((mode) => {
          const Icon = mode.icon;
          return (
            <Button key={mode.id} className={cn("!h-touch border text-erp", mode.className)} variant="ghost" onClick={() => onAdd(mode.id)}>
              <Icon />
              {mode.label}
            </Button>
          );
        })}
      </div>
      <ul className="mt-2 flex flex-col gap-2">
        {tenders.map((tender) => (
          <li key={tender.id} className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-erp font-medium">{tenderLabel(tender.mode)}</span>
            <input aria-label={`${tenderLabel(tender.mode)} amount`} inputMode="decimal" value={tender.amount} className={`${field} min-w-0 flex-1`} onChange={(event) => onEdit(tender.id, Number(event.target.value))} />
            <Button className="!h-touch" variant="ghost" onClick={() => onRemove(tender.id)}>Remove</Button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between text-erp">
        <span className="text-muted-foreground">{refund ? "Refund due" : change > 0 ? "Change" : "Balance"}</span>
        <span className="font-semibold"><Money value={refund ? balance : change > 0 ? change : balance} /></span>
      </div>
      <Button className="mt-3 !h-touch w-full text-title shadow-lift" onClick={onPay}>{refund ? "Refund · F9" : "Pay · F9"}</Button>
    </section>
  );
}
