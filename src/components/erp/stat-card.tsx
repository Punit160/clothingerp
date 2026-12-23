import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const width = 84;
  const height = 28;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const path = values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * width;
      const y = height - ((value - min) / span) * (height - 2) - 1;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cn("text-primary", className)} aria-hidden>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  series,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  trend?: number;
  series?: number[];
  tone?: "primary" | "info" | "success" | "warning" | "danger";
}) {
  const up = (trend ?? 0) >= 0;
  const ink = {
    primary: "text-primary",
    info: "text-info",
    success: "text-success",
    warning: "text-warning",
    danger: "text-destructive",
  }[tone];
  const toneClass = {
    primary: "bg-primary-soft text-primary",
    info: "bg-info/15 text-info",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-destructive/15 text-destructive",
  }[tone];
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-border bg-card p-5 shadow-soft transition-shadow duration-150 hover:shadow-lift">
      <div className="flex items-center justify-between gap-3">
        <p className="text-label font-medium uppercase text-muted-foreground">{label}</p>
        {Icon ? (
          <span className={cn("flex h-8 w-8 items-center justify-center rounded-full", toneClass)}>
            <Icon />
          </span>
        ) : null}
      </div>
      <p className="mt-4 truncate text-kpi font-semibold tabular-nums tracking-tight text-foreground">{value}</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {trend != null ? (
            <span className={cn("inline-flex items-center rounded-full px-2 py-1 text-label font-medium tabular-nums", up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>
              {up ? "+" : ""}
              {trend}%
            </span>
          ) : null}
          {hint ? <p className={cn("truncate text-micro text-muted-foreground", trend != null ? "mt-2" : "mt-1")}>{hint}</p> : null}
        </div>
        {series && series.length > 1 ? <Sparkline values={series} className={ink} /> : null}
      </div>
    </section>
  );
}
