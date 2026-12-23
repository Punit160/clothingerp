import { company } from "@/mocks/company";
import { fyShort, todayISO } from "@/lib/format";
import { pointsEarned, posTotals, settlement, warehouseFor } from "@/lib/pos";
import { round3, uid } from "@/lib/utils";
import { fromServer } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { Party, PosBill, PosLine, PosTender } from "@/types";

export type PosCheckout = {
  branchId: string;
  customer: Party;
  lines: PosLine[];
  tenders: PosTender[];
};

function serial(prefix: string, value: number) {
  return `${prefix}/${fyShort(company.fy)}/${String(value).padStart(5, "0")}`;
}

function stockRow(db: ReturnType<typeof readDb>, itemId: string, warehouse: string) {
  let row = db.stock.find((entry) => entry.itemId === itemId && entry.warehouse === warehouse);
  if (!row) {
    row = { id: uid("stk"), itemId, warehouse, qty: 0 };
    db.stock.push(row);
  }
  return row;
}

function applyStock(db: ReturnType<typeof readDb>, lines: PosLine[], warehouse: string) {
  const need = new Map<string, number>();
  for (const line of lines) need.set(line.itemId, (need.get(line.itemId) ?? 0) + line.qty);
  const pairs = Array.from(need);
  for (let index = 0; index < pairs.length; index += 1) {
    const itemId = pairs[index][0];
    const qty = pairs[index][1];
    if (qty <= 0) continue;
    const row = stockRow(db, itemId, warehouse);
    if (row.qty + 0.0001 < qty) {
      const item = db.items.find((entry) => entry.id === itemId);
      throw new Error(`Only ${row.qty} ${item?.name ?? "item"} in ${warehouse}`);
    }
  }
  for (let index = 0; index < pairs.length; index += 1) {
    const row = stockRow(db, pairs[index][0], warehouse);
    row.qty = round3(row.qty - pairs[index][1]);
  }
}

function build(input: PosCheckout, number: string, status: PosBill["status"], id: string): PosBill {
  const warehouse = warehouseFor(input.branchId);
  return {
    id,
    number,
    date: todayISO(),
    branchId: input.branchId,
    warehouse,
    customerId: input.customer.id,
    customerName: input.customer.name,
    stateCode: input.customer.stateCode,
    lines: input.lines.map((line) => ({ ...line })),
    tenders: input.tenders.map((tender) => ({ ...tender })),
    status,
    ...posTotals(input.lines, input.customer.stateCode),
  };
}

export async function listHolds() {
  return fromServer("/api/pos/holds", undefined, () => readDb().posHolds.map((bill) => structuredClone(bill)));
}

export async function listPaid() {
  return fromServer("/api/pos/paid", undefined, () => readDb()
    .posBills.filter((bill) => bill.status === "paid")
    .slice()
    .sort((a, b) => b.number.localeCompare(a.number))
    .map((bill) => structuredClone(bill)));
}

export async function loyaltyMap() {
  return fromServer("/api/pos/loyalty", undefined, () => ({ ...readDb().loyalty }));
}

export async function holdBill(input: PosCheckout) {
  return fromServer("/api/pos/hold", { method: "POST", body: JSON.stringify(input) }, () => commit((db) => {
    if (!input.lines.length) throw new Error("Add items before holding");
    const bill = build(input, serial("HLD", ++db.seq.hold), "held", uid("hold"));
    db.posHolds.unshift(bill);
    return structuredClone(bill);
  }));
}

export async function recallHold(id: string) {
  return fromServer("/api/pos/recall", { method: "POST", body: JSON.stringify({ id }) }, () => commit((db) => {
    const index = db.posHolds.findIndex((bill) => bill.id === id);
    if (index < 0) throw new Error("Held bill not found");
    const [bill] = db.posHolds.splice(index, 1);
    return structuredClone(bill);
  }));
}

export async function payBill(input: PosCheckout) {
  return fromServer("/api/pos/pay", { method: "POST", body: JSON.stringify(input) }, () => commit((db) => {
    if (!input.lines.length) throw new Error("Add items before paying");
    const totals = posTotals(input.lines, input.customer.stateCode);
    const tenders = input.tenders.length || totals.total <= 0 ? input.tenders : [{ id: uid("tn"), mode: "cash" as const, amount: totals.total }];
    const settled = settlement(totals.total, tenders);
    if (!settled.ready) {
      const over = settled.card > totals.total && totals.total >= 0;
      throw new Error(totals.total < 0 ? "Enter the cash refund" : over ? "Card and UPI cannot exceed the bill" : "Collect the balance");
    }
    const warehouse = warehouseFor(input.branchId);
    applyStock(db, input.lines, warehouse);
    const bill = build({ ...input, tenders }, serial("POS", ++db.seq.pos), "paid", uid("pos"));
    db.posBills.unshift(bill);
    const earned = pointsEarned(bill.total);
    db.loyalty[input.customer.id] = (db.loyalty[input.customer.id] ?? 0) + earned;
    return { bill: structuredClone(bill), loyalty: { ...db.loyalty }, change: settled.change };
  }));
}
