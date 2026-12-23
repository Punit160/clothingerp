"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { useDbVersion } from "@/hooks/use-db";
import { queryItems } from "@/services/items";
import { readDb } from "@/services/memory";
import { listRecords } from "@/services/registers";

type Row = { id: string; name: string; kind: string; extra: string; amount: number; bucket: string };
type Kind = "reorder" | "hsn" | "margin" | "credit" | "mrp";

function stockOf(itemId: string) {
  return readDb().stock.filter((row) => row.itemId === itemId).reduce((sum, row) => sum + row.qty, 0);
}

export function FloorReportScreen({ kind }: { kind: Kind }) {
  const version = useDbVersion();
  const rows = useMemo(() => {
    void version;
    const db = readDb();
    if (kind === "reorder") {
      return queryItems().filter((item) => item.stock <= item.reorderLevel).map((item) => ({
        id: item.id, name: item.name, kind: item.sku, extra: item.line || item.category, amount: Math.max(0, item.reorderLevel - item.stock), bucket: item.stock <= 0 ? "Out" : "Low",
      }));
    }
    if (kind === "credit") {
      return db.parties.filter((party) => party.type !== "supplier").map((party) => ({
        id: party.id, name: party.name, kind: party.city, extra: party.creditLimit.toLocaleString("en-IN"), amount: party.balance, bucket: party.creditLimit > 0 && party.balance > party.creditLimit ? "Over limit" : "Within limit",
      }));
    }
    if (kind === "mrp") {
      const boms = listRecords("bom");
      return listRecords("plans").flatMap((plan) => plan.lines.flatMap((line) => {
        const need = Number(line.qty) || 0;
        const bom = boms.find((row) => {
          const style = row.values.style || "";
          return style === line.item || line.item.includes(style) || style.includes(line.item);
        });
        const parts = bom?.lines.length ? bom.lines : [{ id: line.id, item: line.item, qty: "1" }];
        return parts.map((part) => {
          const item = db.items.find((entry) => entry.name === part.item);
          const onHand = item ? stockOf(item.id) : 0;
          const required = need * (Number(part.qty) || 0);
          return { id: `${plan.id}-${line.id}-${part.id}`, name: part.item, kind: plan.number, extra: String(onHand), amount: Math.max(0, required - onHand), bucket: required > onHand ? "Shortage" : "Covered" };
        });
      }));
    }
    if (kind === "hsn") {
      const map = new Map<string, Row>();
      for (const doc of [...db.sales, ...db.purchases].filter((row) => row.status === "posted")) {
        for (const line of doc.lines) {
          const current = map.get(line.hsn) ?? { id: line.hsn, name: line.hsn, kind: line.name, extra: "0", amount: 0, bucket: "Posted" };
          current.amount += line.qty * line.rate;
          current.extra = String((Number(current.extra) || 0) + line.qty);
          map.set(line.hsn, current);
        }
      }
      return Array.from(map.values());
    }
    const map = new Map<string, Row>();
    for (const doc of db.sales.filter((row) => row.status === "posted")) {
      for (const line of doc.lines) {
        const item = db.items.find((entry) => entry.id === line.itemId);
        const cost = (item?.purchasePrice ?? 0) * line.qty;
        const sales = line.qty * line.rate * (1 - line.discountPct / 100);
        const current = map.get(line.itemId) ?? { id: line.itemId, name: line.name, kind: line.sku, extra: "0", amount: 0, bucket: "Margin" };
        current.amount += sales - cost;
        current.extra = String((Number(current.extra) || 0) + sales);
        map.set(line.itemId, current);
      }
    }
    return Array.from(map.values());
  }, [kind, version]);

  const columns = useMemo<ColumnDef<Row, unknown>[]>(() => [
    { accessorKey: "name", header: ({ column }) => <SortableHeader column={column} title={kind === "hsn" ? "HSN" : "Name"} />, meta: { label: "Name" } },
    { accessorKey: "kind", header: ({ column }) => <SortableHeader column={column} title={kind === "credit" ? "City" : "Ref"} />, meta: { label: "Ref" } },
    { accessorKey: "extra", header: ({ column }) => <SortableHeader column={column} title={kind === "mrp" ? "On hand" : kind === "credit" ? "Limit" : "Detail"} />, meta: { label: "Detail" } },
    { accessorKey: "bucket", header: ({ column }) => <SortableHeader column={column} title="Status" />, meta: { label: "Status" } },
    { accessorKey: "amount", header: ({ column }) => <SortableHeader column={column} title={kind === "margin" || kind === "credit" || kind === "hsn" ? "Amount" : "Qty"} />, cell: ({ row }) => kind === "margin" || kind === "credit" || kind === "hsn" ? <Money value={row.original.amount} /> : <span className="tabular-nums">{row.original.amount}</span>, meta: { label: "Amount", align: "right" } },
  ], [kind]);

  const title = kind === "reorder" ? "Reorder suggestion" : kind === "hsn" ? "HSN summary" : kind === "margin" ? "Item margin" : kind === "credit" ? "Credit control" : "MRP";
  const description = kind === "reorder" ? "Items at or below reorder level, with suggested purchase quantity" : kind === "hsn" ? "Taxable value by HSN on posted sales and purchase bills" : kind === "margin" ? "Posted sales value less purchase cost, item by item" : kind === "credit" ? "Customer outstanding against the credit limit on the party master" : "Material required by production orders, from the BOM, against warehouse stock";

  return (
    <div className="flex h-full flex-col">
      <PageHeader title={title} description={description} />
      <DataTable data={rows} columns={columns} getRowId={(row) => row.id} exportName={`${kind}-report`} emptyTitle="No rows" emptyDescription="Live books will appear here." />
    </div>
  );
}
