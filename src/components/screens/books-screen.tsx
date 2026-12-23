"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { formatDate, formatINR } from "@/lib/format";
import { useDbVersion } from "@/hooks/use-db";
import { allVouchers, ledgerRows } from "@/services/books";
import { balanceSheet, profitAndLoss } from "@/services/books-statements";

type DayRow = { id: string; date: string; number: string; type: string; ledger: string; debit: number; credit: number };
type TrialRow = { id: string; name: string; group: string; debit: number; credit: number };

export function BooksScreen({ kind }: { kind: "day" | "trial" | "profit" | "sheet" }) {
  const version = useDbVersion();
  const day = useMemo(() => { void version; return allVouchers().flatMap((voucher) => voucher.lines.map((line, index) => ({ id: `${voucher.id}-${index}`, date: voucher.date, number: voucher.number, type: voucher.type, ledger: line.ledger, debit: line.debit, credit: line.credit }))); }, [version]);
  const trial = useMemo(() => { void version; return ledgerRows().map((row) => ({ id: row.id, name: row.name, group: row.group, debit: row.balance > 0 ? row.balance : 0, credit: row.balance < 0 ? -row.balance : 0 })); }, [version]);

  if (kind === "day") {
    const columns: ColumnDef<DayRow, unknown>[] = [
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date" } },
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Number" />, meta: { label: "Number" } },
      { accessorKey: "type", header: ({ column }) => <SortableHeader column={column} title="Voucher" />, meta: { label: "Voucher" } },
      { accessorKey: "ledger", header: ({ column }) => <SortableHeader column={column} title="Ledger" />, meta: { label: "Ledger" } },
      { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
      { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
    ];
    return (
      <div className="flex h-full flex-col">
        <PageHeader title="Day book" description="Every posted voucher, including the opening entry" />
        <DataTable data={day} columns={columns} getRowId={(row) => row.id} exportName="day-book" />
      </div>
    );
  }

  if (kind === "trial") {
    const debit = trial.reduce((sum, row) => sum + row.debit, 0);
    const credit = trial.reduce((sum, row) => sum + row.credit, 0);
    const columns: ColumnDef<TrialRow, unknown>[] = [
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Ledger" />, meta: { label: "Ledger" } },
      { accessorKey: "group", header: ({ column }) => <SortableHeader column={column} title="Group" />, meta: { label: "Group" } },
      { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
      { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
    ];
    return (
      <div className="flex h-full flex-col">
        <PageHeader title="Trial balance" description={`Debit ${formatINR(debit)} · Credit ${formatINR(credit)}`} />
        <DataTable data={trial} columns={columns} getRowId={(row) => row.id} exportName="trial-balance" />
      </div>
    );
  }

  if (kind === "profit") {
    const view = profitAndLoss();
    return (
      <div className="page-scroll h-full">
        <PageHeader title="Profit and loss" description={`Profit ${formatINR(view.profit)}. Expenses include purchases.`} />
        <div className="grid gap-5 px-6 pb-8 xl:grid-cols-2">
          <Statement title="Income" rows={view.income} total={view.incomeTotal} />
          <Statement title="Expenses" rows={view.expense} total={view.expenseTotal} />
        </div>
      </div>
    );
  }

  const view = balanceSheet();
  return (
    <div className="page-scroll h-full">
      <PageHeader title="Balance sheet" description={`Assets ${formatINR(view.assetTotal)} · Liabilities and profit ${formatINR(view.liabilityTotal)}. Stock is the current quantity at cost.`} />
      <div className="grid gap-5 px-6 pb-8 xl:grid-cols-2">
        <Statement title="Liabilities" rows={[...view.liabilities, { name: "Profit for the year", amount: view.profit }]} total={view.liabilityTotal} />
        <Statement title="Assets" rows={view.assets} total={view.assetTotal} />
      </div>
    </div>
  );
}

function Statement({ title, rows, total }: { title: string; rows: { name: string; amount: number }[]; total: number }) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      <h2 className="border-b border-border bg-secondary px-5 py-3 text-section font-semibold">{title}</h2>
      <table className="w-full">
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-b border-border last:border-0">
              <td className="h-row px-5">{row.name}</td>
              <td className="px-5 text-right"><Money value={row.amount} /></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-secondary">
            <td className="h-row px-5 font-semibold">Total</td>
            <td className="px-5 text-right font-semibold"><Money value={total} /></td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
