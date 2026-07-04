import { and, asc, eq } from "drizzle-orm";
import { recommend, sessionVolume, bestEst1RM, type SessionSetSummary } from "@fitness-os/shared";
import type { Db } from "./db";
import { workoutSessions, exerciseLogs, setLogs, exercises as exercisesTable, overloadState } from "../db/schema";

interface RecomputeResult {
  exerciseId: string;
  isNewPrWeight: boolean;
  bestWeightKg: number;
  recommendation: ReturnType<typeof recommend>;
}

/**
 * Re-derives the progressive-overload recommendation for one exercise after a
 * session completes, using the last 2 completed sessions' working sets
 * (packages/shared's deterministic rule — no AI involved).
 */
export async function recomputeOverloadForExercise(
  db: Db,
  userId: string,
  exerciseId: string,
): Promise<RecomputeResult | null> {
  const [exercise] = await db.select().from(exercisesTable).where(eq(exercisesTable.id, exerciseId)).limit(1);
  if (!exercise) return null;

  const rows = await db
    .select({
      sessionId: workoutSessions.id,
      startedAt: workoutSessions.startedAt,
      weightKg: setLogs.weightKg,
      reps: setLogs.reps,
      targetRepLow: exerciseLogs.targetRepLow,
    })
    .from(workoutSessions)
    .innerJoin(exerciseLogs, eq(exerciseLogs.sessionId, workoutSessions.id))
    .innerJoin(setLogs, eq(setLogs.exerciseLogId, exerciseLogs.id))
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.status, "completed"),
        eq(exerciseLogs.exerciseId, exerciseId),
        eq(setLogs.isCompleted, true),
        eq(setLogs.isWarmup, false),
      ),
    )
    .orderBy(asc(workoutSessions.startedAt));

  if (rows.length === 0) return null;

  const bySession = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = bySession.get(row.sessionId) ?? [];
    list.push(row);
    bySession.set(row.sessionId, list);
  }

  const summaries: SessionSetSummary[] = Array.from(bySession.values()).map((sets) => {
    const topWeightKg = Math.max(...sets.map((s) => s.weightKg));
    return {
      topWeightKg,
      repsAtTopWeight: sets.filter((s) => s.weightKg === topWeightKg).map((s) => s.reps),
      targetRepLow: sets[0].targetRepLow,
    };
  });

  const latestSets = rows.filter((r) => r.sessionId === rows[rows.length - 1].sessionId);
  const currentWeightKg = Math.max(...latestSets.map((s) => s.weightKg));
  const recommendation = recommend(summaries, currentWeightKg, exercise.isCompound);

  const bestVolumeKg = Math.max(
    ...Array.from(bySession.values()).map((sets) => sessionVolume(sets.map((s) => ({ weightKg: s.weightKg, reps: s.reps })))),
  );
  const est1RmKg = bestEst1RM(rows.map((r) => ({ weightKg: r.weightKg, reps: r.reps })));
  const bestWeightKg = Math.max(...rows.map((r) => r.weightKg));

  const [previous] = await db
    .select()
    .from(overloadState)
    .where(and(eq(overloadState.userId, userId), eq(overloadState.exerciseId, exerciseId)))
    .limit(1);
  const isNewPrWeight = !previous?.bestWeightKg || bestWeightKg > previous.bestWeightKg;

  const now = new Date();
  await db
    .insert(overloadState)
    .values({
      userId,
      exerciseId,
      bestWeightKg,
      bestVolumeKg,
      est1RmKg,
      consecutiveHits: recommendation.action === "increase" ? 0 : (previous?.consecutiveHits ?? 0),
      recommendation,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [overloadState.userId, overloadState.exerciseId],
      set: { bestWeightKg, bestVolumeKg, est1RmKg, recommendation, updatedAt: now },
    });

  return { exerciseId, isNewPrWeight, bestWeightKg, recommendation };
}
