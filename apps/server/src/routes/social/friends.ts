import { Hono } from "hono";
import { and, eq, inArray, ne, or } from "drizzle-orm";
import { ulid } from "ulid";
import { requireAuth, type AuthedVariables } from "../../lib/require-auth";
import { createDb, type Db } from "../../lib/db";
import { canonicalPair } from "../../lib/social";
import { todayForUser } from "../../lib/user-timezone";
import type { Bindings } from "../../index";
import { friendships, user, streaks, dailyScores, nudges, reports } from "../../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function enrichUsers(db: Db, userIds: string[], todayIso: string) {
  if (userIds.length === 0) return new Map();
  const [users, streakRows, scoreRows] = await Promise.all([
    db.select().from(user).where(inArray(user.id, userIds)),
    db.select().from(streaks).where(and(inArray(streaks.userId, userIds), eq(streaks.streakType, "peak_day"))),
    db.select().from(dailyScores).where(and(inArray(dailyScores.userId, userIds), eq(dailyScores.logDate, todayIso))),
  ]);
  const streakByUser = new Map(streakRows.map((s) => [s.userId, s]));
  const scoreByUser = new Map(scoreRows.map((s) => [s.userId, s]));
  return new Map(
    users.map((u) => [
      u.id,
      {
        id: u.id,
        name: u.name,
        streak: streakByUser.get(u.id)?.currentCount ?? 0,
        isPeakDayToday: scoreByUser.get(u.id)?.isPeakDay ?? false,
      },
    ]),
  );
}

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const today = await todayForUser(db, userId);

  const rows = await db
    .select()
    .from(friendships)
    .where(and(eq(friendships.status, "accepted"), or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId))));

  const otherIds = rows.map((r) => (r.userIdLow === userId ? r.userIdHigh : r.userIdLow));
  const enriched = await enrichUsers(db, otherIds, today);

  return c.json({ friends: otherIds.map((id) => enriched.get(id)).filter(Boolean) });
});

app.get("/requests", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db
    .select()
    .from(friendships)
    .where(
      and(
        eq(friendships.status, "pending"),
        or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId)),
        ne(friendships.requestedByUserId, userId),
      ),
    );
  const fromIds = rows.map((r) => r.requestedByUserId);
  const enriched = await enrichUsers(db, fromIds, await todayForUser(db, userId));
  return c.json({
    requests: rows.map((r) => ({ friendshipId: r.id, from: enriched.get(r.requestedByUserId) })),
  });
});

app.post("/request", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { toUserId } = await c.req.json();
  if (toUserId === userId) return c.json({ error: "cannot_friend_self" }, 400);

  const [low, high] = canonicalPair(userId, toUserId);
  const now = new Date();
  await db
    .insert(friendships)
    .values({ id: ulid(), userIdLow: low, userIdHigh: high, status: "pending", requestedByUserId: userId, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: [friendships.userIdLow, friendships.userIdHigh] });

  return c.json({ ok: true });
});

app.post("/:id/accept", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [row] = await db
    .select()
    .from(friendships)
    .where(and(eq(friendships.id, c.req.param("id")), or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId))))
    .limit(1);
  if (!row || row.requestedByUserId === userId) return c.json({ error: "not_found" }, 404);

  await db.update(friendships).set({ status: "accepted", updatedAt: new Date() }).where(eq(friendships.id, row.id));
  return c.json({ ok: true });
});

app.post("/:id/block", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  await db
    .update(friendships)
    .set({ status: "blocked", updatedAt: new Date() })
    .where(and(eq(friendships.id, c.req.param("id")), or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId))));
  return c.json({ ok: true });
});

// Reporting doesn't require an existing friendship — you can report a squad
// member you've never friended.
app.post("/report", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { targetUserId, reason, note } = await c.req.json();
  if (!targetUserId || typeof targetUserId !== "string") return c.json({ error: "target_required" }, 400);
  if (targetUserId === userId) return c.json({ error: "cannot_report_self" }, 400);
  if (!reason || typeof reason !== "string") return c.json({ error: "reason_required" }, 400);

  await db.insert(reports).values({
    id: ulid(),
    reporterUserId: userId,
    targetType: "user",
    targetId: targetUserId,
    reason,
    note: typeof note === "string" ? note.slice(0, 1000) : null,
    createdAt: new Date(),
  });
  return c.json({ ok: true });
});

app.get("/suggested", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const existing = await db
    .select()
    .from(friendships)
    .where(or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId)));
  const excludeIds = new Set([userId, ...existing.flatMap((r) => [r.userIdLow, r.userIdHigh])]);

  const rows = await db.select().from(user);
  const suggestions = rows.filter((u) => !excludeIds.has(u.id)).slice(0, 5);
  return c.json({ suggestions: suggestions.map((u) => ({ id: u.id, name: u.name })) });
});

app.post("/nudges", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { toUserId, type } = await c.req.json();
  await db.insert(nudges).values({ id: ulid(), fromUserId: userId, toUserId, type, createdAt: new Date() });
  return c.json({ ok: true });
});

app.get("/nudges", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(nudges).where(eq(nudges.toUserId, userId));
  const fromIds = [...new Set(rows.map((r) => r.fromUserId))];
  const enriched = await enrichUsers(db, fromIds, await todayForUser(db, userId));
  return c.json({
    nudges: rows.map((r) => ({ id: r.id, type: r.type, createdAt: r.createdAt, from: enriched.get(r.fromUserId) })),
  });
});

export default app;
