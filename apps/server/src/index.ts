import { Hono } from "hono";
import { cors } from "hono/cors";
import { createDb } from "./lib/db";
import { createAuth } from "./lib/auth";
import { authRateLimitMiddleware } from "./lib/rate-limit";
import contact from "./routes/contact";
import onboarding from "./routes/onboarding";
import me from "./routes/me";
import exercises from "./routes/exercises";
import programs from "./routes/programs";
import sessions from "./routes/sessions";
import nutrition from "./routes/nutrition";
import body from "./routes/body";
import lifestyle from "./routes/lifestyle";
import goals from "./routes/goals";
import friends from "./routes/social/friends";
import leaderboard from "./routes/social/leaderboard";
import squads from "./routes/social/squads";
import invites from "./routes/social/invites";

export interface Bindings {
  DB: D1Database;
  PHOTOS: R2Bucket;
  BETTER_AUTH_SECRET: string;
  APP_ORIGIN_WEB: string;
  // Marketing-site origins allowed to call public endpoints (e.g. /api/contact),
  // comma-separated. Defaults to the nishaana.com apex + www.
  SITE_ORIGINS?: string;
  APP_SCHEME: string;
  // Optional — enables the Better Auth hosted dashboard (dash plugin) when set.
  BETTER_AUTH_API_KEY?: string;
  BETTER_AUTH_API_URL?: string;
  BETTER_AUTH_KV_URL?: string;
  // Optional — admin signup notifications via Resend. When RESEND_API_KEY and
  // NOTIFY_EMAIL_TO are set, each new signup emails NOTIFY_EMAIL_TO.
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL_TO?: string;
  NOTIFY_EMAIL_FROM?: string;
  // Google Apps Script web-app URL that logs each login to the tracking sheet.
  GSHEET_WEBHOOK_URL?: string;
}

export interface Variables {
  auth: ReturnType<typeof createAuth>;
}

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use("*", async (c, next) => {
  const origin = c.env.APP_ORIGIN_WEB ?? "http://localhost:8081";
  const siteOrigins = (c.env.SITE_ORIGINS ?? "https://nishaana.com,https://www.nishaana.com")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  return cors({
    origin: [origin, ...siteOrigins, `${c.env.APP_SCHEME ?? "fitnessos"}://`, "exp://"],
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })(c, next);
});

app.use("*", async (c, next) => {
  const db = createDb(c.env.DB);
  c.set("auth", createAuth(db, c.env));
  await next();
});

app.on(["POST", "GET"], "/api/auth/*", authRateLimitMiddleware, (c) => c.get("auth").handler(c.req.raw));

app.get("/api/health", (c) => c.json({ ok: true }));

app.route("/api/contact", contact);
app.route("/api/onboarding", onboarding);
app.route("/api/me", me);
app.route("/api/exercises", exercises);
app.route("/api/programs", programs);
app.route("/api/sessions", sessions);
app.route("/api/nutrition", nutrition);
app.route("/api/body", body);
app.route("/api/lifestyle", lifestyle);
app.route("/api/goals", goals);
app.route("/api/social/friends", friends);
app.route("/api/social/leaderboard", leaderboard);
app.route("/api/social/squads", squads);
app.route("/api/social/invites", invites);

export default app;
