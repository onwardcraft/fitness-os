import { z } from "zod";

export const SexSchema = z.enum(["male", "female"]);
export const GoalSchema = z.enum(["build_muscle", "lose_fat", "get_stronger", "recomp", "stay_healthy"]);
export const ExperienceLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);
export const TrainingLocationSchema = z.enum(["gym", "home", "both"]);
export const ActivityLevelSchema = z.enum(["sedentary", "light", "moderate", "very_active"]);
export const DietaryPreferenceSchema = z.enum([
  "omnivore",
  "vegetarian",
  "vegan",
  "pescatarian",
  "halal",
  "kosher",
]);
export const DietaryRestrictionSchema = z.enum(["gluten", "dairy", "nuts", "shellfish", "eggs", "soy"]);
export const InjuryFlagSchema = z.enum(["shoulder", "lower_back", "knee", "wrist", "hip", "other"]);
export const UnitsWeightSchema = z.enum(["kg", "lb"]);
export const UnitsLengthSchema = z.enum(["cm", "in"]);
export const RestDayPreferenceSchema = z.enum(["spread_evenly", "weekend", "custom"]);
export const SupplementKeySchema = z.enum([
  "creatine",
  "protein",
  "multivitamin",
  "omega3",
  "vitamin_d",
  "magnesium",
  "preworkout",
]);
export const EquipmentKeySchema = z.enum([
  "barbell",
  "dumbbells",
  "kettlebells",
  "bench",
  "cable_machine",
  "leg_press",
  "smith_machine",
  "pec_deck",
  "bodyweight",
  "resistance_bands",
  "pull_up_bar",
  "ez_bar",
  "trap_bar",
  "landmine",
  "dip_station",
  "suspension_trainer",
  "medicine_ball",
  "ab_wheel",
]);

export const SignUpSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

export const LoginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const OnboardingAnswersSchema = z
  .object({
    goal: GoalSchema,
    experienceLevel: ExperienceLevelSchema,
    sex: SexSchema,
    birthDate: z.string().date(),
    heightCm: z.number().min(100).max(250),
    weightKg: z.number().min(30).max(300),
    unitsWeight: UnitsWeightSchema,
    unitsLength: UnitsLengthSchema,
    trainingLocation: TrainingLocationSchema,
    gymEquipment: z.array(EquipmentKeySchema).default([]),
    homeEquipment: z.array(EquipmentKeySchema).default([]),
    frequencyDaysPerWeek: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
    sessionDurationMin: z.union([z.literal(30), z.literal(45), z.literal(60), z.literal(90)]),
    restDayPreference: RestDayPreferenceSchema,
    injuryFlags: z.array(InjuryFlagSchema).default([]),
    dietaryPreference: DietaryPreferenceSchema,
    dietaryRestrictions: z.array(DietaryRestrictionSchema).default([]),
    activityLevel: ActivityLevelSchema,
    sleepGoalMin: z.number().min(240).max(720),
    waterGoalMl: z.number().min(500).max(8000),
    supplements: z.array(SupplementKeySchema).default([]),
    timezone: z.string().min(1),
  })
  .refine((v) => v.trainingLocation === "home" || v.gymEquipment.length > 0, {
    message: "Select at least one piece of gym equipment (or toggle 'no barbell/machines' off).",
    path: ["gymEquipment"],
  })
  .refine((v) => v.trainingLocation === "gym" || v.homeEquipment.length > 0, {
    message: "Select at least one piece of home equipment (bodyweight always counts).",
    path: ["homeEquipment"],
  });

export const ApplyPlanSchema = z.object({
  daysPerWeek: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
});

/** Editable settings fields — all optional so the client can PATCH a subset. */
export const ProfileUpdateSchema = z
  .object({
    name: z.string().min(1).max(80).optional(),
    heightCm: z.number().min(100).max(250).optional(),
    unitsWeight: UnitsWeightSchema.optional(),
    unitsLength: UnitsLengthSchema.optional(),
    activityLevel: ActivityLevelSchema.optional(),
    sleepGoalMin: z.number().min(240).max(720).optional(),
    waterGoalMl: z.number().min(500).max(8000).optional(),
    dietaryPreference: DietaryPreferenceSchema.optional(),
    dietaryRestrictions: z.array(DietaryRestrictionSchema).optional(),
    trainingLocation: TrainingLocationSchema.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "No fields to update." });

/** Bounds are generous (world-record-adjacent) — the goal is rejecting
 * garbage/NaN input, not policing realistic training numbers. */
export const SetTypeSchema = z.enum(["normal", "drop", "amrap", "failure"]);

export const SetLogSchema = z.object({
  exerciseLogId: z.string().min(1),
  setIndex: z.number().int().min(0).max(50),
  weightKg: z.number().min(0).max(500),
  reps: z.number().int().min(0).max(200),
  rpe: z.number().min(1).max(10).optional().nullable(),
  isWarmup: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
  setType: SetTypeSchema.optional(),
});

export const WeightLogSchema = z.object({
  logDate: z.string().date(),
  weightKg: z.number().min(20).max(400),
  bodyFatPct: z.number().min(1).max(70).optional().nullable(),
});

export const MealEntrySchema = z.object({
  logDate: z.string().date(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  foodId: z.string().min(1),
  quantity: z.number().min(0.01).max(100),
});

export const WaterLogSchema = z.object({
  logDate: z.string().date().optional(),
  amountMl: z.number().min(1).max(5000),
});

export const BodyMeasurementSchema = z.object({
  logDate: z.string().date(),
  measurementType: z.enum(["chest", "waist", "hips", "arms", "thighs", "shoulders", "calves"]),
  valueCm: z.number().min(1).max(300),
});

export const SleepLogSchema = z.object({
  logDate: z.string().date(),
  durationMin: z.number().int().min(0).max(1440),
  sleepScore: z.number().int().min(0).max(100).optional().nullable(),
  bedtime: z.string().max(5).optional().nullable(),
  wakeTime: z.string().max(5).optional().nullable(),
});

export const ActivityLogSchema = z.object({
  logDate: z.string().date(),
  steps: z.number().int().min(0).max(200_000),
  activeMinutes: z.number().int().min(0).max(1440).optional().nullable(),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type OnboardingAnswersInput = z.infer<typeof OnboardingAnswersSchema>;
export type ApplyPlanInput = z.infer<typeof ApplyPlanSchema>;
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;
