import {
  SPLIT_TEMPLATES,
  durationToExerciseCap,
  repSchemeFor,
  restSecondsFor,
  type DayTemplate,
  type SlotSpec,
} from "./plan-templates";
import type {
  EquipmentKey,
  Exercise,
  ExperienceLevel,
  GeneratedDayExercise,
  GeneratedProgram,
  GeneratedProgramDay,
  MovementPattern,
  OnboardingAnswers,
} from "./types";

/**
 * Lower rank = preferred equipment for a "primary" slot. Bodyweight-only
 * accessories rank lowest so a barbell/dumbbell/machine variant wins whenever
 * the user's equipment allows it.
 */
const EQUIPMENT_RANK: Record<EquipmentKey, number> = {
  barbell: 0,
  trap_bar: 0,
  dumbbells: 1,
  bench: 1,
  ez_bar: 1,
  cable_machine: 2,
  leg_press: 2,
  landmine: 2,
  smith_machine: 3,
  pec_deck: 3,
  kettlebells: 4,
  dip_station: 4,
  resistance_bands: 5,
  pull_up_bar: 5,
  suspension_trainer: 5,
  medicine_ball: 5,
  ab_wheel: 5,
  bodyweight: 6,
};

function primaryEquipmentRank(exercise: Exercise): number {
  if (exercise.equipmentRequired.length === 0) return EQUIPMENT_RANK.bodyweight;
  return Math.min(...exercise.equipmentRequired.map((e) => EQUIPMENT_RANK[e] ?? 9));
}

// Bodyweight-ratio starting-weight heuristic — only for compound patterns
// where a rough estimate is genuinely useful. Refined immediately by the
// overload engine after the user's first logged session.
const BODYWEIGHT_RATIO: Partial<Record<MovementPattern, Record<ExperienceLevel, number>>> = {
  squat: { beginner: 0.5, intermediate: 0.75, advanced: 1.0 },
  hinge: { beginner: 0.75, intermediate: 1.0, advanced: 1.25 },
  horizontal_push: { beginner: 0.4, intermediate: 0.6, advanced: 0.8 },
  vertical_push: { beginner: 0.25, intermediate: 0.4, advanced: 0.55 },
  horizontal_pull: { beginner: 0.4, intermediate: 0.6, advanced: 0.8 },
};

function estimateStartingWeightKg(
  exercise: Exercise,
  bodyweightKg: number,
  experience: ExperienceLevel,
): number | null {
  if (
    exercise.equipmentRequired.every(
      (e) => e === "bodyweight" || e === "pull_up_bar" || e === "resistance_bands" || e === "suspension_trainer",
    )
  ) {
    return null;
  }
  const ratio = BODYWEIGHT_RATIO[exercise.movementPattern]?.[experience];
  if (ratio == null) return null;
  return Math.round(bodyweightKg * ratio * 4) / 4; // nearest 0.25kg
}

function enabledEquipment(answers: OnboardingAnswers): Set<EquipmentKey> {
  const set = new Set<EquipmentKey>(["bodyweight"]);
  if (answers.trainingLocation === "gym" || answers.trainingLocation === "both") {
    answers.gymEquipment.forEach((e) => set.add(e));
  }
  if (answers.trainingLocation === "home" || answers.trainingLocation === "both") {
    answers.homeEquipment.forEach((e) => set.add(e));
  }
  return set;
}

function isSubsetOf(required: EquipmentKey[], available: Set<EquipmentKey>): boolean {
  return required.every((e) => available.has(e));
}

function difficultyAllowed(exercise: Exercise, experience: ExperienceLevel): boolean {
  const order: ExperienceLevel[] = ["beginner", "intermediate", "advanced"];
  return order.indexOf(exercise.difficultyLevel) <= order.indexOf(experience);
}

interface SlotResolution {
  exercise: Exercise;
  isFallback: boolean;
}

/**
 * Resolve one slot to a concrete exercise, widening the search through
 * progressively looser fallback tiers so a slot NEVER comes back empty as
 * long as the exercise library has at least one exercise in the same
 * muscle category that doesn't conflict with an injury flag.
 */
function resolveSlot(
  slot: SlotSpec,
  pool: Exercise[],
  equipment: Set<EquipmentKey>,
  experience: OnboardingAnswers["experienceLevel"],
  injuryFlags: OnboardingAnswers["injuryFlags"],
  usedExerciseIds: Set<string>,
  usedThisDayIds: Set<string>,
): SlotResolution | null {
  const notContraindicated = (e: Exercise) => e.contraindications.every((f) => !injuryFlags.includes(f));

  // Equipment is the user's hard physical constraint — a home-only user
  // literally cannot do a leg-press exercise. Pattern/category and difficulty
  // are soft preferences. So every tier keeps respecting equipment for as
  // long as possible, and only the last two tiers give it up — as a true
  // last resort to guarantee a non-empty slot, not a convenient shortcut.
  const tiers: Array<{ isFallback: boolean; filter: (e: Exercise) => boolean }> = [
    {
      isFallback: false,
      filter: (e) =>
        e.movementPattern === slot.movementPattern &&
        isSubsetOf(e.equipmentRequired, equipment) &&
        difficultyAllowed(e, experience) &&
        notContraindicated(e),
    },
    {
      // Tier 1: ignore difficulty, still respect equipment + pattern.
      isFallback: true,
      filter: (e) =>
        e.movementPattern === slot.movementPattern &&
        isSubsetOf(e.equipmentRequired, equipment) &&
        notContraindicated(e),
    },
    {
      // Tier 2: ignore movement pattern (same muscle category instead), still respect equipment.
      isFallback: true,
      filter: (e) => e.category === slot.category && isSubsetOf(e.equipmentRequired, equipment) && notContraindicated(e),
    },
    {
      // Tier 3: ignore equipment, but keep the movement pattern match.
      isFallback: true,
      filter: (e) => e.movementPattern === slot.movementPattern && notContraindicated(e),
    },
    {
      // Tier 4: same muscle category, any pattern, any equipment — absolute last resort so the slot is never empty.
      isFallback: true,
      filter: (e) => e.category === slot.category && notContraindicated(e),
    },
  ];

  const candidatesByTier = tiers.map((tier) => ({
    isFallback: tier.isFallback,
    candidates: pool.filter(tier.filter).sort((a, b) => {
      const rankDiff = primaryEquipmentRank(a) - primaryEquipmentRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name);
    }),
  }));

  // Pass 1: a candidate never used anywhere in the program yet, preferring the
  // tightest tier. A tier with exactly one candidate that's already used must
  // widen to the next tier rather than immediately reusing it, or two
  // structurally-identical slots (e.g. two isolation-leg slots in one day)
  // would silently resolve to the same exercise.
  for (const { isFallback, candidates } of candidatesByTier) {
    const fresh = candidates.find((c) => !usedExerciseIds.has(c.id));
    if (fresh) return { exercise: fresh, isFallback };
  }

  // Pass 2: nothing in the whole pool is unused anymore (a small library run
  // across a multi-day program) — that's fine for VARIETY across different
  // days, but a duplicate WITHIN one day still reads as a bug. Prefer a
  // candidate merely unused *today*, even if it repeats an earlier day.
  for (const { candidates } of candidatesByTier) {
    const freshToday = candidates.find((c) => !usedThisDayIds.has(c.id));
    if (freshToday) return { exercise: freshToday, isFallback: true };
  }

  // Pass 3: the pool is exhausted even for today's slots already filled —
  // truly last resort, accept a same-day duplicate rather than an empty slot.
  const firstNonEmptyTier = candidatesByTier.find((t) => t.candidates.length > 0);
  return firstNonEmptyTier ? { exercise: firstNonEmptyTier.candidates[0], isFallback: true } : null;
}

function buildDay(
  template: DayTemplate,
  order: number,
  pool: Exercise[],
  answers: OnboardingAnswers,
  equipment: Set<EquipmentKey>,
  usedExerciseIds: Set<string>,
): GeneratedProgramDay {
  const cap = durationToExerciseCap(answers.sessionDurationMin);
  const slots = [...template.slots].sort((a, b) => a.priority - b.priority).slice(0, cap);
  const repScheme = repSchemeFor(answers.goal, answers.experienceLevel);
  const restSec = restSecondsFor(answers.goal);

  const exercises: GeneratedDayExercise[] = [];
  const usedThisDayIds = new Set<string>();
  slots.forEach((slot, index) => {
    const resolution = resolveSlot(
      slot,
      pool,
      equipment,
      answers.experienceLevel,
      answers.injuryFlags,
      usedExerciseIds,
      usedThisDayIds,
    );
    if (!resolution) return; // exercise library too sparse for this slot — skip rather than crash
    usedExerciseIds.add(resolution.exercise.id);
    usedThisDayIds.add(resolution.exercise.id);
    exercises.push({
      exerciseId: resolution.exercise.id,
      exerciseName: resolution.exercise.name,
      orderIndex: index,
      targetSets: repScheme.sets,
      targetRepLow: repScheme.repLow,
      targetRepHigh: repScheme.repHigh,
      targetRestSec: restSec,
      targetWeightKg: estimateStartingWeightKg(resolution.exercise, answers.weightKg, answers.experienceLevel),
      isFallback: resolution.isFallback,
    });
  });

  return { name: template.name, order, weekdayHint: template.weekdayHint, exercises };
}

export function generateProgram(
  answers: OnboardingAnswers,
  availableExercises: Exercise[],
  frequencyOverride?: 3 | 4 | 5 | 6,
): GeneratedProgram {
  const frequency = frequencyOverride ?? answers.frequencyDaysPerWeek;
  const template = SPLIT_TEMPLATES[frequency];
  const equipment = enabledEquipment(answers);
  const usedExerciseIds = new Set<string>();

  const days = template.days.map((day, i) =>
    buildDay(day, i, availableExercises, answers, equipment, usedExerciseIds),
  );

  return {
    name: `${template.splitType.replace(/_/g, " ")} · ${frequency}x/week`,
    splitType: template.splitType,
    daysPerWeek: frequency,
    days,
  };
}

/** Primary variant at the user's chosen frequency, plus 1-2 adjacent-frequency alternates. */
export function generateProgramVariants(
  answers: OnboardingAnswers,
  availableExercises: Exercise[],
): GeneratedProgram[] {
  const primary = generateProgram(answers, availableExercises);
  const alternates: (3 | 4 | 5 | 6)[] =
    answers.frequencyDaysPerWeek <= 4
      ? [Math.min(answers.frequencyDaysPerWeek + 1, 6) as 3 | 4 | 5 | 6]
      : [Math.max(answers.frequencyDaysPerWeek - 1, 3) as 3 | 4 | 5 | 6];

  const variants = [primary, ...alternates.map((f) => generateProgram(answers, availableExercises, f))];
  // De-dupe in case min/max clamped an alternate back onto the primary frequency.
  const seen = new Set<number>();
  return variants.filter((v) => (seen.has(v.daysPerWeek) ? false : (seen.add(v.daysPerWeek), true)));
}
