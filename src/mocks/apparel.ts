import { APPAREL_MODULES } from "@/lib/apparel-modules";
import { APPAREL_OPS } from "@/lib/apparel-ops";
import { HOUSE_MODULES } from "@/lib/house-modules";
import { EXTRA_MODULES } from "@/lib/extra-modules";
import { FLOOR_MODULES } from "@/lib/floor-modules";
import { FLOOR_SEEDS } from "@/mocks/floor-seeds";
import { suggestBin } from "@/lib/bins";
import { completeItem } from "@/lib/variants";
import type { Item } from "@/types";
import type { ModuleDef, RegisterLine, RegisterRecord } from "@/types/registers";

type Spec = [string, string, string, number, number, string, string];

const tops = "S,M,L,XL";
const bottoms = "30,32,34,36";
const kids = "6Y,8Y,10Y,12Y";
const free = "Free";

const specs: Spec[] = [
  ["Mandarin Shirt", "Northloom", "620520", 5, 1599, tops, "White,Sky,Olive"],
  ["Chambray Shirt", "Yard & Co", "620520", 5, 1799, tops, "Blue,White"],
  ["Flannel Shirt", "Northloom", "620520", 5, 1899, tops, "Red,Navy,Grey"],
  ["Camp Collar Shirt", "Shoreline", "620520", 5, 1699, tops, "Sand,Black"],
  ["Poplin Shirt", "Atelier 27", "620520", 5, 1499, tops, "White,Pink"],
  ["Denim Shirt", "Indigo Mill", "620520", 12, 2199, tops, "Indigo,Black"],
  ["Cuban Shirt", "Shoreline", "620520", 5, 1999, tops, "Print,Navy"],
  ["Formal Trouser", "Metro Weave", "620342", 12, 1899, bottoms, "Black,Charcoal,Navy"],
  ["Pleated Trouser", "Atelier 27", "620342", 12, 2299, bottoms, "Beige,Black"],
  ["Chino", "Yard & Co", "620342", 12, 1799, bottoms, "Khaki,Navy,Olive"],
  ["Cargo Pant", "Kalbadevi Knit", "620342", 12, 1999, bottoms, "Olive,Black"],
  ["Jogger", "Kalbadevi Knit", "610342", 5, 1499, bottoms, "Grey,Black,Navy"],
  ["Slim Jean", "Indigo Mill", "620342", 12, 2199, bottoms, "Indigo,Black"],
  ["Wide Jean", "Indigo Mill", "620342", 12, 2499, bottoms, "Indigo,Ecru"],
  ["Shirt Dress", "Ganga Loom", "620444", 5, 2299, "XS,S,M,L", "Ivory,Black,Red"],
  ["Midi Dress", "Atelier 27", "620444", 12, 2799, "XS,S,M,L", "Black,Floral,Navy"],
  ["Kurta Set", "Ganga Loom", "620442", 5, 2499, "S,M,L,XL", "Ivory,Maroon,Green"],
  ["Straight Kurta", "Northloom", "620442", 5, 1699, "S,M,L,XL", "White,Yellow,Blue"],
  ["Anarkali", "Ganga Loom", "620444", 5, 3299, "S,M,L,XL", "Red,Green,Gold"],
  ["Palazzo Set", "Ganga Loom", "620442", 5, 2199, "S,M,L,XL", "Pink,Black,Teal"],
  ["Cotton Saree", "Ganga Loom", "500720", 5, 1899, free, "Red,Green,Yellow"],
  ["Linen Saree", "Ganga Loom", "500720", 5, 2799, free, "Natural,Black,Rust"],
  ["Silk Blend Saree", "Ganga Loom", "500720", 5, 4499, free, "Maroon,Gold,Navy"],
  ["Dupatta Set", "Northloom", "621420", 5, 1299, free, "Ivory,Pink,Blue"],
  ["Polo Pique", "Kalbadevi Knit", "610910", 5, 999, tops, "Navy,White,Red"],
  ["Henley", "Kalbadevi Knit", "610910", 5, 899, tops, "Grey,Black,Olive"],
  ["Crew Tee", "Kalbadevi Knit", "610910", 5, 699, tops, "Black,White,Navy,Grey"],
  ["V-Neck Tee", "Shoreline", "610910", 5, 749, tops, "White,Sky,Black"],
  ["Oversized Tee", "Shoreline", "610910", 5, 999, tops, "Ecru,Black,Sage"],
  ["Hoodie", "Kalbadevi Knit", "611020", 5, 1999, tops, "Black,Grey,Navy"],
  ["Zip Jacket", "Metro Weave", "620332", 12, 2999, tops, "Black,Navy,Olive"],
  ["Bomber", "Metro Weave", "620332", 12, 3499, tops, "Black,Olive"],
  ["Blazer", "Atelier 27", "620332", 12, 4999, "36,38,40,42", "Navy,Black,Grey"],
  ["Nehru Jacket", "Ganga Loom", "620332", 12, 3999, "S,M,L,XL", "Black,Ivory,Maroon"],
  ["Cotton Shorts", "Shoreline", "620342", 5, 999, "30,32,34,36", "Khaki,Navy,White"],
  ["Bermuda", "Yard & Co", "620342", 5, 1199, "30,32,34,36", "Beige,Olive"],
  ["A-Line Skirt", "Atelier 27", "620452", 5, 1499, "XS,S,M,L", "Black,Tan,Red"],
  ["Legging", "Kalbadevi Knit", "610463", 5, 799, "S,M,L,XL", "Black,Navy,Grey"],
  ["Kids Frock", "Northloom", "620452", 5, 899, kids, "Pink,Yellow,Blue"],
  ["Kids Shorts Set", "Northloom", "620342", 5, 799, kids, "Navy,Red,White"],
  ["School Shirt", "Metro Weave", "620520", 5, 649, kids, "White,Sky"],
  ["Night Suit", "Northloom", "620822", 5, 1199, "S,M,L,XL", "Blue,Pink,Grey"],
  ["Shrug", "Ganga Loom", "620432", 5, 999, "S,M,L", "Black,Ivory,Rust"],
  ["Cardigan", "Kalbadevi Knit", "611011", 5, 1799, "S,M,L,XL", "Camel,Grey,Black"],
];

export const extraApparel: Item[] = specs.map((spec, index) => {
  const [name, brand, hsn, gstRate, mrp, sizes, colours] = spec;
  const serial = index + 1;
  const salePrice = Math.round(mrp * 0.68);
  const purchasePrice = Math.round(mrp * 0.4);
  const id = `itm_app_${String(serial).padStart(2, "0")}`;
  const code = `APP-${String(1000 + serial)}`;
  return completeItem({
    id,
    sku: code,
    barcode: `8901555${String(serial).padStart(6, "0")}`,
    name,
    category: "Apparel",
    brand,
    hsn,
    gstRate,
    uom: "PCS",
    mrp,
    salePrice,
    purchasePrice,
    reorderLevel: 8 + (index % 12),
    status: index % 15 === 0 ? "inactive" : "active",
    sizes: sizes.split(","),
    colours: colours.split(","),
    trackBatch: index % 4 === 0,
    trackExpiry: index % 8 === 0,
    images: index % 6 === 0 ? [{ id: `${id}_img`, name: `${code.toLowerCase()}.jpg` }] : [],
  });
});

const named: Record<string, [string, string]> = {
  code: ["MEN-REG", "WOM-REL"],
  name: ["Men regular", "Women relaxed"],
  sizes: ["S, M, L, XL", "28, 30, 32, 34"],
  ratio: ["1:2:2:1", "1:1:2:1"],
  pack: ["PACK-4", "PACK-6"],
  pantone: ["15-4020 Sky", "11-0601 Ivory"],
  composition: ["100% cotton, 120 GSM", "60/40 cotton-polyester"],
  stitch: ["Lockstitch 301", "Overlock 504"],
  season: ["SS 2027", "AW 2026"],
  so: ["SO/26-27/00018", "SO/26-27/00022"],
  marker: ["MK-104", "MK-118"],
  vehicle: ["MH01 AB 4412", "MH04 CD 2208"],
  eway: ["271234567890", "271234567891"],
  challan: ["DC/26-27/00001", "DC/26-27/00002"],
  invoice: ["SI/26-27/00014", "SI/26-27/00021"],
  transporter: ["VRL Logistics", "Gati"],
  lr: ["LR-88421", "LR-88490"],
  narration: ["CMT accrual for Line 1", "Trim stock transferred to cutting"],
  debit: ["Job work charges", "Purchases"],
  credit: ["Sundry Creditors", "HDFC Current · 50200044121"],
  period: ["Q2 2026-27", "Oct 2026"],
  listing: ["APP-SHT-0042-SKY-M", "APP-SAR-0301"],
  awb: ["AWB772190", "AWB772244"],
  courier: ["Delhivery", "Blue Dart"],
  operator: ["27AABCU9603R1ZM", "27AADCM5146R1ZX"],
  irn: ["a1b2c3d4e5f64789a1b2c3d4e5f64789a1b2c3d4e5f64789a1b2c3d4e5f601", "b2c3d4e5f64789a1b2c3d4e5f64789a1b2c3d4e5f64789a1b2c3d4e5f64702"],
  ackNo: ["112610001234567", "112610001234890"],
  phone: ["9820091001", "9820091002"],
  owner: ["Imran Shaikh", "Neha Kulkarni"],
  interest: ["Oxford shirts", "Banarasi sarees"],
  agent: ["R. Mehta", "S. Kulkarni"],
  prefix: ["SI/26-27/", "PO/26-27/"],
  approver: ["Asha More", "Punit Sukhija"],
  roll: ["LOT-F-221", "LOT-F-228"],
};

const byModule: Record<string, Record<string, [string, string]>> = {
  colours: { code: ["SKY", "IVY"], name: ["Sky", "Ivory"] },
  "size-sets": { code: ["MEN-REG", "WOM-REL"], name: ["Men regular", "Women relaxed"] },
  seasons: { code: ["SS27", "AW26"], name: ["Summer 2027", "Autumn 2026"] },
  hsn: { code: ["620520", "500720"], name: ["Men's cotton shirts", "Cotton sarees"] },
  materials: { code: ["FAB-COT-120", "TRM-BTN-18"], name: ["Cotton shirting 120 GSM", "Shirt button 18L"] },
  leads: { name: ["Jaipur Bazaar", "Ahmedabad Apparel"], city: ["Jaipur", "Ahmedabad"] },
  "price-lists": { code: ["WS-27", "RT-27"], name: ["Wholesale SS 2027", "Retail SS 2027"] },
  promotions: { code: ["FEST10", "STAFF20"], name: ["Festive 10%", "Staff 20%"] },
  franchise: { code: ["FR-JPR", "FR-AMD"], name: ["Jaipur Bazaar", "Ahmedabad Apparel"] },
  channels: { code: ["MYN", "AMZ"] },
  numbering: { code: ["Tax invoice", "Purchase order"] },
  approvals: { code: ["Purchase order", "Job work order"] },
  defects: { code: ["MAT-DMG", "SPC-WRG"], name: ["Damage", "Wrong spec"], category: ["Material", "Spec"] },
  plans: { product: ["Oxford Shirt", "Building blocks"], family: ["Clothing", "Toys"], qty: ["480", "240"], orderRef: ["SO/26-27/00018", "Stock"], centre: ["Centre A", "Centre B"] },
  operations: { code: ["OP-10", "OP-20"], name: ["Assemble", "Pack"], sequence: ["10", "20"], minutes: ["12", "4"], centre: ["Centre A", "Centre B"], family: ["Clothing", "Toys"] },
  issues: { product: ["Oxford Shirt", "Plush bear"], material: ["Cotton shirting 120 GSM", "Plush toy body"], qty: ["120", "40"], uom: ["MTR", "KG"], centre: ["Centre A", "Centre B"] },
  cutting: { product: ["Oxford Shirt", "Building blocks"], process: ["Make", "Assemble"], centre: ["Centre A", "Centre B"], planned: ["480", "240"], done: ["240", "180"] },
  bundles: { product: ["Oxford Shirt", "Plush bear"], batch: ["LOT-221", "LOT-228"], qty: ["24", "12"], uom: ["PCS", "BOX"], process: ["Make", "Pack"] },
  sewing: { product: ["Oxford Shirt", "Building blocks"], process: ["Assemble", "Pack"], centre: ["Centre A", "Centre B"], output: ["240", "180"], rejected: ["6", "4"] },
  finishing: { product: ["Oxford Shirt", "Plush bear"], pack: ["Piece", "Box"], packed: ["220", "160"], rejected: ["8", "12"] },
  rework: { product: ["Oxford Shirt", "Building blocks"], reason: ["Wrong spec", "Damage"], qty: ["8", "6"], centre: ["Centre A", "Centre B"] },
  wip: { product: ["Oxford Shirt", "Building blocks"], process: ["Make", "Pack"], opening: ["80", "40"], received: ["120", "90"], out: ["90", "70"], balance: ["110", "60"] },
  "fg-receipts": { product: ["Oxford Shirt", "Plush bear"] },
  "job-orders": { product: ["Oxford Shirt", "Building blocks"], process: ["Assemble", "Pack"] },
  inspections: { product: ["Oxford Shirt", "Plush bear"], lot: ["LOT-221", "LOT-228"], kind: ["In-process", "Final"] },
  "gate-entries": { party: ["Surat Textile Hub", "PlayTown Distributors"], vehicle: ["MH01 AB 2218", "GJ05 CD 9044"], material: ["Cotton shirting 120 GSM", "Plush toy body"], line: ["Clothing", "Toys"], stream: ["Manufacturing", "Trading"], boxes: ["24", "40"], pieces: ["12", "8"], bin: ["B-04-FAB", "A-02-TOY"] },
  "material-purchases": { party: ["Lohar Mills", "BoxCraft Packaging"], material: ["Cotton shirting 120 GSM", "Toy carton 12-piece"], line: ["Clothing", "Toys"], boxes: ["20", "50"], pieces: ["480", "600"], rate: ["86", "18"], bin: ["B-04-FAB", "C-01-BOX"] },
  bins: { code: ["A-01-CLO", "A-02-TOY"], aisle: ["A", "A"], rack: ["01", "02"], kind: ["Clothing", "Toys"], boxes: ["80", "120"] },
  "bin-stock": { bin: ["A-01-CLO", "A-02-TOY"], item: ["Oxford Shirt · Sky", "Plush bear"], line: ["Clothing", "Toys"], stream: ["Trading", "Trading"], boxes: ["6", "12"], pieces: ["4", "3"] },
  brands: { code: ["CLTH", "TOY"], name: ["Clothin", "PlayNest"], line: ["Clothing", "Toys"], origin: ["Mumbai", "China"] },
  uom: { code: ["PCS", "MTR"], name: ["Pieces", "Metres"], kind: ["Count", "Length"], decimals: ["0", "2"] },
  transporters: { code: ["VRL", "GATI"], name: ["VRL Logistics", "Gati"], gstin: ["29AABCV1234A1Z5", "36AABCG5678B1Z2"], phone: ["9820011001", "9820011002"], city: ["Mumbai", "Hyderabad"] },
  agents: { code: ["RM", "SK"], name: ["R. Mehta", "S. Kulkarni"], city: ["Mumbai", "Pune"], phone: ["9820092001", "9820092002"], rate: ["2", "1.5"] },
  "pay-terms": { code: ["NET30", "ADV50"], name: ["30 days", "50% advance"], days: ["30", "0"], advance: ["0", "50"] },
  banks: { code: ["HDFC", "CASH"], name: ["HDFC Kalbadevi", "Cash book"], bank: ["HDFC Bank", "Cash"], accountNo: ["50200044121098", "CASH"], ifsc: ["HDFC0000123", "—"], branch: ["Kalbadevi", "HO"] },
  "cost-centres": { code: ["RTL", "FAC"], name: ["Retail", "Factory"], kind: ["Retail", "Factory"], incharge: ["Neha Kulkarni", "Ramesh Jadhav"] },
  audit: { user: ["Punit Sukhija", "Asha More"], document: ["SI/26-27/00041", "PO/26-27/00018"], action: ["Posted", "Updated"], notes: ["Invoice posted to books", "Purchase order quantity revised"] },
  contra: { from: ["HDFC Current · 50200044121", "Cash book"], to: ["Cash book", "HDFC Current · 50200044121"], reference: ["CHQ-4412", "CASH-DEP"] },
  "landed-cost": { party: ["Surat Textile Hub", "Lohar Mills"], bill: ["PB/26-27/00021", "PB/26-27/00018"], freight: ["4200", "1800"], duty: ["8600", "0"], handling: ["950", "420"] },
  "sales-challans": { so: ["SO/26-27/00018", "SO/26-27/00022"], transporter: ["VRL Logistics", "Gati"], vehicle: ["MH01 AB 4412", "MH04 CD 2208"], eway: ["271234567890", "271234567891"] },
  expenses: { party: ["VRL Logistics", "MSEB"], amount: ["8400", "12600"], gst: ["18", "18"] },
  "bank-reco": { books: ["1864500", "942200"], statement: ["1842100", "942200"], uncleared: ["22400", "0"] },
  gstr9: { period: ["2025-26", "2026-27"], outward: ["4820000", "3180000"], inward: ["3610000", "2440000"], itc: ["180500", "122000"], tax: ["60500", "41000"] },
  "pick-lists": { ref: ["SO/26-27/00018", "TR/26-27/00004"], picker: ["Imran Shaikh", "Neha Kulkarni"] },
  "cycle-counts": { counter: ["Imran Shaikh", "Neha Kulkarni"] },
  "itc-register": { taxable: ["86400", "41200"], gst: ["4320", "2060"] },
  ncr: { lot: ["LOT-221", "LOT-228"] },
  capa: { ncr: ["NCR/26-27/00001", "NCR/26-27/00002"], cause: ["Shade variation on incoming lot", "Carton crush in transit"], action: ["Hold lot and reinspect", "Change packing spec"] },
  complaints: { notes: ["Shade mismatch on Oxford shirts", "Two cartons short on dispatch"] },
};

function fill(mod: ModuleDef, index: number) {
  const values: Record<string, string> = {};
  const local = FLOOR_SEEDS[mod.id] ?? byModule[mod.id] ?? {};
  for (const field of mod.fields) {
    if (field.key === "number" || field.key === "status") continue;
    const sample = local[field.key] ?? named[field.key];
    if (sample) {
      values[field.key] = sample[index] ?? sample[0];
      continue;
    }
    if (field.options?.length) {
      values[field.key] = field.options[index % field.options.length];
      continue;
    }
    if (field.kind === "number") {
      values[field.key] = String(field.key === "rate" || field.key === "margin" || field.key === "royalty" ? 5 + index * 3 : field.key === "qty" || field.key === "plies" || field.key === "present" || field.key === "headcount" ? 24 + index * 12 : 1200 + index * 800);
      continue;
    }
    if (field.kind === "date") {
      values[field.key] = index === 0 ? "2026-11-18" : "2026-11-21";
      continue;
    }
    values[field.key] = field.kind === "textarea" ? "As approved on the style file." : field.label;
  }
  return values;
}

function line(mod: ModuleDef, index: number): RegisterLine {
  return {
    id: `ln_${mod.id}_${index}`,
    item: "Men's Oxford Shirt · Sky · M",
    sku: "APP-SHT-0042",
    hsn: "620520",
    uom: "PCS",
    qty: String(12 + index * 6),
    rate: mod.pricing === "sale" ? "899" : "540",
    discount: "0",
    gst: "5",
  };
}

export function apparelRegisters() {
  const mods = [...HOUSE_MODULES, ...APPAREL_MODULES, ...APPAREL_OPS, ...EXTRA_MODULES, ...FLOOR_MODULES];
  return mods.flatMap((mod) => [0, 1].map((index): RegisterRecord => {
    const number = `${mod.prefix}${String(index + 1).padStart(5, "0")}`;
    const status = mod.statuses[index % mod.statuses.length];
    const values: Record<string, string> = { ...fill(mod, index), number, status };
    const lines = mod.lines ? [line(mod, index), { ...line(mod, index + 2), id: `ln_${mod.id}_${index}_b`, item: "Banarasi Cotton Saree", sku: "APP-SAR-0301", hsn: "500720" }].map((row) => (mod.lineBins ? { ...row, bin: suggestBin(row.item) } : row)) : [];
    if (!lines.length && mod.columns.some((column) => column.key === "amount" || column.key === "sales")) {
      values.amount = values.amount || values.price || values.cost || values.gross || values.deposit || String(18000 + index * 2500);
    }
    return { id: `${mod.id}_${index + 1}`, module: mod.id, number, date: index === 0 ? "2026-11-18" : "2026-11-21", status, values, lines };
  }));
}
