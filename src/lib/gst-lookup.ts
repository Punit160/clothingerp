import { GSTIN_RE, stateByCode } from "@/lib/states";
import { readDb } from "@/services/memory";
import type { Party, PartyType } from "@/types";

export type GstCard = {
  name: string;
  type: PartyType;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
};

function register() {
  const seen = new Set<string>();
  const out: Party[] = [];
  for (const party of readDb().parties) {
    const gstin = party.gstin.toUpperCase();
    if (!gstin || seen.has(gstin)) continue;
    seen.add(gstin);
    out.push(party);
  }
  return out;
}

export function fetchGstin(raw: string) {
  const gstin = raw.trim().toUpperCase();
  if (!GSTIN_RE.test(gstin)) return { error: "Enter a valid 15-character GSTIN" as const };
  const state = stateByCode(gstin.slice(0, 2));
  if (!state) return { error: "The state code on this GSTIN is not recognised" as const };
  const party = register().find((row) => row.gstin.toUpperCase() === gstin);
  if (!party) {
    return {
      gstin,
      stateName: state.name,
      stateCode: state.code,
      known: false,
      note: `${gstin} is a valid ${state.name} GSTIN. It is not on the house GST register yet, so only the state was filled.`,
    };
  }
  const card: GstCard = {
    name: party.name,
    type: party.type,
    phone: party.phone,
    email: party.email,
    address: party.address,
    city: party.city,
    state: party.state,
    stateCode: party.stateCode,
  };
  return { gstin, stateName: state.name, stateCode: state.code, known: true, card, note: `Filled ${party.name} from the house GST register.` };
}
