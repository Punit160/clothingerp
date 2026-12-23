import { round2, round3 } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { Category, StockView } from "@/types";

export type StockQuery = {
  search?: string;
  warehouse?: string;
  category?: Category | "all";
  lowOnly?: boolean;
};

export async function listStock(query: StockQuery = {}) {
  return fromServer(`/api/stock${qs({ ...query })}`, undefined, () => {
  const db = readDb();
  const totals = new Map<string, number>();
  for (const row of db.stock) totals.set(row.itemId, (totals.get(row.itemId) ?? 0) + row.qty);
  const search = query.search?.trim().toLowerCase();
  const rows: StockView[] = [];
  for (const row of db.stock) {
    const item = db.items.find((entry) => entry.id === row.itemId);
    if (!item) continue;
    const totalQty = totals.get(item.id) ?? 0;
    const status = row.qty <= 0 ? "out" : totalQty <= item.reorderLevel ? "low" : "ok";
    if (query.warehouse && query.warehouse !== "all" && row.warehouse !== query.warehouse) continue;
    if (query.category && query.category !== "all" && item.category !== query.category) continue;
    if (query.lowOnly && status === "ok") continue;
    if (search && ![item.name, item.aliases, item.sku, row.warehouse].join(" ").toLowerCase().includes(search)) continue;
    rows.push({
      id: row.id,
      itemId: item.id,
      sku: item.sku,
      name: item.name,
      category: item.category,
      warehouse: row.warehouse,
      qty: row.qty,
      reorderLevel: item.reorderLevel,
      totalQty,
      value: round2(row.qty * item.purchasePrice),
      status,
    });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name) || a.warehouse.localeCompare(b.warehouse));
  });
}

export async function setOnHand(id: string, qty: number) {
  return fromServer(`/api/stock/${id}`, { method: "PATCH", body: JSON.stringify({ qty }) }, () => {
  if (!Number.isFinite(qty) || qty < 0) throw new Error("Enter a quantity of zero or more");
  return commit((db) => {
    const row = db.stock.find((entry) => entry.id === id);
    if (!row) throw new Error("Stock row not found");
    row.qty = round3(qty);
    return { ok: true };
  });
  });
}
