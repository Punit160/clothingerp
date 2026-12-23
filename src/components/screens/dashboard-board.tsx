"use client";

import { ClipboardList, IndianRupee, Percent, ShoppingBag, TriangleAlert, Warehouse } from "lucide-react";
import { EmptyState } from "@/components/erp/empty-state";
import { CategoryDonut, SalesPurchaseChart } from "@/components/screens/dashboard-charts";
import { CategoryReport, ValueBars } from "@/components/screens/dashboard-bars";
import { LowStock, RecentSales, StoreRank, TopItems } from "@/components/screens/dashboard-panels";
import { DashStat } from "@/components/screens/dashboard-stat";
import { Button } from "@/components/ui/button";
import { formatCount, formatINR, formatLongDate } from "@/lib/format";
import type { BoardId } from "@/lib/dashboard-board";
import type { DashboardView } from "@/services/dashboard";

function rangeHint(from: string, to: string) {
  const short = (iso: string) => formatLongDate(iso).replace(/ \d{4}$/, "");
  if (from === to) return formatLongDate(from);
  return from.slice(0, 4) === to.slice(0, 4) ? `${short(from)} – ${short(to)}` : `${formatLongDate(from)} – ${formatLongDate(to)}`;
}

const figures = new Set<BoardId>(["sales", "purchases", "stock", "orders", "low", "today", "mtd", "margin"]);
const graphs = new Set<BoardId>(["trend", "categories", "store-chart", "stock-chart"]);
const reports = new Set<BoardId>(["top", "stores", "alerts", "category-report"]);

export function DashboardBoard({
  view,
  from,
  to,
  board,
  onChoose,
}: {
  view: DashboardView;
  from: string;
  to: string;
  board: BoardId[];
  onChoose: () => void;
}) {
  const on = new Set(board);
  const figureIds = board.filter((id) => figures.has(id));
  const graphIds = board.filter((id) => graphs.has(id));
  const reportIds = board.filter((id) => reports.has(id));
  const margin = view.salesTotal - view.purchaseTotal;
  const marginPct = view.salesTotal ? Math.round((margin / view.salesTotal) * 100) : 0;
  const stockRows = view.byStore.map((row, index) => ({ label: row.store, value: view.stockSeries[index] ?? 0 }));
  const classic = graphIds.length === 2 && graphIds[0] === "trend" && graphIds[1] === "categories";

  if (board.length === 0) {
    return (
      <div className="px-6 pb-8 pt-2">
        <section className="rounded-lg border border-border bg-card shadow-soft">
          <EmptyState icon={IndianRupee} title="The board is empty" description="Choose the figures, graphs and reports you want to see." action={<Button type="button" onClick={onChoose}>Choose widgets</Button>} />
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-6 pb-12 pt-2">
      {figureIds.length ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-5">
          {on.has("sales") ? <DashStat label="Sales" value={view.salesTotal} format={formatINR} hint={rangeHint(from, to)} icon={IndianRupee} trend={view.salesTrend} series={view.trend.map((point) => point.sales)} tone="primary" /> : null}
          {on.has("purchases") ? <DashStat label="Purchases" value={view.purchaseTotal} format={formatINR} hint="Cost of goods sold" icon={ShoppingBag} trend={view.purchaseTrend} series={view.trend.map((point) => point.purchase)} tone="info" /> : null}
          {on.has("stock") ? <DashStat label="Stock value" value={view.stockValue} format={formatINR} hint={`As of ${formatLongDate(to)}`} icon={Warehouse} series={view.stockSeries} tone="success" /> : null}
          {on.has("orders") ? <DashStat label="Pending POs" value={view.pendingPos} format={formatCount} hint={view.pendingPos ? formatINR(view.pendingValue) : "No open orders"} icon={ClipboardList} trend={view.poTrend} series={view.orderSeries} tone="warning" /> : null}
          {on.has("low") ? <DashStat label="Low stock" value={view.lowStock} format={formatCount} hint="Below reorder" icon={TriangleAlert} series={view.alerts.map((row) => row.qty)} tone="danger" /> : null}
          {on.has("today") ? <DashStat label="Today" value={view.todaySales} format={formatINR} hint={view.todayHint} icon={IndianRupee} tone="primary" /> : null}
          {on.has("mtd") ? <DashStat label="Month to date" value={view.mtdSales} format={formatINR} hint={view.mtdHint} icon={IndianRupee} tone="info" /> : null}
          {on.has("margin") ? <DashStat label="Gross margin" value={margin} format={formatINR} hint={`${marginPct}% of sales`} icon={Percent} tone="success" /> : null}
        </div>
      ) : null}
      {graphIds.length ? (
        <div className={classic ? "grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]" : "grid grid-cols-1 gap-5 xl:grid-cols-2"}>
          {on.has("trend") ? <SalesPurchaseChart data={view.trend} /> : null}
          {on.has("categories") ? <CategoryDonut data={view.categories} /> : null}
          {on.has("store-chart") ? <ValueBars title="Sales by store" hint="Selected range" rows={view.byStore.map((row) => ({ label: row.store, value: row.sales }))} /> : null}
          {on.has("stock-chart") ? <ValueBars title="Stock by store" hint={formatLongDate(to)} rows={stockRows} /> : null}
        </div>
      ) : null}
      {reportIds.length ? (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[repeat(3,minmax(0,1fr))]">
          {on.has("top") ? <TopItems items={view.topItems} /> : null}
          {on.has("stores") ? <StoreRank rows={view.byStore} /> : null}
          {on.has("alerts") ? <LowStock alerts={view.alerts} /> : null}
          {on.has("category-report") ? <CategoryReport rows={view.categories} /> : null}
        </div>
      ) : null}
      {on.has("recent") ? <RecentSales rows={view.recent} /> : null}
    </div>
  );
}
