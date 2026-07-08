import { describe, expect, it } from "vitest";
import { generateProgram, generateProgramVariants } from "./plan-generator";
import type { Exercise, OnboardingAnswers } from "./types";

function ex(partial: Partial<Exercise> & Pick<Exercise, "id" | "name" | "category" | "movementPattern" | "equipmentRequired">): Exercise {
  return {
    isCompound: true,
    difficultyLevel: "beginner",
    contraindications: [],
    instructions: "",
    demoMediaUrl: null,
    ...partial,
  };
}

const RICH_POOL: Exercise[] = [
  ex({ id: "squat-bb", name: "Barbell Back Squat", category: "legs", movementPattern: "squat", equipmentRequired: ["barbell"], contraindications: ["knee"] }),
  ex({ id: "squat-bw", name: "Bodyweight Squat", category: "legs", movementPattern: "squat", equipmentRequired: ["bodyweight"] }),
  ex({ id: "hinge-bb", name: "Barbell Deadlift", category: "legs", movementPattern: "hinge", equipmentRequired: ["barbell"], difficultyLevel: "intermediate", contraindications: ["lower_back"] }),
  ex({ id: "hinge-db", name: "Dumbbell RDL", category: "legs", movementPattern: "hinge", equipmentRequired: ["dumbbells"], contraindications: ["lower_back"] }),
  ex({ id: "push-bb", name: "Barbell Bench Press", category: "chest", movementPattern: "horizontal_push", equipmentRequired: ["barbell", "bench"], contraindications: ["shoulder"] }),
  ex({ id: "push-bw", name: "Push-up", category: "chest", movementPattern: "horizontal_push", equipmentRequired: ["bodyweight"] }),
  ex({ id: "row-bb", name: "Barbell Row", category: "back", movementPattern: "horizontal_pull", equipmentRequired: ["barbell"], difficultyLevel: "intermediate", contraindications: ["lower_back"] }),
  ex({ id: "row-band", name: "Band Row", category: "back", movementPattern: "horizontal_pull", equipmentRequired: ["resistance_bands"] }),
  ex({ id: "ohp-bb", name: "Barbell Overhead Press", category: "shoulders", movementPattern: "vertical_push", equipmentRequired: ["barbell"], difficultyLevel: "intermediate", contraindications: ["shoulder"] }),
  ex({ id: "ohp-db", name: "Dumbbell Shoulder Press", category: "shoulders", movementPattern: "vertical_push", equipmentRequired: ["dumbbells"], contraindications: ["shoulder"] }),
  ex({ id: "pullup", name: "Pull-up", category: "back", movementPattern: "vertical_pull", equipmentRequired: ["pull_up_bar"], difficultyLevel: "intermediate", contraindications: ["shoulder"] }),
  ex({ id: "latpulldown", name: "Lat Pulldown", category: "back", movementPattern: "vertical_pull", equipmentRequired: ["cable_machine"] }),
  ex({ id: "curl-db", name: "Dumbbell Curl", category: "arms", movementPattern: "isolation_arms", equipmentRequired: ["dumbbells"], isCompound: false }),
  ex({ id: "curl-band", name: "Band Curl", category: "arms", movementPattern: "isolation_arms", equipmentRequired: ["resistance_bands"], isCompound: false }),
  ex({ id: "lunge-db", name: "Dumbbell Lunge", category: "legs", movementPattern: "lunge", equipmentRequired: ["dumbbells"], contraindications: ["knee"] }),
  ex({ id: "lunge-bw", name: "Bodyweight Lunge", category: "legs", movementPattern: "lunge", equipmentRequired: ["bodyweight"], contraindications: ["knee"] }),
  ex({ id: "legcurl", name: "Leg Curl Machine", category: "legs", movementPattern: "isolation_legs", equipmentRequired: ["leg_press"], isCompound: false }),
  ex({ id: "calfraise-db", name: "Dumbbell Calf Raise", category: "legs", movementPattern: "isolation_legs", equipmentRequired: ["dumbbells"], isCompound: false }),
  ex({ id: "triceppushdown", name: "Cable Tricep Pushdown", category: "arms", movementPattern: "isolation_arms", equipmentRequired: ["cable_machine"], isCompound: false }),
  ex({ id: "plank", name: "Plank", category: "core", movementPattern: "core", equipmentRequired: ["bodyweight"], isCompound: false }),
  ex({ id: "chestfly", name: "Cable Chest Fly", category: "chest", movementPattern: "isolation_chest", equipmentRequired: ["cable_machine"], isCompound: false }),
  ex({ id: "latraise", name: "Dumbbell Lateral Raise", category: "shoulders", movementPattern: "isolation_shoulders", equipmentRequired: ["dumbbells"], isCompound: false }),
  ex({ id: "facepull", name: "Cable Face Pull", category: "back", movementPattern: "isolation_back", equipmentRequired: ["cable_machine"], isCompound: false }),
];

function baseAnswers(overrides: Partial<OnboardingAnswers> = {}): OnboardingAnswers {
  return {
    goal: "build_muscle",
    experienceLevel: "intermediate",
    sex: "male",
    birthDate: "1998-01-01",
    heightCm: 178,
    weightKg: 78,
    unitsWeight: "kg",
    unitsLength: "cm",
    trainingLocation: "gym",
    gymEquipment: ["barbell", "dumbbells", "bench", "cable_machine", "leg_press"],
    homeEquipment: [],
    frequencyDaysPerWeek: 4,
    sessionDurationMin: 60,
    restDayPreference: "spread_evenly",
    injuryFlags: [],
    dietaryPreference: "omnivore",
    dietaryRestrictions: [],
    activityLevel: "moderate",
    sleepGoalMin: 480,
    waterGoalMl: 2750,
    supplements: [],
    timezone: "Asia/Kolkata",
    ...overrides,
  };
}

describe("generateProgram — happy path (well-equipped gym)", () => {
  it("builds 4 upper/lower days, each internally exercise-unique, with no fallback needed on the first pass of each day type", () => {
    const program = generateProgram(baseAnswers(), RICH_POOL);
    expect(program.splitType).toBe("upper_lower");
    expect(program.days).toHaveLength(4);
    program.days.forEach((day) => {
      expect(day.exercises.length).toBeGreaterThan(0);
      // A day should never list the same exercise twice (e.g. two identical
      // "isolation_arms" slots silently both resolving to "Dumbbell Curl") —
      // this is the invariant that actually matters, and holds regardless of
      // how thin the pool is.
      const ids = day.exercises.map((e) => e.exerciseId);
      expect(new Set(ids).size).toBe(ids.length);
    });
    // Upper A / Lower A hit a genuinely fresh pool for every slot, so the
    // first occurrence of each day type should need no fallback tier at all.
    // The repeat day (Upper B / Lower B) legitimately reuses some exercises
    // for pattern-level variety once the small test pool is exhausted — that
    // reuse is expected and correctly flagged, not a bug.
    const upperA = program.days.find((d) => d.name === "Upper A")!;
    const lowerA = program.days.find((d) => d.name === "Lower A")!;
    expect(upperA.exercises.every((e) => !e.isFallback)).toBe(true);
    expect(lowerA.exercises.every((e) => !e.isFallback)).toBe(true);
  });
});

describe("generateProgram — constrained home + injury (fallback tiers)", () => {
  it("never leaves a day with zero exercises, and marks fallback picks", () => {
    const answers = baseAnswers({
      trainingLocation: "home",
      gymEquipment: [],
      homeEquipment: ["resistance_bands"],
      injuryFlags: ["shoulder"],
      frequencyDaysPerWeek: 4,
    });
    const program = generateProgram(answers, RICH_POOL);
    expect(program.days).toHaveLength(4);
    program.days.forEach((day) => {
      expect(day.exercises.length).toBeGreaterThan(0);
    });
    // Vertical-pull slots (pull-up/lat pulldown) require equipment this user
    // doesn't have at home — this should have been resolved via a fallback tier.
    const anyFallback = program.days.some((d) => d.exercises.some((e) => e.isFallback));
    expect(anyFallback).toBe(true);
  });
});

describe("generateProgram — tier-3 category fallback and graceful empty slots", () => {
  const sparsePool: Exercise[] = [
    ex({ id: "only-squat", name: "Only Squat", category: "legs", movementPattern: "squat", equipmentRequired: ["bodyweight"] }),
  ];

  it("falls back to a same-category exercise when the exact movement pattern has no match", () => {
    const answers = baseAnswers({ frequencyDaysPerWeek: 3, trainingLocation: "home", homeEquipment: ["bodyweight"] });
    // Full-body template's "hinge" slot has no direct match in sparsePool, but
    // "Only Squat" shares category "legs" — tier 3 should pick it up.
    const program = generateProgram(answers, sparsePool);
    const hingeResolved = program.days.some((d) =>
      d.exercises.some((e) => e.exerciseId === "only-squat"),
    );
    expect(hingeResolved).toBe(true);
  });

  it("does not throw and simply omits a slot when no category match exists at all", () => {
    const answers = baseAnswers({ frequencyDaysPerWeek: 3, trainingLocation: "home", homeEquipment: ["bodyweight"] });
    expect(() => generateProgram(answers, [])).not.toThrow();
    const program = generateProgram(answers, []);
    program.days.forEach((day) => expect(day.exercises).toHaveLength(0));
  });
});

describe("generateProgram — duplicate-slot regression (reported bug)", () => {
  it("resolves two identical isolation_legs slots to two different exercises instead of duplicating", () => {
    // Mirrors the real bug: a home/bodyweight-only user whose isolation_legs
    // pool has exactly one tier-0 match ("Calf Raise") for BOTH of LOWER_SLOTS'
    // isolation_legs slots. Before the fix, the second slot silently reused
    // the first slot's exercise instead of widening to a fallback tier.
    const answers = baseAnswers({ trainingLocation: "home", gymEquipment: [], homeEquipment: [], frequencyDaysPerWeek: 4 });
    const pool: Exercise[] = [
      ex({ id: "squat-bw", name: "Bodyweight Squat", category: "legs", movementPattern: "squat", equipmentRequired: ["bodyweight"] }),
      ex({ id: "hinge-bw", name: "Glute Bridge", category: "legs", movementPattern: "hinge", equipmentRequired: ["bodyweight"] }),
      ex({ id: "lunge-bw", name: "Bodyweight Lunge", category: "legs", movementPattern: "lunge", equipmentRequired: ["bodyweight"] }),
      ex({ id: "calf-bw", name: "Calf Raise", category: "legs", movementPattern: "isolation_legs", equipmentRequired: ["bodyweight"] }),
      ex({ id: "legcurl-machine", name: "Leg Curl Machine", category: "legs", movementPattern: "isolation_legs", equipmentRequired: ["leg_press"] }),
      ex({ id: "plank", name: "Plank", category: "core", movementPattern: "core", equipmentRequired: ["bodyweight"] }),
    ];
    const program = generateProgram(answers, pool);
    const lowerDay = program.days.find((d) => d.name.startsWith("Lower"))!;
    const ids = lowerDay.exercises.map((e) => e.exerciseId);
    expect(new Set(ids).size).toBe(ids.length);
    // The second isolation_legs slot should have widened to the fallback tier
    // to pick up "Leg Curl Machine" rather than repeating "Calf Raise".
    expect(ids).toContain("legcurl-machine");
  });
});

describe("generateProgram — fallback tiers respect equipment before pattern (regression)", () => {
  it("prefers a same-category, equipment-appropriate exercise over a pattern-exact exercise the user can't perform", () => {
    // Full-body template's single "back" slot wants horizontal_pull. Neither
    // pool exercise matches on both equipment and pattern, forcing a
    // fallback-tier choice: "row-bb" matches the requested pattern exactly
    // but needs a barbell this home/band-only user doesn't have; "facepull-band"
    // is a different pattern (isolation_back) but uses equipment the user
    // actually owns. Before this fix, tiers dropped equipment before pattern,
    // so the generator would have recommended "row-bb" — an exercise the
    // user is physically unable to do.
    const answers = baseAnswers({ frequencyDaysPerWeek: 3, trainingLocation: "home", homeEquipment: ["resistance_bands"] });
    const pool: Exercise[] = [
      ex({ id: "squat-bw", name: "Bodyweight Squat", category: "legs", movementPattern: "squat", equipmentRequired: ["bodyweight"] }),
      ex({ id: "push-bw", name: "Push-up", category: "chest", movementPattern: "horizontal_push", equipmentRequired: ["bodyweight"] }),
      ex({ id: "hinge-bw", name: "Glute Bridge", category: "legs", movementPattern: "hinge", equipmentRequired: ["bodyweight"] }),
      ex({ id: "ohp-band", name: "Band Overhead Press", category: "shoulders", movementPattern: "vertical_push", equipmentRequired: ["resistance_bands"] }),
      ex({ id: "plank", name: "Plank", category: "core", movementPattern: "core", equipmentRequired: ["bodyweight"] }),
      ex({ id: "facepull-band", name: "Band Face Pull", category: "back", movementPattern: "isolation_back", equipmentRequired: ["resistance_bands"] }),
      ex({ id: "row-bb", name: "Barbell Row", category: "back", movementPattern: "horizontal_pull", equipmentRequired: ["barbell"] }),
    ];
    // Only the first day matters for this assertion — by day 2/3 this
    // deliberately thin 2-exercise "back" pool is legitimately exhausted and
    // must reuse one of them, which is expected program-wide-variety behavior,
    // not a regression of this fix.
    const program = generateProgram(answers, pool);
    const ids = program.days[0].exercises.map((e) => e.exerciseId);
    expect(ids).toContain("facepull-band");
    expect(ids).not.toContain("row-bb");
  });
});

describe("generateProgramVariants", () => {
  it("returns the primary frequency plus one adjacent alternate, de-duplicated", () => {
    const variants = generateProgramVariants(baseAnswers({ frequencyDaysPerWeek: 4 }), RICH_POOL);
    const frequencies = variants.map((v) => v.daysPerWeek);
    expect(frequencies).toContain(4);
    expect(new Set(frequencies).size).toBe(frequencies.length);
    expect(variants.length).toBeGreaterThanOrEqual(2);
  });
});
