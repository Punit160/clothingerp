export const ROLES = ["Owner", "Accounts", "Store manager", "Cashier", "Purchase", "Warehouse"] as const;

const grants: Record<(typeof ROLES)[number], readonly string[] | "all"> = {
  Owner: "all",
  Accounts: ["/dashboard", "/parties", "/sales", "/purchase", "/finance", "/gst", "/ecom", "/reports", "/settings/company", "/settings/preferences", "/help"],
  "Store manager": ["/dashboard", "/parties", "/items", "/inventory", "/sales", "/reports/sales", "/reports/stock", "/reports/bins", "/reports/reorder", "/help"],
  Cashier: ["/dashboard", "/help"],
  Purchase: ["/dashboard", "/parties", "/items", "/masters/materials", "/masters/bom", "/masters/hsn", "/masters/brands", "/masters/uom", "/masters/transporters", "/masters/work-centres", "/masters/job-workers", "/purchase", "/inventory", "/production", "/jobwork", "/quality", "/reports/purchase", "/reports/stock", "/reports/bins", "/reports/production", "/reports/reorder", "/reports/mrp", "/help"],
  Warehouse: ["/dashboard", "/items", "/masters/materials", "/masters/uom", "/purchase/grn", "/purchase/gate", "/purchase/materials-in", "/inventory", "/production", "/jobwork", "/quality", "/reports/stock", "/reports/bins", "/reports/reorder", "/help"],
};

export function canOpen(role: string, pathname: string) {
  if (pathname === "/pos" || pathname.startsWith("/pos/")) return false;
  if (pathname === "/hr" || pathname.startsWith("/hr/")) return false;
  const grant = grants[role as (typeof ROLES)[number]];
  if (!grant) return false;
  if (grant === "all") return true;
  return grant.some((href) => pathname === href || pathname.startsWith(`${href}/`));
}
