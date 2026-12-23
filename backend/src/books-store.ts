import type { Database } from "@/services/memory";
import type { Grn, Invoice, Item, Party, PosBill, StockRow } from "@/types";
import type { CompanyProfile, Preferences, RegisterRecord } from "@/types/registers";
import { prisma } from "./prisma";

type MetaPayload = {
  companyProfile: CompanyProfile;
  preferences: Preferences;
  tally: Database["tally"];
  seq: Database["seq"];
};

function json<T>(value: T) {
  return value as object;
}

export async function loadBooks(): Promise<Database | null> {
  const meta = await prisma.meta.findUnique({ where: { id: "books" } });
  if (!meta) return null;
  const payload = meta.payload as MetaPayload;
  const [parties, items, stock, invoices, grns, posBills, loyalty, registers] = await Promise.all([
    prisma.party.findMany(),
    prisma.item.findMany(),
    prisma.stock.findMany(),
    prisma.invoice.findMany(),
    prisma.grn.findMany(),
    prisma.posBill.findMany(),
    prisma.loyalty.findMany(),
    prisma.register.findMany(),
  ]);
  return {
    parties: parties as Party[],
    items: items.map((row) => ({
      ...row,
      aliases: row.aliases ?? undefined,
      line: (row.line ?? undefined) as Item["line"],
      stream: (row.stream ?? undefined) as Item["stream"],
      piecesPerBox: row.piecesPerBox ?? undefined,
      category: row.category as Item["category"],
      status: row.status as Item["status"],
      priceLists: row.priceLists as Item["priceLists"],
      sizes: row.sizes as string[],
      colours: row.colours as string[],
      variants: row.variants as Item["variants"],
      images: row.images as Item["images"],
    })),
    stock: stock as StockRow[],
    sales: invoices.filter((row) => row.kind === "sale").map((row) => toInvoice(row)),
    purchases: invoices.filter((row) => row.kind === "purchase").map((row) => toInvoice(row)),
    grns: grns.map((row) => ({ ...row, status: row.status as Grn["status"], lines: row.lines as Grn["lines"] })),
    posBills: posBills.filter((row) => !row.held).map((row) => toPos(row)),
    posHolds: posBills.filter((row) => row.held).map((row) => toPos(row)),
    loyalty: Object.fromEntries(loyalty.map((row) => [row.key, row.points])),
    registers: registers.map((row) => ({ ...row, values: row.values as RegisterRecord["values"], lines: row.lines as RegisterRecord["lines"] })),
    companyProfile: payload.companyProfile,
    preferences: payload.preferences,
    tally: payload.tally,
    seq: payload.seq,
  };
}

function toInvoice(row: { kind: string; status: string; lines: unknown } & Record<string, unknown>): Invoice {
  const { kind: _kind, ...doc } = row;
  return { ...(doc as unknown as Omit<Invoice, "lines" | "status">), status: row.status as Invoice["status"], lines: row.lines as Invoice["lines"] };
}

function toPos(row: { held: boolean; status: string; lines: unknown; tenders: unknown } & Record<string, unknown>): PosBill {
  const { held: _held, ...bill } = row;
  return { ...(bill as unknown as Omit<PosBill, "lines" | "tenders" | "status">), status: row.status as PosBill["status"], lines: row.lines as PosBill["lines"], tenders: row.tenders as PosBill["tenders"] };
}

export async function saveBooks(db: Database) {
  await prisma.$transaction(async (tx) => {
    await tx.party.deleteMany();
    await tx.item.deleteMany();
    await tx.stock.deleteMany();
    await tx.invoice.deleteMany();
    await tx.grn.deleteMany();
    await tx.posBill.deleteMany();
    await tx.loyalty.deleteMany();
    await tx.register.deleteMany();
    if (db.parties.length) await tx.party.createMany({ data: db.parties });
    if (db.items.length) {
      await tx.item.createMany({
        data: db.items.map((item) => ({
          ...item,
          aliases: item.aliases ?? null,
          line: item.line ?? null,
          stream: item.stream ?? null,
          piecesPerBox: item.piecesPerBox ?? null,
          priceLists: json(item.priceLists),
          sizes: json(item.sizes),
          colours: json(item.colours),
          variants: json(item.variants),
          images: json(item.images),
        })),
      });
    }
    if (db.stock.length) await tx.stock.createMany({ data: db.stock });
    const invoices = [
      ...db.sales.map((doc) => ({ ...doc, kind: "sale", lines: json(doc.lines) })),
      ...db.purchases.map((doc) => ({ ...doc, kind: "purchase", lines: json(doc.lines) })),
    ];
    if (invoices.length) await tx.invoice.createMany({ data: invoices });
    if (db.grns.length) await tx.grn.createMany({ data: db.grns.map((doc) => ({ ...doc, lines: json(doc.lines) })) });
    const bills = [
      ...db.posBills.map((bill) => ({ ...bill, held: false, lines: json(bill.lines), tenders: json(bill.tenders) })),
      ...db.posHolds.map((bill) => ({ ...bill, held: true, lines: json(bill.lines), tenders: json(bill.tenders) })),
    ];
    if (bills.length) await tx.posBill.createMany({ data: bills });
    const loyalty = Object.entries(db.loyalty).map(([key, points]) => ({ key, points }));
    if (loyalty.length) await tx.loyalty.createMany({ data: loyalty });
    if (db.registers.length) {
      await tx.register.createMany({
        data: db.registers.map((row) => ({ ...row, values: json(row.values), lines: json(row.lines) })),
      });
    }
    await tx.meta.upsert({
      where: { id: "books" },
      create: { id: "books", payload: json({ companyProfile: db.companyProfile, preferences: db.preferences, tally: db.tally, seq: db.seq }) },
      update: { payload: json({ companyProfile: db.companyProfile, preferences: db.preferences, tally: db.tally, seq: db.seq }) },
    });
  });
}
