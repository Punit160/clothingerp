import { lineGross, recordAmount } from "@/lib/modules";
import { round2, round3, uid } from "@/lib/utils";
import type { Database } from "@/services/memory";
import type { RegisterRecord } from "@/types/registers";

const stockModules = new Set(["transfers", "adjustments", "purchase-returns", "sales-returns"]);
const balanceModules = new Set(["receipts", "payments", "purchase-returns", "sales-returns"]);

function stockRow(db: Database, itemId: string, warehouse: string) {
  let row = db.stock.find((entry) => entry.itemId === itemId && entry.warehouse === warehouse);
  if (!row) {
    row = { id: uid("stk"), itemId, warehouse, qty: 0 };
    db.stock.push(row);
  }
  return row;
}

function moveQty(db: Database, itemName: string, warehouse: string, qty: number) {
  if (!warehouse || !qty) return;
  const item = db.items.find((entry) => entry.name === itemName);
  if (!item) return;
  const row = stockRow(db, item.id, warehouse);
  row.qty = round3(row.qty + qty);
}

function moveBalance(db: Database, name: string, amount: number) {
  if (!name || !amount) return;
  const party = db.parties.find((entry) => entry.name === name);
  if (!party) return;
  party.balance = round2(party.balance + amount);
}

export function applyRegister(db: Database, record: RegisterRecord, direction: 1 | -1) {
  if (record.status !== "posted") return;
  const sign = direction;
  if (stockModules.has(record.module)) {
    for (const line of record.lines) {
      const qty = Number(line.qty) || 0;
      if (record.module === "transfers") {
        moveQty(db, line.item, record.values.fromWh, -sign * qty);
        moveQty(db, line.item, record.values.toWh, sign * qty);
      } else if (record.module === "adjustments") {
        moveQty(db, line.item, record.values.warehouse, sign * qty);
      } else if (record.module === "purchase-returns") {
        moveQty(db, line.item, record.values.warehouse, -sign * qty);
      } else {
        moveQty(db, line.item, record.values.warehouse, sign * qty);
      }
    }
  }
  if (!balanceModules.has(record.module)) return;
  if (record.module === "receipts") {
    const settled = (Number(record.values.amount) || 0) + (Number(record.values.tds) || 0);
    moveBalance(db, record.values.party, -sign * settled);
    return;
  }
  if (record.module === "payments") {
    const settled = (Number(record.values.amount) || 0) + (Number(record.values.tds) || 0);
    moveBalance(db, record.values.party, sign * settled);
    return;
  }
  const total = recordAmount(record);
  if (record.module === "purchase-returns") moveBalance(db, record.values.party, sign * total);
  if (record.module === "sales-returns") moveBalance(db, record.values.party, -sign * total);
}

export function lineValue(record: RegisterRecord) {
  return record.lines.reduce(
    (sum, line) => {
      const gross = lineGross(line);
      return { taxable: sum.taxable + gross.taxable, gst: sum.gst + gross.gst, total: sum.total + gross.total };
    },
    { taxable: 0, gst: 0, total: 0 },
  );
}
