import { Hono } from "hono";
import { and, eq, gte, inArray, or } from "drizzle-orm";
import { addDays, localDateString } from "@fitness-os/shared";
import { requireAuth, type AuthedVariables } from "../../lib/require-auth";
import { createDb } from "../../lib/db";
import { getUserTimezone } from "../../lib/user-timezone";
import type { Bindings } from "../../index";
import { friendships, squadMembers, dailyScores, user } from "../../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const scope = c.req.query("scope") ?? "friends"; // "friends" | "squad"
  const squadId = c.req.query("squadId");
  const period = c.req.query("period") ?? "week";

  let memberIds: string[];
  if (scope === "squad" && squadId) {
    const rows = await db.select().from(squadMembers).where(eq(squadMembers.squadId, squadId));
    memberIds = rows.map((r) => r.userId);
    if (!memberIds.includes(userId)) return c.json({ entries: [] });
  } else {
    // "Friends" scope stands in for a global board — ranking against every
    // account on the platform isn't meaningful (or private-by-default sound)
    // at this stage, so we scope to the user's own accepted friend graph.
    const rows = await db
      .select()
      .from(friendships)
      .where(and(eq(friendships.status, "accepted"), or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId))));
    memberIds = [userId, ...rows.map((r) => (r.userIdLow === userId ? r.userIdHigh : r.userIdLow))];
  }

  if (memberIds.length === 0) return c.json({ entries: [] });

  const days = period === "month" ? 30 : 7;
  // "Since" is anchored to the viewer's own calendar, not UTC — the members
  // being ranked may span timezones, but the viewer's own "last 7 days" is
  // the only frame that's meaningful to show them.
  const since = addDays(localDateString(new Date(), await getUserTimezone(db, userId)), -days);

  const [scores, users] = await Promise.all([
    db.select().from(dailyScores).where(and(inArray(dailyScores.userId, memberIds), gte(dailyScores.logDate, since))),
    db.select().from(user).where(inArray(user.id, memberIds)),
  ]);

  const pointsByUser = new Map<string, number>();
  memberIds.forEach((id) => pointsByUser.set(id, 0));
  scores.forEach((s) => pointsByUser.set(s.userId, (pointsByUser.get(s.userId) ?? 0) + s.pct));

  const nameById = new Map(users.map((u) => [u.id, u.name]));
  const entries = memberIds
    .map((id) => ({ userId: id, name: nameById.get(id) ?? "Unknown", points: pointsByUser.get(id) ?? 0, isMe: id === userId }))
    .sort((a, b) => b.points - a.points);

  return c.json({ entries, period, scope });
});

export default app;
