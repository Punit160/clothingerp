import type { PartyValues } from "@/lib/schemas";
import { uid } from "@/lib/utils";
import { fromServer, qs } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { Party, PartyType, RecordStatus } from "@/types";

export type PartyQuery = {
  search?: string;
  type?: PartyType | "all";
  state?: string;
  status?: RecordStatus | "all";
};

function matches(party: Party, query: PartyQuery) {
  if (query.type && query.type !== "all" && party.type !== query.type) return false;
  if (query.state && query.state !== "all" && party.state !== query.state) return false;
  if (query.status && query.status !== "all" && party.status !== query.status) return false;
  const search = query.search?.trim().toLowerCase();
  if (!search) return true;
  return [party.name, party.code, party.gstin, party.city, party.phone, party.state].join(" ").toLowerCase().includes(search);
}

export async function listParties(query: PartyQuery = {}) {
  return fromServer(`/api/parties${qs({ ...query })}`, undefined, () => readDb()
    .parties.filter((party) => matches(party, query))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((party) => structuredClone(party)));
}

export async function getParty(id: string) {
  return fromServer(`/api/parties/${id}`, undefined, () => {
    const party = readDb().parties.find((row) => row.id === id);
    return party ? structuredClone(party) : null;
  });
}

export async function saveParty(values: PartyValues, id?: string) {
  return fromServer(id ? `/api/parties/${id}` : "/api/parties", { method: id ? "PUT" : "POST", body: JSON.stringify(values) }, () => commit((db) => {
    if (id) {
      const index = db.parties.findIndex((party) => party.id === id);
      if (index < 0) throw new Error("Party not found");
      const current = db.parties[index];
      const next: Party = { ...current, ...values, id: current.id, code: current.code, balance: current.balance };
      db.parties[index] = next;
      for (const doc of db.sales.concat(db.purchases)) {
        if (doc.partyId === id) {
          doc.partyName = next.name;
          doc.gstin = next.gstin;
        }
      }
      return structuredClone(next);
    }
    db.seq.party += 1;
    const next: Party = {
      ...values,
      id: uid("pty"),
      code: `P${String(db.seq.party).padStart(4, "0")}`,
      balance: 0,
    };
    db.parties.unshift(next);
    return structuredClone(next);
  }));
}

export async function deleteParty(id: string) {
  return fromServer(`/api/parties/${id}`, { method: "DELETE" }, () => commit((db) => {
    const used = db.sales.concat(db.purchases).some((doc) => doc.partyId === id);
    if (used) throw new Error("This party is used on sales or purchase documents.");
    const index = db.parties.findIndex((party) => party.id === id);
    if (index < 0) throw new Error("Party not found");
    db.parties.splice(index, 1);
    return { ok: true };
  }));
}
