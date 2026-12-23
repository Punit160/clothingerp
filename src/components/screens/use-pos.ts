"use client";

import { useEffect, useRef, useState } from "react";
import { matchBarcode } from "@/lib/barcode";
import { posTotals, settlement } from "@/lib/pos";
import { messageOf, round3, uid } from "@/lib/utils";
import { holdBill, listHolds, listPaid, loyaltyMap, payBill, recallHold } from "@/services/pos";
import { listItems } from "@/services/items";
import { listParties } from "@/services/parties";
import { toast } from "@/stores/ui-store";
import type { Item, Party, PosBill, PosLine, PosTender, TenderMode } from "@/types";

const walkIn = "pty_walkin";

export function usePos(branchId: string) {
  const scanRef = useRef<HTMLInputElement>(null);
  const customerRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [loyalty, setLoyalty] = useState<Record<string, number>>({});
  const [holds, setHolds] = useState<PosBill[]>([]);
  const [paid, setPaid] = useState<PosBill[]>([]);
  const [lines, setLines] = useState<PosLine[]>([]);
  const [customerId, setCustomerId] = useState(walkIn);
  const [tenders, setTenders] = useState<PosTender[]>([]);
  const [code, setCode] = useState("");
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState("");
  const [panel, setPanel] = useState<"pay" | "recall" | "return">("pay");
  const [last, setLast] = useState<PosBill | null>(null);

  const customer = customers.find((party) => party.id === customerId) ?? customers.find((party) => party.id === walkIn) ?? null;
  const totals = posTotals(lines, customer?.stateCode ?? "27");
  const math = settlement(totals.total, tenders);

  const focusScan = () => window.setTimeout(() => scanRef.current?.focus(), 0);

  const pushLine = (current: PosLine[], hit: { item: Item; size: string; sku: string; barcode: string }) => {
    const index = current.findIndex((line) => line.barcode === hit.barcode && line.qty > 0);
    if (index < 0) {
      return [...current, { id: uid("pl"), itemId: hit.item.id, sku: hit.sku, barcode: hit.barcode, name: hit.item.name, size: hit.size, hsn: hit.item.hsn, uom: hit.item.uom, qty: 1, rate: hit.item.salePrice, discountPct: 0, gstRate: hit.item.gstRate }];
    }
    const next = current.slice();
    next[index] = { ...next[index], qty: round3(next[index].qty + 1) };
    return next;
  };

  useEffect(() => {
    let live = true;
    Promise.all([listItems(), listParties({ status: "active" }), listHolds(), listPaid(), loyaltyMap()]).then(([itemRows, parties, held, sales, points]) => {
      if (!live) return;
      setItems(itemRows);
      setCustomers(parties.filter((party) => party.type !== "supplier"));
      setHolds(held);
      setPaid(sales);
      setLoyalty(points);
      focusScan();
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, button, a")) return;
      scanRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  const checkout = () => {
    if (!customer) throw new Error("Select a customer");
    return { branchId, customer, lines, tenders };
  };

  const refresh = async () => {
    const [held, sales, points] = await Promise.all([listHolds(), listPaid(), loyaltyMap()]);
    setHolds(held);
    setPaid(sales);
    setLoyalty(points);
  };

  const scan = (raw: string) => {
    const needle = raw.trim().toLowerCase();
    if (!needle) return;
    const hit = matchBarcode(items, raw);
    if (hit) {
      setCode("");
      setLines((current) => pushLine(current, hit));
      focusScan();
      return;
    }
    const found = items.filter((item) => item.status === "active" && `${item.name} ${item.sku} ${item.brand}`.toLowerCase().includes(needle));
    if (found.length === 1) {
      setCode("");
      setLines((current) => pushLine(current, { item: found[0], size: found[0].sizes[0] ?? "", sku: found[0].sku, barcode: found[0].barcode || found[0].sku }));
      focusScan();
      return;
    }
    if (!found.length) toast("No item for this barcode", "destructive");
    focusScan();
  };

  const addItem = (item: Item) => {
    const variant = item.variants[0];
    setCode("");
    setLines((current) => pushLine(current, {
      item,
      size: variant?.size || item.sizes[0] || "",
      sku: variant?.sku || item.sku,
      barcode: variant?.barcode || item.barcode || item.sku,
    }));
    focusScan();
  };

  const bump = (id: string, delta: number) => {
    setLines((current) => current.flatMap((line) => {
      if (line.id !== id) return [line];
      const qty = round3(line.qty + delta);
      return qty === 0 ? [] : [{ ...line, qty }];
    }));
    focusScan();
  };

  const discount = (id: string, value: number) => {
    const pct = Math.min(100, Math.max(0, value));
    setLines((current) => current.map((line) => (line.id === id ? { ...line, discountPct: pct } : line)));
  };

  const remove = (id: string) => {
    setLines((current) => current.filter((line) => line.id !== id));
    focusScan();
  };

  const addTender = (mode: TenderMode) => {
    const typed = Number(preset);
    const amount = preset.trim() && Number.isFinite(typed) ? typed : math.balance || Math.abs(totals.total);
    if (amount <= 0) return;
    setTenders((current) => [...current, { id: uid("tn"), mode, amount }]);
    setPreset("");
    focusScan();
  };

  const hold = async () => {
    try {
      const bill = await holdBill({ ...checkout(), tenders: [] });
      setLines([]);
      setTenders([]);
      setCustomerId(walkIn);
      setPanel("pay");
      await refresh();
      toast(`${bill.number} held`);
    } catch (error) {
      toast(messageOf(error), "destructive");
    }
    focusScan();
  };

  const recall = async (id: string) => {
    try {
      const bill = await recallHold(id);
      setLines(bill.lines);
      setCustomerId(bill.customerId);
      setTenders([]);
      setPanel("pay");
      await refresh();
      toast(`${bill.number} recalled`);
    } catch (error) {
      toast(messageOf(error), "destructive");
    }
    focusScan();
  };

  const loadReturn = (bill: PosBill) => {
    setLines(bill.lines.map((line) => ({ ...line, id: uid("pl"), qty: -Math.abs(line.qty) })));
    setCustomerId(bill.customerId);
    setTenders([]);
    setPanel("pay");
    toast("Return loaded. Scan the exchange item.");
    focusScan();
  };

  const pay = async () => {
    try {
      const exact = !tenders.length && totals.total > 0 ? [{ id: uid("tn"), mode: "cash" as const, amount: totals.total }] : tenders;
      const result = await payBill({ ...checkout(), tenders: exact });
      setLast(result.bill);
      setLines([]);
      setTenders([]);
      setCustomerId(walkIn);
      setPanel("pay");
      await refresh();
      const change = result.change > 0 ? ` · change ${result.change.toFixed(2)}` : "";
      toast(`${result.bill.number} paid${change}`);
    } catch (error) {
      toast(messageOf(error), "destructive");
    }
    focusScan();
  };

  const actions = useRef({ hold, pay });
  actions.current = { hold, pay };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault();
        customerRef.current?.focus();
      } else if (event.key === "F4") {
        event.preventDefault();
        setPanel("pay");
        window.setTimeout(() => amountRef.current?.focus(), 0);
      } else if (event.key === "F8") {
        event.preventDefault();
        void actions.current.hold();
      } else if (event.key === "F9") {
        event.preventDefault();
        void actions.current.pay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return {
    scanRef, customerRef, amountRef, items, customers, loyalty, holds, paid, lines, tenders, customer, totals, math, code, setCode, query, setQuery, preset, setPreset, panel, setPanel, last,
    scan, addItem, bump, discount, remove, setCustomerId, addTender, setTenders, hold, recall, loadReturn, pay, focusScan,
  };
}
