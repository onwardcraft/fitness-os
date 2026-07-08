import { Hono } from "hono";
import { and, asc, eq } from "drizzle-orm";
import { createDb, type Db } from "../lib/db";
import { requireAuth, type AuthedVariables } from "../lib/require-auth";
import type { Bindings } from "../index";
import { workoutPrograms, programDays, programDayExercises, exercises as exercisesTable } from "../db/schema";

const app = new Hono<{ Bindings: Bindings; Variables: AuthedVariables }>();

app.use("*", requireAuth);

async function loadProgramWithDays(db: Db, programId: string) {
  const [program] = await db.select().from(workoutPrograms).where(eq(workoutPrograms.id, programId)).limit(1);
  if (!program) return null;
  const days = await db
    .select()
    .from(programDays)
    .where(eq(programDays.programId, programId))
    .orderBy(asc(programDays.dayOrder));

  const daysWithExercises = await Promise.all(
    days.map(async (day) => {
      const dayExercises = await db
        .select({
          id: programDayExercises.id,
          exerciseId: programDayExercises.exerciseId,
          exerciseName: exercisesTable.name,
          orderIndex: programDayExercises.orderIndex,
          targetSets: programDayExercises.targetSets,
          targetRepLow: programDayExercises.targetRepLow,
          targetRepHigh: programDayExercises.targetRepHigh,
          targetRestSec: programDayExercises.targetRestSec,
          targetWeightKg: programDayExercises.targetWeightKg,
          isFallback: programDayExercises.isFallback,
        })
        .from(programDayExercises)
        .innerJoin(exercisesTable, eq(exercisesTable.id, programDayExercises.exerciseId))
        .where(eq(programDayExercises.programDayId, day.id))
        .orderBy(asc(programDayExercises.orderIndex));
      return { ...day, exercises: dayExercises };
    }),
  );

  return { ...program, days: daysWithExercises };
}

app.get("/active", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const [active] = await db
    .select()
    .from(workoutPrograms)
    .where(and(eq(workoutPrograms.userId, userId), eq(workoutPrograms.isActive, true)))
    .limit(1);
  if (!active) return c.json({ program: null });
  const program = await loadProgramWithDays(db, active.id);
  return c.json({ program });
});

app.get("/", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const rows = await db.select().from(workoutPrograms).where(eq(workoutPrograms.userId, userId));
  return c.json({ programs: rows });
});

app.get("/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const programId = c.req.param("id");
  const [owned] = await db
    .select({ id: workoutPrograms.id })
    .from(workoutPrograms)
    .where(and(eq(workoutPrograms.id, programId), eq(workoutPrograms.userId, userId)))
    .limit(1);
  if (!owned) return c.json({ error: "not_found" }, 404);
  const program = await loadProgramWithDays(db, programId);
  if (!program) return c.json({ error: "not_found" }, 404);
  return c.json({ program });
});

/** Make one of the user's programs the active one (deactivates the rest). */
app.patch("/:id/activate", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const programId = c.req.param("id");

  const [owned] = await db
    .select({ id: workoutPrograms.id })
    .from(workoutPrograms)
    .where(and(eq(workoutPrograms.id, programId), eq(workoutPrograms.userId, userId)))
    .limit(1);
  if (!owned) return c.json({ error: "not_found" }, 404);

  const now = new Date();
  await db
    .update(workoutPrograms)
    .set({ isActive: false, updatedAt: now })
    .where(eq(workoutPrograms.userId, userId));
  await db
    .update(workoutPrograms)
    .set({ isActive: true, updatedAt: now })
    .where(eq(workoutPrograms.id, programId));

  return c.json({ ok: true });
});

app.patch("/day-exercises/:id", async (c) => {
  const userId = c.get("userId");
  const db = createDb(c.env.DB);
  const { exerciseId } = await c.req.json();
  const dayExerciseId = c.req.param("id");

  const [owned] = await db
    .select({ programDayExerciseId: programDayExercises.id })
    .from(programDayExercises)
    .innerJoin(programDays, eq(programDays.id, programDayExercises.programDayId))
    .innerJoin(workoutPrograms, eq(workoutPrograms.id, programDays.programId))
    .where(and(eq(programDayExercises.id, dayExerciseId), eq(workoutPrograms.userId, userId)))
    .limit(1);
  if (!owned) return c.json({ error: "not_found" }, 404);

  await db
    .update(programDayExercises)
    .set({ exerciseId, isFallback: false })
    .where(eq(programDayExercises.id, dayExerciseId));

  return c.json({ ok: true });
});

export default app;
