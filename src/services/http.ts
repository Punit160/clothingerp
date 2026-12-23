import { replaceDb, type Database } from "@/services/memory";

export function qs(query: Record<string, string | number | boolean | undefined | null>) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "" || value === "all" || value === false) return;
    params.set(key, String(value));
  });
  const text = params.toString();
  return text ? `?${text}` : "";
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) as { error?: string } : null;
  if (!response.ok) throw new Error(body?.error || "The books service could not complete this request");
  return body as T;
}

export async function refreshBooks() {
  replaceDb(await api<Database>("/api/books"));
}

export async function openBooks() {
  await refreshBooks();
}

export async function fromServer<T>(path: string, init: RequestInit | undefined, local: () => T | Promise<T>): Promise<T> {
  if (typeof window === "undefined") return local();
  const data = await api<T>(path, init);
  const method = (init?.method ?? "GET").toUpperCase();
  if (method !== "GET") await refreshBooks();
  return data;
}
