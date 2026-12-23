import {
  apparelGroups,
  financeLinks,
  gstLinks,
  masterLinks,
  purchaseLinks,
  settingsLinks,
} from "@/lib/apparel-nav";
import {
  BarChart3,
  CircleHelp,
  IndianRupee,
  Landmark,
  LayoutDashboard,
  Library,
  Receipt,
  Settings,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string };
export type NavGroup = { id: string; label: string; icon: LucideIcon; items: NavItem[]; expand?: boolean };

export const NAV: NavGroup[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, items: [{ href: "/dashboard", label: "Overview" }] },
  {
    id: "masters",
    label: "Masters",
    icon: Library,
    items: [
      { href: "/parties", label: "Parties" },
      { href: "/items", label: "Items" },
      { href: "/masters/warehouses", label: "Warehouses" },
      { href: "/masters/taxes", label: "Tax rates" },
      ...masterLinks,
    ],
  },
  {
    id: "purchase",
    label: "Purchase",
    icon: Truck,
    items: [
      ...purchaseLinks,
      { href: "/purchase/orders", label: "Orders" },
      { href: "/purchase/grn", label: "GRN" },
      { href: "/purchase/bills", label: "Bills" },
      { href: "/purchase/returns", label: "Returns" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Warehouse,
    items: [
      { href: "/inventory", label: "Stock" },
      { href: "/inventory/bins", label: "Bins" },
      { href: "/inventory/bin-stock", label: "Bin stock" },
      { href: "/inventory/transfers", label: "Transfers" },
      { href: "/inventory/adjustments", label: "Adjustments" },
      { href: "/inventory/picks", label: "Pick lists" },
      { href: "/inventory/counts", label: "Cycle counts" },
      { href: "/inventory/putaway", label: "Putaway" },
      { href: "/inventory/lots", label: "Lot stock" },
      { href: "/inventory/reservations", label: "Reservations" },
      { href: "/inventory/labels", label: "Barcode labels" },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    icon: Receipt,
    items: [
      { href: "/sales/quotations", label: "Quotations" },
      { href: "/sales/orders", label: "Orders" },
      { href: "/sales/invoices", label: "Invoices" },
      { href: "/sales/packing", label: "Packing" },
      { href: "/sales/dispatches", label: "Dispatch" },
      { href: "/sales/returns", label: "Returns" },
      { href: "/sales/challans", label: "Delivery challans" },
      { href: "/sales/debit-notes", label: "Debit notes" },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    icon: Landmark,
    items: [
      { href: "/finance/receipts", label: "Receipts" },
      { href: "/finance/payments", label: "Payments" },
      { href: "/finance/ledgers", label: "Ledgers" },
      ...financeLinks,
    ],
  },
  {
    id: "gst",
    label: "GST",
    icon: IndianRupee,
    items: [
      { href: "/gst", label: "Summary" },
      { href: "/gst/gstr-1", label: "GSTR-1" },
      { href: "/gst/gstr-3b", label: "GSTR-3B" },
      ...gstLinks,
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: BarChart3,
    items: [
      { href: "/reports/sales", label: "Sales" },
      { href: "/reports/purchase", label: "Purchase" },
      { href: "/reports/stock", label: "Stock" },
      { href: "/reports/bins", label: "Bin stock" },
      { href: "/reports/outstanding", label: "Outstanding" },
      { href: "/reports/ageing", label: "Ageing" },
      { href: "/reports/gst", label: "GST" },
      { href: "/reports/production", label: "Production" },
      { href: "/reports/reorder", label: "Reorder" },
      { href: "/reports/mrp", label: "MRP" },
      { href: "/reports/hsn", label: "HSN summary" },
      { href: "/reports/margin", label: "Item margin" },
      { href: "/reports/credit", label: "Credit control" },
    ],
  },
  ...apparelGroups,
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    items: [
      { href: "/settings/company", label: "Company" },
      { href: "/settings/users", label: "Users" },
      { href: "/settings/preferences", label: "Preferences" },
      ...settingsLinks,
    ],
  },
  {
    id: "help",
    label: "Help",
    icon: CircleHelp,
    expand: true,
    items: [
      { href: "/help/manual", label: "User manual" },
      { href: "/help", label: "Contact support" },
    ],
  },
];

export const QUICK_ACTIONS = [
  { href: "/sales/invoices/new", label: "New sales invoice" },
  { href: "/purchase/bills/new", label: "New purchase bill" },
  { href: "/purchase/grn/new", label: "New goods receipt" },
  { href: "/parties/new", label: "New party" },
  { href: "/items/new", label: "New item" },
];

export function activeHref(pathname: string) {
  const matches = NAV.flatMap((group) => group.items.map((item) => item.href)).filter((href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`),
  );
  return matches.sort((a, b) => b.length - a.length)[0];
}

export function isActive(pathname: string, href: string) {
  return activeHref(pathname) === href;
}

export function findNav(pathname: string) {
  const href = activeHref(pathname);
  for (const group of NAV) {
    const item = group.items.find((entry) => entry.href === href);
    if (item) return { group, item };
  }
  return null;
}

export function breadcrumbs(pathname: string) {
  if (pathname === "/") return [{ href: "/dashboard", label: "Dashboard" }];
  const match = findNav(pathname);
  if (!match) return [{ href: "/dashboard", label: "Dashboard" }, { href: pathname, label: "Page" }];
  const crumbs = [
    { href: match.group.items[0]?.href ?? "/", label: match.group.label },
    { href: match.item.href, label: match.item.label },
  ];
  if (pathname !== match.item.href) {
    crumbs.push({ href: pathname, label: pathname.endsWith("/new") ? "New" : "Detail" });
  }
  return crumbs;
}
