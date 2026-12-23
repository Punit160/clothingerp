import { company } from "@/mocks/company";
import { todayISO } from "@/lib/format";
import type { InvoiceValues, ItemValues, PartyValues } from "@/lib/schemas";
import { uid } from "@/lib/utils";
import type { Invoice, ItemRow, Party } from "@/types";

export function emptyLine(): InvoiceValues["lines"][number] {
  return { id: uid("ln"), itemId: "", sku: "", name: "", hsn: "", qty: 1, uom: "", rate: 0, discountPct: 0, gstRate: 0 };
}

export function blankInvoice(): InvoiceValues {
  return {
    date: todayISO(),
    partyId: "",
    placeOfSupply: company.state,
    stateCode: company.stateCode,
    warehouse: company.warehouses[0],
    status: "posted",
    notes: "",
    lines: [emptyLine()],
  };
}

export function invoiceToForm(doc: Invoice): InvoiceValues {
  return {
    date: doc.date,
    partyId: doc.partyId,
    placeOfSupply: doc.placeOfSupply,
    stateCode: doc.stateCode,
    warehouse: doc.warehouse,
    status: doc.status,
    notes: doc.notes,
    lines: doc.lines.map((line) => ({ ...line })),
  };
}

export function blankParty(): PartyValues {
  return {
    name: "",
    type: "customer",
    gstin: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: company.state,
    stateCode: company.stateCode,
    creditLimit: 0,
    status: "active",
  };
}

export function partyToForm(party: Party): PartyValues {
  return {
    name: party.name,
    type: party.type,
    gstin: party.gstin,
    phone: party.phone,
    email: party.email,
    address: party.address,
    city: party.city,
    state: party.state,
    stateCode: party.stateCode,
    creditLimit: party.creditLimit,
    status: party.status,
  };
}

export function blankItem(): ItemValues {
  return {
    code: "",
    sku: "",
    barcode: "",
    name: "",
    aliases: "",
    line: "Clothing",
    stream: "Trading",
    piecesPerBox: 1,
    category: "Apparel",
    brand: "",
    hsn: "",
    gstRate: 5,
    uom: "PCS",
    mrp: 0,
    salePrice: 0,
    purchasePrice: 0,
    reorderLevel: 0,
    status: "active",
    openingQty: 0,
    warehouse: company.warehouses[0],
    priceLists: [
      { id: "pl_retail", name: "Retail", price: 0 },
      { id: "pl_wholesale", name: "Wholesale", price: 0 },
    ],
    sizes: [],
    colours: [],
    variants: [],
    trackBatch: false,
    trackExpiry: false,
    images: [],
  };
}

export function itemToForm(item: ItemRow): ItemValues {
  return {
    code: item.code,
    sku: item.sku,
    barcode: item.barcode,
    name: item.name,
    aliases: item.aliases ?? "",
    line: item.line ?? (item.category === "Toys" ? "Toys" : "Clothing"),
    stream: item.stream ?? "Trading",
    piecesPerBox: item.piecesPerBox ?? 1,
    category: item.category,
    brand: item.brand,
    hsn: item.hsn,
    gstRate: item.gstRate,
    uom: item.uom as ItemValues["uom"],
    mrp: item.mrp,
    salePrice: item.salePrice,
    purchasePrice: item.purchasePrice,
    reorderLevel: item.reorderLevel,
    status: item.status,
    openingQty: 0,
    warehouse: company.warehouses[0],
    priceLists: item.priceLists.map((row) => ({ ...row })),
    sizes: [...item.sizes],
    colours: [...item.colours],
    variants: item.variants.map((row) => ({ ...row })),
    trackBatch: item.trackBatch,
    trackExpiry: item.trackExpiry,
    images: item.images.map((row) => ({ ...row })),
  };
}
