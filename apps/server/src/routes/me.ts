import { Hono } from "hono";
import { and, eq, sql } from "drizzle-orm";
import { ProfileUpdateSchema } from "@fitness-os/shared";
import { createDb } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import { profiles, workoutSessions, dailyScores, streaks } from "../db/schema";
import { user } from "../db/auth-schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const [account] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  return c.json({
    userId,
    name: account?.name ?? null,
    email: account?.email ?? null,
    onboardingCompleted: profile?.onboardingCompletedAt != null,
    profile: profile
      ? {
          sex: profile.sex,
          birthDate: profile.birthDate,
          heightCm: profile.heightCm,
          unitsWeight: profile.unitsWeight,
          unitsLength: profile.unitsLength,
          timezone: profile.timezone,
          trainingLocation: profile.trainingLocation,
          activityLevel: profile.activityLevel,
          sleepGoalMin: profile.sleepGoalMin,
          waterGoalMl: profile.waterGoalMl,
          dietaryPreference: profile.dietaryPreference,
          dietaryRestrictions: profile.dietaryRestrictions,
        }
      : null,
  });
});

/** Update editable settings (units, goals, activity, diet, height, display name). */
app.patch("/profile", async (c) => {
  const userId = c.get("userId");
  const parsed = ProfileUpdateSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  }
  const { name, ...profileFields } = parsed.data;
  const db = createDb(c.env.DB);
  const now = new Date();

  if (name !== undefined) {
    await db.update(user).set({ name, updatedAt: now }).where(eq(user.id, userId));
  }
  if (Object.keys(profileFields).length > 0) {
    await db.update(profiles).set({ ...profileFields, updatedAt: now }).where(eq(profiles.userId, userId));
  }
  return c.json({ ok: true });
});

/** Aggregate lifetime stats — drives the achievements screen (derived, no separate table). */
app.get("/stats", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);

  const [workouts] = await db
    .select({
      completed: sql<number>`count(*)`,
      totalVolume: sql<number>`coalesce(sum(${workoutSessions.totalVolumeKg}), 0)`,
    })
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "completed")));

  const [days] = await db
    .select({
      logged: sql<number>`count(*)`,
      peakDays: sql<number>`coalesce(sum(case when ${dailyScores.isPeakDay} then 1 else 0 end), 0)`,
    })
    .from(dailyScores)
    .where(eq(dailyScores.userId, userId));

  const [streak] = await db
    .select({ current: streaks.currentCount, best: streaks.bestCount })
    .from(streaks)
    .where(and(eq(streaks.userId, userId), eq(streaks.streakType, "peak_day")))
    .limit(1);

  return c.json({
    workoutsCompleted: Number(workouts?.completed ?? 0),
    totalVolumeKg: Math.round(Number(workouts?.totalVolume ?? 0)),
    daysLogged: Number(days?.logged ?? 0),
    peakDays: Number(days?.peakDays ?? 0),
    currentStreak: streak?.current ?? 0,
    bestStreak: streak?.best ?? 0,
  });
});

/**
 * Permanently delete the account and every row that references it. All app
 * tables + Better Auth's session/account cascade on `user` delete, so removing
 * the user row wipes the user's entire footprint. Required for App Store
 * compliance (5.1.1(v)).
 */
app.delete("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  await db.delete(user).where(eq(user.id, userId));
  return c.json({ ok: true });
});

export default app;
