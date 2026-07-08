import type { ActivityLevel, Goal, MacroTargets, Sex } from "./types";

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

// Applied to TDEE to get a calorie target for the stated goal.
const GOAL_CALORIE_MULTIPLIER: Record<Goal, number> = {
  lose_fat: 0.85,
  build_muscle: 1.1,
  get_stronger: 1.05,
  recomp: 0.95,
  stay_healthy: 1.0,
};

// Grams of protein per kg of bodyweight — higher in a deficit/recomp to
// protect lean mass.
const PROTEIN_G_PER_KG: Record<Goal, number> = {
  lose_fat: 2.2,
  build_muscle: 2.0,
  get_stronger: 2.0,
  recomp: 2.2,
  stay_healthy: 1.6,
};

const FAT_PCT_OF_CALORIES = 0.25;

// Never recommend below these — a hard safety floor regardless of goal/deficit.
const MIN_CALORIES: Record<Sex, number> = { female: 1200, male: 1500 };

export function ageFromBirthDate(birthDateIso: string, today: Date = new Date()): number {
  const birth = new Date(birthDateIso);
  let age = today.getUTCFullYear() - birth.getUTCFullYear();
  const hadBirthdayThisYear =
    today.getUTCMonth() > birth.getUTCMonth() ||
    (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() >= birth.getUTCDate());
  if (!hadBirthdayThisYear) age -= 1;
  return age;
}

// Onboarding only collects age (not a real birth date), but BMR and the
// stored profile need a concrete ISO date — synthesize one on Jan 1 of the
// birth year so re-deriving the age later (`ageFromBirthDate`) is stable
// year-round regardless of when in the year the user signed up.
export function birthDateFromAge(age: number, today: Date = new Date()): string {
  const year = today.getUTCFullYear() - age;
  return `${year}-01-01`;
}

export function mifflinStJeorBmr(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

export function tdee(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_MULTIPLIER[activityLevel];
}

export interface TargetsInput {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

/** Deterministic, formula-based calorie/macro targets — no AI involved. */
export function suggestTargets(input: TargetsInput): MacroTargets {
  const bmr = mifflinStJeorBmr(input.sex, input.weightKg, input.heightCm, input.age);
  const maintenance = tdee(bmr, input.activityLevel);
  const rawTarget = maintenance * GOAL_CALORIE_MULTIPLIER[input.goal];
  const calories = Math.max(rawTarget, MIN_CALORIES[input.sex]);

  const proteinG = Math.round(PROTEIN_G_PER_KG[input.goal] * input.weightKg);
  const fatG = Math.round((calories * FAT_PCT_OF_CALORIES) / 9);
  const remainingCalories = Math.max(calories - proteinG * 4 - fatG * 9, 0);
  const carbsG = Math.round(remainingCalories / 4);

  return { calories: Math.round(calories), proteinG, carbsG, fatG };
}

export function waterGoalMlFromBodyweight(weightKg: number): number {
  // ~35ml per kg bodyweight, rounded to the nearest 250ml for a clean UI target.
  return Math.round((weightKg * 35) / 250) * 250;
}

export function scaleMacros(targets: MacroTargets, factor: number): MacroTargets {
  return {
    calories: Math.round(targets.calories * factor),
    proteinG: Math.round(targets.proteinG * factor),
    carbsG: Math.round(targets.carbsG * factor),
    fatG: Math.round(targets.fatG * factor),
  };
}

export function addMacros(a: MacroTargets, b: MacroTargets): MacroTargets {
  return {
    calories: a.calories + b.calories,
    proteinG: a.proteinG + b.proteinG,
    carbsG: a.carbsG + b.carbsG,
    fatG: a.fatG + b.fatG,
  };
}
