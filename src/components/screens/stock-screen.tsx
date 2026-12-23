"use client";

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { actionColumn } from "@/components/erp/action-column";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { RowActions } from "@/components/erp/row-actions";
import { StatusBadge } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatQty } from "@/lib/format";
import { CATEGORIES } from "@/lib/schemas";
import { company } from "@/mocks/company";
import { messageOf } from "@/lib/utils";
import { listStock, setOnHand } from "@/services/stock";
import { toast } from "@/stores/ui-store";
import type { Category, StockView } from "@/types";

export function StockScreen() {
  const version = useDbVersion();
  const [rows, setRows] = useState<StockView[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [warehouse, setWarehouse] = useState("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [lowOnly, setLowOnly] = useState(false);
  const [edit, setEdit] = useState<StockView | null>(null);
  const [qty, setQty] = useState("0");

  useEffect(() => {
    let live = true;
    listStock({ search, warehouse, category, lowOnly }).then((data) => {
      if (live) {
        setRows(data);
        setLoading(false);
      }
    });
    return () => {
      live = false;
    };
  }, [search, warehouse, category, lowOnly, version]);

  const columns = useMemo<ColumnDef<StockView, unknown>[]>(
    () => [
      { accessorKey: "sku", header: ({ column }) => <SortableHeader column={column} title="SKU" />, meta: { label: "SKU" } },
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Item" />, meta: { label: "Item" } },
      { accessorKey: "category", header: ({ column }) => <SortableHeader column={column} title="Category" />, meta: { label: "Category" } },
      { accessorKey: "warehouse", header: ({ column }) => <SortableHeader column={column} title="Warehouse" />, meta: { label: "Warehouse" } },
      { accessorKey: "qty", header: ({ column }) => <SortableHeader column={column} title="On hand" />, cell: ({ row }) => formatQty(row.original.qty), meta: { label: "On hand", align: "right", exportValue: (row) => row.qty } },
      { accessorKey: "reorderLevel", header: ({ column }) => <SortableHeader column={column} title="Reorder" />, cell: ({ row }) => formatQty(row.original.reorderLevel), meta: { label: "Reorder", align: "right", exportValue: (row) => row.reorderLevel } },
      { accessorKey: "value", header: ({ column }) => <SortableHeader column={column} title="Value" />, cell: ({ row }) => <Money value={row.original.value} />, meta: { label: "Value", align: "right", exportValue: (row) => row.value.toFixed(2) } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
      actionColumn<StockView>((row) => (
        <RowActions extra={{ label: "Set on hand", onSelect: () => { setEdit(row); setQty(String(row.qty)); } }} />
      )),
    ],
    [],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Stock" description="Pieces on hand by warehouse. Boxes and rack locations are on Bin stock." />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName="stock"
        filterKey={`${search}|${warehouse}|${category}|${lowOnly}`}
        loading={loading}
        toolbar={
          <>
            <FilterSearch value={search} onChange={setSearch} placeholder="SKU, item, warehouse" />
            <Select aria-label="Warehouse" value={warehouse} onChange={(event) => setWarehouse(event.target.value)} className="w-[var(--size-field)]">
              <option value="all">All warehouses</option>
              {company.warehouses.map((name) => <option key={name}>{name}</option>)}
            </Select>
            <Select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value as Category | "all")} className="w-[var(--size-date)]">
              <option value="all">All categories</option>
              {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
            </Select>
            <label className="flex h-row items-center gap-2 px-1">
              <input type="checkbox" checked={lowOnly} onChange={(event) => setLowOnly(event.target.checked)} />
              Low or out
            </label>
          </>
        }
      />
      <Dialog open={Boolean(edit)} onOpenChange={(open) => { if (!open) setEdit(null); }}>
        <DialogContent>
          <DialogTitle>Set on-hand quantity</DialogTitle>
          <DialogDescription>{edit ? `${edit.name} · ${edit.warehouse}` : ""}</DialogDescription>
          <label htmlFor="on-hand" className="mt-3 block text-micro text-muted-foreground">On hand</label>
          <Input id="on-hand" autoFocus type="number" step="any" min="0" value={qty} onChange={(event) => setQty(event.target.value)} />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={async () => {
              if (!edit) return;
              try {
                await setOnHand(edit.id, Number(qty));
                toast("Stock updated");
                setEdit(null);
              } catch (error) {
                toast(messageOf(error), "destructive");
              }
            }}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
