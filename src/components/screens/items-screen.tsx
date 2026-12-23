"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Plus, Upload } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { actionColumn } from "@/components/erp/action-column";
import { ConfirmDialog } from "@/components/erp/confirm-dialog";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { FilterSearch } from "@/components/erp/filter-search";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { RowActions } from "@/components/erp/row-actions";
import { StatusBadge } from "@/components/erp/status-badge";
import { ItemImportDialog } from "@/components/screens/item-import-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatQty } from "@/lib/format";
import { CATEGORIES } from "@/lib/schemas";
import { messageOf } from "@/lib/utils";
import { deleteItem, deleteItems, queryBrands, queryItems, setItemsStatus } from "@/services/items";
import { toast } from "@/stores/ui-store";
import type { Category, ItemRow, RecordStatus } from "@/types";

export function ItemsScreen() {
  const router = useRouter();
  const version = useDbVersion();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState<RecordStatus | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<ItemRow | null>(null);
  const [bulkDelete, setBulkDelete] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const rows = useMemo(() => { void version; return queryItems({ search, category, brand, status }); }, [search, category, brand, status, version]);
  const brands = useMemo(() => { void version; return queryBrands(); }, [version]);

  useEffect(() => {
    setSelected((current) => {
      const next = current.filter((id) => rows.some((row) => row.id === id));
      return next.length === current.length ? current : next;
    });
  }, [rows]);

  const allSelected = rows.length > 0 && rows.every((row) => selected.includes(row.id));

  const columns = useMemo<ColumnDef<ItemRow, unknown>[]>(
    () => [
      {
        id: "select",
        enableHiding: false,
        header: () => (
            <span className="flex h-row items-center px-5">
            <input
              type="checkbox"
              aria-label="Select all items"
              checked={allSelected}
              onClick={(event) => event.stopPropagation()}
              onChange={() => setSelected(allSelected ? [] : rows.map((row) => row.id))}
            />
          </span>
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.name}`}
            checked={selected.includes(row.original.id)}
            onClick={(event) => event.stopPropagation()}
            onChange={() => setSelected((current) => (current.includes(row.original.id) ? current.filter((id) => id !== row.original.id) : [...current, row.original.id]))}
          />
        ),
      },
      { accessorKey: "code", header: ({ column }) => <SortableHeader column={column} title="Code" />, cell: ({ row }) => <span className="font-medium text-primary">{row.original.code}</span>, meta: { label: "Code" } },
      { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title="Name" />, meta: { label: "Name" } },
      { accessorKey: "aliases", header: ({ column }) => <SortableHeader column={column} title="Aliases" />, cell: ({ row }) => row.original.aliases || "—", meta: { label: "Aliases" } },
      { accessorKey: "line", header: ({ column }) => <SortableHeader column={column} title="Line" />, cell: ({ row }) => row.original.line ?? "Clothing", meta: { label: "Line" } },
      { accessorKey: "category", header: ({ column }) => <SortableHeader column={column} title="Category" />, meta: { label: "Category" } },
      { accessorKey: "brand", header: ({ column }) => <SortableHeader column={column} title="Brand" />, meta: { label: "Brand" } },
      { accessorKey: "hsn", header: ({ column }) => <SortableHeader column={column} title="HSN" />, meta: { label: "HSN" } },
      { accessorKey: "mrp", header: ({ column }) => <SortableHeader column={column} title="MRP" />, cell: ({ row }) => <Money value={row.original.mrp} />, meta: { label: "MRP", align: "right", exportValue: (row) => row.mrp.toFixed(2) } },
      { accessorKey: "stock", header: ({ column }) => <SortableHeader column={column} title="Stock" />, cell: ({ row }) => formatQty(row.original.stock), meta: { label: "Stock", align: "right", exportValue: (row) => row.stock } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
      actionColumn<ItemRow>((row) => (
        <RowActions onEdit={() => router.push(`/items/${row.id}`)} onDelete={() => setPending(row)} />
      )),
    ],
    [allSelected, router, rows, selected],
  );

  const applyStatus = async (next: RecordStatus) => {
    await setItemsStatus(selected, next);
    setSelected([]);
    toast(next === "active" ? "Items marked active" : "Items marked inactive");
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Items"
        description="Styles, HSN codes, and prices"
        actions={
          <>
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload size={14} /> Import CSV
            </Button>
            <Button asChild>
              <Link href="/items/new"><Plus size={14} /> New item</Link>
            </Button>
          </>
        }
      />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName="items"
        filterKey={`${search}|${category}|${brand}|${status}`}
        onRowClick={(row) => router.push(`/items/${row.id}`)}
        toolbar={
          <>
            <FilterSearch value={search} onChange={setSearch} placeholder="Code, name, brand, HSN" />
            <Select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value as Category | "all")} className="w-[var(--size-field)]">
              <option value="all">All categories</option>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
            <Select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="w-[var(--size-field)]">
              <option value="all">All brands</option>
              {brands.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
            <Select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as RecordStatus | "all")} className="w-[var(--size-date)]">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={selected.length === 0}>Bulk actions</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onSelect={() => applyStatus("active")}>Mark active</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => applyStatus("inactive")}>Mark inactive</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setBulkDelete(true)}>Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />
      <ItemImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <ConfirmDialog
        open={Boolean(pending) || bulkDelete}
        title={bulkDelete ? "Delete selected items?" : "Delete item?"}
        body={bulkDelete ? `Delete ${selected.length} selected item${selected.length === 1 ? "" : "s"}?` : pending ? `Delete ${pending.name}?` : ""}
        confirmLabel="Delete"
        destructive
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
            setBulkDelete(false);
          }
        }}
        onConfirm={async () => {
          try {
            if (bulkDelete) {
              await deleteItems(selected);
              setSelected([]);
              toast("Items deleted");
            } else if (pending) {
              await deleteItem(pending.id);
              toast("Item deleted");
            }
          } catch (error) {
            toast(messageOf(error), "destructive");
          } finally {
            setPending(null);
            setBulkDelete(false);
          }
        }}
      />
    </div>
  );
}
