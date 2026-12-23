import { z } from "zod";
import { GSTIN_RE, stateByCode } from "@/lib/states";

export const GST_RATES = [0, 5, 12, 18, 28] as const;
export const CATEGORIES = ["Apparel", "Toys", "Grocery", "Lifestyle"] as const;
export const TRADE_LINES = ["Clothing", "Toys"] as const;
export const TRADE_STREAMS = ["Trading", "Manufacturing"] as const;
export const UOMS = ["PCS", "KG", "LTR", "MTR", "SET", "BOX", "PAIR"] as const;
export const PARTY_TYPES = ["customer", "supplier", "both"] as const;

const money = (label: string) => z.number({ error: `Enter ${label}` }).min(0, `${label} cannot be negative`);

export const partySchema = z
  .object({
    name: z.string().trim().min(2, "Enter the party name"),
    type: z.enum(PARTY_TYPES, { error: "Select a party type" }),
    gstin: z.string().trim().toUpperCase(),
    phone: z.string().trim().min(8, "Enter a phone number"),
    email: z.string().trim().refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email"),
    address: z.string().trim().min(3, "Enter an address"),
    city: z.string().trim().min(2, "Enter a city"),
    state: z.string().min(1, "Select a state"),
    stateCode: z.string().length(2, "Select a state"),
    creditLimit: money("credit limit"),
    status: z.enum(["active", "inactive"]),
  })
  .refine((value) => value.gstin === "" || (GSTIN_RE.test(value.gstin) && stateByCode(value.gstin.slice(0, 2))), {
    path: ["gstin"],
    message: "Enter a valid 15-character GSTIN",
  });

export type PartyValues = z.infer<typeof partySchema>;

const barcode = z.string().trim().refine((value) => value === "" || /^\d{8,14}$/.test(value), "Barcode must be 8 to 14 digits");

export const itemSchema = z
  .object({
    code: z.string().trim().min(3, "Enter a code"),
    sku: z.string().trim().min(3, "Enter a code"),
    barcode,
    name: z.string().trim().min(2, "Enter the item name"),
    aliases: z.string().trim(),
    line: z.enum(TRADE_LINES, { error: "Select clothing or toys" }),
    stream: z.enum(TRADE_STREAMS, { error: "Select trading or manufacturing" }),
    piecesPerBox: z.number({ error: "Enter pieces in a box" }).min(1, "A box holds at least one piece"),
    category: z.enum(CATEGORIES, { error: "Select a category" }),
    brand: z.string().trim().min(2, "Enter a brand"),
    hsn: z.string().trim().regex(/^\d{4,8}$/, "HSN must be 4 to 8 digits"),
    gstRate: z.number({ error: "Select GST %" }).refine((value) => GST_RATES.includes(value as (typeof GST_RATES)[number]), "Select a GST rate"),
    uom: z.enum(UOMS, { error: "Select a UOM" }),
    mrp: money("MRP"),
    salePrice: money("selling price"),
    purchasePrice: money("purchase price"),
    reorderLevel: z.number({ error: "Enter reorder level" }).min(0, "Reorder level cannot be negative"),
    status: z.enum(["active", "inactive"]),
    openingQty: z.number({ error: "Enter opening stock" }).min(0, "Opening stock cannot be negative"),
    warehouse: z.string().min(1, "Select a warehouse"),
    priceLists: z.array(z.object({ id: z.string(), name: z.string().trim().min(1, "Enter the price list name"), price: money("price") })),
    sizes: z.array(z.string().trim().min(1)),
    colours: z.array(z.string().trim().min(1)),
    variants: z.array(
      z.object({
        id: z.string(),
        size: z.string().trim().min(1, "Enter a size"),
        colour: z.string().trim().min(1, "Enter a colour"),
        sku: z.string().trim().min(3, "Enter a SKU"),
        barcode,
      }),
    ),
    trackBatch: z.boolean(),
    trackExpiry: z.boolean(),
    images: z.array(z.object({ id: z.string(), name: z.string().trim().min(1, "Enter an image name") })),
  })
  .superRefine((value, ctx) => {
    if (value.mrp > 0 && value.salePrice > value.mrp) ctx.addIssue({ code: "custom", message: "Selling price cannot exceed MRP", path: ["salePrice"] });
    if (value.mrp > 0 && value.purchasePrice > value.mrp) ctx.addIssue({ code: "custom", message: "Purchase price cannot exceed MRP", path: ["purchasePrice"] });
    value.priceLists.forEach((row, index) => {
      if (value.mrp > 0 && row.price > value.mrp) ctx.addIssue({ code: "custom", message: "Price cannot exceed MRP", path: ["priceLists", index, "price"] });
    });
    const seen = new Set<string>();
    value.variants.forEach((variant, index) => {
      const key = variant.sku.toLowerCase();
      if (seen.has(key)) ctx.addIssue({ code: "custom", message: "SKU is repeated", path: ["variants", index, "sku"] });
      seen.add(key);
    });
    if (value.trackExpiry && !value.trackBatch) ctx.addIssue({ code: "custom", message: "Turn on batch tracking before expiry", path: ["trackExpiry"] });
  });

export type ItemValues = z.infer<typeof itemSchema>;

export const lineSchema = z.object({
  id: z.string(),
  itemId: z.string().min(1, "Select an item"),
  sku: z.string(),
  name: z.string(),
  hsn: z.string(),
  qty: z.number({ error: "Enter quantity" }).positive("Quantity must be greater than 0"),
  uom: z.string(),
  rate: money("rate"),
  discountPct: z.number({ error: "Enter discount" }).min(0, "Discount cannot be negative").max(100, "Discount cannot exceed 100"),
  gstRate: z.number({ error: "Enter GST %" }).min(0).max(100),
});

export const invoiceSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use DD/MM/YYYY"),
  partyId: z.string().min(1, "Select a party"),
  placeOfSupply: z.string().min(1, "Select place of supply"),
  stateCode: z.string().length(2, "Select place of supply"),
  warehouse: z.string().min(1, "Select a warehouse"),
  status: z.enum(["draft", "posted", "cancelled"]),
  notes: z.string(),
  lines: z.array(lineSchema).min(1, "Add at least one line"),
});

export type InvoiceValues = z.infer<typeof invoiceSchema>;

export const grnLineSchema = lineSchema.extend({
  barcode: z.string(),
  size: z.string(),
  bin: z.string().trim().min(1, "Select a bin"),
});

export const grnSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use DD/MM/YYYY"),
  supplierId: z.string().min(1, "Select a supplier"),
  stateCode: z.string().length(2, "Select a supplier"),
  poRef: z.string(),
  invoiceNo: z.string().trim().min(1, "Enter the supplier invoice number"),
  invoiceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use DD/MM/YYYY"),
  warehouse: z.string().min(1, "Select a warehouse"),
  status: z.enum(["draft", "posted", "cancelled"]),
  lines: z.array(grnLineSchema).min(1, "Add at least one line"),
});

export type GrnValues = z.infer<typeof grnSchema>;
