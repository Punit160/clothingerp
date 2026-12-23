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
import { StatusBadge } from "@/components/erp/status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { invoiceToForm } from "@/lib/blank";
import { formatDate } from "@/lib/format";
import { company } from "@/mocks/company";
import { uid, messageOf } from "@/lib/utils";
import { deleteDoc, docPath, getDoc, queryDocs, saveDoc } from "@/services/documents";
import { toast } from "@/stores/ui-store";
import type { DocKind, DocStatus, Invoice } from "@/types";

const copy = {
  sale: { title: "Sales invoices", description: "Outward supplies", noun: "invoice", action: "New invoice" },
  purchase: { title: "Purchase bills", description: "Inward supplies", noun: "bill", action: "New bill" },
} as const;

export function DocumentList({ kind }: { kind: DocKind }) {
  const router = useRouter();
  const version = useDbVersion();
  const text = copy[kind];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DocStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [supply, setSupply] = useState<"all" | "intra" | "inter">("all");
  const [pending, setPending] = useState<Invoice | null>(null);
  const rows = useMemo(
    () => { void version; return queryDocs(kind, { search, status, from, to, supply }); },
    [kind, search, status, from, to, supply, version],
  );

  const columns = useMemo<ColumnDef<Invoice, unknown>[]>(
    () => [
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Number" />, cell: ({ row }) => <span className="font-medium text-primary">{row.original.number}</span>, meta: { label: "Number" } },
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date", exportValue: (row) => formatDate(row.date) } },
      { accessorKey: "partyName", header: ({ column }) => <SortableHeader column={column} title="Party" />, meta: { label: "Party" } },
      { accessorKey: "gstin", header: ({ column }) => <SortableHeader column={column} title="GSTIN" />, cell: ({ row }) => row.original.gstin || "URP", meta: { label: "GSTIN", exportValue: (row) => row.gstin } },
      { accessorKey: "taxable", header: ({ column }) => <SortableHeader column={column} title="Taxable" />, cell: ({ row }) => <Money value={row.original.taxable} />, meta: { label: "Taxable", align: "right", exportValue: (row) => row.taxable.toFixed(2) } },
      { id: "gst", accessorFn: (row) => row.cgst + row.sgst + row.igst, header: ({ column }) => <SortableHeader column={column} title="GST" />, cell: ({ row }) => <Money value={row.original.cgst + row.original.sgst + row.original.igst} />, meta: { label: "GST", align: "right", exportValue: (row) => (row.cgst + row.sgst + row.igst).toFixed(2) } },
      { accessorKey: "total", header: ({ column }) => <SortableHeader column={column} title="Total" />, cell: ({ row }) => <Money value={row.original.total} />, meta: { label: "Total", align: "right", exportValue: (row) => row.total.toFixed(2) } },
      { accessorKey: "status", header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ row }) => <StatusBadge value={row.original.status} />, meta: { label: "Status" } },
      actionColumn<Invoice>((row) => (
        <RowActions
          onEdit={() => router.push(docPath(kind, row.id))}
          onDuplicate={() => {
            getDoc(kind, row.id).then(async (doc) => {
              if (!doc) return;
              const values = invoiceToForm(doc);
              values.status = "draft";
              values.lines = values.lines.map((line) => ({ ...line, id: uid("ln") }));
              const saved = await saveDoc(kind, values);
              toast("Draft copy saved");
              router.push(docPath(kind, saved.id));
            });
          }}
          onDelete={() => setPending(row)}
        />
      )),
    ],
    [kind, router],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={text.title}
        description={text.description}
        actions={
          <Button asChild>
            <Link href={`${docPath(kind)}/new`}>
              <Plus size={14} /> {text.action}
            </Link>
          </Button>
        }
      />
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName={kind === "sale" ? "sales-invoices" : "purchase-bills"}
        filterKey={`${search}|${status}|${from}|${to}|${supply}`}
        onRowClick={(row) => router.push(docPath(kind, row.id))}
        toolbar={
          <>
            <FilterSearch value={search} onChange={setSearch} placeholder="Number, party, GSTIN" />
            <Select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as DocStatus | "all")} className="w-[var(--size-date)]">
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="posted">Posted</option>
              <option value="cancelled">Cancelled</option>
            </Select>
            <DateField value={from} onChange={setFrom} className="w-[var(--size-date)]" />
            <DateField value={to} onChange={setTo} className="w-[var(--size-date)]" />
            <Select aria-label="Supply type" value={supply} onChange={(event) => setSupply(event.target.value as "all" | "intra" | "inter")} className="w-[var(--size-date)]">
              <option value="all">All supply</option>
              <option value="intra">Intra · {company.stateCode}</option>
              <option value="inter">Inter-state</option>
            </Select>
          </>
        }
      />
      <ConfirmDialog
        open={Boolean(pending)}
        title={`Delete ${text.noun}?`}
        body={pending ? `Delete ${pending.number}? Posted stock and party balance will be reversed.` : ""}
        confirmLabel="Delete"
        destructive
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        onConfirm={async () => {
          if (!pending) return;
          try {
            await deleteDoc(kind, pending.id);
            toast("Document deleted");
          } catch (error) {
            toast(messageOf(error), "destructive");
          } finally {
            setPending(null);
          }
        }}
      />
    </div>
  );
}
