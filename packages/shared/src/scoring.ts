import { isConsecutiveDay, type IsoDateString } from "./dates";

export interface DailyScore {
  done: number;
  total: number;
  pct: number;
  isPeakDay: boolean;
}

const PEAK_DAY_THRESHOLD_PCT = 80;

export function computeDailyScore(completedItems: number, totalItems: number): DailyScore {
  const pct = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);
  return { done: completedItems, total: totalItems, pct, isPeakDay: pct >= PEAK_DAY_THRESHOLD_PCT };
}

export interface StreakState {
  currentCount: number;
  bestCount: number;
  lastIncrementedDate: IsoDateString | null;
}

/**
 * Call once per user-local calendar day once that day's qualification is
 * known (e.g. daily_scores.pct >= threshold, or a workout was logged).
 * Idempotent for repeat calls on the same `todayIso`.
 */
export function updateStreak(
  state: StreakState,
  todayIso: IsoDateString,
  todayQualifies: boolean,
): StreakState {
  if (state.lastIncrementedDate === todayIso) return state; // already processed today

  if (!todayQualifies) {
    return { ...state, currentCount: 0 };
  }

  const isConsecutive = state.lastIncrementedDate != null && isConsecutiveDay(state.lastIncrementedDate, todayIso);
  const currentCount = isConsecutive ? state.currentCount + 1 : 1;

  return {
    currentCount,
    bestCount: Math.max(state.bestCount, currentCount),
    lastIncrementedDate: todayIso,
  };
}
