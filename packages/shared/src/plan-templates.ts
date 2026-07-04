import type { ExperienceLevel, Goal, MovementPattern, MuscleCategory, SplitType } from "./types";

export interface SlotSpec {
  movementPattern: MovementPattern;
  category: MuscleCategory;
  /** Lower = more important; trimmed last when the session-duration cap bites. */
  priority: number;
}

export interface DayTemplate {
  name: string;
  /** 0=Sun..6=Sat, or null to let the scheduler spread days evenly. */
  weekdayHint: number | null;
  slots: SlotSpec[];
}

export interface SplitTemplate {
  splitType: SplitType;
  days: DayTemplate[];
}

const FULL_BODY_SLOTS: SlotSpec[] = [
  { movementPattern: "squat", category: "legs", priority: 1 },
  { movementPattern: "horizontal_push", category: "chest", priority: 1 },
  { movementPattern: "horizontal_pull", category: "back", priority: 1 },
  { movementPattern: "hinge", category: "legs", priority: 2 },
  { movementPattern: "vertical_push", category: "shoulders", priority: 2 },
  { movementPattern: "core", category: "core", priority: 3 },
];

const UPPER_SLOTS: SlotSpec[] = [
  { movementPattern: "horizontal_push", category: "chest", priority: 1 },
  { movementPattern: "vertical_pull", category: "back", priority: 1 },
  { movementPattern: "horizontal_pull", category: "back", priority: 2 },
  { movementPattern: "vertical_push", category: "shoulders", priority: 2 },
  { movementPattern: "isolation_arms", category: "arms", priority: 3 },
  { movementPattern: "isolation_arms", category: "arms", priority: 3 },
];

const LOWER_SLOTS: SlotSpec[] = [
  { movementPattern: "squat", category: "legs", priority: 1 },
  { movementPattern: "hinge", category: "legs", priority: 1 },
  { movementPattern: "lunge", category: "legs", priority: 2 },
  { movementPattern: "isolation_legs", category: "legs", priority: 2 },
  { movementPattern: "isolation_legs", category: "legs", priority: 3 },
  { movementPattern: "core", category: "core", priority: 3 },
];

const PUSH_SLOTS: SlotSpec[] = [
  { movementPattern: "horizontal_push", category: "chest", priority: 1 },
  { movementPattern: "vertical_push", category: "shoulders", priority: 1 },
  { movementPattern: "isolation_chest", category: "chest", priority: 2 },
  { movementPattern: "isolation_shoulders", category: "shoulders", priority: 2 },
  { movementPattern: "isolation_arms", category: "arms", priority: 3 },
];

const PULL_SLOTS: SlotSpec[] = [
  { movementPattern: "vertical_pull", category: "back", priority: 1 },
  { movementPattern: "horizontal_pull", category: "back", priority: 1 },
  { movementPattern: "isolation_back", category: "back", priority: 2 },
  { movementPattern: "isolation_arms", category: "arms", priority: 2 },
  { movementPattern: "core", category: "core", priority: 3 },
];

const LEGS_SLOTS: SlotSpec[] = [
  { movementPattern: "squat", category: "legs", priority: 1 },
  { movementPattern: "hinge", category: "legs", priority: 1 },
  { movementPattern: "lunge", category: "legs", priority: 2 },
  { movementPattern: "isolation_legs", category: "legs", priority: 2 },
  { movementPattern: "core", category: "core", priority: 3 },
];

export const SPLIT_TEMPLATES: Record<3 | 4 | 5 | 6, SplitTemplate> = {
  3: {
    splitType: "full_body",
    days: [
      { name: "Full Body A", weekdayHint: null, slots: FULL_BODY_SLOTS },
      { name: "Full Body B", weekdayHint: null, slots: FULL_BODY_SLOTS },
      { name: "Full Body C", weekdayHint: null, slots: FULL_BODY_SLOTS },
    ],
  },
  4: {
    splitType: "upper_lower",
    days: [
      { name: "Upper A", weekdayHint: null, slots: UPPER_SLOTS },
      { name: "Lower A", weekdayHint: null, slots: LOWER_SLOTS },
      { name: "Upper B", weekdayHint: null, slots: UPPER_SLOTS },
      { name: "Lower B", weekdayHint: null, slots: LOWER_SLOTS },
    ],
  },
  5: {
    splitType: "ppl_hybrid",
    days: [
      { name: "Push", weekdayHint: null, slots: PUSH_SLOTS },
      { name: "Pull", weekdayHint: null, slots: PULL_SLOTS },
      { name: "Legs", weekdayHint: null, slots: LEGS_SLOTS },
      { name: "Upper", weekdayHint: null, slots: UPPER_SLOTS },
      { name: "Lower", weekdayHint: null, slots: LOWER_SLOTS },
    ],
  },
  6: {
    splitType: "push_pull_legs",
    days: [
      { name: "Push A", weekdayHint: null, slots: PUSH_SLOTS },
      { name: "Pull A", weekdayHint: null, slots: PULL_SLOTS },
      { name: "Legs A", weekdayHint: null, slots: LEGS_SLOTS },
      { name: "Push B", weekdayHint: null, slots: PUSH_SLOTS },
      { name: "Pull B", weekdayHint: null, slots: PULL_SLOTS },
      { name: "Legs B", weekdayHint: null, slots: LEGS_SLOTS },
    ],
  },
};

export function durationToExerciseCap(sessionDurationMin: number): number {
  if (sessionDurationMin <= 30) return 4;
  if (sessionDurationMin <= 45) return 5;
  if (sessionDurationMin <= 60) return 6;
  return 8;
}

export interface RepScheme {
  sets: number;
  repLow: number;
  repHigh: number;
}

const GOAL_REP_SCHEME: Record<Goal, RepScheme> = {
  build_muscle: { sets: 4, repLow: 8, repHigh: 12 },
  get_stronger: { sets: 5, repLow: 3, repHigh: 6 },
  lose_fat: { sets: 3, repLow: 10, repHigh: 15 },
  recomp: { sets: 4, repLow: 8, repHigh: 12 },
  stay_healthy: { sets: 3, repLow: 10, repHigh: 15 },
};

export function repSchemeFor(goal: Goal, experience: ExperienceLevel): RepScheme {
  const base = GOAL_REP_SCHEME[goal];
  if (experience === "beginner") {
    // Fewer sets while beginners build technique/recovery capacity.
    return { ...base, sets: Math.max(2, base.sets - 1) };
  }
  return base;
}

export function restSecondsFor(goal: Goal): number {
  return goal === "get_stronger" ? 150 : 90;
}
