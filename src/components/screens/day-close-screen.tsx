"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { DateField } from "@/components/erp/date-field";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { StatusBadge } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { useDbVersion } from "@/hooks/use-db";
import { todayISO } from "@/lib/format";
import { amountOf, closeSessions, listRecords } from "@/services/registers";
import { toast } from "@/stores/ui-store";
import type { RegisterRecord } from "@/types/registers";

export function DayCloseScreen() {
  const version = useDbVersion();
  const [date, setDate] = useState(todayISO());
  const rows = useMemo(() => { void version; return listRecords("sessions").filter((row) => row.date === date); }, [date, version]);
  const sales = rows.reduce((sum, row) => sum + amountOf(row), 0);
  const opening = rows.reduce((sum, row) => sum + (Number(row.values.opening) || 0), 0);
  const openCount = rows.filter((row) => row.status === "open").length;

  const columns = useMemo<ColumnDef<RegisterRecord, unknown>[]>(
    () => [
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Session" />, meta: { label: "Session" } },
      { id: "store", accessorFn: (row) => row.values.store, header: ({ column }) => <SortableHeader column={column} title="Store" />, meta: { label: "Store" } },
      { id: "cashier", accessorFn: (row) => row.values.cashier, header: ({ column }) => <SortableHeader column={column} title="Cashier" />, meta: { label: "Cashier" } },
      { id: "opening", accessorFn: (row) => Number(row.values.opening) || 0, header: ({ column }) => <SortableHeader column={column} title="Opening" />, cell: ({ row }) => <Money value={Number(row.original.values.opening) || 0} />, meta: { label: "Opening", align: "right" } },
      { id: "sales", accessorFn: (row) => amountOf(row), header: ({ column }) => <SortableHeader column={column} title="Sales" />, cell: ({ row }) => <Money value={amountOf(row.original)} />, meta: { label: "Sales", align: "right" } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
    ],
    [],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Day close"
        description="Declare the counter and close open sessions"
        actions={
          <div className="flex items-center gap-2">
            <DateField value={date} onChange={(iso) => iso && setDate(iso)} name="Business date" className="w-[var(--size-date)]" />
            <Button
              type="button"
              disabled={openCount === 0}
              onClick={() => {
                void closeSessions(date).then((closed) => {
                  toast(closed ? `${closed} session${closed === 1 ? "" : "s"} closed` : "No open session on this date");
                });
              }}
            >
              Close day
            </Button>
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-4 px-6 pt-6 sm:grid-cols-3">
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Opening cash</p>
          <p className="mt-3 text-right text-section font-semibold"><Money value={opening} /></p>
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Session sales</p>
          <p className="mt-3 text-right text-section font-semibold"><Money value={sales} /></p>
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Open sessions</p>
          <p className="mt-3 text-right text-section font-semibold tabular-nums">{openCount}</p>
        </article>
      </div>
      <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName="day-close" emptyTitle="No sessions on this date" emptyDescription="Open a POS session, or pick another business date." />
    </div>
  );
}
