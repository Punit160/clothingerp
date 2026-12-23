"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { useDbVersion } from "@/hooks/use-db";
import { todayISO } from "@/lib/format";
import { readDb } from "@/services/memory";
import { listRecords } from "@/services/registers";

type Row = { id: string; name: string; kind: string; extra: string; amount: number; bucket: string };

function daysBetween(from: string, to: string) {
  return Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86400000));
}

function bucketOf(days: number) {
  if (days <= 30) return "0–30";
  if (days <= 60) return "31–60";
  if (days <= 90) return "61–90";
  return "90+";
}

export function OpsReportScreen({ kind }: { kind: "outstanding" | "ageing" | "gst" | "production" | "bins" }) {
  const version = useDbVersion();
  const rows = useMemo(() => {
    void version;
    const db = readDb();
    if (kind === "outstanding") {
      return db.parties.filter((party) => party.balance !== 0).map((party) => ({
        id: party.id,
        name: party.name,
        kind: party.type,
        extra: party.city,
        amount: party.balance,
        bucket: party.balance > 0 ? "Receivable" : "Payable",
      }));
    }
    if (kind === "ageing") {
      const today = todayISO();
      return [...db.sales, ...db.purchases].filter((doc) => doc.status === "posted").map((doc) => ({
        id: doc.id,
        name: doc.partyName,
        kind: doc.number,
        extra: doc.date,
        amount: doc.total,
        bucket: bucketOf(daysBetween(doc.date, today)),
      }));
    }
    if (kind === "gst") {
      return [...db.sales.map((doc) => ({ doc, side: "Output" })), ...db.purchases.map((doc) => ({ doc, side: "Input" }))]
        .filter((row) => row.doc.status === "posted")
        .map((row) => ({
          id: row.doc.id,
          name: row.doc.partyName,
          kind: row.doc.number,
          extra: row.side,
          amount: row.doc.cgst + row.doc.sgst + row.doc.igst,
          bucket: row.doc.date,
        }));
    }
    if (kind === "production") {
      return listRecords("plans").map((row) => ({
        id: row.id,
        name: row.lines.map((line) => line.item).filter(Boolean).join(", ") || row.values.product || row.number,
        kind: row.number,
        extra: row.values.centre || "",
        amount: row.lines.reduce((sum, line) => sum + (Number(line.qty) || 0), 0),
        bucket: row.status,
      }));
    }
    return listRecords("bin-stock").flatMap((row) => row.lines.map((line) => ({
      id: `${row.id}-${line.id}`,
      name: line.item,
      kind: line.bin || row.values.bin || "",
      extra: row.values.warehouse || "",
      amount: Number(line.qty) || 0,
      bucket: row.status,
    })));
  }, [kind, version]);

  const columns = useMemo<ColumnDef<Row, unknown>[]>(() => [
    { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title={kind === "bins" ? "Item" : "Party / document"} />, meta: { label: "Name" } },
    { accessorKey: "kind", header: ({ column }) => <SortableHeader column={column} title={kind === "bins" ? "Bin" : "Type"} />, meta: { label: "Type" } },
    { accessorKey: "extra", header: ({ column }) => <SortableHeader column={column} title="Detail" />, meta: { label: "Detail" } },
    { accessorKey: "bucket", header: ({ column }) => <SortableHeader column={column} title={kind === "ageing" ? "Age" : "Status"} />, meta: { label: "Status" } },
    { accessorKey: "amount", header: ({ column }) => <SortableHeader column={column} title={kind === "production" || kind === "bins" ? "Qty" : "Amount"} />, cell: ({ row }) => kind === "production" || kind === "bins" ? <span className="tabular-nums">{row.original.amount}</span> : <Money value={row.original.amount} />, meta: { label: "Amount", align: "right" } },
  ], [kind]);

  const title = kind === "outstanding" ? "Outstanding" : kind === "ageing" ? "Ageing" : kind === "gst" ? "GST report" : kind === "production" ? "Production report" : "Bin stock report";
  const description = kind === "outstanding" ? "Receivable and payable balances on the party master" : kind === "ageing" ? "Posted sales and purchase documents by age" : kind === "gst" ? "GST on posted sales and purchase bills" : kind === "production" ? "Production orders and planned quantity" : "Quantity of each item in its bin";

  return (
    <div className="flex h-full flex-col">
      <PageHeader title={title} description={description} />
      <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName={`${kind}-report`} emptyTitle="No rows" emptyDescription="Posted books will appear here." />
    </div>
  );
}
