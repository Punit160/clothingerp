"use client";

import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { StatCard } from "@/components/erp/stat-card";

function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    const start = performance.now();
    let timer = 0;
    const tick = () => {
      const progress = Math.min(1, (performance.now() - start) / 720);
      const eased = 1 - (1 - progress) ** 3;
      setValue(target * eased);
      if (progress < 1) timer = window.setTimeout(tick, 16);
    };
    timer = window.setTimeout(tick, 16);
    return () => window.clearTimeout(timer);
  }, [target]);
  return value;
}

export function DashStat({
  label,
  value,
  format,
  hint,
  icon,
  trend,
  series,
  tone,
}: {
  label: string;
  value: number;
  format: (value: number) => string;
  hint?: string;
  icon: LucideIcon;
  trend?: number | null;
  series?: number[];
  tone: "primary" | "info" | "success" | "warning" | "danger";
}) {
  const shown = useCountUp(value);
  return <StatCard label={label} value={format(shown)} hint={hint} icon={icon} trend={trend ?? undefined} series={series} tone={tone} />;
}
