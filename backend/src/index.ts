import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import express from "express";
import { OPENING_PASSWORD, hashPassword } from "@/lib/secret";
import { messageOf } from "@/lib/utils";
import { MODULES } from "@/lib/catalog";
import { suggestBin } from "@/lib/bins";
import { exportDb, loadDb, readDb, setPersist, type Database } from "@/services/memory";
import { mount } from "./routes";

const root = dirname(fileURLToPath(import.meta.url));
const file = join(root, "../data/books.json");
mkdirSync(dirname(file), { recursive: true });

if (existsSync(file)) loadDb(JSON.parse(readFileSync(file, "utf8")) as Database);
else writeFileSync(file, JSON.stringify(exportDb()));

const books = readDb();
const hrModules = new Set(["employees", "attendance", "payroll", "leave", "holidays"]);
const kept = books.registers.filter((row) => !hrModules.has(row.module));
if (kept.length !== books.registers.length) {
  books.registers = kept;
  writeFileSync(file, JSON.stringify(exportDb()));
}

async function sealPasswords() {
  let dirty = false;
  for (const row of books.registers) {
    if (row.module !== "users" || row.values.password?.startsWith("sha256:")) continue;
    row.values.password = await hashPassword(OPENING_PASSWORD);
    dirty = true;
  }
  if (dirty) writeFileSync(file, JSON.stringify(exportDb()));
}

const lined = new Set(MODULES.filter((mod) => mod.lines).map((mod) => mod.id));
let lineDirty = false;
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
  lineDirty = true;
}
if (lineDirty) writeFileSync(file, JSON.stringify(exportDb()));

const binMods = new Set(MODULES.filter((mod) => mod.lineBins).map((mod) => mod.id));
let binDirty = false;
for (const record of books.registers) {
  if (!binMods.has(record.module)) continue;
  for (const line of record.lines) {
    if (line.bin) continue;
    line.bin = record.values.bin || (line.item ? suggestBin(line.item) : "");
    if (line.bin) binDirty = true;
  }
}
for (const grn of books.grns) {
  for (const line of grn.lines) {
    if (line.bin) continue;
    line.bin = suggestBin(line.name);
    binDirty = true;
  }
}
if (binDirty) writeFileSync(file, JSON.stringify(exportDb()));

if (!books.tally?.host) {
  books.tally = { host: "127.0.0.1", port: "9000", company: "Clothin Traders Pvt. Ltd." };
  writeFileSync(file, JSON.stringify(exportDb()));
}

await sealPasswords();

setPersist(() => writeFileSync(file, JSON.stringify(exportDb())));

const app = express();
app.use(cors());
app.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "4mb" }));
app.get("/api/health", (_req, res) => {
  res.json({ service: "clothin-erp", status: "ok" });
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
