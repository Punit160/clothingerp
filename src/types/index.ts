export type PartyType = "customer" | "supplier" | "both";
export type RecordStatus = "active" | "inactive";
export type DocStatus = "draft" | "posted" | "cancelled";
export type Category = "Apparel" | "Toys" | "Grocery" | "Lifestyle";
export type TradeLine = "Clothing" | "Toys";
export type TradeStream = "Trading" | "Manufacturing";
export type DocKind = "sale" | "purchase";

export type Party = {
  id: string;
  code: string;
  name: string;
  type: PartyType;
  gstin: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  creditLimit: number;
  balance: number;
  status: RecordStatus;
};

export type ItemPrice = { id: string; name: string; price: number };
export type ItemVariant = { id: string; size: string; colour: string; sku: string; barcode: string };
export type ItemImage = { id: string; name: string };

export type Item = {
  id: string;
  code: string;
  sku: string;
  barcode: string;
  name: string;
  aliases?: string;
  line?: TradeLine;
  stream?: TradeStream;
  piecesPerBox?: number;
  category: Category;
  brand: string;
  hsn: string;
  gstRate: number;
  uom: string;
  mrp: number;
  salePrice: number;
  purchasePrice: number;
  reorderLevel: number;
  status: RecordStatus;
  priceLists: ItemPrice[];
  sizes: string[];
  colours: string[];
  variants: ItemVariant[];
  trackBatch: boolean;
  trackExpiry: boolean;
  images: ItemImage[];
};

export type ItemRow = Item & { stock: number; stockValue: number };

export type StockRow = {
  id: string;
  itemId: string;
  warehouse: string;
  qty: number;
};

export type StockView = {
  id: string;
  itemId: string;
  sku: string;
  name: string;
  category: Category;
  warehouse: string;
  qty: number;
  reorderLevel: number;
  totalQty: number;
  value: number;
  status: "ok" | "low" | "out";
};

export type DocLine = {
  id: string;
  itemId: string;
  sku: string;
  name: string;
  hsn: string;
  qty: number;
  uom: string;
  rate: number;
  discountPct: number;
  gstRate: number;
};

export type DocTotals = {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  roundOff: number;
  total: number;
};

export type Invoice = {
  id: string;
  number: string;
  date: string;
  partyId: string;
  partyName: string;
  gstin: string;
  placeOfSupply: string;
  stateCode: string;
  warehouse: string;
  status: DocStatus;
  notes: string;
  lines: DocLine[];
} & DocTotals;

export type GrnLine = DocLine & { barcode: string; size: string; bin: string };

export type Grn = {
  id: string;
  number: string;
  date: string;
  supplierId: string;
  supplierName: string;
  gstin: string;
  placeOfSupply: string;
  stateCode: string;
  poRef: string;
  invoiceNo: string;
  invoiceDate: string;
  warehouse: string;
  status: DocStatus;
  lines: GrnLine[];
  subtotal: number;
  discount: number;
} & DocTotals;

export type GstBucket = {
  id: string;
  direction: "Outward" | "Inward";
  rate: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  invoiceCount: number;
};

export type TenderMode = "cash" | "card" | "upi";

export type PosLine = {
  id: string;
  itemId: string;
  sku: string;
  barcode: string;
  name: string;
  size: string;
  hsn: string;
  uom: string;
  qty: number;
  rate: number;
  discountPct: number;
  gstRate: number;
};

export type PosTender = { id: string; mode: TenderMode; amount: number };

export type PosBill = {
  id: string;
  number: string;
  date: string;
  branchId: string;
  warehouse: string;
  customerId: string;
  customerName: string;
  stateCode: string;
  lines: PosLine[];
  tenders: PosTender[];
  status: "held" | "paid";
} & DocTotals;

export type DashboardData = {
  salesToday: number;
  salesTodayCount: number;
  salesMonth: number;
  purchaseMonth: number;
  receivables: number;
  payables: number;
  gstPayable: number;
  recent: Invoice[];
  lowStock: ItemRow[];
};
