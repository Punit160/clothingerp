export const boardWidgets = [
  { id: "sales", group: "Figures", label: "Sales", detail: "Sales in the selected range" },
  { id: "purchases", group: "Figures", label: "Purchases", detail: "Cost of goods sold" },
  { id: "stock", group: "Figures", label: "Stock value", detail: "On-hand value" },
  { id: "orders", group: "Figures", label: "Pending POs", detail: "Open purchase orders" },
  { id: "low", group: "Figures", label: "Low stock", detail: "Items below reorder" },
  { id: "today", group: "Figures", label: "Today", detail: "Sales on the books date" },
  { id: "mtd", group: "Figures", label: "Month to date", detail: "Sales from the first of the month" },
  { id: "margin", group: "Figures", label: "Gross margin", detail: "Sales minus cost of goods" },
  { id: "trend", group: "Graphs", label: "Sales vs purchase", detail: "Daily area chart" },
  { id: "categories", group: "Graphs", label: "Sales by category", detail: "Share of Apparel, Grocery and Lifestyle" },
  { id: "store-chart", group: "Graphs", label: "Sales by store", detail: "Bar chart of the shops" },
  { id: "stock-chart", group: "Graphs", label: "Stock by store", detail: "On-hand value in each shop" },
  { id: "top", group: "Reports", label: "Top selling items", detail: "Highest value styles" },
  { id: "stores", group: "Reports", label: "Store performance", detail: "Shops ranked by sales" },
  { id: "alerts", group: "Reports", label: "Low stock alerts", detail: "What needs a reorder" },
  { id: "category-report", group: "Reports", label: "Category report", detail: "Sales and share in a table" },
  { id: "recent", group: "Reports", label: "Recent transactions", detail: "Latest bills" },
] as const;

export type BoardId = (typeof boardWidgets)[number]["id"];

export const defaultBoard: BoardId[] = ["sales", "purchases", "stock", "orders", "low", "trend", "categories", "top", "stores", "alerts", "recent"];

const key = "clothin-dashboard";
const known = new Set<string>(boardWidgets.map((widget) => widget.id));

export function orderBoard(ids: readonly string[]) {
  const picked = new Set(ids);
  return boardWidgets.map((widget) => widget.id).filter((id) => picked.has(id));
}

export function readBoard(): BoardId[] {
  if (typeof window === "undefined") return defaultBoard;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return defaultBoard;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return defaultBoard;
    return orderBoard(parsed.filter((id): id is string => typeof id === "string" && known.has(id)));
  } catch {
    return defaultBoard;
  }
}

export function writeBoard(ids: readonly BoardId[]) {
  window.localStorage.setItem(key, JSON.stringify(orderBoard(ids)));
}
