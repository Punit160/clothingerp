"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, TriangleAlert } from "lucide-react";
import { DateField } from "@/components/erp/date-field";
import { EmptyState } from "@/components/erp/empty-state";
import { Skeleton } from "@/components/erp/skeleton";
import { DashboardBoard } from "@/components/screens/dashboard-board";
import { DashboardPicker } from "@/components/screens/dashboard-picker";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { defaultBoard, readBoard, writeBoard, type BoardId } from "@/lib/dashboard-board";
import { addDays, formatLongDate, todayISO } from "@/lib/format";
import { cn, messageOf } from "@/lib/utils";
import { branches } from "@/mocks/company";
import { useMember } from "@/hooks/use-member";
import { loadDashboard, type DashboardView } from "@/services/dashboard";

type Range = "today" | "7d" | "30d" | "custom";

const ranges: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "custom", label: "Custom" },
];

function booksDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  return `${weekday}, ${formatLongDate(iso)}`;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 px-6 pb-8 pt-2">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="space-y-3 rounded-lg border border-border bg-card p-5 shadow-soft">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <Skeleton className="h-chart rounded-lg" />
        <Skeleton className="h-chart rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[repeat(3,minmax(0,1fr))]">
        <Skeleton className="h-80 rounded-lg" />
        <Skeleton className="h-80 rounded-lg" />
        <Skeleton className="h-80 rounded-lg" />
      </div>
      <Skeleton className="h-72 rounded-lg" />
    </div>
  );
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="px-6 pb-8 pt-6">
      <section className="rounded-lg border border-border bg-card shadow-soft">
        <EmptyState icon={TriangleAlert} title="Could not load the dashboard" description={message} action={<Button type="button" onClick={onRetry}>Retry</Button>} />
      </section>
    </div>
  );
}

export function DashboardScreen() {
  const member = useMember();
  const asOf = todayISO();
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const [range, setRange] = useState<Range>("30d");
  const [from, setFrom] = useState(() => addDays(todayISO(), -29));
  const [to, setTo] = useState(() => todayISO());
  const [storeId, setStoreId] = useState("all");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<DashboardView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [board, setBoard] = useState<BoardId[]>(defaultBoard);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    setBoard(readBoard());
  }, []);

  useEffect(() => {
    let live = true;
    loadDashboard({ from, to, storeId })
      .then((data) => {
        if (!live) return;
        setView(data);
        setError(null);
        setLoading(false);
      })
      .catch((caught: unknown) => {
        if (!live) return;
        setView(null);
        setError(messageOf(caught));
        setLoading(false);
      });
    return () => { live = false; };
  }, [from, to, storeId, attempt]);

  function applyRange(next: Range) {
    setRange(next);
    if (next === "today") {
      setFrom(asOf);
      setTo(asOf);
    } else if (next === "7d") {
      setFrom(addDays(asOf, -6));
      setTo(asOf);
    } else if (next === "30d") {
      setFrom(addDays(asOf, -29));
      setTo(asOf);
    }
  }

  return (
    <div className="page-scroll h-full">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-6">
        <div className="min-w-0">
          <h1 className="text-page font-semibold tracking-tight text-foreground">{hello}, {member.name.split(" ")[0]}</h1>
          <p className="mt-2 text-erp text-muted-foreground">{booksDate(asOf)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={() => setPicking(true)}>
            <SlidersHorizontal />
            Customise
          </Button>
          <Select aria-label="Store" className="w-40" value={storeId} onChange={(event) => setStoreId(event.target.value)}>
            <option value="all">All stores</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>{branch.name}</option>
            ))}
          </Select>
          <div className="inline-flex h-control items-center rounded-full border border-border bg-card p-0.5 shadow-soft" role="group" aria-label="Date range">
            {ranges.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={range === item.id}
                className={cn(
                  "h-8 rounded-full px-3 text-erp transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  range === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                onClick={() => applyRange(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {range === "custom" ? (
            <div className="flex items-center gap-2">
              <DateField id="dash-from" name="From" value={from} className="w-[var(--size-date)]" onChange={(iso) => iso && setFrom(iso)} />
              <DateField id="dash-to" name="To" value={to} className="w-[var(--size-date)]" onChange={(iso) => iso && setTo(iso)} />
            </div>
          ) : null}
        </div>
      </header>
      <DashboardPicker
        open={picking}
        board={board}
        onOpenChange={setPicking}
        onChange={(next) => {
          setBoard(next);
          writeBoard(next);
        }}
      />
      {loading ? <DashboardSkeleton /> : error || !view ? <DashboardError message={error ?? "The dashboard figures could not be read."} onRetry={() => setAttempt((value) => value + 1)} /> : (
        <DashboardBoard view={view} from={from} to={to} board={board} onChoose={() => setPicking(true)} />
      )}
    </div>
  );
}
