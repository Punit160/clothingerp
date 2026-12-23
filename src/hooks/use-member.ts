"use client";

import { useMemo } from "react";
import { useDbVersion } from "@/hooks/use-db";
import { listRecords } from "@/services/registers";
import { useUiStore } from "@/stores/ui-store";

const branches: Record<string, string> = {
  "Kalbadevi HO": "kalbadevi",
  "Andheri Store": "andheri",
  "Bhiwandi WH": "bhiwandi",
};

export function branchKey(name: string) {
  return branches[name] ?? "kalbadevi";
}

export function initials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${parts[0]?.[0] ?? "S"}${last}`.toUpperCase();
}

export function useMember() {
  const version = useDbVersion();
  const code = useUiStore((state) => state.memberCode);
  const people = useMemo(() => { void version; return listRecords("users").filter((row) => row.status === "active"); }, [version]);
  const current = people.find((row) => row.values.code === code) ?? people.find((row) => row.values.code === "EMP-001");
  const values = current?.values;
  return {
    code: values?.code ?? "EMP-001",
    name: values?.name ?? "Punit Sukhija",
    role: values?.role ?? "Owner",
    department: values?.department ?? "Management",
    branch: values?.branch ?? "Kalbadevi HO",
    people,
  };
}
