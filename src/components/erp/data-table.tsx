"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download } from "lucide-react";
import { EmptyState } from "@/components/erp/empty-state";
import { FilterBar } from "@/components/erp/filter-bar";
import { TableSkeleton } from "@/components/erp/skeleton";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { todayISO } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";

export function SortableHeader<TData>({ column, title }: { column: Column<TData, unknown>; title: string }) {
  const sorted = column.getIsSorted();
  const align = column.columnDef.meta?.align;
  return (
    <button
      type="button"
      className={cn(
        "flex h-row w-full items-center gap-2 px-4 text-label font-semibold uppercase tracking-wide text-inherit",
        align === "right" && "justify-end",
      )}
      onClick={column.getToggleSortingHandler()}
    >
      {title}
      <ArrowUpDown className={cn("opacity-50", sorted && "opacity-100")} />
    </button>
  );
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  toolbar,
  exportName,
  onRowClick,
  filterKey,
  loading = false,
  emptyTitle = "Nothing here yet",
  emptyDescription = "Records that match will show up in this list.",
}: {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  getRowId: (row: T) => string;
  toolbar?: ReactNode;
  exportName: string;
  onRowClick?: (row: T) => void;
  filterKey?: string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });

  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [filterKey]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination, columnVisibility },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const exportRows = () => {
    const cols = table.getVisibleLeafColumns().filter((column) => column.id !== "actions" && column.id !== "select");
    const headers = cols.map((column) => column.columnDef.meta?.label ?? column.id);
    const body = table.getSortedRowModel().rows.map((row) =>
      cols.map((column) => {
        const exporter = column.columnDef.meta?.exportValue;
        if (exporter) return exporter(row.original);
        const value = row.getValue(column.id);
        return value == null ? "" : String(value);
      }),
    );
    downloadCsv(`${exportName}-${todayISO()}.csv`, headers, body);
  };

  const pageRows = table.getRowModel().rows;
  const total = table.getFilteredRowModel().rows.length;
  const from = total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1;
  const to = Math.min(total, (pagination.pageIndex + 1) * pagination.pageSize);

  return (
    <div className="flex min-h-0 flex-1 flex-col p-6">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-border bg-card px-5 py-4">
        <FilterBar>{toolbar}</FilterBar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" aria-label="Choose columns">
              <Columns3 /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-64 overflow-auto">
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                  onSelect={(event) => event.preventDefault()}
                >
                  {column.columnDef.meta?.label ?? column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" onClick={exportRows} disabled={total === 0}>
          <Download /> Export
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-primary text-primary-foreground shadow-soft">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn("border-r border-primary-foreground/15 bg-primary p-0 font-medium last:border-r-0", header.column.columnDef.meta?.align === "right" && "text-right")}
                    aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length}>
                  <TableSkeleton />
                </td>
              </tr>
            ) : pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  className={cn("group border-b border-border even:bg-muted/70 hover:bg-primary-soft", onRowClick && "cursor-pointer")}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        "h-row whitespace-nowrap border-r border-border px-4 align-middle tabular-nums last:border-r-0",
                        cell.column.columnDef.meta?.align === "right" && "text-right",
                        cell.column.id === "actions" && "w-12 px-2 text-right",
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border bg-card px-5 py-3">
        <p className="text-muted-foreground">
          {from}–{to} of {total}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="page-size" className="text-muted-foreground">
            Rows
          </label>
          <Select
            id="page-size"
            className="w-[var(--size-date)]"
            value={String(pagination.pageSize)}
            onChange={(event) => setPagination({ pageIndex: 0, pageSize: Number(event.target.value) })}
          >
            {[25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
          <Button variant="ghost" size="icon" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
            <ChevronLeft />
          </Button>
          <span>
            {pagination.pageIndex + 1} / {Math.max(table.getPageCount(), 1)}
          </span>
          <Button variant="ghost" size="icon" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
            <ChevronRight />
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}
