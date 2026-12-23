import { lineGross } from "@/lib/modules";
import { company } from "@/mocks/company";
import { round2 } from "@/lib/utils";
import { readDb } from "@/services/memory";
import type { Invoice } from "@/types";
import type { RegisterRecord } from "@/types/registers";

export type BookLine = { ledger: string; debit: number; credit: number };
export type Voucher = { id: string; date: string; number: string; type: string; party: string; narration: string; lines: BookLine[] };
export type LedgerRow = { id: string; name: string; group: string; debit: number; credit: number; balance: number };

const banks = ["HDFC Current · 50200044121", "ICICI Current · 004405012334", "Kotak Current · 7711223344"];
const openingBank: Record<string, number> = {
  "HDFC Current · 50200044121": 0,
  "ICICI Current · 004405012334": 0,
  "Kotak Current · 7711223344": 0,
  Cash: 0,
};

const fixed: Record<string, string> = {
  Sales: "Sales Accounts",
  "Sales returns": "Sales Accounts",
  Purchases: "Purchase Accounts",
  "Purchase returns": "Purchase Accounts",
  "Output CGST": "Duties & Taxes",
  "Output SGST": "Duties & Taxes",
  "Output IGST": "Duties & Taxes",
  "Input CGST": "Duties & Taxes",
  "Input SGST": "Duties & Taxes",
  "Input IGST": "Duties & Taxes",
  "TDS Receivable": "Loans & Advances (Asset)",
  "TDS Payable": "Duties & Taxes",
  "Round Off": "Indirect Expenses",
  Stock: "Stock-in-hand",
  Cash: "Cash-in-hand",
  Capital: "Capital Account",
  "Job work charges": "Direct Expenses",
  "Sundry Creditors": "Sundry Creditors",
  "HDFC Current · 50200044121": "Bank Accounts",
  "ICICI Current · 004405012334": "Bank Accounts",
  "Kotak Current · 7711223344": "Bank Accounts",
};

function push(lines: BookLine[], ledger: string, debit: number, credit: number) {
  const dr = round2(debit);
  const cr = round2(credit);
  if (!ledger || (dr === 0 && cr === 0)) return;
  lines.push({ ledger, debit: dr, credit: cr });
}

function settle(lines: BookLine[]) {
  const debit = round2(lines.reduce((sum, line) => sum + line.debit, 0));
  const credit = round2(lines.reduce((sum, line) => sum + line.credit, 0));
  const gap = round2(debit - credit);
  if (gap > 0) push(lines, "Round Off", 0, gap);
  if (gap < 0) push(lines, "Round Off", -gap, 0);
  return lines;
}

function taxLines(lines: BookLine[], cgst: number, sgst: number, igst: number, side: "output" | "input", reverse: boolean) {
  const pairs: [string, number][] = side === "output" ? [["Output CGST", cgst], ["Output SGST", sgst], ["Output IGST", igst]] : [["Input CGST", cgst], ["Input SGST", sgst], ["Input IGST", igst]];
  for (const [name, amount] of pairs) {
    if (!amount) continue;
    const creditSide = side === "output" ? !reverse : reverse;
    push(lines, name, creditSide ? 0 : amount, creditSide ? amount : 0);
  }
}

function splitTax(gst: number, interstate: boolean) {
  if (interstate) return { cgst: 0, sgst: 0, igst: gst };
  const cgst = round2(gst / 2);
  return { cgst, sgst: round2(gst - cgst), igst: 0 };
}

function bankOf(record: RegisterRecord) {
  const bank = record.values.bank || "";
  if (record.values.mode === "Cash" || bank === "Cash book") return "Cash";
  return banks.includes(bank) ? bank : "HDFC Current · 50200044121";
}

function ledgerName(name: string) {
  if (name === "HDFC Kalbadevi") return "HDFC Current · 50200044121";
  if (name === "Purchase — fabric" || name === "Purchase - fabric") return "Purchases";
  return name === "Sundry creditors" ? "Sundry Creditors" : name;
}

function stockValue() {
  const db = readDb();
  return round2(db.stock.reduce((sum, row) => {
    const item = db.items.find((entry) => entry.id === row.itemId);
    return sum + row.qty * (item?.purchasePrice ?? 0);
  }, 0));
}

function partyGroup(name: string) {
  const party = readDb().parties.find((row) => row.name === name);
  if (!party) return "Sundry Debtors";
  if (party.type === "supplier") return "Sundry Creditors";
  if (party.type === "customer") return "Sundry Debtors";
  return party.balance < 0 ? "Sundry Creditors" : "Sundry Debtors";
}

export function ledgerGroup(name: string) {
  if (fixed[name]) return fixed[name];
  if (readDb().parties.some((party) => party.name === name)) return partyGroup(name);
  return "Indirect Expenses";
}

function invoiceVoucher(doc: Invoice, kind: "sale" | "purchase"): Voucher {
  const lines: BookLine[] = [];
  if (kind === "sale") {
    push(lines, doc.partyName, doc.total, 0);
    push(lines, "Sales", 0, doc.taxable);
    taxLines(lines, doc.cgst, doc.sgst, doc.igst, "output", false);
    if (doc.roundOff > 0) push(lines, "Round Off", 0, doc.roundOff);
    if (doc.roundOff < 0) push(lines, "Round Off", -doc.roundOff, 0);
  } else {
    push(lines, "Purchases", doc.taxable, 0);
    taxLines(lines, doc.cgst, doc.sgst, doc.igst, "input", false);
    push(lines, doc.partyName, 0, doc.total);
    if (doc.roundOff > 0) push(lines, "Round Off", doc.roundOff, 0);
    if (doc.roundOff < 0) push(lines, "Round Off", 0, -doc.roundOff);
  }
  return { id: doc.id, date: doc.date, number: doc.number, type: kind === "sale" ? "Sales" : "Purchase", party: doc.partyName, narration: doc.notes || doc.number, lines: settle(lines) };
}

function returnVoucher(record: RegisterRecord, kind: "sale" | "purchase"): Voucher {
  const taxable = round2(record.lines.reduce((sum, line) => sum + lineGross(line).taxable, 0));
  const gst = round2(record.lines.reduce((sum, line) => sum + lineGross(line).gst, 0));
  const tax = splitTax(gst, (record.values.place || company.state) !== company.state);
  const total = round2(taxable + gst);
  const lines: BookLine[] = [];
  if (kind === "sale") {
    push(lines, "Sales returns", taxable, 0);
    taxLines(lines, tax.cgst, tax.sgst, tax.igst, "output", true);
    push(lines, record.values.party, 0, total);
  } else {
    push(lines, record.values.party, total, 0);
    push(lines, "Purchase returns", 0, taxable);
    taxLines(lines, tax.cgst, tax.sgst, tax.igst, "input", true);
  }
  return { id: record.id, date: record.date, number: record.number, type: kind === "sale" ? "Credit Note" : "Debit Note", party: record.values.party, narration: record.values.reason || record.number, lines: settle(lines) };
}

function cashVoucher(record: RegisterRecord, kind: "receipt" | "payment"): Voucher {
  const amount = Number(record.values.amount) || 0;
  const tds = Number(record.values.tds) || 0;
  const settled = round2(amount + tds);
  const lines: BookLine[] = [];
  if (kind === "receipt") {
    push(lines, bankOf(record), amount, 0);
    push(lines, "TDS Receivable", tds, 0);
    push(lines, record.values.party, 0, settled);
  } else {
    push(lines, record.values.party, settled, 0);
    push(lines, bankOf(record), 0, amount);
    push(lines, "TDS Payable", 0, tds);
  }
  return { id: record.id, date: record.date, number: record.number, type: kind === "receipt" ? "Receipt" : "Payment", party: record.values.party, narration: record.values.notes || record.number, lines: settle(lines) };
}

function journalVoucher(record: RegisterRecord): Voucher | null {
  const amount = Number(record.values.amount) || 0;
  if (!amount || !record.values.debit || !record.values.credit) return null;
  return { id: record.id, date: record.date, number: record.number, type: "Journal", party: "", narration: record.values.narration || record.number, lines: [{ ledger: ledgerName(record.values.debit), debit: round2(amount), credit: 0 }, { ledger: ledgerName(record.values.credit), debit: 0, credit: round2(amount) }] };
}

function partyOpening(name: string, current: number, vouchers: Voucher[]) {
  let effect = 0;
  for (const voucher of vouchers) {
    for (const line of voucher.lines) {
      if (line.ledger === name) effect = round2(effect + line.debit - line.credit);
    }
  }
  return round2(current - effect);
}

export function vouchers(): Voucher[] {
  const db = readDb();
  const rows: Voucher[] = [];
  for (const doc of db.sales) if (doc.status === "posted") rows.push(invoiceVoucher(doc, "sale"));
  for (const doc of db.purchases) if (doc.status === "posted") rows.push(invoiceVoucher(doc, "purchase"));
  for (const record of db.registers) {
    if (record.status !== "posted") continue;
    if (record.module === "receipts") rows.push(cashVoucher(record, "receipt"));
    if (record.module === "payments") rows.push(cashVoucher(record, "payment"));
    if (record.module === "sales-returns") rows.push(returnVoucher(record, "sale"));
    if (record.module === "purchase-returns") rows.push(returnVoucher(record, "purchase"));
    if (record.module === "journals") {
      const journal = journalVoucher(record);
      if (journal) rows.push(journal);
    }
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number));
}

function openingLines(posted: Voucher[]) {
  const db = readDb();
  const lines: BookLine[] = [];
  push(lines, "Stock", stockValue(), 0);
  for (const [name, amount] of Object.entries(openingBank)) push(lines, name, amount, 0);
  for (const party of db.parties) {
    const opening = partyOpening(party.name, party.balance, posted);
    if (opening > 0) push(lines, party.name, opening, 0);
    if (opening < 0) push(lines, party.name, 0, -opening);
  }
  const debit = lines.reduce((sum, line) => sum + line.debit, 0);
  const credit = lines.reduce((sum, line) => sum + line.credit, 0);
  const capital = round2(debit - credit);
  if (capital >= 0) push(lines, "Capital", 0, capital);
  else push(lines, "Capital", -capital, 0);
  return lines;
}

export function openingVoucher(): Voucher {
  return { id: "opening", date: "2026-04-01", number: "OB/26-27", type: "Opening", party: "", narration: "Opening balances for FY 2026-27", lines: openingLines(vouchers()) };
}

export function allVouchers() {
  return [openingVoucher(), ...vouchers()];
}

export function ledgerRows(): LedgerRow[] {
  const map = new Map<string, LedgerRow>();
  for (const voucher of allVouchers()) {
    for (const line of voucher.lines) {
      const row = map.get(line.ledger) ?? { id: line.ledger, name: line.ledger, group: ledgerGroup(line.ledger), debit: 0, credit: 0, balance: 0 };
      row.debit = round2(row.debit + line.debit);
      row.credit = round2(row.credit + line.credit);
      row.balance = round2(row.debit - row.credit);
      map.set(line.ledger, row);
    }
  }
  for (const party of readDb().parties) {
    if (!map.has(party.name)) map.set(party.name, { id: party.name, name: party.name, group: partyGroup(party.name), debit: 0, credit: 0, balance: 0 });
  }
  return Array.from(map.values()).sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}

export function statement(name: string) {
  return allVouchers().flatMap((voucher) => voucher.lines.filter((line) => line.ledger === name).map((line, index) => ({
    id: `${voucher.id}-${index}`,
    date: voucher.date,
    number: voucher.number,
    particular: `${voucher.type}${voucher.party && voucher.party !== name ? ` · ${voucher.party}` : ""}`,
    debit: line.debit,
    credit: line.credit,
  })));
}
