import { Hono } from "hono";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { ProfileUpdateSchema } from "@fitness-os/shared";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import {
  profiles,
  workoutSessions,
  exerciseLogs,
  setLogs,
  workoutPrograms,
  programDays,
  programDayExercises,
  overloadState,
  meals,
  mealEntries,
  waterLogs,
  weightLogs,
  bodyMeasurements,
  progressPhotos,
  routineItems,
  routineChecks,
  dailyScores,
  activityLogs,
  sleepLogs,
  streaks,
  equipmentInventory,
  onboardingAnswers,
  goals,
  friendships,
  squads,
  squadMembers,
  squadGoals,
  invites,
  nudges,
  session,
  account,
} from "../db/schema";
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
 * Explicitly deletes every row that references this user, in dependency
 * order (children before parents). The schema declares `onDelete: "cascade"`
 * throughout, but D1 does not enforce foreign keys by default (`PRAGMA
 * foreign_keys` is off) — relying on DB-level cascade here would silently
 * leave orphaned rows in nearly every table after "delete my account".
 * User-created `exercises`/`foods` rows are deliberately left in place: other
 * users' programs/logs may reference them by id (no cascade declared on that
 * edge), and deleting them would either dangle those references or require a
 * much larger reassignment pass — out of scope for account deletion.
 */
async function deleteAllUserData(db: Db, userId: string) {
  const sessionRows = await db.select({ id: workoutSessions.id }).from(workoutSessions).where(eq(workoutSessions.userId, userId));
  const sessionIds = sessionRows.map((s) => s.id);
  if (sessionIds.length > 0) {
    const logRows = await db.select({ id: exerciseLogs.id }).from(exerciseLogs).where(inArray(exerciseLogs.sessionId, sessionIds));
    const logIds = logRows.map((l) => l.id);
    if (logIds.length > 0) await db.delete(setLogs).where(inArray(setLogs.exerciseLogId, logIds));
    await db.delete(exerciseLogs).where(inArray(exerciseLogs.sessionId, sessionIds));
  }
  await db.delete(workoutSessions).where(eq(workoutSessions.userId, userId));

  const programRows = await db.select({ id: workoutPrograms.id }).from(workoutPrograms).where(eq(workoutPrograms.userId, userId));
  const programIds = programRows.map((p) => p.id);
  if (programIds.length > 0) {
    const dayRows = await db.select({ id: programDays.id }).from(programDays).where(inArray(programDays.programId, programIds));
    const dayIds = dayRows.map((d) => d.id);
    if (dayIds.length > 0) await db.delete(programDayExercises).where(inArray(programDayExercises.programDayId, dayIds));
    await db.delete(programDays).where(inArray(programDays.programId, programIds));
  }
  await db.delete(workoutPrograms).where(eq(workoutPrograms.userId, userId));
  await db.delete(overloadState).where(eq(overloadState.userId, userId));

  const mealRows = await db.select({ id: meals.id }).from(meals).where(eq(meals.userId, userId));
  const mealIds = mealRows.map((m) => m.id);
  if (mealIds.length > 0) await db.delete(mealEntries).where(inArray(mealEntries.mealId, mealIds));
  await db.delete(meals).where(eq(meals.userId, userId));

  await db.delete(waterLogs).where(eq(waterLogs.userId, userId));
  await db.delete(weightLogs).where(eq(weightLogs.userId, userId));
  await db.delete(bodyMeasurements).where(eq(bodyMeasurements.userId, userId));
  await db.delete(progressPhotos).where(eq(progressPhotos.userId, userId));
  await db.delete(routineChecks).where(eq(routineChecks.userId, userId));
  await db.delete(routineItems).where(eq(routineItems.userId, userId));
  await db.delete(dailyScores).where(eq(dailyScores.userId, userId));
  await db.delete(activityLogs).where(eq(activityLogs.userId, userId));
  await db.delete(sleepLogs).where(eq(sleepLogs.userId, userId));
  await db.delete(streaks).where(eq(streaks.userId, userId));
  await db.delete(equipmentInventory).where(eq(equipmentInventory.userId, userId));
  await db.delete(onboardingAnswers).where(eq(onboardingAnswers.userId, userId));
  await db.delete(goals).where(eq(goals.userId, userId));

  await db.delete(friendships).where(or(eq(friendships.userIdLow, userId), eq(friendships.userIdHigh, userId)));
  await db.delete(nudges).where(or(eq(nudges.fromUserId, userId), eq(nudges.toUserId, userId)));

  const ownedSquadRows = await db.select({ id: squads.id }).from(squads).where(eq(squads.ownerUserId, userId));
  const ownedSquadIds = ownedSquadRows.map((s) => s.id);
  if (ownedSquadIds.length > 0) {
    await db.delete(squadMembers).where(inArray(squadMembers.squadId, ownedSquadIds));
    await db.delete(squadGoals).where(inArray(squadGoals.squadId, ownedSquadIds));
    await db.delete(invites).where(inArray(invites.squadId, ownedSquadIds));
    await db.delete(squads).where(inArray(squads.id, ownedSquadIds));
  }
  // Membership rows in squads owned by someone else.
  await db.delete(squadMembers).where(eq(squadMembers.userId, userId));
  await db.delete(invites).where(eq(invites.createdByUserId, userId));

  await db.delete(profiles).where(eq(profiles.userId, userId));

  // Better Auth's own tables declare the same cascade — same enforcement gap.
  await db.delete(session).where(eq(session.userId, userId));
  await db.delete(account).where(eq(account.userId, userId));
}

/**
 * Permanently delete the account and every row that references it. Required
 * for App Store compliance (5.1.1(v)). R2 objects live outside D1 and aren't
 * touched by any DB-level delete, so progress photos are removed from the
 * bucket explicitly before the D1-side cleanup.
 */
app.delete("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);

  const photos = await db.select().from(progressPhotos).where(eq(progressPhotos.userId, userId));
  const r2Keys = photos.flatMap((p) => [p.r2Key, p.thumbnailKey].filter((k): k is string => !!k));
  await Promise.all(r2Keys.map((key) => c.env.PHOTOS.delete(key)));

  await deleteAllUserData(db, userId);
  await db.delete(user).where(eq(user.id, userId));
  return c.json({ ok: true });
});

export default app;
