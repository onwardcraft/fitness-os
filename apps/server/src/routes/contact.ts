import { Hono } from "hono";
import { createDb } from "../lib/db";
import { checkRateLimit, clientIp } from "../lib/rate-limit";
import { sendContactNotification } from "../lib/notify";
import type { Bindings } from "../index";

const app = new Hono<{ Bindings: Bindings }>();

const MAX_NAME = 120;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Public, unauthenticated: the marketing-site contact form posts here and we
 * email NOTIFY_EMAIL_TO. Rate-limited per IP so it can't be used as a relay. */
app.post("/", async (c) => {
  const ip = clientIp(c.req.raw);
  const db = createDb(c.env.DB);
  const limit = await checkRateLimit(db, `contact:${ip}`, { windowMs: 60_000, max: 3 });
  if (!limit.allowed) {
    return c.json({ error: "Too many messages. Please try again shortly." }, 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  let body: Record<string, unknown>;
  try {
    body = (await c.req.json()) as Record<string, unknown>;
  } catch {
    return c.json({ error: "Invalid request body." }, 400);
  }

  // Honeypot: real visitors never fill this. Accept silently so bots don't retry.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return c.json({ ok: true });
  }

  const name = String(body.name ?? "").trim().slice(0, MAX_NAME);
  const email = String(body.email ?? "").trim().slice(0, MAX_EMAIL);
  const message = String(body.message ?? "").trim().slice(0, MAX_MESSAGE);
  const source = String(body.source ?? "contact").trim().slice(0, 40);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return c.json({ error: "Please provide your name, a valid email and a message." }, 400);
  }

  const sent = await sendContactNotification(c.env, {
    name,
    email,
    message,
    source,
    ipAddress: ip,
    userAgent: c.req.header("user-agent") ?? null,
  });
  if (!sent) {
    return c.json({ error: "We couldn't send that right now. Please email hello@nishaana.com." }, 502);
  }
  return c.json({ ok: true });
});

export default app;
