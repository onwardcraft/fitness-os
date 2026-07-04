import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";
import { ulid } from "ulid";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import { goals, weightLogs, overloadState, streaks, exercises as exercisesTable } from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function currentValueFor(db: Db, userId: string, goal: typeof goals.$inferSelect): Promise<number | null> {
  if (goal.type === "weight") {
    const [latest] = await db.select().from(weightLogs).where(eq(weightLogs.userId, userId)).orderBy(desc(weightLogs.logDate)).limit(1);
    return latest?.weightKg ?? goal.startValue ?? null;
  }
  if (goal.type === "lift" && goal.exerciseId) {
    const [state] = await db
      .select()
      .from(overloadState)
      .where(and(eq(overloadState.userId, userId), eq(overloadState.exerciseId, goal.exerciseId)))
      .limit(1);
    return state?.bestWeightKg ?? goal.startValue ?? null;
  }
  if (goal.type === "streak") {
    const [streak] = await db.select().from(streaks).where(and(eq(streaks.userId, userId), eq(streaks.streakType, "peak_day"))).limit(1);
    return streak?.currentCount ?? 0;
  }
  return goal.startValue ?? null;
}

function progressPct(goal: typeof goals.$inferSelect, current: number | null): number {
  if (current == null) return 0;
  if (goal.type === "streak") {
    return Math.max(0, Math.min(100, Math.round((current / goal.targetValue) * 100)));
  }
  const start = goal.startValue ?? current;
  if (goal.targetValue === start) return 100;
  const pct = ((current - start) / (goal.targetValue - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt));

  const withProgress = await Promise.all(
    rows.map(async (goal) => {
      const current = await currentValueFor(db, userId, goal);
      return { ...goal, currentValue: current, progressPct: progressPct(goal, current) };
    }),
  );

  return c.json({ goals: withProgress });
});

app.post("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const body = await c.req.json();
  const { type, title, targetValue, exerciseId, targetDate } = body;

  const id = ulid();
  const now = new Date();

  // Snapshot the starting value so progress % has a baseline.
  const draftGoal = { id, userId, type, title, exerciseId: exerciseId ?? null, targetValue, targetDate: targetDate ?? null, achievedAt: null, createdAt: now };
  const startValue = await currentValueFor(db, userId, draftGoal as typeof goals.$inferSelect);

  await db.insert(goals).values({ ...draftGoal, startValue });
  const [goal] = await db.select().from(goals).where(eq(goals.id, id)).limit(1);
  return c.json({ goal });
});

app.delete("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  await db.delete(goals).where(and(eq(goals.id, c.req.param("id")), eq(goals.userId, userId)));
  return c.json({ ok: true });
});

// Convenience for the goal-creation UI: exercises with a tracked best weight,
// to populate a "which lift?" picker.
app.get("/lift-options", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db
    .select({ exerciseId: overloadState.exerciseId, exerciseName: exercisesTable.name, bestWeightKg: overloadState.bestWeightKg })
    .from(overloadState)
    .innerJoin(exercisesTable, eq(exercisesTable.id, overloadState.exerciseId))
    .where(eq(overloadState.userId, userId));
  return c.json({ options: rows });
});

export default app;
