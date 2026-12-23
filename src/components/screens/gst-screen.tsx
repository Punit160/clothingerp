"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, SortableHeader } from "@/components/erp/data-table";
import { StatCard } from "@/components/erp/stat-card";
import { Money } from "@/components/erp/money";
import { PageHeader } from "@/components/erp/page-header";
import { Select } from "@/components/ui/select";
import { useDbVersion } from "@/hooks/use-db";
import { formatINR, formatMonth, recentMonths, todayISO } from "@/lib/format";
import { company } from "@/mocks/company";
import { gstSummary } from "@/services/reports";
import type { GstBucket } from "@/types";

export function GstScreen() {
  const version = useDbVersion();
  const [month, setMonth] = useState(() => todayISO().slice(0, 7));
  const [rows, setRows] = useState<GstBucket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    gstSummary(month).then((data) => {
      if (live) {
        setRows(data);
        setLoading(false);
      }
    });
    return () => {
      live = false;
    };
  }, [month, version]);

  const output = rows.filter((row) => row.direction === "Outward").reduce((sum, row) => sum + row.cgst + row.sgst + row.igst, 0);
  const input = rows.filter((row) => row.direction === "Inward").reduce((sum, row) => sum + row.cgst + row.sgst + row.igst, 0);
  const columns = useMemo<ColumnDef<GstBucket, unknown>[]>(
    () => [
      { accessorKey: "direction", header: ({ column }) => <SortableHeader column={column} title="Direction" />, meta: { label: "Direction" } },
      { accessorKey: "rate", header: ({ column }) => <SortableHeader column={column} title="GST %" />, cell: ({ row }) => `${row.original.rate}%`, meta: { label: "GST %", align: "right", exportValue: (row) => row.rate } },
      { accessorKey: "taxable", header: ({ column }) => <SortableHeader column={column} title="Taxable" />, cell: ({ row }) => <Money value={row.original.taxable} />, meta: { label: "Taxable", align: "right", exportValue: (row) => row.taxable.toFixed(2) } },
      { accessorKey: "cgst", header: ({ column }) => <SortableHeader column={column} title="CGST" />, cell: ({ row }) => <Money value={row.original.cgst} />, meta: { label: "CGST", align: "right", exportValue: (row) => row.cgst.toFixed(2) } },
      { accessorKey: "sgst", header: ({ column }) => <SortableHeader column={column} title="SGST" />, cell: ({ row }) => <Money value={row.original.sgst} />, meta: { label: "SGST", align: "right", exportValue: (row) => row.sgst.toFixed(2) } },
      { accessorKey: "igst", header: ({ column }) => <SortableHeader column={column} title="IGST" />, cell: ({ row }) => <Money value={row.original.igst} />, meta: { label: "IGST", align: "right", exportValue: (row) => row.igst.toFixed(2) } },
      { accessorKey: "invoiceCount", header: ({ column }) => <SortableHeader column={column} title="Docs" />, meta: { label: "Docs", align: "right" } },
    ],
    [],
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="GST" description={`${company.legalName} · ${company.gstin} · ${company.state}`} />
      <div className="grid grid-cols-1 gap-4 px-6 pt-6 md:grid-cols-3">
        <StatCard label="Output tax" value={formatINR(output)} hint="Posted sales" icon={ArrowUpRight} />
        <StatCard label="Input tax" value={formatINR(input)} hint="Posted purchases" icon={ArrowDownLeft} />
        <StatCard label="Net payable" value={formatINR(output - input)} hint={formatMonth(month)} icon={Scale} />
      </div>
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        exportName={`gst-${month}`}
        filterKey={month}
        loading={loading}
        toolbar={
          <Select aria-label="Month" value={month} onChange={(event) => setMonth(event.target.value)} className="w-[var(--size-date)]">
            {recentMonths(6).map((value) => (
              <option key={value} value={value}>{formatMonth(value)}</option>
            ))}
          </Select>
        }
      />
    </div>
  );
}
