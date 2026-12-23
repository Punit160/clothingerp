import { HOUSE_MODULES } from "@/lib/house-modules";
import { APPAREL_MODULES } from "@/lib/apparel-modules";
import { APPAREL_OPS } from "@/lib/apparel-ops";
import { EXTRA_MODULES } from "@/lib/extra-modules";
import { FLOOR_MODULES } from "@/lib/floor-modules";
import type { ModuleColumn, ModuleDef, ModuleField } from "@/types/registers";
import { INDIA_STATES } from "@/lib/states";

const text = (key: string, label: string, section: string, required = true): ModuleField => ({ key, label, kind: "text", section, required });
const num = (key: string, label: string, section: string, required = true): ModuleField => ({ key, label, kind: "number", section, required });
const date = (key: string, label: string, section: string, required = true): ModuleField => ({ key, label, kind: "date", section, required });
const area = (key: string, label: string, section: string): ModuleField => ({ key, label, kind: "textarea", section });
const pick = (key: string, label: string, section: string, options: string[], required = true): ModuleField => ({ key, label, kind: "select", section, required, options });

const warehouses = ["Main Godown", "Andheri Store", "Bhiwandi WH"];
const branches = ["Kalbadevi HO", "Andheri Store", "Bhiwandi WH"];
const states = INDIA_STATES.map((state) => state.name);
const suppliers = ["Surat Textile Hub", "Kolkata Wholesale Co.", "Goa Linen Co.", "Lohar Mills"];
const customers = ["Mehta Garments", "Delhi Styles", "Chennai Silks", "Lifestyle Loom", "Jaipur Bazaar", "Ahmedabad Apparel", "Kalbadevi Kirana"];
const terms = ["Immediate", "15 days", "30 days", "45 days"];
const banks = ["HDFC Current · 50200044121", "ICICI Current · 004405012334", "Kotak Current · 7711223344", "Cash book"];
const cols = (...columns: ModuleColumn[]) => columns;
const docStatus = ["draft", "posted", "cancelled"];

function define(def: ModuleDef) {
  return def;
}

export const MODULES: ModuleDef[] = [
  define({
    id: "warehouses", href: "/masters/warehouses", title: "Warehouses", description: "Godowns, stores and additional places of business", noun: "warehouse", newLabel: "New warehouse", prefix: "WH-", statuses: ["active", "inactive"], lines: false,
    columns: cols({ key: "code", label: "Code", kind: "text" }, { key: "name", label: "Name", kind: "text" }, { key: "city", label: "City", kind: "text" }, { key: "gstin", label: "GSTIN", kind: "text" }, { key: "type", label: "Type", kind: "text" }, { key: "status", label: "Status", kind: "status" }),
    fields: [text("code", "Code", "Identity"), text("name", "Name", "Identity"), pick("type", "Type", "Identity", ["Godown", "Store", "Transit"]), pick("branch", "Branch", "Identity", branches), text("address", "Address", "Address"), text("city", "City", "Address"), pick("state", "State", "Address", states), text("pincode", "PIN code", "Address"), text("gstin", "GSTIN", "Compliance"), num("capacity", "Capacity (sq ft)", "Compliance"), text("incharge", "Incharge", "Contact"), text("phone", "Phone", "Contact"), text("email", "Email", "Contact", false), pick("status", "Status", "Contact", ["active", "inactive"])],
  }),
  define({
    id: "taxes", href: "/masters/taxes", title: "Tax rates", description: "GST slabs, cess and reverse charge", noun: "tax rate", newLabel: "New tax rate", prefix: "TAX-", statuses: ["active", "inactive"], lines: false,
    columns: cols({ key: "name", label: "Name", kind: "text" }, { key: "supply", label: "Supply", kind: "text" }, { key: "rate", label: "GST %", kind: "qty" }, { key: "cess", label: "Cess %", kind: "qty" }, { key: "hsn", label: "HSN / SAC", kind: "text" }, { key: "status", label: "Status", kind: "status" }),
    fields: [text("name", "Name", "Rate"), pick("supply", "Applies to", "Rate", ["Goods", "Services"]), num("rate", "GST %", "Rate"), num("cgst", "CGST %", "Split"), num("sgst", "SGST %", "Split"), num("igst", "IGST %", "Split"), num("cess", "Cess %", "Split", false), text("hsn", "HSN / SAC", "Applicability"), date("from", "Effective from", "Applicability"), date("to", "Effective to", "Applicability", false), pick("rcm", "Reverse charge", "Applicability", ["No", "Yes"]), pick("status", "Status", "Applicability", ["active", "inactive"])],
  }),
  define({
    id: "purchase-orders", href: "/purchase/orders", title: "Purchase orders", description: "Orders placed on mills and suppliers", noun: "order", newLabel: "New order", prefix: "PO/26-27/", statuses: ["draft", "posted", "partial", "received", "cancelled"], lines: true, pricing: "purchase",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Supplier", kind: "text" }, { key: "place", label: "Place of supply", kind: "text" }, { key: "terms", label: "Terms", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Supplier", "Supplier", suppliers), text("gstin", "GSTIN", "Supplier"), pick("place", "Place of supply", "Supplier", states), pick("warehouse", "Deliver to", "Fulfilment", warehouses), date("expected", "Expected on", "Fulfilment"), pick("terms", "Payment terms", "Fulfilment", terms), pick("freight", "Freight", "Fulfilment", ["FOR destination", "Ex-mill", "To-pay"]), text("reference", "Supplier ref", "References", false), text("buyer", "Buyer", "References"), area("notes", "Notes", "References"), pick("status", "Status", "References", ["draft", "posted", "partial", "received", "cancelled"])],
  }),
  define({
    id: "purchase-returns", href: "/purchase/returns", title: "Purchase returns", description: "Debit notes against inward supplies", noun: "return", newLabel: "New return", prefix: "DN/26-27/", statuses: docStatus, lines: true, pricing: "purchase",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Supplier", kind: "text" }, { key: "billRef", label: "Original bill", kind: "text" }, { key: "reason", label: "Reason", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Supplier", "Supplier", suppliers), text("gstin", "GSTIN", "Supplier"), pick("place", "Place of supply", "Supplier", states), text("billRef", "Original bill", "Original supply"), date("billDate", "Bill date", "Original supply"), pick("warehouse", "Warehouse", "Original supply", warehouses), pick("reason", "Reason", "Original supply", ["Shortage", "Damage", "Rate difference", "Quality", "Excess supply"]), area("notes", "Notes", "Original supply"), pick("status", "Status", "Original supply", docStatus)],
  }),
  define({
    id: "transfers", href: "/inventory/transfers", title: "Stock transfers", description: "Movement between godown and stores", noun: "transfer", newLabel: "New transfer", prefix: "TR/26-27/", statuses: docStatus, lines: true, pricing: "purchase",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "fromWh", label: "From", kind: "text" }, { key: "toWh", label: "To", kind: "text" }, { key: "eway", label: "E-way bill", kind: "text" }, { key: "amount", label: "Value", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("fromWh", "From warehouse", "Route", warehouses), pick("toWh", "To warehouse", "Route", warehouses), pick("reason", "Reason", "Route", ["Replenishment", "Return to godown", "Festival push"]), text("transporter", "Transporter", "Logistics", false), text("vehicle", "Vehicle no.", "Logistics", false), text("lr", "LR / RR no.", "Logistics", false), text("eway", "E-way bill", "Logistics", false), area("notes", "Notes", "Logistics"), pick("status", "Status", "Logistics", docStatus)],
  }),
  define({
    id: "adjustments", href: "/inventory/adjustments", title: "Stock adjustments", description: "Physical count, damage and opening stock", noun: "adjustment", newLabel: "New adjustment", prefix: "AD/26-27/", statuses: docStatus, lines: true, pricing: "purchase",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "warehouse", label: "Warehouse", kind: "text" }, { key: "reason", label: "Reason", kind: "text" }, { key: "counter", label: "Counted by", kind: "text" }, { key: "amount", label: "Value", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("warehouse", "Warehouse", "Count", warehouses), pick("reason", "Reason", "Count", ["Physical count", "Damage", "Expiry", "Opening"]), text("counter", "Counted by", "Count"), text("sheet", "Count sheet", "Count", false), area("notes", "Notes", "Count"), pick("status", "Status", "Count", docStatus)],
  }),
  define({
    id: "sales-orders", href: "/sales/orders", title: "Sales orders", description: "Customer orders awaiting invoice", noun: "order", newLabel: "New order", prefix: "SO/26-27/", statuses: ["draft", "posted", "partial", "closed", "cancelled"], lines: true, pricing: "sale",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Customer", kind: "text" }, { key: "place", label: "Place of supply", kind: "text" }, { key: "terms", label: "Terms", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Customer", "Customer", customers), text("gstin", "GSTIN", "Customer"), pick("place", "Place of supply", "Customer", states), pick("warehouse", "Ship from", "Delivery", warehouses), date("delivery", "Delivery on", "Delivery"), pick("terms", "Payment terms", "Delivery", terms), text("salesperson", "Salesperson", "Delivery"), text("po", "Customer PO", "References", false), area("notes", "Notes", "References"), pick("status", "Status", "References", ["draft", "posted", "partial", "closed", "cancelled"])],
  }),
  define({
    id: "sales-returns", href: "/sales/returns", title: "Sales returns", description: "Credit notes against outward supplies", noun: "return", newLabel: "New return", prefix: "CN/26-27/", statuses: docStatus, lines: true, pricing: "sale",
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Customer", kind: "text" }, { key: "invoiceRef", label: "Original invoice", kind: "text" }, { key: "reason", label: "Reason", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Customer", "Customer", customers), text("gstin", "GSTIN", "Customer"), pick("place", "Place of supply", "Customer", states), text("invoiceRef", "Original invoice", "Original supply"), date("invoiceDate", "Invoice date", "Original supply"), pick("warehouse", "Warehouse", "Original supply", warehouses), pick("reason", "Reason", "Original supply", ["Size exchange", "Damage", "Excess billed", "Scheme", "Wrong item"]), area("notes", "Notes", "Original supply"), pick("status", "Status", "Original supply", docStatus)],
  }),
  define({
    id: "sessions", href: "/pos/sessions", title: "POS sessions", description: "Counter shifts, tenders and cash declared", noun: "session", newLabel: "New session", prefix: "SES/26-27/", statuses: ["open", "closed"], lines: false,
    columns: cols({ key: "number", label: "Session", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "store", label: "Store", kind: "text" }, { key: "cashier", label: "Cashier", kind: "text" }, { key: "sales", label: "Sales", kind: "money" }, { key: "variance", label: "Variance", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("store", "Store", "Shift", branches), text("terminal", "Terminal", "Shift"), text("cashier", "Cashier", "Shift"), num("opening", "Opening float", "Drawer"), num("bills", "Bills", "Drawer"), num("cash", "Cash sales", "Tenders"), num("card", "Card sales", "Tenders"), num("upi", "UPI sales", "Tenders"), num("sales", "Total sales", "Tenders"), num("declared", "Cash declared", "Close", false), num("variance", "Variance", "Close", false), pick("status", "Status", "Close", ["open", "closed"])],
  }),
  define({
    id: "receipts", href: "/finance/receipts", title: "Receipts", description: "Money received from customers", noun: "receipt", newLabel: "New receipt", prefix: "RV/26-27/", statuses: docStatus, lines: false,
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Customer", kind: "text" }, { key: "mode", label: "Mode", kind: "text" }, { key: "bank", label: "Bank", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Customer", "Customer", customers), text("gstin", "GSTIN", "Customer", false), pick("mode", "Mode", "Instrument", ["NEFT", "RTGS", "UPI", "Cheque", "Cash"]), pick("bank", "Bank / cash book", "Instrument", banks), text("reference", "Instrument no.", "Instrument", false), date("instrumentDate", "Instrument date", "Instrument", false), num("amount", "Amount", "Allocation"), num("tds", "TDS", "Allocation", false), text("against", "Against", "Allocation"), area("notes", "Narration", "Allocation"), pick("status", "Status", "Allocation", docStatus)],
  }),
  define({
    id: "payments", href: "/finance/payments", title: "Payments", description: "Money paid to suppliers", noun: "payment", newLabel: "New payment", prefix: "PV/26-27/", statuses: docStatus, lines: false,
    columns: cols({ key: "number", label: "Number", kind: "text" }, { key: "date", label: "Date", kind: "date" }, { key: "party", label: "Supplier", kind: "text" }, { key: "mode", label: "Mode", kind: "text" }, { key: "bank", label: "Bank", kind: "text" }, { key: "amount", label: "Amount", kind: "money" }, { key: "status", label: "Status", kind: "status" }),
    fields: [pick("party", "Supplier", "Supplier", suppliers), text("gstin", "GSTIN", "Supplier", false), pick("mode", "Mode", "Instrument", ["NEFT", "RTGS", "Cheque", "UPI", "Cash"]), pick("bank", "Bank / cash book", "Instrument", banks), text("reference", "Instrument no.", "Instrument", false), date("instrumentDate", "Instrument date", "Instrument", false), num("amount", "Amount", "Allocation"), num("tds", "TDS 194Q", "Allocation", false), text("against", "Against", "Allocation"), area("notes", "Narration", "Allocation"), pick("status", "Status", "Allocation", docStatus)],
  }),
  define({
    id: "users", href: "/settings/users", title: "Users", description: "The company roster. Each role opens only its own desks.", noun: "user", newLabel: "New user", prefix: "USR-", statuses: ["active", "inactive"], lines: false,
    columns: cols({ key: "code", label: "Code", kind: "text" }, { key: "name", label: "Name", kind: "text" }, { key: "role", label: "Role", kind: "text" }, { key: "department", label: "Department", kind: "text" }, { key: "branch", label: "Branch", kind: "text" }, { key: "status", label: "Status", kind: "status" }),
    fields: [text("code", "Employee code", "Account"), text("name", "Name", "Account"), text("email", "Email", "Account"), text("phone", "Phone", "Account", false), pick("role", "Role", "Access", ["Owner", "Accounts", "Store manager", "Cashier", "Purchase", "Warehouse"]), pick("department", "Department", "Access", ["Management", "Accounts", "Store", "Purchase", "Warehouse"]), pick("branch", "Branch", "Access", branches), text("reportsTo", "Reports to", "Access", false), pick("status", "Status", "Access", ["active", "inactive"])],
  }),
  ...HOUSE_MODULES,
  ...APPAREL_MODULES,
  ...APPAREL_OPS,
  ...EXTRA_MODULES,
  ...FLOOR_MODULES,
];
