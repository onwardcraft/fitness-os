import { describe, expect, it } from "vitest";
import { generateProgram } from "@fitness-os/shared";
import type { OnboardingAnswers } from "@fitness-os/shared";
import { EXERCISES } from "./exercises";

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
    gymEquipment: [],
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

const SCENARIOS: Array<{ name: string; answers: Partial<OnboardingAnswers>; frequencies: (3 | 4 | 5 | 6)[] }> = [
  {
    name: "well-equipped gym",
    answers: {
      trainingLocation: "gym",
      gymEquipment: ["barbell", "dumbbells", "bench", "cable_machine", "leg_press", "kettlebells", "pull_up_bar"],
    },
    frequencies: [3, 4, 5, 6],
  },
  {
    name: "home with dumbbells + bench",
    answers: { trainingLocation: "home", homeEquipment: ["dumbbells", "bench"] },
    frequencies: [3, 4, 5],
  },
  {
    name: "home bodyweight-only",
    answers: { trainingLocation: "home", homeEquipment: [] },
    frequencies: [3, 4],
  },
  {
    name: "home resistance bands + pull-up bar",
    answers: { trainingLocation: "home", homeEquipment: ["resistance_bands", "pull_up_bar"] },
    frequencies: [3, 4, 5],
  },
];

describe("real exercise library covers common onboarding scenarios", () => {
  for (const scenario of SCENARIOS) {
    for (const frequency of scenario.frequencies) {
      it(`${scenario.name} @ ${frequency}x/week produces a full, mostly-non-fallback plan`, () => {
        const answers = baseAnswers({ ...scenario.answers, frequencyDaysPerWeek: frequency });
        const program = generateProgram(answers, EXERCISES);

        expect(program.days).toHaveLength(frequency);
        program.days.forEach((day) => {
          expect(day.exercises.length).toBeGreaterThan(0);
        });

        const totalSlots = program.days.reduce((n, d) => n + d.exercises.length, 0);
        const fallbackSlots = program.days.reduce(
          (n, d) => n + d.exercises.filter((e) => e.isFallback).length,
          0,
        );
        // The seed library should be rich enough that fallback tiers are rare,
        // not the norm, for these realistic equipment combinations.
        expect(fallbackSlots / totalSlots).toBeLessThan(0.2);
      });
    }
  }
});
