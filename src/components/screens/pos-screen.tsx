"use client";

import { useRouter } from "next/navigation";
import { PosBills } from "@/components/screens/pos-bills";
import { PosCart } from "@/components/screens/pos-cart";
import { PosCatalog } from "@/components/screens/pos-catalog";
import { PosCustomer } from "@/components/screens/pos-customer";
import { PosPay } from "@/components/screens/pos-pay";
import { PosReceipt } from "@/components/screens/pos-receipt";
import { usePos } from "@/components/screens/use-pos";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useMember } from "@/hooks/use-member";
import { todayISO } from "@/lib/format";
import { isIntraState } from "@/lib/gst";
import { company, branches } from "@/mocks/company";
import { useUiStore } from "@/stores/ui-store";

const keys = [
  ["F2", "Customer"],
  ["F4", "Payment"],
  ["F8", "Hold"],
  ["F9", "Pay"],
];

export function PosScreen() {
  const router = useRouter();
  const branchId = useUiStore((state) => state.branchId);
  const setBranchId = useUiStore((state) => state.setBranchId);
  const pos = usePos(branchId);
  const member = useMember();
  const intra = isIntraState(company.stateCode, pos.customer?.stateCode ?? "");
  const receipt = pos.lines.length && pos.customer
    ? { id: "draft", number: "Draft bill", date: todayISO(), branchId, warehouse: "", customerId: pos.customer.id, customerName: pos.customer.name, stateCode: pos.customer.stateCode, lines: pos.lines, tenders: pos.tenders, status: "paid" as const, ...pos.totals }
    : pos.last;
  const units = pos.lines.reduce((sum, line) => sum + line.qty, 0);

  const leave = () => {
    if (pos.lines.length > 0 && !window.confirm("Leave this bill?")) return;
    router.push("/dashboard");
  };

  return (
    <>
      <div className="pos-screen flex h-full min-h-0 flex-col print:hidden">
        <header className="flex h-touch items-center justify-between gap-3 border-b border-border bg-card px-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-micro font-semibold text-primary-foreground shadow-soft">POS</span>
            <div className="min-w-0">
              <p className="truncate text-section font-semibold leading-tight">{company.tradeName}</p>
              <p className="text-micro text-muted-foreground">{units ? `${units} on this bill` : "Ready for the next customer"}</p>
            </div>
            <Select aria-label="Branch" className="!h-touch w-[var(--size-field)]" value={branchId} disabled={member.role === "Cashier"} onChange={(event) => setBranchId(event.target.value)}>
              {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </Select>
          </div>
          <Button className="!h-touch" variant="ghost" onClick={leave}>Desk</Button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-auto xl:grid-cols-[minmax(0,1fr)_28rem] xl:overflow-hidden">
          <PosCatalog scanRef={pos.scanRef} code={pos.code} items={pos.items} onCode={pos.setCode} onScan={pos.scan} onAdd={pos.addItem} />
          <aside className="flex min-h-0 flex-col border-l border-border bg-background">
            <PosCustomer
              inputRef={pos.customerRef}
              customers={pos.customers}
              customer={pos.customer}
              points={pos.loyalty[pos.customer?.id ?? ""] ?? 0}
              query={pos.query}
              onQuery={pos.setQuery}
              onPick={pos.setCustomerId}
            />
            <div className="min-h-0 flex-1 overflow-auto">
              {pos.panel === "pay" ? (
                <PosCart lines={pos.lines} intra={intra} onBump={pos.bump} onDiscount={pos.discount} onRemove={pos.remove} />
              ) : null}
              {pos.panel === "recall" ? <PosBills title="Held bills" bills={pos.holds} onPick={(bill) => void pos.recall(bill.id)} /> : null}
              {pos.panel === "return" ? <PosBills title="Paid bills" bills={pos.paid} onPick={pos.loadReturn} /> : null}
            </div>
            {pos.panel === "pay" ? (
              <PosPay
                amountRef={pos.amountRef}
                totals={pos.totals}
                stateCode={pos.customer?.stateCode ?? ""}
                balance={pos.math.balance}
                change={pos.math.change}
                refund={pos.math.refund}
                tenders={pos.tenders}
                preset={pos.preset}
                onPreset={pos.setPreset}
                onAdd={pos.addTender}
                onEdit={(id, amount) => pos.setTenders(pos.tenders.map((tender) => (tender.id === id ? { ...tender, amount: Number.isFinite(amount) ? amount : 0 } : tender)))}
                onRemove={(id) => pos.setTenders(pos.tenders.filter((tender) => tender.id !== id))}
                onPay={() => void pos.pay()}
              />
            ) : null}
            <div className="grid grid-cols-4 gap-1 border-t border-border bg-card px-2 py-2">
              <Button className="!h-touch" variant="ghost" onClick={() => void pos.hold()}>Hold</Button>
              <Button className="!h-touch" variant="ghost" onClick={() => pos.setPanel(pos.panel === "recall" ? "pay" : "recall")}>{pos.panel === "recall" ? "Bill" : "Recall"}</Button>
              <Button className="!h-touch" variant="ghost" onClick={() => pos.setPanel(pos.panel === "return" ? "pay" : "return")}>{pos.panel === "return" ? "Bill" : "Return"}</Button>
              <Button className="!h-touch" variant="ghost" onClick={() => window.print()}>Print</Button>
            </div>
          </aside>
        </div>
        <footer className="flex h-touch items-center gap-4 border-t border-border bg-card px-4">
          {keys.map(([key, label]) => (
            <span key={key} className="text-micro text-muted-foreground">
              <kbd className="mr-1 rounded-md border border-border bg-muted px-2 py-0.5 font-medium text-foreground">{key}</kbd>
              {label}
            </span>
          ))}
        </footer>
      </div>
      <PosReceipt bill={receipt} />
    </>
  );
}
