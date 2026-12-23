"use client";

import type { ReactNode } from "react";
import { LineChart, PieChart as PieIcon } from "lucide-react";
import { Area, CartesianGrid, Cell, ComposedChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/erp/empty-state";
import { formatINR } from "@/lib/format";

const ink = "hsl(var(--muted-foreground))";
const grid = "hsl(var(--border))";
const primary = "hsl(var(--primary))";
const info = "hsl(var(--info))";
const warning = "hsl(var(--warning))";
const success = "hsl(var(--success))";
const slices = [primary, info, warning, success];
const sliceClass = ["bg-primary", "bg-info", "bg-warning", "bg-success"];
const axis = { fill: ink, fontSize: 12 };

function axisINR(value: number) {
  const abs = Math.abs(value);
  if (abs >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (abs >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `₹${Math.round(value / 1000)}k`;
  return `₹${value}`;
}

export function Widget({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex h-auto min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition-shadow duration-150 hover:shadow-lift">
      <div className="flex items-baseline justify-between gap-4 px-5 pb-4 pt-5">
        <h2 className="text-section font-semibold">{title}</h2>
        {hint ? <p className="text-micro tabular-nums text-muted-foreground">{hint}</p> : null}
      </div>
      <div className="pb-5">{children}</div>
    </section>
  );
}

function ChartTip({ active, payload, label }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 shadow-lift">
      <p className="text-label font-medium uppercase text-muted-foreground">{label}</p>
      {payload.map((item) => (
        <p key={item.name} className="mt-1 flex items-baseline justify-between gap-4 text-erp font-medium" style={{ color: item.color }}>
          <span>{item.name}</span>
          <span className="text-right tabular-nums">{formatINR(typeof item.value === "number" ? item.value : 0)}</span>
        </p>
      ))}
    </div>
  );
}

export function SalesPurchaseChart({ data }: { data: { label: string; sales: number; purchase: number }[] }) {
  const quiet = data.every((row) => row.sales === 0 && row.purchase === 0);
  if (quiet) {
    return (
      <Widget title="Sales vs purchase">
        <EmptyState icon={LineChart} title="No sales in this range" description="Choose another date range to compare sales and purchases." />
      </Widget>
    );
  }
  return (
    <Widget title="Sales vs purchase" hint="Daily">
      <div className="flex items-center gap-4 px-5 pt-3 text-micro text-muted-foreground">
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-primary" /> Sales</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-info" /> Purchase</span>
      </div>
      <div className="h-chart">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={primary} stopOpacity={0.32} />
                <stop offset="100%" stopColor={primary} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={info} stopOpacity={0.22} />
                <stop offset="100%" stopColor={info} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="label" tick={axis} interval={data.length > 12 ? 4 : 0} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={axisINR} tick={axis} width={56} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTip />} />
            <Area type="monotone" dataKey="purchase" name="Purchase" stroke={info} strokeWidth={2} fill="url(#purchaseFill)" dot={false} isAnimationActive={false} />
            <Area type="monotone" dataKey="sales" name="Sales" stroke={primary} strokeWidth={2} fill="url(#salesFill)" dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Widget>
  );
}

export function CategoryDonut({ data }: { data: { name: string; sales: number }[] }) {
  const total = data.reduce((sum, row) => sum + row.sales, 0);
  if (total === 0) {
    return (
      <Widget title="Sales by category">
        <EmptyState icon={PieIcon} title="No category sales" description="Sales in this range will split by Apparel, Grocery and Lifestyle." />
      </Widget>
    );
  }
  return (
    <Widget title="Sales by category">
      <div className="relative mx-auto h-[220px] w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="sales" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={3} stroke="none" isAnimationActive={false}>
              {data.map((row, index) => (
                <Cell key={row.name} fill={slices[index % slices.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-label font-medium uppercase text-muted-foreground">Total</p>
          <p className="text-section font-semibold tabular-nums">{formatINR(total)}</p>
        </div>
      </div>
      <ul className="space-y-2 px-5 pt-2">
        {data.map((row, index) => (
          <li key={row.name} className="flex items-center justify-between gap-3 text-erp">
            <span className="inline-flex min-w-0 items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${sliceClass[index % sliceClass.length]}`} />
              <span className="truncate">{row.name}</span>
            </span>
            <span className="w-12 text-right tabular-nums text-muted-foreground">{Math.round((row.sales / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}
