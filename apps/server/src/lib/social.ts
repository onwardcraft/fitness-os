/** Canonical (low, high) ordering for a friendship pair — avoids duplicate/asymmetric rows. */
export function canonicalPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

// Unambiguous alphabet (no 0/O/1/I/l) — codes are read/typed by humans.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Cryptographically strong invite/friend code. `Math.random().toString(36)`
 * is not a CSPRNG and yields ~31 bits at best; this draws from
 * `crypto.getRandomValues` (available in the Workers runtime) for a full
 * 10-char code — ~51 bits of entropy, brute-force infeasible even without
 * the rate limiting on /redeem.
 */
export function generateInviteCode(length = 10): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}
