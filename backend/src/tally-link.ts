import { lookup } from "dns/promises";
import { isIP } from "net";
import { tallyCompaniesRequest, tallyMasters, tallyTrialRequest, tallyVouchers } from "@/lib/tally";
import { commit, readDb } from "@/services/memory";

export type TallyLink = { host: string; port: string; company: string };
export type TallyImport = { created: number; altered: number; ignored: number; errors: number; detail: string };

function tag(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}>([^<]*)</${name}>`, "i"));
  return match?.[1]?.trim() ?? "";
}

function privateAddress(ip: string) {
  if (ip === "127.0.0.1" || ip === "::1") return true;
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("169.254.")) return true;
  const block = ip.match(/^172\.(\d+)\./);
  return Boolean(block && Number(block[1]) >= 16 && Number(block[1]) <= 31);
}

async function assertLocal(host: string) {
  const address = isIP(host) ? host : (await lookup(host)).address;
  if (!privateAddress(address)) throw new Error("Tally must be on this computer or the office network");
}

export function readTally(): TallyLink {
  const link = readDb().tally;
  return { host: link?.host || "127.0.0.1", port: link?.port || "9000", company: link?.company || "Clothin Traders Pvt. Ltd." };
}

export function saveTally(input: TallyLink) {
  const host = input.host.trim().toLowerCase();
  const port = input.port.trim();
  const company = input.company.trim();
  if (!/^[a-z0-9.-]+$/.test(host)) throw new Error("Enter the Tally computer name or address");
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error("Enter a port from 1 to 65535");
  if (!company) throw new Error("Enter the company name as it is opened in Tally");
  return commit((draft) => {
    draft.tally = { host, port, company };
    return { ...draft.tally };
  });
}

async function postTally(xml: string) {
  const link = readTally();
  await assertLocal(link.host);
  let response: Response;
  try {
    response = await fetch(`http://${link.host}:${link.port}`, {
      method: "POST",
      headers: { "content-type": "text/xml; charset=utf-8" },
      body: xml,
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error("Tally did not answer. Open TallyPrime, load the company, and enable the HTTP server.");
  }
  const text = await response.text();
  if (!/<(ENVELOPE|RESPONSE|COMPANY)\b/i.test(text)) {
    throw new Error("That port answered, but it is not Tally. Check the port in TallyPrime HTTP settings.");
  }
  const status = tag(text, "STATUS");
  if (status === "0") throw new Error(tag(text, "DESC") || tag(text, "LINEERROR") || "Tally rejected the request");
  return text;
}

function companiesIn(xml: string) {
  const names = Array.from(xml.matchAll(/<COMPANY[^>]*NAME="([^"]+)"/gi)).map((match) => match[1]);
  const tagged = Array.from(xml.matchAll(/<NAME>([^<]+)<\/NAME>/gi)).map((match) => match[1].trim());
  return Array.from(new Set([...names, ...tagged].filter(Boolean)));
}

export async function pingTally() {
  const xml = await postTally(tallyCompaniesRequest());
  const companies = companiesIn(xml);
  const link = readTally();
  const loaded = companies.some((name) => name.toLowerCase() === link.company.toLowerCase());
  return { ok: true, companies, loaded, company: link.company, host: link.host, port: link.port };
}

function importResult(xml: string): TallyImport {
  const errors = Number(tag(xml, "ERRORS") || 0);
  const detail = tag(xml, "LINEERROR");
  if (errors > 0 || detail) throw new Error(detail || `Tally reported ${errors} import errors`);
  return {
    created: Number(tag(xml, "CREATED") || 0),
    altered: Number(tag(xml, "ALTERED") || 0),
    ignored: Number(tag(xml, "IGNORED") || 0),
    errors,
    detail: "Tally accepted the import",
  };
}

export async function pushTally(kind: "masters" | "vouchers") {
  const link = readTally();
  const xml = kind === "masters" ? tallyMasters(link.company, true) : tallyVouchers(link.company, true);
  return importResult(await postTally(xml));
}

export async function pullTrial() {
  const xml = await postTally(tallyTrialRequest(readTally().company));
  const accounts = Array.from(xml.matchAll(/<DSPDISPNAME>([^<]+)<\/DSPDISPNAME>/gi)).map((match) => match[1].trim()).filter(Boolean);
  return { accounts: accounts.slice(0, 40), count: accounts.length };
}
