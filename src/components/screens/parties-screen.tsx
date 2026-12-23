"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { actionColumn } from "@/components/erp/action-column";
import { ConfirmDialog } from "@/components/erp/confirm-dialog";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { RowActions } from "@/components/erp/row-actions";
import { StatusBadge } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { INDIA_STATES } from "@/lib/states";
import { deleteParty, listParties } from "@/services/parties";
import { toast } from "@/stores/ui-store";
import { messageOf } from "@/lib/utils";
import type { Party, PartyType, RecordStatus } from "@/types";

export function PartiesScreen() {
  const router = useRouter();
  const version = useDbVersion();
  const [rows, setRows] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PartyType | "all">("all");
  const [state, setState] = useState("all");
  const [status, setStatus] = useState<RecordStatus | "all">("all");
  const [pending, setPending] = useState<Party | null>(null);

  useEffect(() => {
    let live = true;
    listParties({ search, type, state, status }).then((data) => {
      if (live) {
        setRows(data);
        setLoading(false);
      }
    });
    return () => {
      live = false;
    };
  }, [search, type, state, status, version]);

  const columns = useMemo<ColumnDef<Party, unknown>[]>(
    () => [
      { accessorKey: "code", header: ({ column }) => <SortableHeader column={column} title="Code" />, meta: { label: "Code" } },
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Name" />, meta: { label: "Name" } },
      { accessorKey: "type", header: ({ column }) => <SortableHeader column={column} title="Type" />, cell: ({ row }) => <StatusBadge value={row.original.type} />, meta: { label: "Type" } },
      { accessorKey: "gstin", header: ({ column }) => <SortableHeader column={column} title="GSTIN" />, cell: ({ row }) => row.original.gstin || "URP", meta: { label: "GSTIN", exportValue: (row) => row.gstin } },
      { accessorKey: "city", header: ({ column }) => <SortableHeader column={column} title="City" />, meta: { label: "City" } },
      { accessorKey: "state", header: ({ column }) => <SortableHeader column={column} title="State" />, meta: { label: "State" } },
      { accessorKey: "phone", header: ({ column }) => <SortableHeader column={column} title="Phone" />, meta: { label: "Phone" } },
      {
        accessorKey: "balance",
        header: ({ column }) => <SortableHeader column={column} title="Balance" />,
        cell: ({ row }) => <Money value={row.original.balance} />,
        meta: { label: "Balance", align: "right", exportValue: (row) => row.balance.toFixed(2) },
      },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
      actionColumn<Party>((row) => (
        <RowActions onEdit={() => router.push(`/parties/${row.id}`)} onDelete={() => setPending(row)} />
      )),
    ],
    [router],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Parties"
        description="Customers, suppliers, and GST registrations"
        actions={
          <Button asChild>
            <Link href="/parties/new">
              <Plus size={14} /> New party
            </Link>
          </Button>
        }
      />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName="parties"
        filterKey={`${search}|${type}|${state}|${status}`}
        loading={loading}
        onRowClick={(row) => router.push(`/parties/${row.id}`)}
        toolbar={
          <>
            <FilterSearch value={search} onChange={setSearch} placeholder="Name, GSTIN, city, phone" />
            <Select aria-label="Party type" value={type} onChange={(event) => setType(event.target.value as PartyType | "all")} className="w-[var(--size-date)]">
              <option value="all">All types</option>
              <option value="customer">Customer</option>
              <option value="supplier">Supplier</option>
              <option value="both">Both</option>
            </Select>
            <Select aria-label="State" value={state} onChange={(event) => setState(event.target.value)} className="w-[var(--size-field)]">
              <option value="all">All states</option>
              {INDIA_STATES.map((item) => (
                <option key={item.code} value={item.name}>
                  {item.name}
                </option>
              ))}
            </Select>
            <Select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as RecordStatus | "all")} className="w-[var(--size-date)]">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </>
        }
      />
      <ConfirmDialog
        open={Boolean(pending)}
        title="Delete party?"
        body={pending ? `Delete ${pending.name}? Documents that use this party cannot be removed with it.` : ""}
        confirmLabel="Delete"
        destructive
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        onConfirm={async () => {
          if (!pending) return;
          try {
            await deleteParty(pending.id);
            toast("Party deleted");
            setPending(null);
          } catch (error) {
            toast(messageOf(error), "destructive");
            setPending(null);
          }
        }}
      />
    </div>
  );
}
