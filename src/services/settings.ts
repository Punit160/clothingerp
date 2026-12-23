import { fromServer } from "@/services/http";
import { commit, readDb } from "@/services/memory";
import type { CompanyProfile, Preferences } from "@/types/registers";

export function getCompany() {
  return structuredClone(readDb().companyProfile);
}

export function saveCompany(profile: CompanyProfile) {
  return fromServer("/api/settings/company", { method: "PUT", body: JSON.stringify(profile) }, () => commit((draft) => {
    draft.companyProfile = { ...profile };
    return structuredClone(draft.companyProfile);
  }));
}

export function getPreferences() {
  return structuredClone(readDb().preferences);
}

export function savePreferences(preferences: Preferences) {
  return fromServer("/api/settings/preferences", { method: "PUT", body: JSON.stringify(preferences) }, () => commit((draft) => {
    draft.preferences = { ...preferences };
    return structuredClone(draft.preferences);
  }));
}
