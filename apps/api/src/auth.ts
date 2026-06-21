/** Minimal, production-shaped auth using WebCrypto (no extra deps; runs on Workers).
 * Passwords: PBKDF2-SHA256 (150k). Sessions: random bearer token, sha-256 stored in D1.
 * Production note: swap PBKDF2 for Argon2id and this module for Better Auth (see docs/05). */

const PBKDF2_ITERS = 150_000;

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERS, hash: "SHA-256" },
    key,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERS}$${toHex(salt.buffer)}$${toHex(bits)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iters, saltHex, hashHex] = stored.split("$");
  if (scheme !== "pbkdf2") return false;
  const salt = fromHex(saltHex);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: Number(iters), hash: "SHA-256" },
    key,
    256,
  );
  return timingSafeEqual(toHex(bits), hashHex);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Returns { token, tokenHash } — give token to client, store hash as session id. */
export function newSessionToken(): { token: string; tokenHash: Promise<string> } {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const token = toHex(raw.buffer);
  return { token, tokenHash: sha256(token) };
}

export async function sha256(s: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return toHex(digest);
}

export function ulid(): string {
  // Sortable-ish id: time prefix + random. Good enough for a single-user MVP.
  const time = Date.now().toString(36).padStart(9, "0");
  const rand = [...crypto.getRandomValues(new Uint8Array(10))]
    .map((b) => (b % 36).toString(36))
    .join("");
  return (time + rand).toUpperCase();
}
