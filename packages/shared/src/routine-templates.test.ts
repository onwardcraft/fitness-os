import { describe, expect, it } from "vitest";
import { generateDailyRoutine } from "./routine-templates";
import type { OnboardingAnswers } from "./types";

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
    gymEquipment: ["barbell"],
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
    supplements: ["creatine", "magnesium"],
    timezone: "Asia/Kolkata",
    ...overrides,
  };
}

describe("generateDailyRoutine", () => {
  it("always includes wake, workout, and water items", () => {
    const items = generateDailyRoutine(baseAnswers());
    expect(items.some((i) => i.type === "wakeup")).toBe(true);
    expect(items.some((i) => i.type === "workout")).toBe(true);
    expect(items.some((i) => i.type === "water")).toBe(true);
  });

  it("seeds one item per selected supplement", () => {
    const items = generateDailyRoutine(baseAnswers({ supplements: ["creatine", "omega3", "magnesium"] }));
    const supplementTitles = items.filter((i) => i.type === "supplement").map((i) => i.title);
    expect(supplementTitles).toHaveLength(3);
  });

  it("defaults sleep wind-down to inactive", () => {
    const items = generateDailyRoutine(baseAnswers());
    const sleep = items.find((i) => i.type === "sleep");
    expect(sleep?.isActive).toBe(false);
  });

  it("returns items sorted by time", () => {
    const items = generateDailyRoutine(baseAnswers());
    const times = items.map((i) => i.time);
    const sorted = [...times].sort();
    expect(times).toEqual(sorted);
  });
});
