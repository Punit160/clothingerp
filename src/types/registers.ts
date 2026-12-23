export type RegisterLine = {
  id: string;
  item: string;
  sku: string;
  hsn: string;
  uom: string;
  qty: string;
  rate: string;
  discount: string;
  gst: string;
  bin?: string;
};

export type RegisterRecord = {
  id: string;
  module: string;
  number: string;
  date: string;
  status: string;
  values: Record<string, string>;
  lines: RegisterLine[];
};

export type CompanyProfile = {
  legalName: string;
  tradeName: string;
  gstin: string;
  pan: string;
  cin: string;
  state: string;
  stateCode: string;
  city: string;
  pincode: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  fy: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
};

export type Preferences = {
  invoicePrefix: string;
  printFormat: string;
  lowStockAlert: string;
  roundOff: string;
  dateFormat: string;
  creditDays: string;
  eInvoice: string;
  valuation: string;
  defaultWarehouse: string;
};

export type FieldKind = "text" | "number" | "date" | "select" | "textarea";

export type ModuleField = {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  options?: string[];
  section: string;
};

export type ModuleColumn = { key: string; label: string; kind: "text" | "date" | "money" | "status" | "qty" };

export type ModuleDef = {
  id: string;
  href: string;
  title: string;
  description: string;
  noun: string;
  newLabel: string;
  prefix: string;
  statuses: string[];
  columns: ModuleColumn[];
  fields: ModuleField[];
  lines: boolean;
  pricing?: "sale" | "purchase";
  lineBins?: boolean;
};
