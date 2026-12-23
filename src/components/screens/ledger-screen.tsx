"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { StatusBadge } from "@/components/erp/status-badge";
import { formatDate, formatINR } from "@/lib/format";
import { useDbVersion } from "@/hooks/use-db";
import { readDb } from "@/services/memory";
import { ledgerRows, statement as ledgerStatement } from "@/services/books";

type Account = { id: string; code: string; name: string; type: string; debit: number; credit: number; balance: number };
type Entry = { id: string; date: string; number: string; particular: string; debit: number; credit: number };

function accounts(): Account[] {
  const books = new Map(ledgerRows().map((row) => [row.name, row]));
  return readDb().parties.map((party) => {
    const row = books.get(party.name);
    return { id: party.id, code: party.code, name: party.name, type: party.type, debit: row?.debit ?? 0, credit: row?.credit ?? 0, balance: row?.balance ?? 0 };
  });
}

function statement(partyId: string): Entry[] {
  const party = readDb().parties.find((entry) => entry.id === partyId);
  return party ? ledgerStatement(party.name) : [];
}

export function LedgerScreen({ partyId }: { partyId?: string }) {
  const router = useRouter();
  const version = useDbVersion();
  const [search, setSearch] = useState("");
  const rows = useMemo(() => { void version; return accounts().filter((row) => `${row.code} ${row.name}`.toLowerCase().includes(search.toLowerCase())); }, [search, version]);
  const lines = useMemo(() => { void version; return partyId ? statement(partyId) : []; }, [partyId, version]);
  const party = readDb().parties.find((entry) => entry.id === partyId);

  const columns = useMemo<ColumnDef<Account, unknown>[]>(
    () => [
      { accessorKey: "code", header: ({ column }) => <SortableHeader column={column} title="Code" />, meta: { label: "Code" } },
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Account" />, meta: { label: "Account" } },
      { accessorKey: "type", header: ({ column }) => <SortableHeader column={column} title="Type" />, cell: ({ row }) => <StatusBadge value={row.original.type} />, meta: { label: "Type" } },
      { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
      { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
      { accessorKey: "balance", header: ({ column }) => <SortableHeader column={column} title="Balance" />, cell: ({ row }) => <Money value={row.original.balance} />, meta: { label: "Balance", align: "right" } },
    ],
    [],
  );

  if (party) {
    const entryColumns: ColumnDef<Entry, unknown>[] = [
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date" } },
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Number" />, meta: { label: "Number" } },
      { accessorKey: "particular", header: ({ column }) => <SortableHeader column={column} title="Particular" />, meta: { label: "Particular" } },
      { accessorKey: "debit", header: ({ column }) => <SortableHeader column={column} title="Debit" />, cell: ({ row }) => <Money value={row.original.debit} />, meta: { label: "Debit", align: "right" } },
      { accessorKey: "credit", header: ({ column }) => <SortableHeader column={column} title="Credit" />, cell: ({ row }) => <Money value={row.original.credit} />, meta: { label: "Credit", align: "right" } },
    ];
    return (
      <div className="flex h-full flex-col">
        <PageHeader title={party.name} description={`${party.code} · book balance ${formatINR(ledgerRows().find((row) => row.name === party.name)?.balance ?? 0)}`} />
        <DataTable data={lines} columns={entryColumns} getRowId={(row) => row.id} exportName={`ledger-${party.code}`} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
        <PageHeader title="Ledgers" description="Party ledgers from the double-entry books" />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName="ledgers"
        filterKey={search}
        onRowClick={(row) => router.push(`/finance/ledgers/${row.id}`)}
        toolbar={<FilterSearch value={search} onChange={setSearch} placeholder="Search account" />}
      />
    </div>
  );
}
