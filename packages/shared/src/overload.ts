/**
 * Deterministic progressive-overload engine. No AI — a fixed rule applied to
 * the last couple of logged sessions for a given exercise.
 */

export interface LoggedSet {
  weightKg: number;
  reps: number;
  isWarmup?: boolean;
}

export interface SessionSetSummary {
  /** Heaviest non-warmup working weight logged in the session for this exercise. */
  topWeightKg: number;
  /** Reps achieved on each set performed at topWeightKg. */
  repsAtTopWeight: number[];
  targetRepLow: number;
}

export interface OverloadRecommendation {
  action: "increase" | "hold" | "deload";
  nextWeightKg: number;
  reason: string;
}

/** Epley formula. */
export function estimate1RM(weightKg: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function sessionVolume(sets: LoggedSet[]): number {
  return sets
    .filter((s) => !s.isWarmup)
    .reduce((total, s) => total + s.weightKg * s.reps, 0);
}

export function bestEst1RM(sets: LoggedSet[]): number {
  return sets
    .filter((s) => !s.isWarmup)
    .reduce((best, s) => Math.max(best, estimate1RM(s.weightKg, s.reps)), 0);
}

function hitTarget(session: SessionSetSummary): boolean {
  return session.repsAtTopWeight.every((reps) => reps >= session.targetRepLow);
}

/**
 * `history` is the last N sessions for this exercise, ordered oldest → newest.
 * Only the last 2 are consulted (matches the "2 consecutive sessions" rule).
 */
export function recommend(
  history: SessionSetSummary[],
  currentWeightKg: number,
  isCompound: boolean,
): OverloadRecommendation {
  const increment = isCompound ? 2.5 : 1.25;
  const lastTwo = history.slice(-2);

  if (lastTwo.length < 2) {
    return {
      action: "hold",
      nextWeightKg: currentWeightKg,
      reason: "Not enough logged sessions yet to progress — keep the current weight.",
    };
  }

  const [prev, latest] = lastTwo;
  const bothHit = hitTarget(prev) && hitTarget(latest);
  const bothMissed = !hitTarget(prev) && !hitTarget(latest);

  if (bothHit) {
    return {
      action: "increase",
      nextWeightKg: Math.round((currentWeightKg + increment) * 100) / 100,
      reason: `Target hit for 2 sessions in a row — up ${increment}kg.`,
    };
  }

  if (bothMissed) {
    // 2 consecutive misses just holds — but count the FULL streak (not just
    // the last two) so a genuine plateau (3+ in a row) actually deloads
    // instead of holding forever with no way out.
    let missStreak = 0;
    for (let i = history.length - 1; i >= 0 && !hitTarget(history[i]); i--) missStreak++;

    if (missStreak >= 3) {
      return {
        action: "deload",
        nextWeightKg: Math.round(currentWeightKg * 0.9 * 4) / 4, // nearest 0.25kg, ~10% reduction
        reason: `Missed target reps ${missStreak} sessions in a row — deloading 10% to break the plateau.`,
      };
    }
    return {
      action: "hold",
      nextWeightKg: currentWeightKg,
      reason: "Missed target reps 2 sessions in a row — hold at this weight.",
    };
  }

  return {
    action: "hold",
    nextWeightKg: currentWeightKg,
    reason: "Mixed results — hold and reassess next session.",
  };
}
