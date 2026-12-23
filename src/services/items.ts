import { parseCsv } from "@/lib/csv";
import { company } from "@/mocks/company";
import { itemSchema, type ItemValues } from "@/lib/schemas";
import { buildVariants } from "@/lib/variants";
import { messageOf, round2, uid } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { Category, Item, ItemRow, RecordStatus } from "@/types";

export type ItemQuery = {
  search?: string;
  category?: Category | "all";
  brand?: string;
  gstRate?: number | "all";
  status?: RecordStatus | "all";
  lowOnly?: boolean;
};

function stockOf(itemId: string) {
  return readDb()
    .stock.filter((row) => row.itemId === itemId)
    .reduce((sum, row) => sum + row.qty, 0);
}

function toRow(item: Item): ItemRow {
  const stock = stockOf(item.id);
  return { ...item, stock, stockValue: round2(stock * item.purchasePrice) };
}

export function queryItems(query: ItemQuery = {}) {
  const search = query.search?.trim().toLowerCase();
  return readDb()
    .items.map(toRow)
    .filter((item) => {
      if (query.category && query.category !== "all" && item.category !== query.category) return false;
      if (query.brand && query.brand !== "all" && item.brand !== query.brand) return false;
      if (query.gstRate && query.gstRate !== "all" && item.gstRate !== query.gstRate) return false;
      if (query.status && query.status !== "all" && item.status !== query.status) return false;
      if (query.lowOnly && item.stock > item.reorderLevel) return false;
      if (!search) return true;
      return [item.code, item.name, item.aliases, item.sku, item.barcode, item.brand, item.hsn, item.line, item.stream].join(" ").toLowerCase().includes(search);
    })
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => structuredClone(item));
}

export function queryBrands() {
  return Array.from(new Set(readDb().items.map((item) => item.brand))).sort((a, b) => a.localeCompare(b));
}

export async function listItems(query: ItemQuery = {}) {
  return fromServer(`/api/items${qs({ ...query })}`, undefined, () => queryItems(query));
}

export async function getItem(id: string) {
  return fromServer(`/api/items/${id}`, undefined, () => {
    const item = readDb().items.find((row) => row.id === id);
    return item ? structuredClone(toRow(item)) : null;
  });
}

export async function saveItem(values: ItemValues, id?: string) {
  return fromServer(id ? `/api/items/${id}` : "/api/items", { method: id ? "PUT" : "POST", body: JSON.stringify(values) }, () => commit((db) => {
    const code = values.code.trim().toUpperCase();
    const sku = code;
    if (db.items.some((item) => (item.code.toLowerCase() === code.toLowerCase() || item.sku.toLowerCase() === sku.toLowerCase()) && item.id !== id)) {
      throw new Error("Code already exists");
    }
    const stored: Omit<Item, "id"> = {
      code,
      sku,
      barcode: values.barcode,
      name: values.name,
      aliases: values.aliases,
      line: values.line,
      stream: values.stream,
      piecesPerBox: values.piecesPerBox,
      category: values.category,
      brand: values.brand,
      hsn: values.hsn,
      gstRate: values.gstRate,
      uom: values.uom,
      mrp: values.mrp,
      salePrice: values.salePrice,
      purchasePrice: values.purchasePrice,
      reorderLevel: values.reorderLevel,
      status: values.status,
      priceLists: values.priceLists,
      sizes: values.sizes,
      colours: values.colours,
      variants: values.variants,
      trackBatch: values.trackBatch,
      trackExpiry: values.trackExpiry,
      images: values.images,
    };
    if (id) {
      const index = db.items.findIndex((item) => item.id === id);
      if (index < 0) throw new Error("Item not found");
      const next = { ...stored, id };
      db.items[index] = next;
      return structuredClone(next);
    }
    const created = { ...stored, id: uid("itm") };
    db.items.unshift(created);
    db.stock.push({
      id: uid("stk"),
      itemId: created.id,
      warehouse: values.warehouse || company.warehouses[0],
      qty: values.openingQty,
    });
    return structuredClone(created);
  }));
}

export async function listBrands() {
  return fromServer("/api/items/brands", undefined, () => queryBrands());
}

export async function setItemsStatus(ids: string[], status: RecordStatus) {
  return fromServer("/api/items/status", { method: "POST", body: JSON.stringify({ ids, status }) }, () => commit((db) => {
    db.items.forEach((item) => {
      if (ids.includes(item.id)) item.status = status;
    });
    return { ok: true };
  }));
}

export async function deleteItems(ids: string[]) {
  return fromServer("/api/items/delete", { method: "POST", body: JSON.stringify({ ids }) }, () => commit((db) => {
    const blocked = ids
      .filter((id) => db.sales.concat(db.purchases).some((doc) => doc.lines.some((line) => line.itemId === id)))
      .map((id) => db.items.find((item) => item.id === id)?.name ?? id);
    if (blocked.length) throw new Error(`Used on documents: ${blocked.join(", ")}`);
    db.items = db.items.filter((item) => !ids.includes(item.id));
    db.stock = db.stock.filter((row) => !ids.includes(row.itemId));
    return { ok: true };
  }));
}

function csvCell(header: string[], row: string[], name: string) {
  const index = header.indexOf(name);
  return index < 0 ? "" : (row[index] ?? "").trim();
}

export async function importItems(text: string) {
  if (typeof window !== "undefined") return fromServer("/api/items/import", { method: "POST", body: JSON.stringify({ text }) }, () => ({ count: 0, errors: [] as string[] }));
  const table = parseCsv(text);
  if (table.length < 2) throw new Error("The CSV needs a header and one item.");
  const header = table[0].map((value) => value.trim().toLowerCase());
  const errors: string[] = [];
  let count = 0;
  const body = table.slice(1);
  for (let index = 0; index < body.length; index += 1) {
    const row = body[index];
    const code = csvCell(header, row, "code").toUpperCase();
    const name = csvCell(header, row, "name");
    const mrp = Number(csvCell(header, row, "mrp") || 0);
    const sale = Number(csvCell(header, row, "selling") || csvCell(header, row, "sale") || Math.round(mrp * 0.7));
    const purchase = Number(csvCell(header, row, "purchase") || Math.round(mrp * 0.4));
    const sizes = csvCell(header, row, "sizes").split(/[|,]/).map((value) => value.trim()).filter(Boolean);
    const colours = csvCell(header, row, "colours").split(/[|,]/).map((value) => value.trim()).filter(Boolean);
    const parsed = itemSchema.safeParse({
      code,
      sku: code,
      barcode: "",
      name,
      aliases: csvCell(header, row, "aliases"),
      line: csvCell(header, row, "line") === "Toys" ? "Toys" : "Clothing",
      stream: csvCell(header, row, "stream") === "Manufacturing" ? "Manufacturing" : "Trading",
      piecesPerBox: Math.max(1, Number(csvCell(header, row, "pieces") || 1) || 1),
      category: csvCell(header, row, "category") || "Apparel",
      brand: csvCell(header, row, "brand"),
      hsn: csvCell(header, row, "hsn"),
      gstRate: Number(csvCell(header, row, "gst") || 5),
      uom: csvCell(header, row, "uom") || "PCS",
      mrp,
      salePrice: sale,
      purchasePrice: purchase,
      reorderLevel: Number(csvCell(header, row, "reorder") || 0),
      status: csvCell(header, row, "status") === "inactive" ? "inactive" : "active",
      openingQty: Number(csvCell(header, row, "stock") || 0),
      warehouse: company.warehouses[0],
      priceLists: [
        { id: uid("pl"), name: "Retail", price: sale },
        { id: uid("pl"), name: "Wholesale", price: Math.round(sale * 0.92) },
      ],
      sizes,
      colours,
      variants: buildVariants(code || "ITEM", sizes, colours),
      trackBatch: false,
      trackExpiry: false,
      images: [],
    });
    if (!parsed.success) {
      errors.push(`Row ${index + 2}: ${parsed.error.issues[0]?.message ?? "Invalid item"}`);
      continue;
    }
    try {
      await saveItem(parsed.data);
      count += 1;
    } catch (error) {
      errors.push(`Row ${index + 2} (${name || code}): ${messageOf(error)}`);
    }
  }
  return { count, errors };
}

export async function deleteItem(id: string) {
  return fromServer(`/api/items/${id}`, { method: "DELETE" }, () => commit((db) => {
    const used = db.sales.concat(db.purchases).some((doc) => doc.lines.some((line) => line.itemId === id));
    if (used) throw new Error("This item is used on sales or purchase documents.");
    const index = db.items.findIndex((item) => item.id === id);
    if (index < 0) throw new Error("Item not found");
    db.items.splice(index, 1);
    db.stock = db.stock.filter((row) => row.itemId !== id);
    return { ok: true };
  }));
}
