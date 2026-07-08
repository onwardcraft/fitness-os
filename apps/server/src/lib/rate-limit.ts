import type { Context, Next } from "hono";
import { eq } from "drizzle-orm";
import { createDb, type Db } from "./db";
import { rateLimitBuckets } from "../db/schema";

export interface RateLimitRule {
  windowMs: number;
  max: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

// Fixed-window counter backed by D1 — good enough to blunt brute-force/abuse
// traffic without a new Cloudflare binding. Not perfectly race-free under
// heavy concurrent hits on the same key (read-then-write), but the failure
// mode is "occasionally allows one extra request," never a lockout.
export async function checkRateLimit(db: Db, key: string, rule: RateLimitRule): Promise<RateLimitResult> {
  const now = Date.now();
  const [row] = await db.select().from(rateLimitBuckets).where(eq(rateLimitBuckets.key, key)).limit(1);

  if (!row || now - row.windowStart > rule.windowMs) {
    await db
      .insert(rateLimitBuckets)
      .values({ key, count: 1, windowStart: now })
      .onConflictDoUpdate({ target: rateLimitBuckets.key, set: { count: 1, windowStart: now } });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (row.count >= rule.max) {
    return { allowed: false, retryAfterSeconds: Math.ceil((row.windowStart + rule.windowMs - now) / 1000) };
  }

  await db.update(rateLimitBuckets).set({ count: row.count + 1 }).where(eq(rateLimitBuckets.key, key));
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "unknown";
}

// Picks a stricter rule for the auth actions that matter most (credential
// stuffing / signup spam / reset-request spam); everything else under
// /api/auth/* (session refresh, sign-out, etc.) gets a generous default.
const AUTH_RULES: Array<{ match: string; scope: string; rule: RateLimitRule }> = [
  { match: "sign-in", scope: "auth-signin", rule: { windowMs: 60_000, max: 8 } },
  { match: "sign-up", scope: "auth-signup", rule: { windowMs: 60_000, max: 5 } },
  { match: "forget-password", scope: "auth-reset", rule: { windowMs: 60_000, max: 3 } },
  { match: "reset-password", scope: "auth-reset", rule: { windowMs: 60_000, max: 5 } },
];
const AUTH_DEFAULT_RULE: RateLimitRule = { windowMs: 60_000, max: 30 };

export async function authRateLimitMiddleware(c: Context<{ Bindings: { DB: D1Database } }>, next: Next) {
  const db = createDb(c.env.DB);
  const path = new URL(c.req.url).pathname;
  const match = AUTH_RULES.find((r) => path.includes(r.match));
  const scope = match?.scope ?? "auth-default";
  const rule = match?.rule ?? AUTH_DEFAULT_RULE;

  const result = await checkRateLimit(db, `${scope}:${clientIp(c.req.raw)}`, rule);
  if (!result.allowed) {
    c.header("Retry-After", String(result.retryAfterSeconds));
    return c.json({ error: "Too many requests. Please try again later." }, 429);
  }
  await next();
}
