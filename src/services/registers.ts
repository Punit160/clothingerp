import { assertOpenPeriod } from "@/lib/controls";
import { OPENING_PASSWORD, hashPassword } from "@/lib/secret";
import { recordAmount } from "@/lib/modules";
import { uid } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import { applyRegister } from "@/services/posting";
import type { RegisterLine, RegisterRecord } from "@/types/registers";

export type RegisterQuery = { search?: string; status?: string; from?: string; to?: string };

export function listRecords(moduleId: string, query: RegisterQuery = {}) {
  const search = query.search?.trim().toLowerCase();
  return readDb()
    .registers.filter((row) => row.module === moduleId)
    .filter((row) => (query.status && query.status !== "all" ? row.status === query.status : true))
    .filter((row) => (query.from ? row.date >= query.from : true))
    .filter((row) => (query.to ? row.date <= query.to : true))
    .filter((row) => {
      if (!search) return true;
      const haystack = [row.number, row.status, ...Object.entries(row.values).filter(([key]) => key !== "password").map(([, value]) => value), ...row.lines.flatMap((line) => [line.item, line.sku, line.hsn, line.bin ?? ""])].join(" ").toLowerCase();
      return haystack.includes(search);
    })
    .sort((a, b) => (a.date === b.date ? b.number.localeCompare(a.number) : b.date.localeCompare(a.date)))
    .map((row) => structuredClone(row));
}

export function getRecord(id: string) {
  const row = readDb().registers.find((entry) => entry.id === id);
  return row ? structuredClone(row) : null;
}

export function nextNumber(moduleId: string, prefix: string) {
  const max = readDb()
    .registers.filter((row) => row.module === moduleId)
    .reduce((highest, row) => {
      const serial = Number(row.number.slice(-5));
      return Number.isFinite(serial) ? Math.max(highest, serial) : highest;
    }, 0);
  return `${prefix}${String(max + 1).padStart(5, "0")}`;
}

export function fetchRecords(moduleId: string, query: RegisterQuery = {}) {
  return fromServer(`/api/registers/${moduleId}${qs({ ...query })}`, undefined, () => listRecords(moduleId, query));
}

async function userValues(input: { id?: string; module: string; values: Record<string, string> }) {
  if (input.module !== "users") return input.values;
  const current = input.id ? readDb().registers.find((row) => row.id === input.id) : undefined;
  const typed = input.values.password?.trim() ?? "";
  if (typed.startsWith("sha256:")) return input.values;
  if (typed) return { ...input.values, password: await hashPassword(typed) };
  if (current?.values.password) return { ...input.values, password: current.values.password };
  return { ...input.values, password: await hashPassword(OPENING_PASSWORD) };
}

export async function saveRecord(input: { id?: string; module: string; number: string; date: string; status: string; values: Record<string, string>; lines: RegisterLine[] }) {
  assertOpenPeriod(input.date, input.module);
  const values = await userValues(input);
  const body = { ...input, values };
  return fromServer("/api/registers", { method: "POST", body: JSON.stringify(body) }, () => commit((draft) => {
    const lines = input.lines.map((line) => ({ ...line, id: line.id || uid("ln") }));
    const current = input.id ? draft.registers.find((row) => row.id === input.id) : undefined;
    const previous = current ? structuredClone(current) : undefined;
    if (previous) applyRegister(draft, previous, -1);
    if (input.id && current) {
      current.number = input.number;
      current.date = input.date;
      current.status = input.status;
      current.values = { ...values, number: input.number, status: input.status };
      current.lines = lines;
      applyRegister(draft, current, 1);
      return structuredClone(current);
    }
    draft.seq.reg += 1;
    const created: RegisterRecord = {
      id: `${input.module}_${draft.seq.reg}`,
      module: input.module,
      number: input.number,
      date: input.date,
      status: input.status,
      values: { ...values, number: input.number, status: input.status },
      lines,
    };
    draft.registers.unshift(created);
    applyRegister(draft, created, 1);
    return structuredClone(created);
  }));
}

export function removeRecord(id: string) {
  return fromServer(`/api/registers/${id}`, { method: "DELETE" }, () => commit((draft) => {
    const current = draft.registers.find((row) => row.id === id);
    if (current) assertOpenPeriod(current.date, current.module);
    if (current) applyRegister(draft, current, -1);
    draft.registers = draft.registers.filter((row) => row.id !== id);
    return { ok: true };
  }));
}

export async function duplicateRecord(id: string, prefix: string, statuses: string[] = ["draft"]) {
  if (typeof window !== "undefined") {
    return fromServer<RegisterRecord | null>(`/api/registers/${id}/duplicate`, { method: "POST", body: JSON.stringify({ prefix, statuses }) }, () => null);
  }
  const source = getRecord(id);
  if (!source) return null;
  const status = statuses.includes("draft") ? "draft" : statuses[0];
  return saveRecord({
    module: source.module,
    number: nextNumber(source.module, prefix),
    date: source.date,
    status,
    values: { ...source.values, status },
    lines: source.lines.map((line) => ({ ...line, id: uid("ln") })),
  });
}

export function amountOf(record: RegisterRecord) {
  return recordAmount(record);
}

export function closeSessions(date: string) {
  return fromServer("/api/registers/sessions/close", { method: "POST", body: JSON.stringify({ date }) }, () => commit((draft) => {
    let closed = 0;
    draft.registers.forEach((row) => {
      if (row.module === "sessions" && row.date === date && row.status === "open") {
        row.status = "closed";
        row.values.status = "closed";
        closed += 1;
      }
    });
    return closed;
  }));
}
