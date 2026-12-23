const encoder = new TextEncoder();

export const OPENING_PASSWORD = "Clothin@2627";

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function hashPassword(password: string, salt = hex(crypto.getRandomValues(new Uint8Array(16)))) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(`${salt}:${password}`));
  return `sha256:${salt}:${hex(new Uint8Array(digest))}`;
}

export async function passwordMatches(password: string, stored: string) {
  const [kind, salt] = stored.split(":");
  if (kind !== "sha256" || !salt) return false;
  return (await hashPassword(password, salt)) === stored;
}
