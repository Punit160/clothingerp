import {
  BadgeCheck,
  Contact,
  Factory,
  Globe,
  Palette,
  Wrench,
  type LucideIcon,
} from "lucide-react";
type NavItem = { href: string; label: string };

export const masterLinks: NavItem[] = [
  { href: "/masters/brands", label: "Brands" },
  { href: "/masters/uom", label: "Units" },
  { href: "/masters/size-sets", label: "Size sets" },
  { href: "/masters/colours", label: "Colours" },
  { href: "/masters/seasons", label: "Seasons" },
  { href: "/masters/hsn", label: "HSN / SAC" },
  { href: "/masters/materials", label: "Materials" },
  { href: "/masters/bom", label: "BOM" },
  { href: "/masters/price-lists", label: "Price lists" },
  { href: "/masters/transporters", label: "Transporters" },
  { href: "/masters/agents", label: "Sales agents" },
  { href: "/masters/pay-terms", label: "Payment terms" },
  { href: "/masters/banks", label: "Bank accounts" },
  { href: "/masters/cost-centres", label: "Cost centres" },
  { href: "/masters/work-centres", label: "Work centres" },
  { href: "/masters/job-workers", label: "Job workers" },
];

export const purchaseLinks: NavItem[] = [
  { href: "/purchase/gate", label: "Gate entry" },
  { href: "/purchase/materials-in", label: "Material purchase" },
  { href: "/purchase/requisitions", label: "Requisitions" },
  { href: "/purchase/rfq", label: "RFQ" },
  { href: "/purchase/landed-cost", label: "Landed cost" },
  { href: "/purchase/imports", label: "Import bills" },
];

export const salesLinks: NavItem[] = [
  { href: "/sales/quotations", label: "Quotations" },
  { href: "/sales/packing", label: "Packing" },
  { href: "/sales/dispatches", label: "Dispatch" },
  { href: "/sales/debit-notes", label: "Debit notes" },
];

export const posLinks: NavItem[] = [
  { href: "/pos/promotions", label: "Promotions" },
  { href: "/pos/franchise", label: "Franchise" },
  { href: "/pos/consignment", label: "Consignment" },
];

export const financeLinks: NavItem[] = [
  { href: "/finance/accounts", label: "Chart of accounts" },
  { href: "/finance/journals", label: "Journals" },
  { href: "/finance/day-book", label: "Day book" },
  { href: "/finance/trial-balance", label: "Trial balance" },
  { href: "/finance/profit-loss", label: "Profit and loss" },
  { href: "/finance/balance-sheet", label: "Balance sheet" },
  { href: "/finance/tds", label: "TDS / TCS" },
  { href: "/finance/assets", label: "Assets" },
  { href: "/finance/contra", label: "Contra" },
  { href: "/finance/expenses", label: "Expenses" },
  { href: "/finance/bank-reco", label: "Bank reconciliation" },
  { href: "/finance/pdc", label: "PDC register" },
  { href: "/finance/tally", label: "Tally" },
];

export const gstLinks: NavItem[] = [
  { href: "/gst/einvoice", label: "E-invoice" },
  { href: "/gst/eway", label: "E-way bills" },
  { href: "/gst/gstr-2b", label: "GSTR-2B" },
  { href: "/gst/gstr-9", label: "GSTR-9" },
  { href: "/gst/itc", label: "ITC register" },
];

export const settingsLinks: NavItem[] = [
  { href: "/settings/numbering", label: "Numbering" },
  { href: "/settings/approvals", label: "Approvals" },
  { href: "/settings/audit", label: "Audit trail" },
  { href: "/settings/period-lock", label: "Period lock" },
];

type Group = { id: string; label: string; icon: LucideIcon; items: NavItem[] };

export const apparelGroups: Group[] = [
  { id: "merch", label: "Merchandising", icon: Palette, items: [{ href: "/merch/tech-packs", label: "Tech packs" }, { href: "/merch/samples", label: "Samples" }, { href: "/merch/costing", label: "Costing" }] },
  { id: "production", label: "Production", icon: Factory, items: [{ href: "/production/plans", label: "Orders" }, { href: "/production/operations", label: "Routing" }, { href: "/production/issues", label: "Material issue" }, { href: "/production/cutting", label: "Work orders" }, { href: "/production/batches", label: "Batches" }, { href: "/production/output", label: "Output" }, { href: "/production/packing", label: "Packing" }, { href: "/production/rework", label: "Rework" }, { href: "/production/scrap", label: "Scrap" }, { href: "/production/wip", label: "WIP" }, { href: "/production/receipts", label: "FG receipts" }] },
  { id: "jobwork", label: "Job work", icon: Wrench, items: [{ href: "/jobwork/orders", label: "Orders" }, { href: "/jobwork/challans", label: "Challans" }, { href: "/jobwork/receipts", label: "Receipts" }, { href: "/jobwork/stock", label: "Material at worker" }, { href: "/jobwork/itc04", label: "ITC-04" }] },
  { id: "quality", label: "Quality", icon: BadgeCheck, items: [{ href: "/quality/inspections", label: "Inspections" }, { href: "/quality/defects", label: "Defects" }, { href: "/quality/ncr", label: "NCR" }, { href: "/quality/capa", label: "CAPA" }] },
  { id: "ecom", label: "E-commerce", icon: Globe, items: [{ href: "/ecom/channels", label: "Channels" }, { href: "/ecom/orders", label: "Orders" }, { href: "/ecom/settlements", label: "Settlements" }] },
  { id: "crm", label: "CRM", icon: Contact, items: [{ href: "/crm/leads", label: "Leads" }, { href: "/crm/visits", label: "Visits" }, { href: "/crm/complaints", label: "Complaints" }, { href: "/crm/commissions", label: "Commissions" }] },
];
