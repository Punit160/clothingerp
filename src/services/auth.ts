import { passwordMatches } from "@/lib/secret";
import { api } from "@/services/http";
import { readDb } from "@/services/memory";

export type SessionUser = {
  code: string;
  name: string;
  role: string;
  department: string;
  branch: string;
};

export async function authenticate(login: string, password: string) {
  const key = login.trim().toLowerCase();
  const row = readDb().registers.find((entry) => {
    if (entry.module !== "users" || entry.status === "inactive" || entry.values.status === "inactive") return false;
    return entry.values.code?.toLowerCase() === key || entry.values.email?.toLowerCase() === key;
  });
  if (!row?.values.password || !(await passwordMatches(password, row.values.password))) return null;
  const user: SessionUser = {
    code: row.values.code,
    name: row.values.name,
    role: row.values.role,
    department: row.values.department,
    branch: row.values.branch,
  };
  return user;
}

export function signIn(login: string, password: string) {
  return api<SessionUser>("/api/login", { method: "POST", body: JSON.stringify({ login, password }) });
}
