/** Nutrition + target math (Mifflin-St Jeor) shared across clients. */

export interface MacroTotals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export const ZERO_MACROS: MacroTotals = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };

export function addMacros(a: MacroTotals, b: MacroTotals): MacroTotals {
  return {
    calories: a.calories + b.calories,
    proteinG: a.proteinG + b.proteinG,
    carbsG: a.carbsG + b.carbsG,
    fatG: a.fatG + b.fatG,
  };
}

/** Scale a food's per-serving macros by quantity (multiples of serving). */
export function scaleMacros(per: MacroTotals, quantity: number): MacroTotals {
  return {
    calories: round(per.calories * quantity),
    proteinG: round(per.proteinG * quantity),
    carbsG: round(per.carbsG * quantity),
    fatG: round(per.fatG * quantity),
  };
}

const ACTIVITY: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export interface TargetInput {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: "male" | "female" | "other" | "prefer_not";
  activityLevel: keyof typeof ACTIVITY | string;
  goal: "lose_fat" | "build_muscle" | "recomp" | "maintain";
}

/** Suggest calorie + macro targets from profile. */
export function suggestTargets(i: TargetInput): MacroTotals & { tdee: number } {
  const s = i.gender === "female" ? -161 : 5;
  const bmr = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age + s;
  const tdee = bmr * (ACTIVITY[i.activityLevel] ?? 1.55);

  let calories = tdee;
  if (i.goal === "lose_fat") calories = tdee * 0.85;
  else if (i.goal === "build_muscle") calories = tdee * 1.1;
  else if (i.goal === "recomp") calories = tdee * 0.95;

  const proteinG = Math.round(i.weightKg * 2); // ~2g/kg
  const fatG = Math.round((calories * 0.25) / 9);
  const carbsG = Math.round((calories - proteinG * 4 - fatG * 9) / 4);

  return {
    tdee: Math.round(tdee),
    calories: Math.round(calories),
    proteinG,
    carbsG: Math.max(0, carbsG),
    fatG,
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
