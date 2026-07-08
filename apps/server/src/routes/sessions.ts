import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";
import { ulid } from "ulid";
import { sessionVolume, SetLogSchema } from "@fitness-os/shared";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import { recomputeOverloadForExercise } from "../lib/overload";
import type { Bindings } from "../index";
import {
  workoutSessions,
  exerciseLogs,
  setLogs,
  programDayExercises,
  exercises as exercisesTable,
} from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function loadSessionDetail(db: Db, sessionId: string) {
  const [session] = await db.select().from(workoutSessions).where(eq(workoutSessions.id, sessionId)).limit(1);
  if (!session) return null;
  const logs = await db
    .select({
      id: exerciseLogs.id,
      exerciseId: exerciseLogs.exerciseId,
      exerciseName: exercisesTable.name,
      orderIndex: exerciseLogs.orderIndex,
      targetSets: exerciseLogs.targetSets,
      targetRepLow: exerciseLogs.targetRepLow,
      targetRepHigh: exerciseLogs.targetRepHigh,
      targetRestSec: exerciseLogs.targetRestSec,
      targetWeightKg: exerciseLogs.targetWeightKg,
      notes: exerciseLogs.notes,
      equipmentRequired: exercisesTable.equipmentRequired,
    })
    .from(exerciseLogs)
    .innerJoin(exercisesTable, eq(exercisesTable.id, exerciseLogs.exerciseId))
    .where(eq(exerciseLogs.sessionId, sessionId))
    .orderBy(exerciseLogs.orderIndex);

  const logsWithSets = await Promise.all(
    logs.map(async (log) => {
      const sets = await db.select().from(setLogs).where(eq(setLogs.exerciseLogId, log.id)).orderBy(setLogs.setIndex);
      return { ...log, sets };
    }),
  );

  return { ...session, exerciseLogs: logsWithSets };
}

app.post("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);

  const [existingActive] = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "in_progress")))
    .limit(1);
  if (existingActive) {
    return c.json({ session: await loadSessionDetail(db, existingActive.id) });
  }

  const body = await c.req.json().catch(() => ({}));
  const programDayId: string | undefined = body?.programDayId;
  const now = new Date();
  const sessionId = ulid();

  await db.insert(workoutSessions).values({
    id: sessionId,
    userId,
    programDayId: programDayId ?? null,
    status: "in_progress",
    startedAt: now,
  });

  if (programDayId) {
    const dayExercises = await db
      .select()
      .from(programDayExercises)
      .where(eq(programDayExercises.programDayId, programDayId))
      .orderBy(programDayExercises.orderIndex);
    if (dayExercises.length > 0) {
      await db.insert(exerciseLogs).values(
        dayExercises.map((de) => ({
          id: ulid(),
          sessionId,
          exerciseId: de.exerciseId,
          orderIndex: de.orderIndex,
          targetSets: de.targetSets,
          targetRepLow: de.targetRepLow,
          targetRepHigh: de.targetRepHigh,
          targetRestSec: de.targetRestSec,
          targetWeightKg: de.targetWeightKg,
        })),
      );
    }
  }

  return c.json({ session: await loadSessionDetail(db, sessionId) });
});

app.get("/active", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [active] = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "in_progress")))
    .limit(1);
  if (!active) return c.json({ session: null });
  return c.json({ session: await loadSessionDetail(db, active.id) });
});

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.userId, userId), eq(workoutSessions.status, "completed")))
    .orderBy(desc(workoutSessions.startedAt));
  return c.json({ sessions: rows });
});

app.get("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const sessionId = c.req.param("id");
  const [owned] = await db
    .select({ id: workoutSessions.id })
    .from(workoutSessions)
    .where(and(eq(workoutSessions.id, sessionId), eq(workoutSessions.userId, userId)))
    .limit(1);
  if (!owned) return c.json({ error: "not_found" }, 404);
  const session = await loadSessionDetail(db, sessionId);
  if (!session) return c.json({ error: "not_found" }, 404);
  return c.json({ session });
});

// exerciseLogs don't carry userId directly — ownership is derived by joining
// up to the parent workout session, which does.
async function loadOwnedExerciseLog(db: Db, userId: string, exerciseLogId: string) {
  const [log] = await db
    .select({
      id: exerciseLogs.id,
      exerciseId: exerciseLogs.exerciseId,
      sessionId: exerciseLogs.sessionId,
    })
    .from(exerciseLogs)
    .innerJoin(workoutSessions, eq(workoutSessions.id, exerciseLogs.sessionId))
    .where(and(eq(exerciseLogs.id, exerciseLogId), eq(workoutSessions.userId, userId)))
    .limit(1);
  return log ?? null;
}

app.post("/:id/sets", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const parsed = SetLogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "invalid_input", issues: parsed.error.issues }, 400);
  const { exerciseLogId, setIndex, weightKg, reps, rpe, isWarmup, isCompleted, setType } = parsed.data;

  const log = await loadOwnedExerciseLog(db, userId, exerciseLogId);
  if (!log) return c.json({ error: "not_found" }, 404);

  const now = new Date();
  await db
    .insert(setLogs)
    .values({
      id: ulid(),
      exerciseLogId,
      exerciseId: log.exerciseId,
      setIndex,
      weightKg,
      reps,
      rpe: rpe ?? null,
      isWarmup: !!isWarmup,
      isCompleted: !!isCompleted,
      setType: setType ?? "normal",
      performedAt: now,
    })
    .onConflictDoUpdate({
      target: [setLogs.exerciseLogId, setLogs.setIndex],
      set: { weightKg, reps, rpe: rpe ?? null, isWarmup: !!isWarmup, isCompleted: !!isCompleted, setType: setType ?? "normal", performedAt: now },
    });

  const [set] = await db
    .select()
    .from(setLogs)
    .where(and(eq(setLogs.exerciseLogId, exerciseLogId), eq(setLogs.setIndex, setIndex)))
    .limit(1);
  return c.json({ set });
});

app.patch("/exercise-logs/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const log = await loadOwnedExerciseLog(db, userId, c.req.param("id"));
  if (!log) return c.json({ error: "not_found" }, 404);
  const { notes } = await c.req.json();
  await db.update(exerciseLogs).set({ notes }).where(eq(exerciseLogs.id, log.id));
  return c.json({ ok: true });
});

app.patch("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const sessionId = c.req.param("id");
  const { status } = await c.req.json();

  const [session] = await db
    .select()
    .from(workoutSessions)
    .where(and(eq(workoutSessions.id, sessionId), eq(workoutSessions.userId, userId)))
    .limit(1);
  if (!session) return c.json({ error: "not_found" }, 404);

  const now = new Date();
  const durationSec = Math.round((now.getTime() - session.startedAt.getTime()) / 1000);

  let totalVolumeKg = 0;
  let totalSets = 0;
  let recommendations: Awaited<ReturnType<typeof recomputeOverloadForExercise>>[] = [];

  if (status === "completed") {
    const logs = await db.select().from(exerciseLogs).where(eq(exerciseLogs.sessionId, sessionId));
    for (const log of logs) {
      const sets = await db.select().from(setLogs).where(eq(setLogs.exerciseLogId, log.id));
      const completed = sets.filter((s) => s.isCompleted);
      totalSets += completed.length;
      totalVolumeKg += sessionVolume(completed.map((s) => ({ weightKg: s.weightKg, reps: s.reps, isWarmup: s.isWarmup })));
    }

    await db
      .update(workoutSessions)
      .set({ status, completedAt: now, durationSec, totalVolumeKg, totalSets })
      .where(eq(workoutSessions.id, sessionId));

    const distinctExerciseIds = [...new Set(logs.map((l) => l.exerciseId))];
    recommendations = await Promise.all(
      distinctExerciseIds.map((exerciseId) => recomputeOverloadForExercise(db, userId, exerciseId)),
    );
  } else {
    await db.update(workoutSessions).set({ status, completedAt: now, durationSec }).where(eq(workoutSessions.id, sessionId));
  }

  return c.json({
    session: await loadSessionDetail(db, sessionId),
    recommendations: recommendations.filter(Boolean),
  });
});

export default app;
