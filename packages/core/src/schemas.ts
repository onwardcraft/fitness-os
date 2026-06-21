import { z } from "zod";

/** Shared validation schemas — used by both the Hono API and the Expo client forms. */

export const SignupSchema = z
  .object({
    name: z.string().min(1).max(80),
    email: z.string().email().max(160),
    password: z.string().min(8).max(200),
    confirmPassword: z.string().min(8).max(200),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const SettingsSchema = z.object({
  age: z.number().int().min(10).max(120).optional(),
  gender: z.enum(["male", "female", "other", "prefer_not"]).optional(),
  heightCm: z.number().min(50).max(260).optional(),
  fitnessGoal: z.enum(["lose_fat", "build_muscle", "recomp", "maintain"]).optional(),
  activityLevel: z
    .enum(["sedentary", "light", "moderate", "active", "very_active"])
    .optional(),
  experience: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  targetWeightKg: z.number().min(20).max(400).optional(),
  targetCalories: z.number().int().min(800).max(8000).optional(),
  targetProteinG: z.number().int().min(0).max(500).optional(),
  targetCarbsG: z.number().int().min(0).max(1000).optional(),
  targetFatG: z.number().int().min(0).max(500).optional(),
  waterGoalMl: z.number().int().min(0).max(10000).optional(),
  sleepGoalMin: z.number().int().min(0).max(1000).optional(),
  unitWeight: z.enum(["kg", "lb"]).optional(),
  timezone: z.string().max(60).optional(),
});

export const StartSessionSchema = z.object({
  dayId: z.string().optional(),
});

export const SetUpsertSchema = z.object({
  exerciseLogId: z.string(),
  setIndex: z.number().int().min(1).max(50),
  weightKg: z.number().min(0).max(1000).nullable().optional(),
  reps: z.number().int().min(0).max(1000).nullable().optional(),
  rpe: z.number().min(1).max(10).nullable().optional(),
  isWarmup: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
});

export const ExerciseNoteSchema = z.object({ notes: z.string().max(2000) });

export const FinishSessionSchema = z.object({
  notes: z.string().max(2000).optional(),
  status: z.enum(["completed", "abandoned"]).default("completed"),
});

export const WaterSchema = z.object({
  amountMl: z.number().int().min(1).max(5000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const WeightSchema = z.object({
  weightKg: z.number().min(20).max(400),
  bodyFatPct: z.number().min(1).max(70).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const MealEntrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  foodItemId: z.string(),
  quantity: z.number().min(0.05).max(100),
});

export type SignupInput = z.infer<typeof SignupSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type SettingsInput = z.infer<typeof SettingsSchema>;
export type SetUpsertInput = z.infer<typeof SetUpsertSchema>;
export type WaterInput = z.infer<typeof WaterSchema>;
export type WeightInput = z.infer<typeof WeightSchema>;
export type MealEntryInput = z.infer<typeof MealEntrySchema>;
