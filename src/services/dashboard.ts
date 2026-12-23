import { fromServer, qs } from "@/services/http";
import { addDays, formatLongDate, todayISO } from "@/lib/format";
import { round2 } from "@/lib/utils";
import { branches } from "@/mocks/company";
import { readDb } from "@/services/memory";
import type { Invoice } from "@/types";

export type DashboardFilters = { from: string; to: string; storeId: string };

export type DashboardView = {
  todaySales: number;
  todayCount: number;
  todayHint: string;
  mtdSales: number;
  mtdHint: string;
  stockValue: number;
  stockHint: string;
  pendingPos: number;
  pendingValue: number;
  lowStock: number;
  lowHint: string;
  salesTotal: number;
  purchaseTotal: number;
  salesTrend: number | null;
  purchaseTrend: number | null;
  poTrend: number | null;
  trend: { label: string; sales: number; purchase: number }[];
  byStore: { store: string; sales: number }[];
  categories: { name: string; sales: number }[];
  topItems: { id: string; name: string; sku: string; category: string; qty: number; amount: number }[];
  alerts: { id: string; name: string; sku: string; store: string; qty: number; reorder: number }[];
  recent: { id: string; date: string; number: string; store: string; party: string; amount: number; status: string }[];
  stockSeries: number[];
  orderSeries: number[];
};

const storeName = (id: string) => branches.find((branch) => branch.id === id)?.name ?? id;

function storeIdOf(warehouse: string) {
  const name = warehouse.toLowerCase();
  if (name.includes("andheri")) return "andheri";
  if (name.includes("bhiwandi")) return "bhiwandi";
  return "kalbadevi";
}

function span(filters: DashboardFilters) {
  const from = filters.from <= filters.to ? filters.from : filters.to;
  const to = filters.from <= filters.to ? filters.to : filters.from;
  return { from, to };
}

function inStore(warehouse: string, selected: string) {
  return selected === "all" || storeIdOf(warehouse) === selected;
}

function dayLabel(iso: string) {
  return formatLongDate(iso).replace(/ \d{4}$/, "");
}

function shift(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / Math.abs(previous)) * 100);
}

function posted(docs: Invoice[], from: string, to: string, storeId: string) {
  return docs.filter((doc) => doc.status === "posted" && doc.date >= from && doc.date <= to && inStore(doc.warehouse, storeId));
}

function lineCost(doc: Invoice) {
  const items = readDb().items;
  return doc.lines.reduce((sum, line) => sum + line.qty * (items.find((item) => item.id === line.itemId)?.purchasePrice ?? 0), 0);
}

export function loadDashboard(filters: DashboardFilters) {
  return fromServer<DashboardView>(`/api/analytics${qs(filters)}`, undefined, () => getDashboardView(filters));
}

export function getDashboardView(filters: DashboardFilters): DashboardView {
  const db = readDb();
  const { from, to } = span(filters);
  const sales = posted(db.sales, from, to, filters.storeId);
  const length = Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000) + 1;
  const priorTo = addDays(from, -1);
  const priorFrom = addDays(priorTo, -(length - 1));
  const prior = posted(db.sales, priorFrom, priorTo, filters.storeId);
  const orders = db.registers.filter((row) => row.module === "purchase-orders" && (row.status === "posted" || row.status === "partial") && row.date >= from && row.date <= to && inStore(row.values.warehouse || "", filters.storeId));
  const priorOrders = db.registers.filter((row) => row.module === "purchase-orders" && (row.status === "posted" || row.status === "partial") && row.date >= priorFrom && row.date <= priorTo && inStore(row.values.warehouse || "", filters.storeId));
  const today = todayISO();
  const todayRows = sales.filter((row) => row.date === today);
  const monthStart = `${to.slice(0, 7)}-01`;
  const mtdFrom = monthStart > from ? monthStart : from;
  const mtdRows = sales.filter((row) => row.date >= mtdFrom && row.date <= to);
  const todayInside = today >= from && today <= to;

  const trend: DashboardView["trend"] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const day = sales.filter((row) => row.date === date);
    trend.push({
      label: dayLabel(date),
      sales: round2(day.reduce((sum, row) => sum + row.total, 0)),
      purchase: round2(day.reduce((sum, row) => sum + lineCost(row), 0)),
    });
  }

  const storeIds = filters.storeId === "all" ? branches.map((branch) => branch.id) : [filters.storeId];
  const byStore = storeIds.map((storeId) => ({
    store: storeName(storeId),
    sales: round2(sales.filter((row) => storeIdOf(row.warehouse) === storeId).reduce((sum, row) => sum + row.total, 0)),
  }));

  const categories = new Map<string, number>();
  const itemMap = new Map<string, DashboardView["topItems"][number]>();
  sales.forEach((doc) => {
    doc.lines.forEach((line) => {
      const item = db.items.find((entry) => entry.id === line.itemId);
      const category = item?.category ?? "Other";
      const amount = round2(line.qty * line.rate * (1 - line.discountPct / 100));
      categories.set(category, (categories.get(category) ?? 0) + amount);
      const current = itemMap.get(line.itemId) ?? { id: line.itemId, name: line.name, sku: line.sku, category, qty: 0, amount: 0 };
      current.qty += line.qty;
      current.amount = round2(current.amount + amount);
      itemMap.set(line.itemId, current);
    });
  });

  const lots = db.stock.filter((row) => inStore(row.warehouse, filters.storeId));
  const alerts = lots.flatMap((lot) => {
    const item = db.items.find((entry) => entry.id === lot.itemId);
    if (!item || lot.qty >= item.reorderLevel) return [];
    return [{ id: lot.id, name: item.name, sku: item.sku, store: lot.warehouse, qty: lot.qty, reorder: item.reorderLevel }];
  }).sort((a, b) => a.qty / a.reorder - b.qty / b.reorder);

  const stockValue = round2(lots.reduce((sum, lot) => {
    const item = db.items.find((entry) => entry.id === lot.itemId);
    return sum + lot.qty * (item?.purchasePrice ?? 0);
  }, 0));

  const salesTotal = round2(sales.reduce((sum, row) => sum + row.total, 0));
  const purchaseTotal = round2(sales.reduce((sum, row) => sum + lineCost(row), 0));
  const priorSales = round2(prior.reduce((sum, row) => sum + row.total, 0));
  const priorCost = round2(prior.reduce((sum, row) => sum + lineCost(row), 0));

  return {
    todaySales: round2(todayRows.reduce((sum, row) => sum + row.total, 0)),
    todayCount: todayRows.length,
    todayHint: todayInside ? `${todayRows.length} bills on ${formatLongDate(today)}` : `${formatLongDate(today)} is outside this range`,
    mtdSales: round2(mtdRows.reduce((sum, row) => sum + row.total, 0)),
    mtdHint: `${dayLabel(mtdFrom)} – ${dayLabel(to)}`,
    stockValue,
    stockHint: `On hand as of ${formatLongDate(to)}`,
    pendingPos: orders.length,
    pendingValue: round2(orders.reduce((sum, order) => sum + (Number(order.values.amount) || 0), 0)),
    lowStock: alerts.length,
    lowHint: "Item and store pairs below reorder",
    salesTotal,
    purchaseTotal,
    salesTrend: shift(salesTotal, priorSales),
    purchaseTrend: shift(purchaseTotal, priorCost),
    poTrend: shift(orders.length, priorOrders.length),
    trend,
    byStore,
    categories: Array.from(categories, ([name, value]) => ({ name, sales: round2(value) })).sort((a, b) => b.sales - a.sales),
    topItems: Array.from(itemMap.values()).sort((a, b) => b.amount - a.amount).slice(0, 6),
    alerts: alerts.slice(0, 5),
    recent: [...sales].sort((a, b) => (a.date === b.date ? b.number.localeCompare(a.number) : b.date.localeCompare(a.date))).slice(0, 8).map((row) => ({
      id: row.id,
      date: row.date,
      number: row.number,
      store: row.warehouse,
      party: row.partyName,
      amount: row.total,
      status: row.status,
    })),
    stockSeries: storeIds.map((storeId) => round2(lots.filter((lot) => storeIdOf(lot.warehouse) === storeId).reduce((sum, lot) => {
      const item = db.items.find((entry) => entry.id === lot.itemId);
      return sum + lot.qty * (item?.purchasePrice ?? 0);
    }, 0))),
    orderSeries: orders.map((order) => Number(order.values.amount) || 0),
  };
}
