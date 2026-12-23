const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const qtyFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 });
const numFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatINR(value: number) {
  return inr.format(Number.isFinite(value) ? value : 0);
}

export function formatQty(value: number) {
  return qtyFmt.format(Number.isFinite(value) ? value : 0);
}

export function formatCount(value: number) {
  return numFmt.format(Number.isFinite(value) ? value : 0);
}

export function formatDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export function formatLongDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatMonth(yearMonth: string) {
  const [year, month] = yearMonth.split("-");
  const index = Number(month) - 1;
  if (!year || index < 0 || index > 11) return yearMonth;
  return `${MONTHS[index]} ${year}`;
}

export function parseDate(text: string) {
  const match = text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(iso: string, days: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function recentMonths(count = 6, anchor = todayISO()) {
  const [year, month] = anchor.split("-").map(Number);
  const months: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const date = new Date(year, month - 1 - index, 1);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

export function fyShort(fy: string) {
  const [start, end] = fy.split("-");
  return `${start.slice(-2)}-${end}`;
}
