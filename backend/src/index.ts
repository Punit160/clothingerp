import "dotenv/config";
import { existsSync, mkdirSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import express from "express";
import { OPENING_PASSWORD, hashPassword } from "@/lib/secret";
import { messageOf } from "@/lib/utils";
import { MODULES } from "@/lib/catalog";
import { suggestBin } from "@/lib/bins";
import { exportDb, loadDb, readDb, setPersist, type Database } from "@/services/memory";
import { loadBooks, saveBooks } from "./books-store";
import { prisma } from "./prisma";
import { mount } from "./routes";

const root = dirname(fileURLToPath(import.meta.url));
const dataDir = join(root, "../data");
const file = join(dataDir, "books.json");
mkdirSync(dataDir, { recursive: true });

await prisma.$connect();
const stored = await loadBooks();
if (stored) loadDb(stored);
else if (existsSync(file)) loadDb(JSON.parse(readFileSync(file, "utf8")) as Database);

const books = readDb();
const hrModules = new Set(["employees", "attendance", "payroll", "leave", "holidays"]);
const kept = books.registers.filter((row) => !hrModules.has(row.module));
if (kept.length !== books.registers.length) books.registers = kept;

async function sealPasswords() {
  for (const row of books.registers) {
    if (row.module !== "users" || row.values.password?.startsWith("sha256:")) continue;
    row.values.password = await hashPassword(OPENING_PASSWORD);
  }
}

const lined = new Set(MODULES.filter((mod) => mod.lines).map((mod) => mod.id));
for (const record of books.registers) {
  if (!lined.has(record.module) || record.lines.length) continue;
  const name = record.values.material || record.values.product || record.values.item || "";
  if (!name) continue;
  record.lines = [{
    id: `ln_${record.id}`,
    item: name,
    sku: "",
    hsn: record.values.hsn || "",
    uom: record.values.uom || "PCS",
    qty: record.values.pieces || record.values.qty || record.values.output || record.values.packed || record.values.planned || "1",
    rate: record.values.rate || "0",
    discount: "0",
    gst: "0",
  }];
}

const binMods = new Set(MODULES.filter((mod) => mod.lineBins).map((mod) => mod.id));
for (const record of books.registers) {
  if (!binMods.has(record.module)) continue;
  for (const line of record.lines) {
    if (line.bin) continue;
    line.bin = record.values.bin || (line.item ? suggestBin(line.item) : "");
  }
}
for (const grn of books.grns) {
  for (const line of grn.lines) {
    if (!line.bin) line.bin = suggestBin(line.name);
  }
}

if (!books.tally?.host) {
  books.tally = { host: "127.0.0.1", port: "9000", company: "Clothin Traders Pvt. Ltd." };
}

await sealPasswords();
await saveBooks(exportDb());

let writing = Promise.resolve();
setPersist(() => {
  writing = writing.then(() => saveBooks(exportDb())).catch((error: unknown) => {
    console.error("Could not save books to Prisma", error);
  });
});

const app = express();
app.use(cors());
app.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "4mb" }));
app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ service: "clothin-erp", status: "ok", store: "prisma" });
});
app.get("/api/books", (_req, res) => {
  res.json(exportDb());
});
mount(app);
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ error: messageOf(error) });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`Clothin API listening on http://127.0.0.1:${port}`);
});
