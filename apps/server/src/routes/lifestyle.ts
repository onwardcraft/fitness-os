import { Hono } from "hono";
import { and, eq, gte, desc } from "drizzle-orm";
import { ulid } from "ulid";
import { computeDailyScore, updateStreak, localDateString, addDays, ActivityLogSchema, type StreakState } from "@fitness-os/shared";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import { todayForUser } from "../lib/user-timezone";
import type { Bindings } from "../index";
import {
  routineItems,
  routineChecks,
  dailyScores,
  streaks,
  waterLogs,
  workoutSessions,
  profiles,
  activityLogs,
} from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function recomputeDailyScore(db: Db, userId: string, logDate: string) {
  const items = await db.select().from(routineItems).where(and(eq(routineItems.userId, userId), eq(routineItems.isActive, true)));
  const checks = await db.select().from(routineChecks).where(and(eq(routineChecks.userId, userId), eq(routineChecks.logDate, logDate)));
  const checksByItem = new Map(checks.map((c) => [c.routineItemId, c]));

  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const tz = profile?.timezone ?? "UTC";
  const waterRows = await db.select().from(waterLogs).where(and(eq(waterLogs.userId, userId), eq(waterLogs.logDate, logDate)));
  const waterTotal = waterRows.reduce((sum, r) => sum + r.amountMl, 0);
  // Approximate "trained today" by matching completedAt's calendar date (in
  // the user's own timezone, not UTC) to logDate.
  const completedSessions = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "completed")));
  const hasWorkoutToday = completedSessions.some((s) => s.completedAt && localDateString(s.completedAt, tz) === logDate);

  let done = 0;
  for (const item of items) {
    if (item.type === "water") {
      if (profile?.waterGoalMl && waterTotal >= profile.waterGoalMl) done++;
    } else if (item.type === "workout") {
      if (hasWorkoutToday) done++;
    } else if (checksByItem.get(item.id)?.completed) {
      done++;
    }
  }

  const score = computeDailyScore(done, items.length);
  const now = new Date();
  await db
    .insert(dailyScores)
    .values({ userId, logDate, ...score, updatedAt: now })
    .onConflictDoUpdate({ target: [dailyScores.userId, dailyScores.logDate], set: { ...score, updatedAt: now } });

  const [streakRow] = await db
    .select()
    .from(streaks)
    .where(and(eq(streaks.userId, userId), eq(streaks.streakType, "peak_day")))
    .limit(1);
  const state: StreakState = streakRow
    ? { currentCount: streakRow.currentCount, bestCount: streakRow.bestCount, lastIncrementedDate: streakRow.lastIncrementedDate }
    : { currentCount: 0, bestCount: 0, lastIncrementedDate: null };
  const updated = updateStreak(state, logDate, score.isPeakDay);
  await db
    .insert(streaks)
    .values({ userId, streakType: "peak_day", ...updated })
    .onConflictDoUpdate({ target: [streaks.userId, streaks.streakType], set: updated });

  return { score, streak: updated };
}

// All routine items regardless of isActive — for the routine editor (the
// resolved daily view below only surfaces active items).
app.get("/routine-items", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(routineItems).where(eq(routineItems.userId, userId)).orderBy(routineItems.time);
  return c.json({ items: rows });
});

app.get("/routine", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const tz = profile?.timezone ?? "UTC";
  const logDate = c.req.query("date") ?? localDateString(new Date(), tz);

  const items = await db
    .select()
    .from(routineItems)
    .where(and(eq(routineItems.userId, userId), eq(routineItems.isActive, true)))
    .orderBy(routineItems.time);
  const checks = await db.select().from(routineChecks).where(and(eq(routineChecks.userId, userId), eq(routineChecks.logDate, logDate)));
  const checksByItem = new Map(checks.map((c) => [c.routineItemId, c.completed]));

  const waterRows = await db.select().from(waterLogs).where(and(eq(waterLogs.userId, userId), eq(waterLogs.logDate, logDate)));
  const waterTotal = waterRows.reduce((sum, r) => sum + r.amountMl, 0);
  const completedSessions = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "completed")));
  const hasWorkoutToday = completedSessions.some((s) => s.completedAt && localDateString(s.completedAt, tz) === logDate);

  const resolved = items.map((item) => ({
    ...item,
    completed:
      item.type === "water"
        ? !!profile?.waterGoalMl && waterTotal >= profile.waterGoalMl
        : item.type === "workout"
          ? hasWorkoutToday
          : checksByItem.get(item.id) ?? false,
  }));

  // Computed live from `resolved` (not read from `daily_scores`) so the score
  // reflects auto-completing items (water/workout) immediately — the stored
  // row only updates on a manual check and would otherwise show stale/null
  // until the user ticks something themselves.
  const done = resolved.filter((i) => i.completed).length;
  const score = computeDailyScore(done, resolved.length);

  return c.json({ logDate, items: resolved, score });
});

app.post("/routine/:itemId/check", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const routineItemId = c.req.param("itemId");
  const { logDate, completed } = await c.req.json();

  await db
    .insert(routineChecks)
    .values({ id: ulid(), userId, routineItemId, logDate, completed: !!completed, completedAt: completed ? new Date() : null })
    .onConflictDoUpdate({
      target: [routineChecks.routineItemId, routineChecks.logDate],
      set: { completed: !!completed, completedAt: completed ? new Date() : null },
    });

  const result = await recomputeDailyScore(db, userId, logDate);
  return c.json(result);
});

app.patch("/routine-items/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { isActive } = await c.req.json();
  await db
    .update(routineItems)
    .set({ isActive: !!isActive })
    .where(and(eq(routineItems.id, c.req.param("id")), eq(routineItems.userId, userId)));
  return c.json({ ok: true });
});

// Last N days of daily-score history, oldest first — powers trend charts on
// Today/Progress (a day with no rows yet simply isn't in the result; the
// client pads/labels by date rather than assuming a dense array).
app.get("/daily-scores", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const days = Math.min(90, Math.max(1, Number(c.req.query("days")) || 14));
  const since = addDays(await todayForUser(db, userId), -(days - 1));
  const rows = await db
    .select()
    .from(dailyScores)
    .where(and(eq(dailyScores.userId, userId), gte(dailyScores.logDate, since)))
    .orderBy(dailyScores.logDate);
  return c.json({ dailyScores: rows });
});

app.get("/streaks", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(streaks).where(eq(streaks.userId, userId));
  return c.json({ streaks: rows });
});

app.post("/activity", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = ActivityLogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { logDate, steps, activeMinutes } = parsed.data;
  await db
    .insert(activityLogs)
    .values({ userId, logDate, steps, activeMinutes: activeMinutes ?? null })
    .onConflictDoUpdate({ target: [activityLogs.userId, activityLogs.logDate], set: { steps, activeMinutes: activeMinutes ?? null } });
  return c.json({ ok: true });
});

app.get("/activity", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const since = c.req.query("since");
  const rows = await db
    .select()
    .from(activityLogs)
    .where(since ? and(eq(activityLogs.userId, userId), gte(activityLogs.logDate, since)) : eq(activityLogs.userId, userId));
  return c.json({ activityLogs: rows });
});

export default app;
