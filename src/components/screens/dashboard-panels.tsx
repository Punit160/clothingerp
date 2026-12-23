"use client";

import { PackageCheck, Receipt, ShoppingBag, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/erp/empty-state";
import { Money } from "@/components/erp/money";
import { StatusBadge } from "@/components/erp/status-badge";
import { Widget } from "@/components/screens/dashboard-charts";
import { formatDate, formatINR, formatQty } from "@/lib/format";
import { toast } from "@/stores/ui-store";
import type { DashboardView } from "@/services/dashboard";

function Bar({ value }: { value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary transition-[width] duration-150" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

const tile: Record<string, string> = {
  Apparel: "bg-primary-soft text-primary",
  Grocery: "bg-success/15 text-success",
  Lifestyle: "bg-info/15 text-info",
};

const row = "border-b border-border transition-colors duration-150 last:border-0 hover:bg-muted focus-within:bg-muted";

export function TopItems({ items }: { items: DashboardView["topItems"] }) {
  const peak = items[0]?.amount || 1;
  return (
    <Widget title="Top selling items">
      {items.length === 0 ? <EmptyState icon={ShoppingBag} title="No items sold" description="No sales were posted in this range." /> : (
        <table className="w-full table-fixed">
          <colgroup>
            <col />
            <col className="w-14" />
            <col className="w-32" />
          </colgroup>
          <thead>
            <tr className="text-label font-medium uppercase text-muted-foreground">
              <th className="h-row px-5 text-left font-medium">Item</th>
              <th className="px-2 text-right font-medium">Qty</th>
              <th className="px-5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={row}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-label font-semibold ${tile[item.category] ?? "bg-muted text-foreground"}`}>
                      {item.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-erp font-medium">{item.name}</p>
                      <p className="truncate text-micro text-muted-foreground">{item.sku}</p>
                      <div className="mt-2">
                        <Bar value={(item.amount / peak) * 100} />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-2 py-3 text-right align-top tabular-nums text-muted-foreground">{formatQty(item.qty)}</td>
                <td className="px-5 py-3 text-right align-top"><Money value={item.amount} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Widget>
  );
}

export function StoreRank({ rows }: { rows: DashboardView["byStore"] }) {
  const ranked = [...rows].sort((a, b) => b.sales - a.sales);
  const peak = ranked[0]?.sales || 1;
  return (
    <Widget title="Store performance">
      {ranked.length === 0 ? <EmptyState icon={Store} title="No stores in this view" description="Pick a store to see its sales." /> : (
        <ol className="space-y-4 px-5 pt-4">
          {ranked.map((row, index) => (
            <li key={row.store} className="rounded-md transition-colors duration-150 hover:bg-muted">
              <div className="mb-2 flex items-baseline justify-between gap-3 px-2 pt-2 text-erp">
                <span className="min-w-0 truncate">
                  <span className="mr-2 tabular-nums text-micro text-muted-foreground">{index + 1}</span>
                  {row.store}
                </span>
                <span className="shrink-0 whitespace-nowrap text-right tabular-nums">{formatINR(row.sales)}</span>
              </div>
              <div className="px-2 pb-2">
                <Bar value={(row.sales / peak) * 100} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Widget>
  );
}

export function LowStock({ alerts }: { alerts: DashboardView["alerts"] }) {
  return (
    <Widget title="Low stock alerts" hint={String(alerts.length)}>
      {alerts.length === 0 ? <EmptyState icon={PackageCheck} title="Stock is healthy" description="Every item is above its reorder level." /> : (
        <ul>
          {alerts.map((alert) => (
            <li key={alert.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 ${row}`}>
              <div className="min-w-0 flex-1">
                <p className="truncate text-erp font-medium">{alert.name}</p>
                <p className="truncate text-micro text-muted-foreground">{alert.store}</p>
              </div>
              <p className="w-16 shrink-0 text-right text-micro tabular-nums text-muted-foreground">
                {formatQty(alert.qty)} / {formatQty(alert.reorder)}
              </p>
              <StatusBadge value="low" />
              <Button type="button" variant="outline" className="shrink-0" onClick={() => toast(`Reorder queued for ${alert.name}`)}>
                Reorder
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

export function RecentSales({ rows }: { rows: DashboardView["recent"] }) {
  return (
    <Widget title="Recent transactions">
      {rows.length === 0 ? <EmptyState icon={Receipt} title="No transactions" description="No bills were posted in this range." /> : (
        <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem]">
          <thead>
            <tr className="border-b border-border text-label font-medium uppercase text-muted-foreground">
              <th className="h-row bg-card px-5 text-left font-medium">Date</th>
              <th className="bg-card px-4 text-left font-medium">Number</th>
              <th className="bg-card px-4 text-left font-medium">Party</th>
              <th className="bg-card px-4 text-left font-medium">Store</th>
              <th className="bg-card px-4 text-left font-medium">Status</th>
              <th className="bg-card px-5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => (
              <tr key={entry.id} className={row}>
                <td className="h-row px-5 text-muted-foreground">{formatDate(entry.date)}</td>
                <td className="px-4">{entry.number}</td>
                <td className="px-4">{entry.party}</td>
                <td className="px-4">{entry.store}</td>
                <td className="px-4"><StatusBadge value={entry.status} /></td>
                <td className="px-5 text-right"><Money value={entry.amount} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </Widget>
  );
}
