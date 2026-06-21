import { Hono } from "hono";
import { cors } from "hono/cors";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import {
  SignupSchema,
  LoginSchema,
  SettingsSchema,
  StartSessionSchema,
  SetUpsertSchema,
  ExerciseNoteSchema,
  FinishSessionSchema,
  WaterSchema,
  WeightSchema,
  MealEntrySchema,
  recommend,
  sessionVolume,
  estimate1RM,
  localDateString,
  localDayOfWeek,
  WEEKDAY_NAMES,
  scaleMacros,
  suggestTargets,
  type SessionExercise,
  type TodayPayload,
  type TodayExercise,
} from "@fitness-os/core";
import * as s from "./db/schema";
import { hashPassword, verifyPassword, newSessionToken, sha256, ulid } from "./auth";

type Env = { DB: D1Database; APP_ORIGIN?: string };
type Vars = { userId: string; db: DrizzleD1Database<typeof s> };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();

app.use("*", async (c, next) => {
  const handler = cors({
    origin: (o) => o ?? "*",
    allowHeaders: ["Authorization", "Content-Type"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    credentials: false,
  });
  return handler(c, next);
});

app.use("*", async (c, next) => {
  c.set("db", drizzle(c.env.DB, { schema: s }));
  await next();
});

const SESSION_DAYS = 30;

// ---- helpers -------------------------------------------------------------
function err(c: any, status: number, error: string, extra?: object) {
  return c.json({ error, ...extra }, status);
}

async function settingsFor(db: DrizzleD1Database<typeof s>, userId: string) {
  const [row] = await db.select().from(s.userSettings).where(eq(s.userSettings.userId, userId));
  return row;
}

async function recomputeOverload(
  db: DrizzleD1Database<typeof s>,
  userId: string,
  exerciseId: string,
) {
  // Pull recent set history for this exercise (last ~3 sessions worth).
  const rows = await db
    .select({
      sessionId: s.exerciseLogs.sessionId,
      performedAt: s.setLogs.performedAt,
      targetReps: s.exerciseLogs.targetReps,
      weightKg: s.setLogs.weightKg,
      reps: s.setLogs.reps,
      isWarmup: s.setLogs.isWarmup,
      isCompleted: s.setLogs.isCompleted,
    })
    .from(s.setLogs)
    .innerJoin(s.exerciseLogs, eq(s.setLogs.exerciseLogId, s.exerciseLogs.id))
    .where(and(eq(s.setLogs.userId, userId), eq(s.setLogs.exerciseId, exerciseId)))
    .orderBy(desc(s.setLogs.performedAt))
    .limit(60);

  const [ex] = await db.select().from(s.exercises).where(eq(s.exercises.id, exerciseId));
  const isCompound = !!ex?.isCompound;

  // Group into sessions, newest first.
  const bySession = new Map<string, SessionExercise>();
  let best = { weight: 0, volume: 0, est1rm: 0 };
  for (const r of rows) {
    if (!bySession.has(r.sessionId)) {
      bySession.set(r.sessionId, {
        sessionId: r.sessionId,
        performedAt: r.performedAt,
        targetReps: r.targetReps ?? 8,
        isCompound,
        sets: [],
      });
    }
    bySession.get(r.sessionId)!.sets.push({
      weightKg: r.weightKg ?? 0,
      reps: r.reps ?? 0,
      isWarmup: !!r.isWarmup,
      isCompleted: !!r.isCompleted,
    });
    if ((r.weightKg ?? 0) > best.weight) best.weight = r.weightKg ?? 0;
    best.est1rm = Math.max(best.est1rm, estimate1RM(r.weightKg ?? 0, r.reps ?? 0));
  }
  const sessions = [...bySession.values()].sort((a, b) => b.performedAt - a.performedAt).slice(0, 3);
  for (const se of sessions) best.volume = Math.max(best.volume, sessionVolume(se.sets));

  const rec = recommend(sessions);
  await db
    .insert(s.overloadState)
    .values({
      userId,
      exerciseId,
      bestWeightKg: best.weight,
      bestVolumeKg: best.volume,
      est1rmKg: best.est1rm,
      recommendation: JSON.stringify(rec),
      updatedAt: Date.now(),
    })
    .onConflictDoUpdate({
      target: [s.overloadState.userId, s.overloadState.exerciseId],
      set: {
        bestWeightKg: best.weight,
        bestVolumeKg: best.volume,
        est1rmKg: best.est1rm,
        recommendation: JSON.stringify(rec),
        updatedAt: Date.now(),
      },
    });
  return rec;
}

// ---- health --------------------------------------------------------------
app.get("/api/health", (c) => c.json({ ok: true, ts: Date.now() }));

// ---- auth ----------------------------------------------------------------
app.post("/api/auth/signup", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) return err(c, 422, "Validation failed", { fields: flatten(parsed.error) });
  const db = c.get("db");
  const email = parsed.data.email.toLowerCase();
  const existing = await db.select().from(s.users).where(eq(s.users.email, email));
  if (existing.length) return err(c, 409, "Email already registered");

  const userId = ulid();
  const ts = Date.now();
  await db.insert(s.users).values({
    id: userId,
    name: parsed.data.name,
    email,
    emailVerified: 1, // MVP: auto-verify; production sends email (docs/02 §4)
    passwordHash: await hashPassword(parsed.data.password),
    createdAt: ts,
  });
  await db.insert(s.userSettings).values({ userId, updatedAt: ts });
  await seedStarterFor(db, userId, ts);

  return c.json({ data: await issueSession(db, userId) }, 201);
});

app.post("/api/auth/login", async (c) => {
  const parsed = LoginSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const [user] = await db
    .select()
    .from(s.users)
    .where(eq(s.users.email, parsed.data.email.toLowerCase()));
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash)))
    return err(c, 401, "Invalid email or password");
  return c.json({ data: await issueSession(db, user.id) });
});

async function issueSession(db: DrizzleD1Database<typeof s>, userId: string) {
  const { token, tokenHash } = newSessionToken();
  await db.insert(s.authSessions).values({
    id: await tokenHash,
    userId,
    expiresAt: Date.now() + SESSION_DAYS * 86400_000,
    createdAt: Date.now(),
  });
  const [user] = await db.select().from(s.users).where(eq(s.users.id, userId));
  return { token, user: { id: user.id, name: user.name, email: user.email } };
}

// ---- auth guard ----------------------------------------------------------
app.use("/api/*", async (c, next) => {
  const open = ["/api/health", "/api/auth/signup", "/api/auth/login"];
  if (open.includes(new URL(c.req.url).pathname) || c.req.method === "OPTIONS") return next();
  const auth = c.req.header("Authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return err(c, 401, "Not authenticated");
  const db = c.get("db");
  const [session] = await db.select().from(s.authSessions).where(eq(s.authSessions.id, await sha256(token)));
  if (!session || session.expiresAt < Date.now()) return err(c, 401, "Session expired");
  c.set("userId", session.userId);
  await next();
});

app.post("/api/auth/logout", async (c) => {
  const token = c.req.header("Authorization")!.slice(7);
  await c.get("db").delete(s.authSessions).where(eq(s.authSessions.id, await sha256(token)));
  return c.json({ data: { ok: true } });
});

app.get("/api/me", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const [user] = await db.select().from(s.users).where(eq(s.users.id, userId));
  const settings = await settingsFor(db, userId);
  return c.json({ data: { user: { id: user.id, name: user.name, email: user.email }, settings } });
});

app.put("/api/me/settings", async (c) => {
  const parsed = SettingsSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed", { fields: flatten(parsed.error) });
  const db = c.get("db");
  const userId = c.get("userId");
  await db
    .update(s.userSettings)
    .set({ ...parsed.data, onboardingDone: 1, updatedAt: Date.now() })
    .where(eq(s.userSettings.userId, userId));
  return c.json({ data: await settingsFor(db, userId) });
});

// ---- exercises & programs ------------------------------------------------
app.get("/api/exercises", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const cat = c.req.query("category");
  const list = await db
    .select()
    .from(s.exercises)
    .where(
      and(
        cat ? eq(s.exercises.category, cat) : undefined,
        sql`(${s.exercises.userId} IS NULL OR ${s.exercises.userId} = ${userId})`,
      ),
    )
    .orderBy(s.exercises.name);
  return c.json({ data: list });
});

app.get("/api/programs", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const programs = await db.select().from(s.workoutPrograms).where(eq(s.workoutPrograms.userId, userId));
  const days = await db.select().from(s.workoutDays).where(eq(s.workoutDays.userId, userId)).orderBy(s.workoutDays.orderIndex);
  return c.json({ data: programs.map((p) => ({ ...p, days: days.filter((d) => d.programId === p.id) })) });
});

// ---- today ---------------------------------------------------------------
app.get("/api/today", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const settings = await settingsFor(db, userId);
  const tz = settings?.timezone ?? "UTC";
  const today = localDateString(tz);
  const dow = localDayOfWeek(tz);

  // active program's day for this weekday
  const [program] = await db
    .select()
    .from(s.workoutPrograms)
    .where(and(eq(s.workoutPrograms.userId, userId), eq(s.workoutPrograms.isActive, 1)));
  let day = null as typeof s.workoutDays.$inferSelect | null;
  if (program) {
    const [d] = await db
      .select()
      .from(s.workoutDays)
      .where(and(eq(s.workoutDays.programId, program.id), eq(s.workoutDays.dayOfWeek, dow)));
    day = d ?? null;
  }

  const exercises: TodayExercise[] = [];
  if (day) {
    const dex = await db
      .select({
        de: s.dayExercises,
        ex: s.exercises,
      })
      .from(s.dayExercises)
      .innerJoin(s.exercises, eq(s.dayExercises.exerciseId, s.exercises.id))
      .where(eq(s.dayExercises.dayId, day.id))
      .orderBy(s.dayExercises.orderIndex);

    for (const { de, ex } of dex) {
      // last time: most recent completed set for this exercise
      const [last] = await db
        .select()
        .from(s.setLogs)
        .where(and(eq(s.setLogs.userId, userId), eq(s.setLogs.exerciseId, ex.id), eq(s.setLogs.isCompleted, 1)))
        .orderBy(desc(s.setLogs.performedAt))
        .limit(1);
      const [ov] = await db
        .select()
        .from(s.overloadState)
        .where(and(eq(s.overloadState.userId, userId), eq(s.overloadState.exerciseId, ex.id)));
      const rec = ov?.recommendation ? JSON.parse(ov.recommendation) : null;
      exercises.push({
        exerciseId: ex.id,
        dayExerciseId: de.id,
        name: ex.name,
        category: ex.category,
        isCompound: !!ex.isCompound,
        targetSets: de.targetSets,
        targetReps: de.targetReps,
        restSeconds: de.restSeconds ?? 90,
        lastTime: last
          ? { topWeightKg: last.weightKg ?? 0, reps: last.reps ?? 0, date: localDateString(tz, new Date(last.performedAt)) }
          : null,
        recommendation: rec && rec.action !== "none" ? { action: rec.action, toKg: rec.toKg, reason: rec.reason } : null,
      });
    }
  }

  // goals
  const water = await db
    .select({ total: sql<number>`COALESCE(SUM(${s.waterLogs.amountMl}),0)` })
    .from(s.waterLogs)
    .where(and(eq(s.waterLogs.userId, userId), eq(s.waterLogs.logDate, today)));
  const nutri = await db
    .select({
      cal: sql<number>`COALESCE(SUM(${s.mealEntries.calories}),0)`,
      pro: sql<number>`COALESCE(SUM(${s.mealEntries.proteinG}),0)`,
    })
    .from(s.mealEntries)
    .innerJoin(s.meals, eq(s.mealEntries.mealId, s.meals.id))
    .where(and(eq(s.meals.userId, userId), eq(s.meals.logDate, today)));
  const [activeSession] = await db
    .select()
    .from(s.workoutSessions)
    .where(and(eq(s.workoutSessions.userId, userId), eq(s.workoutSessions.status, "active")))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(1);
  const [latestWeight] = await db
    .select()
    .from(s.weightLogs)
    .where(eq(s.weightLogs.userId, userId))
    .orderBy(desc(s.weightLogs.logDate))
    .limit(1);
  const completedToday = await db
    .select({ n: sql<number>`COUNT(*)` })
    .from(s.workoutSessions)
    .where(
      and(
        eq(s.workoutSessions.userId, userId),
        eq(s.workoutSessions.status, "completed"),
        gte(s.workoutSessions.startedAt, new Date(today + "T00:00:00Z").getTime()),
      ),
    );

  const payload: TodayPayload = {
    date: today,
    dayName: day?.name ?? "Rest",
    isRestDay: !day,
    activeSessionId: activeSession?.id ?? null,
    workout: { dayId: day?.id ?? null, exercises },
    goals: {
      calories: { current: Math.round(nutri[0]?.cal ?? 0), target: settings?.targetCalories ?? 2200 },
      protein: { current: Math.round(nutri[0]?.pro ?? 0), target: settings?.targetProteinG ?? 160 },
      water: { current: water[0]?.total ?? 0, target: settings?.waterGoalMl ?? 4000 },
    },
    summary: {
      workoutCompleted: (completedToday[0]?.n ?? 0) > 0,
      latestWeightKg: latestWeight?.weightKg ?? null,
    },
  };
  return c.json({ data: payload });
});

// ---- workout sessions ----------------------------------------------------
app.post("/api/sessions", async (c) => {
  const parsed = StartSessionSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");
  const ts = Date.now();

  // resolve day (explicit, or today's)
  const settings = await settingsFor(db, userId);
  let dayId = parsed.data.dayId ?? null;
  if (!dayId) {
    const dow = localDayOfWeek(settings?.timezone ?? "UTC");
    const [program] = await db
      .select()
      .from(s.workoutPrograms)
      .where(and(eq(s.workoutPrograms.userId, userId), eq(s.workoutPrograms.isActive, 1)));
    if (program) {
      const [d] = await db
        .select()
        .from(s.workoutDays)
        .where(and(eq(s.workoutDays.programId, program.id), eq(s.workoutDays.dayOfWeek, dow)));
      dayId = d?.id ?? null;
    }
  }
  if (!dayId) return err(c, 400, "No workout scheduled for today");

  const [day] = await db.select().from(s.workoutDays).where(eq(s.workoutDays.id, dayId));
  const sessionId = ulid();
  await db.insert(s.workoutSessions).values({
    id: sessionId,
    userId,
    dayId,
    name: day?.name,
    status: "active",
    startedAt: ts,
    createdAt: ts,
  });

  // seed exercise_logs from the day template
  const dex = await db
    .select()
    .from(s.dayExercises)
    .where(eq(s.dayExercises.dayId, dayId))
    .orderBy(s.dayExercises.orderIndex);
  for (const de of dex) {
    await db.insert(s.exerciseLogs).values({
      id: ulid(),
      sessionId,
      exerciseId: de.exerciseId,
      userId,
      orderIndex: de.orderIndex,
      targetSets: de.targetSets,
      targetReps: de.targetReps,
      createdAt: ts,
    });
  }
  return c.json({ data: await fullSession(db, userId, sessionId) }, 201);
});

app.get("/api/sessions/active", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const [active] = await db
    .select()
    .from(s.workoutSessions)
    .where(and(eq(s.workoutSessions.userId, userId), eq(s.workoutSessions.status, "active")))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(1);
  if (!active) return c.json({ data: null });
  return c.json({ data: await fullSession(db, userId, active.id) });
});

app.get("/api/sessions/:id", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const data = await fullSession(db, userId, c.req.param("id"));
  if (!data) return err(c, 404, "Not found");
  return c.json({ data });
});

async function fullSession(db: DrizzleD1Database<typeof s>, userId: string, sessionId: string) {
  const [session] = await db
    .select()
    .from(s.workoutSessions)
    .where(and(eq(s.workoutSessions.id, sessionId), eq(s.workoutSessions.userId, userId)));
  if (!session) return null;
  const logs = await db
    .select({ el: s.exerciseLogs, ex: s.exercises })
    .from(s.exerciseLogs)
    .innerJoin(s.exercises, eq(s.exerciseLogs.exerciseId, s.exercises.id))
    .where(eq(s.exerciseLogs.sessionId, sessionId))
    .orderBy(s.exerciseLogs.orderIndex);
  const logIds = logs.map((l) => l.el.id);
  const sets = logIds.length
    ? await db.select().from(s.setLogs).where(inArray(s.setLogs.exerciseLogId, logIds)).orderBy(s.setLogs.setIndex)
    : [];
  return {
    session,
    exercises: logs.map((l) => ({
      ...l.el,
      name: l.ex.name,
      category: l.ex.category,
      isCompound: !!l.ex.isCompound,
      sets: sets.filter((st) => st.exerciseLogId === l.el.id),
    })),
  };
}

app.post("/api/sessions/:id/sets", async (c) => {
  const parsed = SetUpsertSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed", { fields: flatten(parsed.error) });
  const db = c.get("db");
  const userId = c.get("userId");
  const d = parsed.data;

  // ownership check via exercise_log
  const [exLog] = await db
    .select()
    .from(s.exerciseLogs)
    .where(and(eq(s.exerciseLogs.id, d.exerciseLogId), eq(s.exerciseLogs.userId, userId)));
  if (!exLog) return err(c, 404, "Exercise log not found");

  const [existing] = await db
    .select()
    .from(s.setLogs)
    .where(and(eq(s.setLogs.exerciseLogId, d.exerciseLogId), eq(s.setLogs.setIndex, d.setIndex)));

  const ts = Date.now();
  if (existing) {
    await db
      .update(s.setLogs)
      .set({
        weightKg: d.weightKg ?? existing.weightKg,
        reps: d.reps ?? existing.reps,
        rpe: d.rpe ?? existing.rpe,
        isWarmup: d.isWarmup ? 1 : existing.isWarmup,
        isCompleted: d.isCompleted ?? existing.isCompleted ? 1 : 0,
        performedAt: ts,
      })
      .where(eq(s.setLogs.id, existing.id));
    return c.json({ data: { id: existing.id } });
  }
  const id = ulid();
  await db.insert(s.setLogs).values({
    id,
    exerciseLogId: d.exerciseLogId,
    userId,
    exerciseId: exLog.exerciseId,
    setIndex: d.setIndex,
    weightKg: d.weightKg ?? null,
    reps: d.reps ?? null,
    rpe: d.rpe ?? null,
    isWarmup: d.isWarmup ? 1 : 0,
    isCompleted: d.isCompleted ? 1 : 0,
    performedAt: ts,
  });
  return c.json({ data: { id } }, 201);
});

app.patch("/api/exercise-logs/:id", async (c) => {
  const parsed = ExerciseNoteSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");
  await db
    .update(s.exerciseLogs)
    .set({ notes: parsed.data.notes })
    .where(and(eq(s.exerciseLogs.id, c.req.param("id")), eq(s.exerciseLogs.userId, userId)));
  return c.json({ data: { ok: true } });
});

app.patch("/api/sessions/:id", async (c) => {
  const parsed = FinishSessionSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");
  const sessionId = c.req.param("id");
  const [session] = await db
    .select()
    .from(s.workoutSessions)
    .where(and(eq(s.workoutSessions.id, sessionId), eq(s.workoutSessions.userId, userId)));
  if (!session) return err(c, 404, "Not found");

  // totals
  const logs = await db.select().from(s.exerciseLogs).where(eq(s.exerciseLogs.sessionId, sessionId));
  const logIds = logs.map((l) => l.id);
  const sets = logIds.length
    ? await db.select().from(s.setLogs).where(inArray(s.setLogs.exerciseLogId, logIds))
    : [];
  const completed = sets.filter((x) => x.isCompleted && !x.isWarmup);
  const totalVolume = completed.reduce((v, x) => v + (x.weightKg ?? 0) * (x.reps ?? 0), 0);
  const ts = Date.now();

  await db
    .update(s.workoutSessions)
    .set({
      status: parsed.data.status,
      completedAt: ts,
      durationSec: Math.round((ts - session.startedAt) / 1000),
      totalVolumeKg: Math.round(totalVolume * 100) / 100,
      totalSets: completed.length,
      notes: parsed.data.notes ?? session.notes,
    })
    .where(eq(s.workoutSessions.id, sessionId));

  // recompute overload for each exercise in this session
  const exIds = [...new Set(logs.map((l) => l.exerciseId))];
  const recs: Record<string, unknown> = {};
  for (const exId of exIds) recs[exId] = await recomputeOverload(db, userId, exId);

  return c.json({ data: { totalVolumeKg: totalVolume, totalSets: completed.length, recommendations: recs } });
});

app.get("/api/overload/:exerciseId", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const exId = c.req.param("exerciseId");
  const [ov] = await db
    .select()
    .from(s.overloadState)
    .where(and(eq(s.overloadState.userId, userId), eq(s.overloadState.exerciseId, exId)));
  const history = await db
    .select({ performedAt: s.setLogs.performedAt, weightKg: s.setLogs.weightKg, reps: s.setLogs.reps })
    .from(s.setLogs)
    .where(and(eq(s.setLogs.userId, userId), eq(s.setLogs.exerciseId, exId), eq(s.setLogs.isCompleted, 1)))
    .orderBy(desc(s.setLogs.performedAt))
    .limit(50);
  return c.json({
    data: {
      state: ov ?? null,
      recommendation: ov?.recommendation ? JSON.parse(ov.recommendation) : null,
      history,
    },
  });
});

// ---- water / weight ------------------------------------------------------
app.post("/api/water", async (c) => {
  const parsed = WaterSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");
  const settings = await settingsFor(db, userId);
  const date = parsed.data.date ?? localDateString(settings?.timezone ?? "UTC");
  const id = ulid();
  await db.insert(s.waterLogs).values({ id, userId, logDate: date, amountMl: parsed.data.amountMl, createdAt: Date.now() });
  const [{ total }] = await db
    .select({ total: sql<number>`COALESCE(SUM(${s.waterLogs.amountMl}),0)` })
    .from(s.waterLogs)
    .where(and(eq(s.waterLogs.userId, userId), eq(s.waterLogs.logDate, date)));
  return c.json({ data: { id, totalMl: total } }, 201);
});

app.post("/api/weight", async (c) => {
  const parsed = WeightSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");
  const settings = await settingsFor(db, userId);
  const date = parsed.data.date ?? localDateString(settings?.timezone ?? "UTC");
  await db
    .insert(s.weightLogs)
    .values({ id: ulid(), userId, logDate: date, weightKg: parsed.data.weightKg, bodyFatPct: parsed.data.bodyFatPct ?? null, createdAt: Date.now() })
    .onConflictDoUpdate({
      target: [s.weightLogs.userId, s.weightLogs.logDate],
      set: { weightKg: parsed.data.weightKg, bodyFatPct: parsed.data.bodyFatPct ?? null },
    });
  return c.json({ data: { date, weightKg: parsed.data.weightKg } });
});

app.get("/api/weight", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const rows = await db
    .select()
    .from(s.weightLogs)
    .where(eq(s.weightLogs.userId, userId))
    .orderBy(desc(s.weightLogs.logDate))
    .limit(90);
  return c.json({ data: rows });
});

// ---- nutrition -----------------------------------------------------------
app.get("/api/foods", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const q = c.req.query("q");
  const rows = await db
    .select()
    .from(s.foodItems)
    .where(
      and(
        sql`(${s.foodItems.userId} IS NULL OR ${s.foodItems.userId} = ${userId})`,
        q ? sql`LOWER(${s.foodItems.name}) LIKE ${"%" + q.toLowerCase() + "%"}` : undefined,
      ),
    )
    .orderBy(s.foodItems.name)
    .limit(50);
  return c.json({ data: rows });
});

app.get("/api/nutrition/day", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const settings = await settingsFor(db, userId);
  const date = c.req.query("date") ?? localDateString(settings?.timezone ?? "UTC");
  const rows = await db
    .select({ me: s.mealEntries, meal: s.meals, food: s.foodItems })
    .from(s.mealEntries)
    .innerJoin(s.meals, eq(s.mealEntries.mealId, s.meals.id))
    .innerJoin(s.foodItems, eq(s.mealEntries.foodItemId, s.foodItems.id))
    .where(and(eq(s.meals.userId, userId), eq(s.meals.logDate, date)));
  const totals = rows.reduce(
    (t, r) => ({
      calories: t.calories + r.me.calories,
      proteinG: t.proteinG + r.me.proteinG,
      carbsG: t.carbsG + r.me.carbsG,
      fatG: t.fatG + r.me.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
  return c.json({
    data: {
      date,
      totals,
      targets: {
        calories: settings?.targetCalories,
        proteinG: settings?.targetProteinG,
        carbsG: settings?.targetCarbsG,
        fatG: settings?.targetFatG,
      },
      entries: rows.map((r) => ({ ...r.me, foodName: r.food.name, mealType: r.meal.mealType })),
    },
  });
});

app.post("/api/nutrition/entries", async (c) => {
  const parsed = MealEntrySchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return err(c, 422, "Validation failed", { fields: flatten(parsed.error) });
  const db = c.get("db");
  const userId = c.get("userId");
  const d = parsed.data;
  const [food] = await db.select().from(s.foodItems).where(eq(s.foodItems.id, d.foodItemId));
  if (!food) return err(c, 404, "Food not found");

  // find/create meal bucket for the day+type
  let [meal] = await db
    .select()
    .from(s.meals)
    .where(and(eq(s.meals.userId, userId), eq(s.meals.logDate, d.date), eq(s.meals.mealType, d.mealType)));
  if (!meal) {
    const mealId = ulid();
    await db.insert(s.meals).values({ id: mealId, userId, logDate: d.date, mealType: d.mealType, createdAt: Date.now() });
    [meal] = await db.select().from(s.meals).where(eq(s.meals.id, mealId));
  }
  const macros = scaleMacros(
    { calories: food.calories, proteinG: food.proteinG, carbsG: food.carbsG, fatG: food.fatG },
    d.quantity,
  );
  const id = ulid();
  await db.insert(s.mealEntries).values({
    id,
    mealId: meal.id,
    foodItemId: food.id,
    userId,
    quantity: d.quantity,
    calories: macros.calories,
    proteinG: macros.proteinG,
    carbsG: macros.carbsG,
    fatG: macros.fatG,
    createdAt: Date.now(),
  });
  return c.json({ data: { id, ...macros } }, 201);
});

// ---- daily timeline + score ---------------------------------------------
async function workoutBlockFor(db: DrizzleD1Database<typeof s>, userId: string, tz: string, date: string) {
  const dow = new Date(date + "T12:00:00Z").getUTCDay();
  const [program] = await db
    .select()
    .from(s.workoutPrograms)
    .where(and(eq(s.workoutPrograms.userId, userId), eq(s.workoutPrograms.isActive, 1)));
  let day: any = null;
  if (program) {
    const [d] = await db
      .select()
      .from(s.workoutDays)
      .where(and(eq(s.workoutDays.programId, program.id), eq(s.workoutDays.dayOfWeek, dow)));
    day = d ?? null;
  }
  if (!day) return { isRestDay: true, dayName: "Rest", exercises: [], sessionId: null, sessionCompleted: false };

  const dex = await db
    .select({ de: s.dayExercises, ex: s.exercises })
    .from(s.dayExercises)
    .innerJoin(s.exercises, eq(s.dayExercises.exerciseId, s.exercises.id))
    .where(eq(s.dayExercises.dayId, day.id))
    .orderBy(s.dayExercises.orderIndex);

  // find the session that belongs to this calendar date (in the user's tz)
  const recent = await db
    .select()
    .from(s.workoutSessions)
    .where(eq(s.workoutSessions.userId, userId))
    .orderBy(desc(s.workoutSessions.startedAt))
    .limit(20);
  const session = recent.find((r) => localDateString(tz, new Date(r.startedAt)) === date) ?? null;

  // completed-set counts per exercise for that session
  const doneByExercise = new Map<string, number>();
  if (session) {
    const logs = await db.select().from(s.exerciseLogs).where(eq(s.exerciseLogs.sessionId, session.id));
    const logIds = logs.map((l) => l.id);
    const sets = logIds.length
      ? await db.select().from(s.setLogs).where(inArray(s.setLogs.exerciseLogId, logIds))
      : [];
    for (const st of sets) {
      if (st.isCompleted && !st.isWarmup) doneByExercise.set(st.exerciseId, (doneByExercise.get(st.exerciseId) ?? 0) + 1);
    }
  }

  return {
    isRestDay: false,
    dayName: day.name,
    sessionId: session?.id ?? null,
    sessionCompleted: session?.status === "completed",
    exercises: dex.map(({ de, ex }) => ({
      exerciseId: ex.id,
      name: ex.name,
      targetSets: de.targetSets,
      targetReps: de.targetReps,
      completedSets: doneByExercise.get(ex.id) ?? 0,
    })),
  };
}

app.get("/api/timeline", async (c) => {
  const db = c.get("db");
  const userId = c.get("userId");
  const settings = await settingsFor(db, userId);
  const tz = settings?.timezone ?? "UTC";
  const date = c.req.query("date") ?? localDateString(tz);

  await ensureRoutine(db, userId);

  const items = await db
    .select()
    .from(s.routineItems)
    .where(and(eq(s.routineItems.userId, userId), eq(s.routineItems.isActive, 1)))
    .orderBy(s.routineItems.orderIndex);
  const checks = await db
    .select()
    .from(s.routineChecks)
    .where(and(eq(s.routineChecks.userId, userId), eq(s.routineChecks.logDate, date)));
  const checked = new Set(checks.filter((c2) => c2.completed).map((c2) => c2.routineItemId));

  const block = await workoutBlockFor(db, userId, tz, date);

  let done = 0;
  const timeline = items.map((it) => {
    let isDone: boolean;
    let workout = undefined as any;
    if (it.type === "workout") {
      workout = block;
      isDone = block.isRestDay ? true : block.sessionCompleted;
    } else {
      isDone = checked.has(it.id);
    }
    if (isDone) done++;
    return {
      id: it.id,
      time: it.time,
      title: it.type === "workout" && !block.isRestDay ? `${block.dayName} workout` : it.title,
      type: it.type,
      emoji: it.emoji,
      meta: it.meta ? JSON.parse(it.meta) : null,
      done: isDone,
      workout,
    };
  });
  const total = timeline.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  await db
    .insert(s.dailyScores)
    .values({ userId, logDate: date, done, total, pct, updatedAt: Date.now() })
    .onConflictDoUpdate({
      target: [s.dailyScores.userId, s.dailyScores.logDate],
      set: { done, total, pct, updatedAt: Date.now() },
    });

  return c.json({ data: { date, score: { done, total, pct }, timeline } });
});

app.post("/api/timeline/check", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const routineItemId = String(body.routineItemId ?? "");
  const date = String(body.date ?? "");
  const completed = body.completed !== false;
  if (!routineItemId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return err(c, 422, "Validation failed");
  const db = c.get("db");
  const userId = c.get("userId");

  // ownership
  const [item] = await db
    .select()
    .from(s.routineItems)
    .where(and(eq(s.routineItems.id, routineItemId), eq(s.routineItems.userId, userId)));
  if (!item) return err(c, 404, "Routine item not found");

  await db
    .insert(s.routineChecks)
    .values({ id: ulid(), userId, routineItemId, logDate: date, completed: completed ? 1 : 0, checkedAt: Date.now() })
    .onConflictDoUpdate({
      target: [s.routineChecks.routineItemId, s.routineChecks.logDate],
      set: { completed: completed ? 1 : 0, checkedAt: Date.now() },
    });

  // side effects: checking a water item logs water
  if (completed && item.type === "water" && item.meta) {
    const meta = JSON.parse(item.meta);
    if (meta.amountMl) {
      await db.insert(s.waterLogs).values({ id: ulid(), userId, logDate: date, amountMl: meta.amountMl, createdAt: Date.now() });
    }
  }
  return c.json({ data: { ok: true } });
});

// ---- onboarding: plan generation + apply --------------------------------
type DayTpl = { name: string; dow: number; ex: [string, number, number][] };
type WorkoutTpl = { key: string; name: string; daysPerWeek: number; summary: string; days: DayTpl[] };

const WORKOUT_TEMPLATES: WorkoutTpl[] = [
  {
    key: "full_body_3",
    name: "Full Body",
    daysPerWeek: 3,
    summary: "3 days/week — best for beginners or busy weeks. Mon/Wed/Fri.",
    days: [
      { name: "Full Body A", dow: 1, ex: [["Back Squat", 3, 8], ["Bench Press", 3, 8], ["Barbell Row", 3, 8], ["Overhead Press", 3, 10], ["Plank", 3, 1]] },
      { name: "Full Body B", dow: 3, ex: [["Deadlift", 3, 5], ["Overhead Press", 3, 8], ["Lat Pulldown", 3, 10], ["Leg Press", 3, 12], ["Barbell Curl", 3, 12]] },
      { name: "Full Body C", dow: 5, ex: [["Back Squat", 3, 8], ["Incline Dumbbell Press", 3, 10], ["Pull Up", 3, 8], ["Romanian Deadlift", 3, 10], ["Standing Calf Raise", 3, 15]] },
    ],
  },
  {
    key: "upper_lower_4",
    name: "Upper / Lower",
    daysPerWeek: 4,
    summary: "4 days/week — great balance of volume and recovery. Mon/Tue/Thu/Fri.",
    days: [
      { name: "Upper A", dow: 1, ex: [["Bench Press", 4, 8], ["Barbell Row", 4, 8], ["Overhead Press", 3, 10], ["Lat Pulldown", 3, 12], ["Barbell Curl", 3, 12], ["Triceps Pushdown", 3, 12]] },
      { name: "Lower A", dow: 2, ex: [["Back Squat", 4, 8], ["Romanian Deadlift", 3, 10], ["Leg Press", 3, 12], ["Leg Curl", 3, 12], ["Standing Calf Raise", 4, 15]] },
      { name: "Upper B", dow: 4, ex: [["Incline Dumbbell Press", 4, 10], ["Pull Up", 4, 8], ["Dumbbell Shoulder Press", 3, 10], ["Face Pull", 3, 15], ["Dip", 3, 10]] },
      { name: "Lower B", dow: 5, ex: [["Deadlift", 3, 5], ["Back Squat", 3, 10], ["Leg Press", 3, 15], ["Standing Calf Raise", 4, 15], ["Hanging Leg Raise", 3, 15]] },
    ],
  },
  {
    key: "ppl_5",
    name: "Push / Pull / Legs",
    daysPerWeek: 5,
    summary: "5–6 days/week — highest volume, for intermediate+ lifters. PPL + Upper + Legs.",
    days: [
      { name: "Push", dow: 1, ex: [["Bench Press", 4, 8], ["Overhead Press", 3, 8], ["Incline Dumbbell Press", 3, 10], ["Triceps Pushdown", 3, 12]] },
      { name: "Pull", dow: 2, ex: [["Deadlift", 3, 5], ["Pull Up", 3, 8], ["Barbell Row", 3, 8], ["Barbell Curl", 3, 12]] },
      { name: "Legs", dow: 3, ex: [["Back Squat", 4, 8], ["Romanian Deadlift", 3, 10], ["Leg Press", 3, 12], ["Standing Calf Raise", 4, 15]] },
      { name: "Upper", dow: 5, ex: [["Bench Press", 3, 8], ["Barbell Row", 3, 8], ["Overhead Press", 3, 10], ["Lat Pulldown", 3, 12]] },
      { name: "Legs + Abs", dow: 6, ex: [["Back Squat", 4, 8], ["Leg Press", 3, 12], ["Standing Calf Raise", 4, 15], ["Hanging Leg Raise", 3, 15]] },
    ],
  },
];

function dietOptions(profile: any) {
  const base = suggestTargets({
    weightKg: profile.weightKg ?? 75,
    heightCm: profile.heightCm ?? 175,
    age: profile.age ?? 25,
    gender: profile.gender ?? "male",
    activityLevel: profile.activityLevel ?? "moderate",
    goal: profile.goal ?? "recomp",
  });
  const w = profile.weightKg ?? 75;
  const highP = Math.round(w * 2.4);
  const hpFat = Math.round((base.calories * 0.2) / 9);
  const hpCarb = Math.max(0, Math.round((base.calories - highP * 4 - hpFat * 9) / 4));
  const lcCarb = Math.round(base.carbsG * 0.6);
  const lcFat = Math.round(base.fatG * 1.3);
  const lcCal = base.proteinG * 4 + lcCarb * 4 + lcFat * 9;
  return [
    { key: "balanced", name: "Balanced", desc: "Even macro split — easy to stick to.", calories: base.calories, proteinG: base.proteinG, carbsG: base.carbsG, fatG: base.fatG },
    { key: "high_protein", name: "High protein", desc: "~2.4g/kg protein — best for muscle + fat loss.", calories: base.calories, proteinG: highP, carbsG: hpCarb, fatG: hpFat },
    { key: "lower_carb", name: "Lower carb", desc: "Fewer carbs, more fat — good if carbs make you sluggish.", calories: lcCal, proteinG: base.proteinG, carbsG: lcCarb, fatG: lcFat },
  ];
}

app.post("/api/onboarding/plan", async (c) => {
  const profile = await c.req.json().catch(() => ({}));
  const days = Number(profile.daysPerWeek ?? 5);
  const recoWorkout = days <= 3 ? "full_body_3" : days === 4 ? "upper_lower_4" : "ppl_5";
  const recoDiet = profile.goal === "lose_fat" || profile.goal === "recomp" ? "high_protein" : "balanced";
  return c.json({
    data: {
      targets: suggestTargets({
        weightKg: profile.weightKg ?? 75,
        heightCm: profile.heightCm ?? 175,
        age: profile.age ?? 25,
        gender: profile.gender ?? "male",
        activityLevel: profile.activityLevel ?? "moderate",
        goal: profile.goal ?? "recomp",
      }),
      workoutOptions: WORKOUT_TEMPLATES.map((t) => ({
        key: t.key,
        name: t.name,
        daysPerWeek: t.daysPerWeek,
        summary: t.summary,
        recommended: t.key === recoWorkout,
      })),
      dietOptions: dietOptions(profile).map((d) => ({ ...d, recommended: d.key === recoDiet })),
    },
  });
});

app.post("/api/onboarding/apply", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const profile = body.profile ?? {};
  const db = c.get("db");
  const userId = c.get("userId");
  const ts = Date.now();

  const tpl = WORKOUT_TEMPLATES.find((t) => t.key === body.workoutKey) ?? WORKOUT_TEMPLATES[2];
  const diet = dietOptions(profile).find((d) => d.key === body.dietKey) ?? dietOptions(profile)[0];

  // settings + targets
  await db
    .update(s.userSettings)
    .set({
      age: profile.age ?? null,
      gender: profile.gender ?? null,
      heightCm: profile.heightCm ?? null,
      activityLevel: profile.activityLevel ?? null,
      experience: profile.experience ?? null,
      fitnessGoal: profile.goal ?? null,
      targetWeightKg: profile.targetWeightKg ?? null,
      targetCalories: diet.calories,
      targetProteinG: diet.proteinG,
      targetCarbsG: diet.carbsG,
      targetFatG: diet.fatG,
      onboardingDone: 1,
      updatedAt: ts,
    })
    .where(eq(s.userSettings.userId, userId));

  if (profile.weightKg) {
    await db
      .insert(s.weightLogs)
      .values({ id: ulid(), userId, logDate: localDateString(profile.timezone ?? "UTC"), weightKg: profile.weightKg, createdAt: ts })
      .onConflictDoUpdate({ target: [s.weightLogs.userId, s.weightLogs.logDate], set: { weightKg: profile.weightKg } });
  }

  // archive existing programs, create the chosen one
  await db.update(s.workoutPrograms).set({ isActive: 0, isArchived: 1 }).where(eq(s.workoutPrograms.userId, userId));
  const globals = await db.select().from(s.exercises).where(sql`${s.exercises.userId} IS NULL`);
  const byName = new Map(globals.map((g) => [g.name, g.id]));
  const programId = ulid();
  await db.insert(s.workoutPrograms).values({ id: programId, userId, name: tpl.name, description: tpl.summary, isActive: 1, isArchived: 0, createdAt: ts });
  for (const [di, day] of tpl.days.entries()) {
    const dayId = ulid();
    await db.insert(s.workoutDays).values({ id: dayId, programId, userId, name: day.name, dayOfWeek: day.dow, orderIndex: di, createdAt: ts });
    for (const [oi, [exName, sets, reps]] of day.ex.entries()) {
      const exId = byName.get(exName);
      if (!exId) continue;
      await db.insert(s.dayExercises).values({ id: ulid(), dayId, exerciseId: exId, userId, orderIndex: oi, targetSets: sets, targetReps: reps, restSeconds: 90 });
    }
  }
  await ensureRoutine(db, userId);
  return c.json({ data: { ok: true, program: tpl.name, targets: diet } });
});

// ---- starter seed (per new user) ----------------------------------------
async function seedStarterFor(db: DrizzleD1Database<typeof s>, userId: string, ts: number) {
  // Create a PPL-ish week mapped to the persona's schedule using GLOBAL exercises.
  const globals = await db.select().from(s.exercises).where(sql`${s.exercises.userId} IS NULL`);
  const byName = new Map(globals.map((g) => [g.name, g.id]));
  if (globals.length === 0) return; // global library not seeded yet

  const programId = ulid();
  await db.insert(s.workoutPrograms).values({
    id: programId,
    userId,
    name: "PPL + Upper / Legs",
    description: "Starter split: Push / Pull / Legs / Upper / Legs+Abs",
    isActive: 1,
    createdAt: ts,
  });

  const plan: { name: string; dow: number; ex: [string, number, number][] }[] = [
    { name: "Push", dow: 1, ex: [["Bench Press", 4, 8], ["Overhead Press", 3, 8], ["Incline Dumbbell Press", 3, 10], ["Triceps Pushdown", 3, 12]] },
    { name: "Pull", dow: 2, ex: [["Deadlift", 3, 5], ["Pull Up", 3, 8], ["Barbell Row", 3, 8], ["Barbell Curl", 3, 12]] },
    { name: "Legs", dow: 3, ex: [["Back Squat", 4, 8], ["Romanian Deadlift", 3, 10], ["Leg Press", 3, 12], ["Standing Calf Raise", 4, 15]] },
    { name: "Upper", dow: 5, ex: [["Bench Press", 3, 8], ["Barbell Row", 3, 8], ["Overhead Press", 3, 10], ["Lat Pulldown", 3, 12]] },
    { name: "Legs + Abs", dow: 6, ex: [["Back Squat", 4, 8], ["Leg Press", 3, 12], ["Standing Calf Raise", 4, 15], ["Hanging Leg Raise", 3, 15]] },
  ];

  for (const [di, day] of plan.entries()) {
    const dayId = ulid();
    await db.insert(s.workoutDays).values({ id: dayId, programId, userId, name: day.name, dayOfWeek: day.dow, orderIndex: di, createdAt: ts });
    for (const [oi, [exName, sets, reps]] of day.ex.entries()) {
      const exId = byName.get(exName);
      if (!exId) continue;
      await db.insert(s.dayExercises).values({
        id: ulid(),
        dayId,
        exerciseId: exId,
        userId,
        orderIndex: oi,
        targetSets: sets,
        targetReps: reps,
        restSeconds: 90,
      });
    }
  }

  await insertDefaultRoutine(db, userId, ts);
}

const DEFAULT_ROUTINE: { time: string; title: string; type: string; emoji: string; meta?: object }[] = [
  { time: "05:00", title: "Wake up", type: "wakeup", emoji: "☀️" },
  { time: "05:05", title: "500ml water", type: "water", emoji: "💧", meta: { amountMl: 500 } },
  { time: "05:10", title: "Coffee", type: "food", emoji: "☕" },
  { time: "05:12", title: "Creatine (5g)", type: "supplement", emoji: "💊" },
  { time: "05:20", title: "Banana (pre-workout)", type: "food", emoji: "🍌" },
  { time: "05:30", title: "Workout", type: "workout", emoji: "🏋️" },
  { time: "07:00", title: "Whey protein shake", type: "food", emoji: "🥤" },
  { time: "08:00", title: "Breakfast", type: "food", emoji: "🍳" },
  { time: "13:00", title: "Lunch", type: "food", emoji: "🍛" },
  { time: "17:00", title: "Vitamin D + Fish Oil", type: "supplement", emoji: "💊" },
  { time: "20:00", title: "Dinner", type: "food", emoji: "🍽️" },
  { time: "22:00", title: "Sleep (8h goal)", type: "sleep", emoji: "😴" },
];

async function insertDefaultRoutine(db: DrizzleD1Database<typeof s>, userId: string, ts: number) {
  for (const [i, r] of DEFAULT_ROUTINE.entries()) {
    await db.insert(s.routineItems).values({
      id: ulid(),
      userId,
      time: r.time,
      title: r.title,
      type: r.type,
      emoji: r.emoji,
      meta: r.meta ? JSON.stringify(r.meta) : null,
      orderIndex: i,
      isActive: 1,
      createdAt: ts,
    });
  }
}

// Backfill the routine for accounts created before the timeline existed.
async function ensureRoutine(db: DrizzleD1Database<typeof s>, userId: string) {
  const [existing] = await db
    .select({ id: s.routineItems.id })
    .from(s.routineItems)
    .where(eq(s.routineItems.userId, userId))
    .limit(1);
  if (!existing) await insertDefaultRoutine(db, userId, Date.now());
}

function flatten(error: { issues: { path: (string | number)[]; message: string }[] }) {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[i.path.join(".") || "_"] = i.message;
  return out;
}

export default app;
