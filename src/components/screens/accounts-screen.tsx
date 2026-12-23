"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { formatDate, formatINR } from "@/lib/format";
import { useDbVersion } from "@/hooks/use-db";
import { ledgerRows, statement, type LedgerRow } from "@/services/books";

type Entry = { id: string; date: string; number: string; particular: string; debit: number; credit: number };

export function AccountsScreen({ name }: { name?: string }) {
  const router = useRouter();
  const version = useDbVersion();
  const [search, setSearch] = useState("");
  const rows = useMemo(() => { void version; return ledgerRows().filter((row) => `${row.name} ${row.group}`.toLowerCase().includes(search.toLowerCase())); }, [search, version]);
  const lines = useMemo(() => { void version; return name ? statement(name) : []; }, [name, version]);
  const ledger = rows.find((row) => row.name === name) ?? ledgerRows().find((row) => row.name === name);

  const columns = useMemo<ColumnDef<LedgerRow, unknown>[]>(() => [
    { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Ledger" />, meta: { label: "Ledger" } },
    { accessorKey: "group", header: ({ column }) => <SortableHeader column={column} title="Group" />, meta: { label: "Group" } },
    { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
    { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
    { accessorKey: "balance", header: ({ column }) => <SortableHeader column={column} title="Balance" />, cell: ({ row }) => <Money value={row.original.balance} />, meta: { label: "Balance", align: "right" } },
  ], []);

  if (name) {
    const entryColumns: ColumnDef<Entry, unknown>[] = [
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date" } },
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Number" />, meta: { label: "Number" } },
      { accessorKey: "particular", header: ({ column }) => <SortableHeader column={column} title="Particular" />, meta: { label: "Particular" } },
      { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
      { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
    ];
    return (
      <div className="flex h-full flex-col">
        <PageHeader title={name} description={ledger ? `${ledger.group} · balance ${formatINR(ledger.balance)}` : "Ledger"} />
        <DataTable data={lines} columns={entryColumns} getRowId={(row) => row.id} exportName={`ledger-${name}`} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Chart of accounts" description="Every ledger, grouped the way Tally expects" />
      <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName="chart-of-accounts" filterKey={search} onRowClick={(row) => router.push(`/finance/accounts/${encodeURIComponent(row.name)}`)} toolbar={<FilterSearch value={search} onChange={setSearch} placeholder="Search ledger" />} />
    </div>
  );
}
