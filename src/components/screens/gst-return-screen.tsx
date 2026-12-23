"use client";

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatDate, formatMonth, recentMonths, todayISO } from "@/lib/format";
import { lineValue } from "@/services/posting";
import { gstSummary } from "@/services/reports";
import { readDb } from "@/services/memory";
import type { GstBucket } from "@/types";

type Outward = { id: string; number: string; date: string; partyName: string; gstin: string; taxable: number; tax: number; total: number };

function outward(month: string): Outward[] {
  const db = readDb();
  const sales: Outward[] = db.sales.filter((doc) => doc.status === "posted" && doc.date.startsWith(month)).map((doc) => ({
    id: doc.id, number: doc.number, date: doc.date, partyName: doc.partyName, gstin: doc.gstin, taxable: doc.taxable, tax: doc.cgst + doc.sgst + doc.igst, total: doc.total,
  }));
  const notes: Outward[] = db.registers.filter((row) => row.module === "sales-returns" && row.status === "posted" && row.date.startsWith(month)).map((row) => {
    const gross = lineValue(row);
    return { id: row.id, number: row.number, date: row.date, partyName: row.values.party, gstin: row.values.gstin, taxable: -gross.taxable, tax: -gross.gst, total: -gross.total };
  });
  return [...sales, ...notes].sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
}

export function GstReturnScreen({ kind }: { kind: "gstr1" | "gstr3b" }) {
  const version = useDbVersion();
  const [month, setMonth] = useState(() => todayISO().slice(0, 7));
  const [buckets, setBuckets] = useState<GstBucket[]>([]);
  const [loading, setLoading] = useState(true);
  const invoices = useMemo(() => { void version; return outward(month); }, [month, version]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    gstSummary(month).then((data) => {
      if (!live) return;
      setBuckets(data);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [month, version]);

  const output = buckets.filter((row) => row.direction === "Outward").reduce((sum, row) => sum + row.cgst + row.sgst + row.igst, 0);
  const input = buckets.filter((row) => row.direction === "Inward").reduce((sum, row) => sum + row.cgst + row.sgst + row.igst, 0);
  const taxableOut = buckets.filter((row) => row.direction === "Outward").reduce((sum, row) => sum + row.taxable, 0);
  const taxableIn = buckets.filter((row) => row.direction === "Inward").reduce((sum, row) => sum + row.taxable, 0);

  const invoiceColumns = useMemo<ColumnDef<Outward, unknown>[]>(
    () => [
      { accessorKey: "number", header: ({ column }) => <SortableHeader column={column} title="Invoice" />, meta: { label: "Invoice" } },
      { accessorKey: "date", header: ({ column }) => <SortableHeader column={column} title="Date" />, cell: ({ row }) => formatDate(row.original.date), meta: { label: "Date" } },
      { accessorKey: "partyName", header: ({ column }) => <SortableHeader column={column} title="Party" />, meta: { label: "Party" } },
      { accessorKey: "gstin", header: ({ column }) => <SortableHeader column={column} title="GSTIN" />, cell: ({ row }) => row.original.gstin || "B2C", meta: { label: "GSTIN" } },
      { accessorKey: "taxable", header: ({ column }) => <SortableHeader column={column} title="Taxable" />, cell: ({ row }) => <Money value={row.original.taxable} />, meta: { label: "Taxable", align: "right" } },
      { accessorKey: "tax", header: ({ column }) => <SortableHeader column={column} title="Tax" />, cell: ({ row }) => <Money value={row.original.tax} />, meta: { label: "Tax", align: "right" } },
      { accessorKey: "total", header: ({ column }) => <SortableHeader column={column} title="Total" />, cell: ({ row }) => <Money value={row.original.total} />, meta: { label: "Total", align: "right" } },
    ],
    [],
  );

  const bucketColumns = useMemo<ColumnDef<GstBucket, unknown>[]>(
    () => [
      { accessorKey: "direction", header: ({ column }) => <SortableHeader column={column} title="Table" />, meta: { label: "Table" } },
      { accessorKey: "rate", header: ({ column }) => <SortableHeader column={column} title="Rate %" />, cell: ({ row }) => <span className="tabular-nums">{row.original.rate}</span>, meta: { label: "Rate", align: "right" } },
      { accessorKey: "taxable", header: ({ column }) => <SortableHeader column={column} title="Taxable" />, cell: ({ row }) => <Money value={row.original.taxable} />, meta: { label: "Taxable", align: "right" } },
      { accessorKey: "igst", header: ({ column }) => <SortableHeader column={column} title="IGST" />, cell: ({ row }) => <Money value={row.original.igst} />, meta: { label: "IGST", align: "right" } },
      { id: "cgstsgst", accessorFn: (row) => row.cgst + row.sgst, header: ({ column }) => <SortableHeader column={column} title="CGST+SGST" />, cell: ({ row }) => <Money value={row.original.cgst + row.original.sgst} />, meta: { label: "CGST+SGST", align: "right" } },
    ],
    [],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={kind === "gstr1" ? "GSTR-1" : "GSTR-3B"}
        description={`${formatMonth(month)} · outward supplies and input tax`}
        actions={
          <Select aria-label="Month" value={month} onChange={(event) => setMonth(event.target.value)} className="w-[var(--size-field)]">
            {recentMonths(8, todayISO()).map((item) => (
              <option key={item} value={item}>{formatMonth(item)}</option>
            ))}
          </Select>
        }
      />
      <div className="grid grid-cols-1 gap-5 px-6 pt-6 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Outward taxable</p>
          <p className="mt-3 text-right text-section font-semibold tabular-nums"><Money value={taxableOut} /></p>
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Output tax</p>
          <p className="mt-3 text-right text-section font-semibold tabular-nums"><Money value={output} /></p>
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">Inward taxable</p>
          <p className="mt-3 text-right text-section font-semibold tabular-nums"><Money value={taxableIn} /></p>
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
          <p className="text-label font-medium uppercase text-muted-foreground">{kind === "gstr3b" ? "Net payable" : "Invoices"}</p>
          <p className="mt-3 text-right text-section font-semibold tabular-nums">{kind === "gstr3b" ? <Money value={output - input} /> : invoices.length}</p>
        </article>
      </div>
      {kind === "gstr1" ? (
        <DataTable data={invoices} columns={invoiceColumns} getRowId={(row) => row.id} exportName="gstr-1" loading={loading} emptyTitle="No outward supplies" emptyDescription="Posted sales invoices for this month will appear here." />
      ) : (
        <DataTable data={buckets} columns={bucketColumns} getRowId={(row) => row.id} exportName="gstr-3b" loading={loading} emptyTitle="No tax for this month" emptyDescription="Posted sales and purchase bills fill the 3B tables." />
      )}
    </div>
  );
}
