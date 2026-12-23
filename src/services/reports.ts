import { company } from "@/mocks/company";
import { splitLine } from "@/lib/gst";
import { todayISO } from "@/lib/format";
import { round2 } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { readDb } from "@/services/memory";
import type { DashboardData, GstBucket, Invoice, ItemRow } from "@/types";

export type PartyGroup = { id: string; name: string; count: number; taxable: number; tax: number; total: number };

export function partyReport(kind: "sales" | "purchase", month: string) {
  return fromServer<PartyGroup[]>(`/api/reports/${kind}${qs({ month })}`, undefined, () => {
    const docs = (kind === "purchase" ? readDb().purchases : readDb().sales).filter((doc) => doc.status === "posted" && doc.date.startsWith(month));
    const map = new Map<string, PartyGroup>();
    docs.forEach((doc) => {
      const current = map.get(doc.partyId) ?? { id: doc.partyId, name: doc.partyName, count: 0, taxable: 0, tax: 0, total: 0 };
      current.count += 1;
      current.taxable += doc.taxable;
      current.tax += doc.cgst + doc.sgst + doc.igst;
      current.total += doc.total;
      map.set(doc.partyId, current);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  });
}

function postedInMonth(docs: Invoice[], month: string) {
  return docs.filter((doc) => doc.status === "posted" && doc.date.startsWith(month));
}

function gstOf(docs: Invoice[]) {
  return round2(docs.reduce((sum, doc) => sum + doc.cgst + doc.sgst + doc.igst, 0));
}

export async function getDashboard(): Promise<DashboardData> {
  return fromServer("/api/reports/home", undefined, () => {
  const db = readDb();
  const today = todayISO();
  const month = today.slice(0, 7);
  const salesToday = db.sales.filter((doc) => doc.status === "posted" && doc.date === today);
  const salesMonth = postedInMonth(db.sales, month);
  const purchaseMonth = postedInMonth(db.purchases, month);
  const totals = new Map<string, number>();
  for (const row of db.stock) totals.set(row.itemId, (totals.get(row.itemId) ?? 0) + row.qty);
  const lowStock: ItemRow[] = db.items
    .map((item) => {
      const stock = totals.get(item.id) ?? 0;
      return { ...item, stock, stockValue: round2(stock * item.purchasePrice) };
    })
    .filter((item) => item.status === "active" && item.stock <= item.reorderLevel)
    .sort((a, b) => a.stock - b.stock);
  let receivables = 0;
  let payables = 0;
  for (const party of db.parties) {
    if (party.balance > 0) receivables += party.balance;
    if (party.balance < 0) payables += -party.balance;
  }
  return {
    salesToday: round2(salesToday.reduce((sum, doc) => sum + doc.total, 0)),
    salesTodayCount: salesToday.length,
    salesMonth: round2(salesMonth.reduce((sum, doc) => sum + doc.total, 0)),
    purchaseMonth: round2(purchaseMonth.reduce((sum, doc) => sum + doc.total, 0)),
    receivables: round2(receivables),
    payables: round2(payables),
    gstPayable: round2(gstOf(salesMonth) - gstOf(purchaseMonth)),
    recent: db.sales
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number))
      .slice(0, 7)
      .map((doc) => structuredClone(doc)),
    lowStock: lowStock.slice(0, 6).map((item) => structuredClone(item)),
  };
  });
}

export async function gstSummary(month: string) {
  return fromServer(`/api/reports/gst${qs({ month })}`, undefined, () => {
  const db = readDb();
  const buckets = new Map<string, GstBucket>();
  const seen = new Map<string, Set<string>>();
  const add = (direction: GstBucket["direction"], docs: Invoice[]) => {
    for (const doc of docs) {
      if (doc.status !== "posted" || !doc.date.startsWith(month)) continue;
      const intra = doc.stateCode === company.stateCode;
      for (const line of doc.lines) {
        const split = splitLine(line, intra);
        const id = `${direction}-${line.gstRate}`;
        const current = buckets.get(id) ?? {
          id,
          direction,
          rate: line.gstRate,
          taxable: 0,
          cgst: 0,
          sgst: 0,
          igst: 0,
          invoiceCount: 0,
        };
        current.taxable += split.taxable;
        current.cgst += split.cgst;
        current.sgst += split.sgst;
        current.igst += split.igst;
        const docsForRate = seen.get(id) ?? new Set<string>();
        docsForRate.add(doc.id);
        seen.set(id, docsForRate);
        current.invoiceCount = docsForRate.size;
        buckets.set(id, current);
      }
    }
  };
  add("Outward", db.sales);
  add("Inward", db.purchases);
  return Array.from(buckets.values())
    .map((row) => ({
      ...row,
      taxable: round2(row.taxable),
      cgst: round2(row.cgst),
      sgst: round2(row.sgst),
      igst: round2(row.igst),
    }))
    .sort((a, b) => a.direction.localeCompare(b.direction) || a.rate - b.rate);
  });
}
