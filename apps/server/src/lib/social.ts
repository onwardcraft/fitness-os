/** Canonical (low, high) ordering for a friendship pair — avoids duplicate/asymmetric rows. */
export function canonicalPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}
