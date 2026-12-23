import { assertOpenPeriod } from "@/lib/controls";
import { company } from "@/mocks/company";
import { fyShort } from "@/lib/format";
import { grnFigures } from "@/lib/grn";
import type { GrnValues } from "@/lib/schemas";
import { round3, uid } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { DocStatus, Grn } from "@/types";

export type GrnQuery = {
  search?: string;
  status?: DocStatus | "all";
  from?: string;
  to?: string;
};

function nextNumber(serial: number) {
  return `GRN/${fyShort(company.fy)}/${String(serial).padStart(5, "0")}`;
}

function stockRow(itemId: string, warehouse: string, db: ReturnType<typeof readDb>) {
  let row = db.stock.find((entry) => entry.itemId === itemId && entry.warehouse === warehouse);
  if (!row) {
    row = { id: uid("stk"), itemId, warehouse, qty: 0 };
    db.stock.push(row);
  }
  return row;
}

function receive(db: ReturnType<typeof readDb>, doc: Grn, direction: 1 | -1) {
  if (doc.status !== "posted") return;
  for (const line of doc.lines) {
    const row = stockRow(line.itemId, doc.warehouse, db);
    row.qty = round3(row.qty + direction * line.qty);
  }
}

export async function listGrns(query: GrnQuery = {}) {
  return fromServer(`/api/grn${qs({ ...query })}`, undefined, () => {
  const search = query.search?.trim().toLowerCase();
  return readDb()
    .grns.filter((doc) => {
      if (query.status && query.status !== "all" && doc.status !== query.status) return false;
      if (query.from && doc.date < query.from) return false;
      if (query.to && doc.date > query.to) return false;
      if (!search) return true;
      return [doc.number, doc.supplierName, doc.gstin, doc.invoiceNo, doc.poRef, doc.warehouse].join(" ").toLowerCase().includes(search);
    })
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number))
    .map((doc) => structuredClone(doc));
  });
}

export async function getGrn(id: string) {
  return fromServer(`/api/grn/${id}`, undefined, () => {
    const doc = readDb().grns.find((row) => row.id === id);
    return doc ? structuredClone(doc) : null;
  });
}

export async function saveGrn(values: GrnValues, existingId?: string) {
  return fromServer(existingId ? `/api/grn/${existingId}` : "/api/grn", { method: existingId ? "PUT" : "POST", body: JSON.stringify(values) }, () => commit((db) => {
    const party = db.parties.find((row) => row.id === values.supplierId);
    if (!party) throw new Error("Select a supplier");
    assertOpenPeriod(values.date);
    const prev = existingId ? db.grns.find((doc) => doc.id === existingId) : undefined;
    if (existingId && !prev) throw new Error("Goods receipt not found");
    const lines = values.lines.map((line) => ({ ...line, id: line.id || uid("ln") }));
    const doc: Grn = {
      id: prev?.id ?? uid("grn"),
      number: prev?.number ?? nextNumber(++db.seq.grn),
      date: values.date,
      supplierId: party.id,
      supplierName: party.name,
      gstin: party.gstin,
      placeOfSupply: party.state,
      stateCode: party.stateCode,
      poRef: values.poRef.trim(),
      invoiceNo: values.invoiceNo.trim(),
      invoiceDate: values.invoiceDate,
      warehouse: values.warehouse,
      status: values.status,
      lines,
      ...grnFigures(lines, company.stateCode, party.stateCode),
    };
    if (prev) receive(db, prev, -1);
    receive(db, doc, 1);
    if (prev) db.grns[db.grns.indexOf(prev)] = doc;
    else db.grns.unshift(doc);
    return structuredClone(doc);
  }));
}

export async function deleteGrn(id: string) {
  return fromServer(`/api/grn/${id}`, { method: "DELETE" }, () => commit((db) => {
    const index = db.grns.findIndex((doc) => doc.id === id);
    if (index < 0) throw new Error("Goods receipt not found");
    assertOpenPeriod(db.grns[index].date);
    receive(db, db.grns[index], -1);
    db.grns.splice(index, 1);
    return { ok: true };
  }));
}
