"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { PageHeader } from "@/components/erp/page-header";
import { Button } from "@/components/ui/button";
import { useDbVersion } from "@/hooks/use-db";
import { queryItems } from "@/services/items";
import type { ItemRow } from "@/types";

export function LabelScreen() {
  const version = useDbVersion();
  const rows = useMemo(() => { void version; return queryItems({ status: "active" }); }, [version]);
  const [picked, setPicked] = useState<string[]>([]);
  const labels = rows.filter((row) => picked.includes(row.id));

  const columns = useMemo<ColumnDef<ItemRow, unknown>[]>(() => [
    { id: "pick", header: "Print", cell: ({ row }) => (
      <input type="checkbox" checked={picked.includes(row.original.id)} onChange={(event) => setPicked((current) => event.target.checked ? [...current, row.original.id] : current.filter((id) => id !== row.original.id))} />
    ), meta: { label: "Print" } },
    { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Item" />, meta: { label: "Item" } },
    { accessorKey: "sku", header: ({ column }) => <SortableHeader column={column} title="SKU" />, meta: { label: "SKU" } },
    { accessorKey: "barcode", header: ({ column }) => <SortableHeader column={column} title="Barcode" />, meta: { label: "Barcode" } },
    { accessorKey: "brand", header: ({ column }) => <SortableHeader column={column} title="Brand" />, meta: { label: "Brand" } },
  ], [picked]);

  return (
    <div className="flex h-full flex-col">
      <div className="print:hidden">
        <PageHeader title="Barcode labels" description="Print item labels for clothing, toys and cartons" actions={<Button type="button" onClick={() => window.print()} disabled={!labels.length}>Print labels</Button>} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col print:hidden">
        <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName="barcode-labels" emptyTitle="No items" emptyDescription="Active items will appear here." />
      </div>
      <div className="label-sheet hidden print:grid print:grid-cols-2 print:gap-4 print:p-6">
        {labels.map((row) => (
          <div key={row.id} className="rounded-lg border border-border p-4">
            <p className="text-section font-semibold">{row.name}</p>
            <p className="mt-1 text-erp">{row.sku}</p>
            <p className="mt-2 font-medium tracking-widest">{row.barcode || row.sku}</p>
            <p className="mt-1 text-label text-muted-foreground">{row.brand}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
