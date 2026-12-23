"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { actionColumn } from "@/components/erp/action-column";
import { ConfirmDialog } from "@/components/erp/confirm-dialog";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { DateField } from "@/components/erp/date-field";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { RowActions } from "@/components/erp/row-actions";
import { StatusBadge } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatDate } from "@/lib/format";
import { messageOf } from "@/lib/utils";
import { deleteGrn, listGrns } from "@/services/grn";
import { toast } from "@/stores/ui-store";
import type { DocStatus, Grn } from "@/types";

export function GrnList() {
  const router = useRouter();
  const version = useDbVersion();
  const [rows, setRows] = useState<Grn[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DocStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [pending, setPending] = useState<Grn | null>(null);

  useEffect(() => {
    let live = true;
    listGrns({ search, status, from, to }).then((data) => {
      if (live) {
        setRows(data);
        setLoading(false);
      }
    });
    return () => {
      live = false;
    };
  }, [search, status, from, to, version]);

  const columns = useMemo<ColumnDef<Grn, unknown>[]>(
    () => [
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="GRN" />, cell: ({ row }) => <span className="font-medium text-primary">{row.original.number}</span>, meta: { label: "GRN" } },
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date", exportValue: (row) => formatDate(row.date) } },
      { accessorKey: "supplierName", header: ({ column }) => <SortableHeader column={column} title="Supplier" />, meta: { label: "Supplier" } },
      { accessorKey: "invoiceNo", header: ({ column }) => <SortableHeader column={column} title="Invoice" />, meta: { label: "Invoice" } },
      { accessorKey: "poRef", header: ({ column }) => <SortableHeader column={column} title="PO" />, meta: { label: "PO" } },
      { accessorKey: "warehouse", header: ({ column }) => <SortableHeader column={column} title="Warehouse" />, meta: { label: "Warehouse" } },
      { accessorKey: "total", header: ({ column }) => <SortableHeader column={column} title="Total" />, cell: ({ row }) => <Money value={row.original.total} />, meta: { label: "Total", align: "right", exportValue: (row) => row.total.toFixed(2) } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
      actionColumn<Grn>((row) => (
        <RowActions onEdit={() => router.push(`/purchase/grn/${row.id}`)} onDelete={() => setPending(row)} />
      )),
    ],
    [router],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Goods receipt notes"
        description="Receive supplier stock against a purchase order"
        actions={
          <Button asChild>
            <Link href="/purchase/grn/new"><Plus size={14} /> New GRN</Link>
          </Button>
        }
      />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName="goods-receipts"
        filterKey={`${search}|${status}|${from}|${to}`}
        loading={loading}
        onRowClick={(row) => router.push(`/purchase/grn/${row.id}`)}
        toolbar={
          <>
            <FilterSearch value={search} onChange={setSearch} placeholder="GRN, supplier, invoice, PO" />
            <Select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as DocStatus | "all")} className="w-[var(--size-date)]">
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="posted">Posted</option>
              <option value="cancelled">Cancelled</option>
            </Select>
            <DateField name="From" value={from} onChange={setFrom} className="w-[var(--size-date)]" />
            <DateField name="To" value={to} onChange={setTo} className="w-[var(--size-date)]" />
          </>
        }
      />
      <ConfirmDialog
        open={Boolean(pending)}
        title="Delete this GRN?"
        body={pending ? `${pending.number} will be removed from the register.` : ""}
        confirmLabel="Delete"
        destructive
        onOpenChange={(open) => !open && setPending(null)}
        onConfirm={() => {
          if (!pending) return;
          deleteGrn(pending.id).then(() => toast("Goods receipt deleted")).catch((error) => toast(messageOf(error), "destructive"));
          setPending(null);
        }}
      />
    </div>
  );
}
