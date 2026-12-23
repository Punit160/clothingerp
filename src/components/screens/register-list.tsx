"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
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
import { StatusBadge, statusLabel } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatDate, formatQty } from "@/lib/format";
import type { ModuleDef } from "@/types/registers";
import { amountOf, duplicateRecord, listRecords, removeRecord } from "@/services/registers";
import { toast } from "@/stores/ui-store";
import type { RegisterRecord } from "@/types/registers";

function cellValue(row: RegisterRecord, key: string) {
  if (key === "number") return row.number;
  if (key === "date") return row.date;
  if (key === "status") return row.status;
  if (key === "amount" || key === "sales") return amountOf(row);
  if (key === "bin" && row.lines.some((line) => line.bin)) return Array.from(new Set(row.lines.map((line) => line.bin).filter(Boolean))).join(", ");
  if (row.values[key]) return row.values[key];
  if (!row.lines.length) return "";
  if (key === "material" || key === "product" || key === "item" || key === "style") return row.lines.map((line) => line.item).filter(Boolean).join(", ");
  if (key === "qty" || key === "pieces" || key === "output" || key === "packed" || key === "planned" || key === "balance") {
    return String(row.lines.reduce((sum, line) => sum + (Number(line.qty) || 0), 0));
  }
  return "";
}

export function RegisterList({ module: mod }: { module: ModuleDef }) {
  const router = useRouter();
  const version = useDbVersion();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [pending, setPending] = useState<RegisterRecord | null>(null);
  const rows = useMemo(
    () => { void version; return listRecords(mod.id, { search, status, from, to }); },
    [mod.id, search, status, from, to, version],
  );

  const columns = useMemo<ColumnDef<RegisterRecord, unknown>[]>(() => {
    const dataColumns: ColumnDef<RegisterRecord, unknown>[] = mod.columns.map((column) => ({
      id: column.key,
      accessorFn: (row) => cellValue(row, column.key),
      header: ({ column: col }) => <SortableHeader column={col} title={column.label} />,
      cell: ({ row }) => {
        const value = cellValue(row.original, column.key);
        if (column.kind === "money") return value === "" ? <span className="text-muted-foreground">—</span> : <Money value={Number(value) || 0} />;
        if (column.kind === "date") return formatDate(String(value));
        if (column.kind === "status") return <StatusBadge value={String(value)} />;
        if (column.kind === "qty") return <span className="tabular-nums">{formatQty(Number(value) || 0)}</span>;
        if (column.key === "number") return <span className="font-medium text-primary">{value || "—"}</span>;
        return String(value || "—");
      },
      meta: {
        label: column.label,
        align: column.kind === "money" || column.kind === "qty" ? "right" : undefined,
        exportValue: (row: RegisterRecord) => {
          const value = cellValue(row, column.key);
          return column.kind === "date" ? formatDate(String(value)) : String(value);
        },
      },
    }));
    dataColumns.push(
      actionColumn<RegisterRecord>((row) => (
        <RowActions
          onEdit={() => router.push(`${mod.href}/${row.id}`)}
          onDuplicate={() => {
            void duplicateRecord(row.id, mod.prefix, mod.statuses).then((copy) => {
              if (!copy) return;
              toast(`${mod.noun} copied`);
              router.push(`${mod.href}/${copy.id}`);
            });
          }}
          onDelete={() => setPending(row)}
        />
      )),
    );
    return dataColumns;
  }, [mod, router]);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={mod.title}
        description={mod.description}
        actions={
          <Button asChild>
            <Link href={`${mod.href}/new`}>
              <Plus /> {mod.newLabel}
            </Link>
          </Button>
        }
      />
      <DataTable
          data={rows}
          columns={columns}
          getRowId={(row) => row.id}
          exportName={mod.id}
          filterKey={`${search}|${status}|${from}|${to}`}
          emptyTitle={`No ${mod.title.toLowerCase()}`}
          emptyDescription="Create a record, or clear the filters."
          onRowClick={(row) => router.push(`${mod.href}/${row.id}`)}
          toolbar={
            <>
              <FilterSearch value={search} onChange={setSearch} placeholder={`Search ${mod.title.toLowerCase()}`} />
              <Select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-[var(--size-date)]">
                <option value="all">All statuses</option>
                {mod.statuses.map((item) => (
                  <option key={item} value={item}>{statusLabel(item)}</option>
                ))}
              </Select>
              <DateField value={from} onChange={setFrom} name="From" className="w-[var(--size-date)]" />
              <DateField value={to} onChange={setTo} name="To" className="w-[var(--size-date)]" />
            </>
          }
        />
      <ConfirmDialog
        open={Boolean(pending)}
        title={`Delete this ${mod.noun}?`}
        body={pending ? `${pending.number} will be removed from the register.` : ""}
        confirmLabel="Delete"
        destructive
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        onConfirm={() => {
          const row = pending;
          if (!row) return;
          void removeRecord(row.id).then(() => {
            toast(`${row.number} deleted`);
            setPending(null);
          });
        }}
      />
    </div>
  );
}
