import { assertCredit, assertOpenPeriod } from "@/lib/controls";
import { company } from "@/mocks/company";
import { fyShort } from "@/lib/format";
import { calcDocument } from "@/lib/gst";
import type { InvoiceValues } from "@/lib/schemas";
import { round2, round3, uid } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb, type Database } from "@/services/memory";
import type { DocKind, DocStatus, Invoice } from "@/types";

export type DocQuery = {
  search?: string;
  status?: DocStatus | "all";
  from?: string;
  to?: string;
  supply?: "all" | "intra" | "inter";
};

function collection(db: Database, kind: DocKind) {
  return kind === "sale" ? db.sales : db.purchases;
}

function nextNumber(db: Database, kind: DocKind) {
  const key = kind === "sale" ? "sale" : "purchase";
  db.seq[key] += 1;
  const prefix = kind === "sale" ? db.preferences.invoicePrefix || "SI" : "PB";
  return `${prefix}/${fyShort(company.fy)}/${String(db.seq[key]).padStart(5, "0")}`;
}

function stockRow(db: Database, itemId: string, warehouse: string) {
  let row = db.stock.find((entry) => entry.itemId === itemId && entry.warehouse === warehouse);
  if (!row) {
    row = { id: uid("stk"), itemId, warehouse, qty: 0 };
    db.stock.push(row);
  }
  return row;
}

function apply(db: Database, kind: DocKind, doc: Invoice, direction: 1 | -1) {
  if (doc.status !== "posted") return;
  const party = db.parties.find((row) => row.id === doc.partyId);
  if (party) {
    const delta = kind === "sale" ? doc.total : -doc.total;
    party.balance = round2(party.balance + direction * delta);
  }
  const stockSign = kind === "sale" ? -1 : 1;
  for (const line of doc.lines) {
    const row = stockRow(db, line.itemId, doc.warehouse);
    row.qty = round3(row.qty + direction * stockSign * line.qty);
  }
}

export function queryDocs(kind: DocKind, query: DocQuery = {}) {
  const search = query.search?.trim().toLowerCase();
  return collection(readDb(), kind)
    .filter((doc) => {
      if (query.status && query.status !== "all" && doc.status !== query.status) return false;
      if (query.from && doc.date < query.from) return false;
      if (query.to && doc.date > query.to) return false;
      const intra = doc.stateCode === company.stateCode;
      if (query.supply === "intra" && !intra) return false;
      if (query.supply === "inter" && intra) return false;
      if (!search) return true;
      return [doc.number, doc.partyName, doc.gstin, doc.placeOfSupply].join(" ").toLowerCase().includes(search);
    })
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number))
    .map((doc) => structuredClone(doc));
}

export async function listDocs(kind: DocKind, query: DocQuery = {}) {
  return fromServer(`/api/${kind === "sale" ? "sales" : "purchases"}${qs({ ...query })}`, undefined, () => queryDocs(kind, query));
}

export async function getDoc(kind: DocKind, id: string) {
  return fromServer(`/api/${kind === "sale" ? "sales" : "purchases"}/${id}`, undefined, () => {
    const doc = collection(readDb(), kind).find((row) => row.id === id);
    return doc ? structuredClone(doc) : null;
  });
}

export async function saveDoc(kind: DocKind, values: InvoiceValues, existingId?: string) {
  const base = kind === "sale" ? "/api/sales" : "/api/purchases";
  return fromServer(existingId ? `${base}/${existingId}` : base, { method: existingId ? "PUT" : "POST", body: JSON.stringify(values) }, () => commit((db) => {
    const party = db.parties.find((row) => row.id === values.partyId);
    if (!party) throw new Error("Select a party");
    assertOpenPeriod(values.date);
    const list = collection(db, kind);
    const prev = existingId ? list.find((doc) => doc.id === existingId) : undefined;
    if (existingId && !prev) throw new Error("Document not found");
    const lines = values.lines.map((line) => ({ ...line, id: line.id || uid("ln") }));
    const doc: Invoice = {
      id: prev?.id ?? uid(kind === "sale" ? "si" : "pb"),
      number: prev?.number ?? nextNumber(db, kind),
      date: values.date,
      partyId: party.id,
      partyName: party.name,
      gstin: party.gstin,
      placeOfSupply: values.placeOfSupply,
      stateCode: values.stateCode,
      warehouse: values.warehouse,
      status: values.status,
      notes: values.notes.trim(),
      lines,
      ...calcDocument(lines, company.stateCode, values.stateCode),
    };
    if (kind === "sale") assertCredit(db, party, doc, prev);
    if (prev) apply(db, kind, prev, -1);
    apply(db, kind, doc, 1);
    if (prev) list[list.indexOf(prev)] = doc;
    else list.unshift(doc);
    return structuredClone(doc);
  }));
}

export async function deleteDoc(kind: DocKind, id: string) {
  return fromServer(`/api/${kind === "sale" ? "sales" : "purchases"}/${id}`, { method: "DELETE" }, () => commit((db) => {
    const list = collection(db, kind);
    const index = list.findIndex((doc) => doc.id === id);
    if (index < 0) throw new Error("Document not found");
    assertOpenPeriod(list[index].date);
    apply(db, kind, list[index], -1);
    list.splice(index, 1);
    return { ok: true };
  }));
}

export function docPath(kind: DocKind, id?: string) {
  const base = kind === "sale" ? "/sales/invoices" : "/purchase/bills";
  return id ? `${base}/${id}` : base;
}
