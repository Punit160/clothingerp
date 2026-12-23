import { company } from "@/mocks/company";
import type { Grn, Invoice, Item, Party, PosBill, StockRow } from "@/types";
import type { CompanyProfile, Preferences, RegisterRecord } from "@/types/registers";

export type Database = {
  parties: Party[];
  items: Item[];
  stock: StockRow[];
  sales: Invoice[];
  purchases: Invoice[];
  grns: Grn[];
  posBills: PosBill[];
  posHolds: PosBill[];
  loyalty: Record<string, number>;
  registers: RegisterRecord[];
  companyProfile: CompanyProfile;
  preferences: Preferences;
  tally: { host: string; port: string; company: string };
  seq: { sale: number; purchase: number; party: number; grn: number; pos: number; hold: number; reg: number };
};

function owner(): RegisterRecord {
  return {
    id: "users_1",
    module: "users",
    number: "USR-00001",
    date: "2026-04-01",
    status: "active",
    lines: [],
    values: {
      number: "USR-00001",
      code: "EMP-001",
      name: "Punit Sukhija",
      email: "punit@clothin.example",
      phone: "98200 10001",
      role: "Owner",
      department: "Management",
      branch: "Kalbadevi HO",
      reportsTo: "",
      status: "active",
    },
  };
}

function initial(): Database {
  return {
    parties: [],
    items: [],
    stock: [],
    sales: [],
    purchases: [],
    grns: [],
    posBills: [],
    posHolds: [],
    loyalty: {},
    registers: [owner()],
    companyProfile: {
      legalName: company.legalName,
      tradeName: company.tradeName,
      gstin: company.gstin,
      pan: "AABCC1234R",
      cin: "U51909MH2018PTC309441",
      state: company.state,
      stateCode: company.stateCode,
      city: company.city,
      pincode: "400002",
      address: company.address,
      phone: company.phone,
      email: company.email,
      website: "https://clothin.example",
      fy: company.fy,
      bankName: "HDFC Bank, Kalbadevi",
      accountNo: "50200044121098",
      ifsc: "HDFC0000123",
    },
    preferences: {
      invoicePrefix: "SI",
      printFormat: "A4",
      lowStockAlert: "on",
      roundOff: "nearest",
      dateFormat: "DD/MM/YYYY",
      creditDays: "30",
      eInvoice: "on",
      valuation: "Moving average",
      defaultWarehouse: "Main Godown",
    },
    tally: { host: "127.0.0.1", port: "9000", company: company.legalName },
    seq: { sale: 0, purchase: 0, party: 0, grn: 0, pos: 0, hold: 0, reg: 1 },
  };
}

type Live = { db: Database; persist: (() => void) | null };

const slot = "__clothinBooks";

function live() {
  const bag = globalThis as typeof globalThis & { [slot]?: Live };
  if (!bag[slot]) bag[slot] = { db: initial(), persist: null };
  return bag[slot];
}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readDb() {
  return live().db;
}

export function exportDb() {
  return structuredClone(live().db);
}

export function loadDb(next: Database) {
  live().db = next;
}

export function replaceDb(next: Database) {
  live().db = structuredClone(next);
  notify();
}

export function setPersist(fn: (() => void) | null) {
  live().persist = fn;
}

export function commit<T>(mutator: (draft: Database) => T) {
  try {
    return mutator(live().db);
  } finally {
    notify();
    live().persist?.();
  }
}

export function resetDb() {
  live().db = initial();
  notify();
}
