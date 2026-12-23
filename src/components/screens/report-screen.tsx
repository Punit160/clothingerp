"use client";

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { StatusBadge } from "@/components/erp/status-badge";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatMonth, recentMonths, todayISO } from "@/lib/format";
import { partyReport, type PartyGroup } from "@/services/reports";
import { listStock } from "@/services/stock";
import type { StockView } from "@/types";

export function ReportScreen({ kind }: { kind: "sales" | "purchase" | "stock" }) {
  const version = useDbVersion();
  const [month, setMonth] = useState(() => todayISO().slice(0, 7));
  const [stock, setStock] = useState<StockView[]>([]);
  const [rows, setRows] = useState<PartyGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    const load = kind === "stock" ? listStock().then((data) => { if (live) setStock(data); }) : partyReport(kind, month).then((data) => { if (live) setRows(data); });
    load.then(() => { if (live) setLoading(false); }).catch(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [kind, month, version]);

  const columns = useMemo<ColumnDef<PartyGroup, unknown>[]>(
    () => [
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Party" />, meta: { label: "Party" } },
      { accessorKey: "count", header: ({ column }) => <SortableHeader column={column} title="Bills" />, cell: ({ row }) => <span className="tabular-nums">{row.original.count}</span>, meta: { label: "Bills", align: "right" } },
      { accessorKey: "taxable", header: ({ column }) => <SortableHeader column={column} title="Taxable" />, cell: ({ row }) => <Money value={row.original.taxable} />, meta: { label: "Taxable", align: "right" } },
      { accessorKey: "tax", header: ({ column }) => <SortableHeader column={column} title="GST" />, cell: ({ row }) => <Money value={row.original.tax} />, meta: { label: "GST", align: "right" } },
      { accessorKey: "total", header: ({ column }) => <SortableHeader column={column} title="Total" />, cell: ({ row }) => <Money value={row.original.total} />, meta: { label: "Total", align: "right" } },
    ],
    [],
  );

  const stockColumns = useMemo<ColumnDef<StockView, unknown>[]>(
    () => [
      { accessorKey: "sku", header: ({ column }) => <SortableHeader column={column} title="SKU" />, meta: { label: "SKU" } },
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Item" />, meta: { label: "Item" } },
      { accessorKey: "warehouse", header: ({ column }) => <SortableHeader column={column} title="Warehouse" />, meta: { label: "Warehouse" } },
      { accessorKey: "qty", header: ({ column }) => <SortableHeader column={column} title="Qty" />, cell: ({ row }) => <span className="tabular-nums">{row.original.qty}</span>, meta: { label: "Qty", align: "right" } },
      { accessorKey: "value", header: ({ column }) => <SortableHeader column={column} title="Value" />, cell: ({ row }) => <Money value={row.original.value} />, meta: { label: "Value", align: "right" } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
    ],
    [],
  );

  const title = kind === "sales" ? "Sales report" : kind === "purchase" ? "Purchase report" : "Stock report";
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={title}
        description={kind === "stock" ? "Quantity and purchase value by warehouse" : `${formatMonth(month)} · posted documents by party`}
        actions={kind === "stock" ? undefined : (
          <Select aria-label="Month" value={month} onChange={(event) => setMonth(event.target.value)} className="w-[var(--size-field)]">
            {recentMonths(8, todayISO()).map((item) => <option key={item} value={item}>{formatMonth(item)}</option>)}
          </Select>
        )}
      />
      {kind === "stock" ? (
        <DataTable data={stock} columns={stockColumns} getRowId={(row) => row.id} exportName="stock-report" loading={loading} emptyTitle="No stock rows" emptyDescription="Warehouse balances will appear here." />
      ) : (
        <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName={`${kind}-report`} loading={loading} emptyTitle="No documents this month" emptyDescription="Posted bills for the selected month will be grouped here." />
      )}
    </div>
  );
}
