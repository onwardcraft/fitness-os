/** Progressive-overload engine — pure functions shared by API (compute) and clients (display). */

export interface SetRecord {
  weightKg: number;
  reps: number;
  isWarmup?: boolean;
  isCompleted?: boolean;
}

export interface SessionExercise {
  sessionId: string;
  performedAt: number; // epoch ms
  targetReps: number;
  isCompound: boolean;
  sets: SetRecord[];
}

export interface OverloadRecommendation {
  action: "increase" | "hold" | "none";
  fromKg?: number;
  toKg?: number;
  reason: string;
}

/** Epley estimated 1RM. */
export function estimate1RM(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return round(weightKg * (1 + reps / 30));
}

/** Volume for a single session's working sets = Σ(weight × reps). */
export function sessionVolume(sets: SetRecord[]): number {
  return round(
    sets
      .filter((s) => !s.isWarmup && s.isCompleted !== false)
      .reduce((v, s) => v + s.weightKg * s.reps, 0),
  );
}

function workingSets(sets: SetRecord[]): SetRecord[] {
  return sets.filter((s) => !s.isWarmup && (s.isCompleted ?? true));
}

/** Default weight increment: compound lifts jump more than isolation. */
export function increment(isCompound: boolean): number {
  return isCompound ? 2.5 : 1.25;
}

/**
 * Core rule: if the user hit target reps on ALL working sets at a given top weight
 * for 2+ consecutive sessions, recommend increasing. If the most recent session
 * missed target on 2+ sets, recommend holding. Otherwise no action.
 *
 * `sessions` must be ordered newest-first and concern a single exercise.
 */
export function recommend(sessions: SessionExercise[]): OverloadRecommendation {
  const completed = sessions.filter((s) => workingSets(s.sets).length > 0);
  if (completed.length === 0) return { action: "none", reason: "No history yet" };

  const latest = completed[0];
  const ws = workingSets(latest.sets);
  const targetReps = latest.targetReps;

  // Top working weight of the latest session.
  const topWeight = Math.max(...ws.map((s) => s.weightKg));

  // How many consecutive recent sessions hit target reps on every working set at >= topWeight?
  let consec = 0;
  for (const s of completed) {
    const sws = workingSets(s.sets);
    const allHit =
      sws.length > 0 &&
      sws.every((x) => x.weightKg >= topWeight && x.reps >= targetReps);
    if (allHit) consec++;
    else break;
  }

  if (consec >= 2) {
    const to = round(topWeight + increment(latest.isCompound));
    return {
      action: "increase",
      fromKg: topWeight,
      toKg: to,
      reason: `Hit ${topWeight}kg × ${targetReps} on all sets for ${consec} sessions — increase to ${to}kg.`,
    };
  }

  const missed = ws.filter((s) => s.reps < targetReps).length;
  if (missed >= 2) {
    return {
      action: "hold",
      fromKg: topWeight,
      reason: `Missed target reps on ${missed} sets — consolidate ${topWeight}kg before progressing.`,
    };
  }

  return {
    action: "none",
    fromKg: topWeight,
    reason: `1 of 2 sessions at ${topWeight}kg complete — one more to earn an increase.`,
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
