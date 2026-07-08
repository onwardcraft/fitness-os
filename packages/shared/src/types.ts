// Domain vocabulary shared between the onboarding questionnaire, the
// deterministic plan generator, the exercise/food content packages, and the
// server routes/DB layer. Keep this the single source of truth for these
// string-union "enums" — DB columns and Zod schemas both derive from here.

export type Sex = "male" | "female";

export type Goal = "build_muscle" | "lose_fat" | "get_stronger" | "recomp" | "stay_healthy";

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type TrainingLocation = "gym" | "home" | "both";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "very_active";

export type DietaryPreference =
  | "omnivore"
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "halal"
  | "kosher";

export type DietaryRestriction = "gluten" | "dairy" | "nuts" | "shellfish" | "eggs" | "soy";

export type InjuryFlag = "shoulder" | "lower_back" | "knee" | "wrist" | "hip" | "other";

export type UnitsWeight = "kg" | "lb";
export type UnitsLength = "cm" | "in";

export type RestDayPreference = "spread_evenly" | "weekend" | "custom";

export type SupplementKey =
  | "creatine"
  | "protein"
  | "multivitamin"
  | "omega3"
  | "vitamin_d"
  | "magnesium"
  | "preworkout";

export type EquipmentKey =
  | "barbell"
  | "dumbbells"
  | "kettlebells"
  | "bench"
  | "cable_machine"
  | "leg_press"
  | "smith_machine"
  | "pec_deck"
  | "bodyweight"
  | "resistance_bands"
  | "pull_up_bar"
  | "ez_bar"
  | "trap_bar"
  | "landmine"
  | "dip_station"
  | "suspension_trainer"
  | "medicine_ball"
  | "ab_wheel";

export type EquipmentContext = "gym" | "home";

export type MuscleCategory = "chest" | "back" | "shoulders" | "legs" | "arms" | "core" | "full_body";

export type MovementPattern =
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "squat"
  | "hinge"
  | "lunge"
  | "carry"
  | "isolation_chest"
  | "isolation_back"
  | "isolation_shoulders"
  | "isolation_arms"
  | "isolation_legs"
  | "core";

export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export type SplitType = "full_body" | "upper_lower" | "push_pull_legs" | "ppl_hybrid";

export interface Exercise {
  id: string;
  name: string;
  category: MuscleCategory;
  movementPattern: MovementPattern;
  equipmentRequired: EquipmentKey[];
  isCompound: boolean;
  difficultyLevel: DifficultyLevel;
  contraindications: InjuryFlag[];
  instructions: string;
  demoMediaUrl?: string | null;
}

export interface OnboardingAnswers {
  goal: Goal;
  experienceLevel: ExperienceLevel;
  sex: Sex;
  birthDate: string; // ISO date
  heightCm: number;
  weightKg: number;
  unitsWeight: UnitsWeight;
  unitsLength: UnitsLength;
  trainingLocation: TrainingLocation;
  gymEquipment: EquipmentKey[];
  homeEquipment: EquipmentKey[];
  frequencyDaysPerWeek: 3 | 4 | 5 | 6;
  sessionDurationMin: 30 | 45 | 60 | 90;
  restDayPreference: RestDayPreference;
  injuryFlags: InjuryFlag[];
  dietaryPreference: DietaryPreference;
  dietaryRestrictions: DietaryRestriction[];
  activityLevel: ActivityLevel;
  sleepGoalMin: number;
  waterGoalMl: number;
  supplements: SupplementKey[];
  timezone: string;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface Food {
  id: string;
  name: string;
  brand?: string | null;
  servingSize: number;
  servingUnit: string; // "g" | "ml" | "unit" ...
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  isVegetarian: boolean;
  isVegan: boolean;
  containsGluten: boolean;
  containsDairy: boolean;
  containsNuts: boolean;
  containsShellfish: boolean;
  containsEggs: boolean;
  containsSoy: boolean;
}

export interface GeneratedProgramDay {
  name: string;
  order: number;
  weekdayHint: number | null;
  exercises: GeneratedDayExercise[];
}

export interface GeneratedDayExercise {
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  targetSets: number;
  targetRepLow: number;
  targetRepHigh: number;
  targetRestSec: number;
  targetWeightKg: number | null;
  isFallback: boolean;
}

export interface GeneratedProgram {
  name: string;
  splitType: SplitType;
  daysPerWeek: number;
  days: GeneratedProgramDay[];
}

export type RoutineItemType = "wakeup" | "water" | "supplement" | "workout" | "sleep" | "custom";

export interface GeneratedRoutineItem {
  time: string; // "HH:mm", 24h local time
  title: string;
  type: RoutineItemType;
  emoji: string;
  isActive: boolean;
  orderIndex: number;
}
