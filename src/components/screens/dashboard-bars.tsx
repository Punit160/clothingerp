"use client";

import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/erp/empty-state";
import { Money } from "@/components/erp/money";
import { Widget } from "@/components/screens/dashboard-charts";
import { formatINR } from "@/lib/format";

const ink = "hsl(var(--muted-foreground))";
const grid = "hsl(var(--border))";
const primary = "hsl(var(--primary))";
const axis = { fill: ink, fontSize: 12 };

function axisINR(value: number) {
  const abs = Math.abs(value);
  if (abs >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `₹${Math.round(value / 1000)}k`;
  return `₹${value}`;
}

function Tip({ active, payload, label }: { active?: boolean; payload?: { value?: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 shadow-lift">
      <p className="text-label font-medium uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-erp font-medium tabular-nums">{formatINR(payload[0]?.value ?? 0)}</p>
    </div>
  );
}

export function ValueBars({ title, hint, rows }: { title: string; hint: string; rows: { label: string; value: number }[] }) {
  const quiet = rows.every((row) => row.value === 0);
  if (quiet) {
    return (
      <Widget title={title}>
        <EmptyState icon={BarChart3} title="Nothing to chart" description="This range has no value for the shops." />
      </Widget>
    );
  }
  return (
    <Widget title={title} hint={hint}>
      <div className="h-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={axisINR} tick={axis} width={56} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} cursor={{ fill: "hsl(var(--muted))" }} />
            <Bar dataKey="value" fill={primary} radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Widget>
  );
}

export function CategoryReport({ rows }: { rows: { name: string; sales: number }[] }) {
  const total = rows.reduce((sum, row) => sum + row.sales, 0) || 1;
  return (
    <Widget title="Category report" hint={formatINR(rows.reduce((sum, row) => sum + row.sales, 0))}>
      <table className="w-full">
        <thead>
          <tr className="text-label font-medium uppercase text-muted-foreground">
            <th className="h-row px-5 text-left font-medium">Category</th>
            <th className="px-4 text-right font-medium">Share</th>
            <th className="px-5 text-right font-medium">Sales</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-b border-border last:border-0">
              <td className="h-row px-5">{row.name}</td>
              <td className="px-4 text-right tabular-nums text-muted-foreground">{Math.round((row.sales / total) * 100)}%</td>
              <td className="px-5 text-right"><Money value={row.sales} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Widget>
  );
}
