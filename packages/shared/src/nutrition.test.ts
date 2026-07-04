import { describe, expect, it } from "vitest";
import { ageFromBirthDate, mifflinStJeorBmr, suggestTargets, tdee, waterGoalMlFromBodyweight } from "./nutrition";

describe("ageFromBirthDate", () => {
  it("computes age correctly before and after the birthday this year", () => {
    const today = new Date("2026-07-04T00:00:00Z");
    expect(ageFromBirthDate("1999-01-01", today)).toBe(27);
    expect(ageFromBirthDate("1999-12-31", today)).toBe(26);
  });
});

describe("mifflinStJeorBmr", () => {
  it("matches the known formula for a male", () => {
    // 10*78 + 6.25*178 - 5*27 + 5 = 780 + 1112.5 - 135 + 5 = 1762.5
    expect(mifflinStJeorBmr("male", 78, 178, 27)).toBeCloseTo(1762.5, 1);
  });
  it("matches the known formula for a female", () => {
    // 10*60 + 6.25*165 - 5*25 - 161 = 600 + 1031.25 - 125 - 161 = 1345.25
    expect(mifflinStJeorBmr("female", 60, 165, 25)).toBeCloseTo(1345.25, 1);
  });
});

describe("tdee", () => {
  it("applies the activity multiplier", () => {
    expect(tdee(1500, "sedentary")).toBeCloseTo(1800, 0);
    expect(tdee(1500, "very_active")).toBeCloseTo(2587.5, 0);
  });
});

describe("suggestTargets", () => {
  it("produces sane targets for a typical build-muscle case", () => {
    const targets = suggestTargets({
      sex: "male",
      weightKg: 78,
      heightCm: 178,
      age: 27,
      activityLevel: "moderate",
      goal: "build_muscle",
    });
    expect(targets.calories).toBeGreaterThan(2500);
    expect(targets.proteinG).toBe(Math.round(2.0 * 78));
    const reconstructed = targets.proteinG * 4 + targets.fatG * 9 + targets.carbsG * 4;
    expect(Math.abs(reconstructed - targets.calories)).toBeLessThanOrEqual(5);
  });

  it("never drops below the safety floor for an aggressive fat-loss goal on a small frame", () => {
    const targets = suggestTargets({
      sex: "female",
      weightKg: 45,
      heightCm: 150,
      age: 55,
      activityLevel: "sedentary",
      goal: "lose_fat",
    });
    expect(targets.calories).toBeGreaterThanOrEqual(1200);
  });
});

describe("waterGoalMlFromBodyweight", () => {
  it("rounds to the nearest 250ml", () => {
    expect(waterGoalMlFromBodyweight(78)).toBe(2750);
  });
});
