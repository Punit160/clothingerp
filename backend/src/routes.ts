import type { Express, Request, Response } from "express";
import { authenticate } from "@/services/auth";
import { getDashboardView } from "@/services/dashboard";
import { deleteDoc, getDoc, listDocs, saveDoc } from "@/services/documents";
import { deleteGrn, getGrn, listGrns, saveGrn } from "@/services/grn";
import { deleteItem, deleteItems, getItem, importItems, listBrands, listItems, saveItem, setItemsStatus } from "@/services/items";
import { deleteParty, getParty, listParties, saveParty } from "@/services/parties";
import { holdBill, listHolds, listPaid, loyaltyMap, payBill, recallHold } from "@/services/pos";
import { closeSessions, duplicateRecord, fetchRecords, getRecord, removeRecord, saveRecord } from "@/services/registers";
import { getDashboard, gstSummary, partyReport } from "@/services/reports";
import { getCompany, getPreferences, saveCompany, savePreferences } from "@/services/settings";
import { pingTally, pullTrial, pushTally, readTally, saveTally } from "./tally-link";
import { listStock, setOnHand } from "@/services/stock";
import type { DocKind } from "@/types";
import { messageOf } from "@/lib/utils";

function text(req: Request, key: string) {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

function flag(req: Request, key: string) {
  return text(req, key) === "true";
}

function rate(req: Request) {
  const value = text(req, "gstRate");
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function send(res: Response, value: unknown) {
  res.json(value === undefined ? null : value);
}

function guard(run: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response) => {
    run(req, res).catch((error: unknown) => {
      if (!res.headersSent) res.status(400).json({ error: messageOf(error) });
    });
  };
}

function docs(kind: DocKind) {
  const base = kind === "sale" ? "/api/sales" : "/api/purchases";
  return { kind, base };
}

export function mount(app: Express) {
  app.post("/api/login", async (req, res) => {
    try {
      const login = typeof req.body?.login === "string" ? req.body.login : "";
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      const user = await authenticate(login, password);
      if (!user) {
        res.status(401).json({ error: "The employee code or password is not recognised" });
        return;
      }
      send(res, user);
    } catch (error) {
      if (!res.headersSent) res.status(400).json({ error: messageOf(error) });
    }
  });

  app.get("/api/parties", guard(async (req, res) => {
    send(res, await listParties({ search: text(req, "search"), type: text(req, "type") as never, state: text(req, "state"), status: text(req, "status") as never }));
  }));
  app.get("/api/parties/:id", guard(async (req, res) => send(res, await getParty(req.params.id))));
  app.post("/api/parties", guard(async (req, res) => send(res, await saveParty(req.body))));
  app.put("/api/parties/:id", guard(async (req, res) => send(res, await saveParty(req.body, req.params.id))));
  app.delete("/api/parties/:id", guard(async (req, res) => send(res, await deleteParty(req.params.id))));

  app.get("/api/items/brands", guard(async (_req, res) => send(res, await listBrands())));
  app.post("/api/items/status", guard(async (req, res) => send(res, await setItemsStatus(req.body.ids, req.body.status))));
  app.post("/api/items/delete", guard(async (req, res) => send(res, await deleteItems(req.body.ids))));
  app.post("/api/items/import", guard(async (req, res) => send(res, await importItems(req.body.text ?? ""))));
  app.get("/api/items", guard(async (req, res) => {
    send(res, await listItems({ search: text(req, "search"), category: text(req, "category") as never, brand: text(req, "brand"), gstRate: rate(req), status: text(req, "status") as never, lowOnly: flag(req, "lowOnly") }));
  }));
  app.get("/api/items/:id", guard(async (req, res) => send(res, await getItem(req.params.id))));
  app.post("/api/items", guard(async (req, res) => send(res, await saveItem(req.body))));
  app.put("/api/items/:id", guard(async (req, res) => send(res, await saveItem(req.body, req.params.id))));
  app.delete("/api/items/:id", guard(async (req, res) => send(res, await deleteItem(req.params.id))));

  for (const book of [docs("sale"), docs("purchase")]) {
    app.get(book.base, guard(async (req, res) => {
      send(res, await listDocs(book.kind, { search: text(req, "search"), status: text(req, "status") as never, from: text(req, "from"), to: text(req, "to"), supply: text(req, "supply") as never }));
    }));
    app.get(`${book.base}/:id`, guard(async (req, res) => send(res, await getDoc(book.kind, req.params.id))));
    app.post(book.base, guard(async (req, res) => send(res, await saveDoc(book.kind, req.body))));
    app.put(`${book.base}/:id`, guard(async (req, res) => send(res, await saveDoc(book.kind, req.body, req.params.id))));
    app.delete(`${book.base}/:id`, guard(async (req, res) => send(res, await deleteDoc(book.kind, req.params.id))));
  }

  app.get("/api/grn", guard(async (req, res) => send(res, await listGrns({ search: text(req, "search"), status: text(req, "status") as never, from: text(req, "from"), to: text(req, "to") }))));
  app.get("/api/grn/:id", guard(async (req, res) => send(res, await getGrn(req.params.id))));
  app.post("/api/grn", guard(async (req, res) => send(res, await saveGrn(req.body))));
  app.put("/api/grn/:id", guard(async (req, res) => send(res, await saveGrn(req.body, req.params.id))));
  app.delete("/api/grn/:id", guard(async (req, res) => send(res, await deleteGrn(req.params.id))));

  app.get("/api/stock", guard(async (req, res) => send(res, await listStock({ search: text(req, "search"), warehouse: text(req, "warehouse"), category: text(req, "category") as never, lowOnly: flag(req, "lowOnly") }))));
  app.patch("/api/stock/:id", guard(async (req, res) => send(res, await setOnHand(req.params.id, Number(req.body.qty)))));

  app.get("/api/pos/holds", guard(async (_req, res) => send(res, await listHolds())));
  app.get("/api/pos/paid", guard(async (_req, res) => send(res, await listPaid())));
  app.get("/api/pos/loyalty", guard(async (_req, res) => send(res, await loyaltyMap())));
  app.post("/api/pos/hold", guard(async (req, res) => send(res, await holdBill(req.body))));
  app.post("/api/pos/recall", guard(async (req, res) => send(res, await recallHold(req.body.id))));
  app.post("/api/pos/pay", guard(async (req, res) => send(res, await payBill(req.body))));

  app.post("/api/registers/sessions/close", guard(async (req, res) => send(res, await closeSessions(req.body.date))));
  app.get("/api/registers/:module", guard(async (req, res) => send(res, await fetchRecords(req.params.module, { search: text(req, "search"), status: text(req, "status"), from: text(req, "from"), to: text(req, "to") }))));
  app.post("/api/registers", guard(async (req, res) => send(res, await saveRecord(req.body))));
  app.post("/api/registers/:id/duplicate", guard(async (req, res) => send(res, await duplicateRecord(req.params.id, req.body.prefix, req.body.statuses))));
  app.delete("/api/registers/:id", guard(async (req, res) => send(res, await removeRecord(req.params.id))));
  app.get("/api/registers/record/:id", guard(async (req, res) => send(res, getRecord(req.params.id))));

  app.get("/api/reports/home", guard(async (_req, res) => send(res, await getDashboard())));
  app.get("/api/reports/gst", guard(async (req, res) => send(res, await gstSummary(text(req, "month") ?? ""))));
  app.get("/api/reports/:kind", guard(async (req, res) => {
    const kind = req.params.kind === "purchase" ? "purchase" : "sales";
    send(res, await partyReport(kind, text(req, "month") ?? ""));
  }));
  app.get("/api/analytics", guard(async (req, res) => send(res, getDashboardView({ from: text(req, "from") ?? "", to: text(req, "to") ?? "", storeId: text(req, "storeId") ?? "all" }))));

  app.get("/api/settings/company", guard(async (_req, res) => send(res, getCompany())));
  app.put("/api/settings/company", guard(async (req, res) => send(res, await saveCompany(req.body))));
  app.get("/api/settings/preferences", guard(async (_req, res) => send(res, getPreferences())));
  app.put("/api/settings/preferences", guard(async (req, res) => send(res, await savePreferences(req.body))));

  app.get("/api/tally", guard(async (_req, res) => send(res, readTally())));
  app.put("/api/tally", guard(async (req, res) => send(res, saveTally(req.body))));
  app.post("/api/tally/ping", guard(async (_req, res) => send(res, await pingTally())));
  app.post("/api/tally/push", guard(async (req, res) => {
    const kind = req.body?.kind === "vouchers" ? "vouchers" : "masters";
    send(res, await pushTally(kind));
  }));
  app.post("/api/tally/trial", guard(async (_req, res) => send(res, await pullTrial())));
}
