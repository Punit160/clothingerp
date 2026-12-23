import { round2 } from "@/lib/utils";
import { readDb, type Database } from "@/services/memory";
import type { Invoice, Party } from "@/types";

export function assertOpenPeriod(date: string, module?: string) {
  if (module === "period-lock") return;
  const month = date.slice(0, 7);
  const locked = readDb().registers.some((row) => row.module === "period-lock" && row.status === "locked" && row.values.period === month);
  if (locked) throw new Error(`Books are locked for ${month}`);
}

export function assertCredit(db: Database, party: Party, doc: Invoice, prev?: Invoice) {
  if (doc.status !== "posted" || party.creditLimit <= 0) return;
  let balance = party.balance;
  if (prev?.status === "posted") balance = round2(balance - prev.total);
  if (round2(balance + doc.total) > party.creditLimit) {
    throw new Error(`${party.name} is over the credit limit of ${party.creditLimit}`);
  }
}
