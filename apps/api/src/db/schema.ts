import { sqliteTable, text, integer, real, index, uniqueIndex, primaryKey } from "drizzle-orm/sqlite-core";

const id = () => text("id").primaryKey();
const now = () => integer("created_at").notNull();

export const users = sqliteTable(
  "users",
  {
    id: id(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    emailVerified: integer("email_verified").notNull().default(0),
    passwordHash: text("password_hash").notNull(),
    createdAt: now(),
  },
  (t) => ({ emailUx: uniqueIndex("ux_users_email").on(t.email) }),
);

export const authSessions = sqliteTable(
  "auth_sessions",
  {
    id: id(), // sha-256 of the bearer token
    userId: text("user_id").notNull(),
    expiresAt: integer("expires_at").notNull(),
    createdAt: now(),
  },
  (t) => ({ userIx: index("ix_sessions_user").on(t.userId) }),
);

export const userSettings = sqliteTable("user_settings", {
  userId: text("user_id").primaryKey(),
  age: integer("age"),
  gender: text("gender"),
  heightCm: real("height_cm"),
  fitnessGoal: text("fitness_goal"),
  activityLevel: text("activity_level"),
  experience: text("experience"),
  targetWeightKg: real("target_weight_kg"),
  targetCalories: integer("target_calories").default(2200),
  targetProteinG: integer("target_protein_g").default(160),
  targetCarbsG: integer("target_carbs_g").default(220),
  targetFatG: integer("target_fat_g").default(70),
  waterGoalMl: integer("water_goal_ml").notNull().default(4000),
  sleepGoalMin: integer("sleep_goal_min").notNull().default(480),
  unitWeight: text("unit_weight").notNull().default("kg"),
  timezone: text("timezone").notNull().default("UTC"),
  onboardingDone: integer("onboarding_done").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const exercises = sqliteTable(
  "exercises",
  {
    id: id(),
    userId: text("user_id"), // null = global library
    name: text("name").notNull(),
    category: text("category").notNull(),
    primaryMuscle: text("primary_muscle"),
    equipment: text("equipment"),
    isCompound: integer("is_compound").notNull().default(0),
    instructions: text("instructions"),
    createdAt: now(),
  },
  (t) => ({ catIx: index("ix_ex_category").on(t.category) }),
);

export const workoutPrograms = sqliteTable("workout_programs", {
  id: id(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: integer("is_active").notNull().default(1),
  isArchived: integer("is_archived").notNull().default(0),
  createdAt: now(),
});

export const workoutDays = sqliteTable(
  "workout_days",
  {
    id: id(),
    programId: text("program_id").notNull(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    dayOfWeek: integer("day_of_week"),
    orderIndex: integer("order_index").notNull().default(0),
    createdAt: now(),
  },
  (t) => ({ dowIx: index("ix_days_user_dow").on(t.userId, t.dayOfWeek) }),
);

export const dayExercises = sqliteTable(
  "day_exercises",
  {
    id: id(),
    dayId: text("day_id").notNull(),
    exerciseId: text("exercise_id").notNull(),
    userId: text("user_id").notNull(),
    orderIndex: integer("order_index").notNull().default(0),
    targetSets: integer("target_sets").notNull().default(3),
    targetReps: integer("target_reps").notNull().default(10),
    targetWeightKg: real("target_weight_kg"),
    restSeconds: integer("rest_seconds").default(90),
  },
  (t) => ({ dayIx: index("ix_dayex_day").on(t.dayId, t.orderIndex) }),
);

export const workoutSessions = sqliteTable(
  "workout_sessions",
  {
    id: id(),
    userId: text("user_id").notNull(),
    dayId: text("day_id"),
    name: text("name"),
    status: text("status").notNull().default("active"),
    startedAt: integer("started_at").notNull(),
    completedAt: integer("completed_at"),
    durationSec: integer("duration_sec"),
    totalVolumeKg: real("total_volume_kg"),
    totalSets: integer("total_sets"),
    notes: text("notes"),
    createdAt: now(),
  },
  (t) => ({ userIx: index("ix_sess_user_started").on(t.userId, t.startedAt) }),
);

export const exerciseLogs = sqliteTable(
  "exercise_logs",
  {
    id: id(),
    sessionId: text("session_id").notNull(),
    exerciseId: text("exercise_id").notNull(),
    userId: text("user_id").notNull(),
    orderIndex: integer("order_index").notNull().default(0),
    targetSets: integer("target_sets"),
    targetReps: integer("target_reps"),
    notes: text("notes"),
    createdAt: now(),
  },
  (t) => ({ sessIx: index("ix_exlog_session").on(t.sessionId) }),
);

export const setLogs = sqliteTable(
  "set_logs",
  {
    id: id(),
    exerciseLogId: text("exercise_log_id").notNull(),
    userId: text("user_id").notNull(),
    exerciseId: text("exercise_id").notNull(),
    setIndex: integer("set_index").notNull(),
    weightKg: real("weight_kg"),
    reps: integer("reps"),
    rpe: real("rpe"),
    isWarmup: integer("is_warmup").notNull().default(0),
    isCompleted: integer("is_completed").notNull().default(0),
    performedAt: integer("performed_at").notNull(),
  },
  (t) => ({
    exlogIx: index("ix_set_exlog").on(t.exerciseLogId),
    histIx: index("ix_set_user_ex_time").on(t.userId, t.exerciseId, t.performedAt),
    uq: uniqueIndex("uq_set").on(t.exerciseLogId, t.setIndex),
  }),
);

export const overloadState = sqliteTable(
  "overload_state",
  {
    userId: text("user_id").notNull(),
    exerciseId: text("exercise_id").notNull(),
    bestWeightKg: real("best_weight_kg"),
    bestVolumeKg: real("best_volume_kg"),
    est1rmKg: real("est_1rm_kg"),
    recommendation: text("recommendation"), // JSON
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.userId, t.exerciseId] }) }),
);

export const foodItems = sqliteTable(
  "food_items",
  {
    id: id(),
    userId: text("user_id"),
    name: text("name").notNull(),
    servingSize: real("serving_size").notNull().default(100),
    servingUnit: text("serving_unit").notNull().default("g"),
    calories: real("calories").notNull(),
    proteinG: real("protein_g").notNull().default(0),
    carbsG: real("carbs_g").notNull().default(0),
    fatG: real("fat_g").notNull().default(0),
    createdAt: now(),
  },
  (t) => ({ nameIx: index("ix_food_name").on(t.name) }),
);

export const meals = sqliteTable(
  "meals",
  {
    id: id(),
    userId: text("user_id").notNull(),
    logDate: text("log_date").notNull(),
    mealType: text("meal_type").notNull(),
    createdAt: now(),
  },
  (t) => ({ userDateIx: index("ix_meals_user_date").on(t.userId, t.logDate) }),
);

export const mealEntries = sqliteTable("meal_entries", {
  id: id(),
  mealId: text("meal_id").notNull(),
  foodItemId: text("food_item_id").notNull(),
  userId: text("user_id").notNull(),
  quantity: real("quantity").notNull(),
  calories: real("calories").notNull(),
  proteinG: real("protein_g").notNull(),
  carbsG: real("carbs_g").notNull(),
  fatG: real("fat_g").notNull(),
  createdAt: now(),
});

export const waterLogs = sqliteTable(
  "water_logs",
  {
    id: id(),
    userId: text("user_id").notNull(),
    logDate: text("log_date").notNull(),
    amountMl: integer("amount_ml").notNull(),
    createdAt: now(),
  },
  (t) => ({ userDateIx: index("ix_water_user_date").on(t.userId, t.logDate) }),
);

// Daily routine template: the time-ordered playbook (wake, water, supplements, meals, workout, sleep).
export const routineItems = sqliteTable(
  "routine_items",
  {
    id: id(),
    userId: text("user_id").notNull(),
    time: text("time").notNull(), // "HH:MM"
    title: text("title").notNull(),
    type: text("type").notNull(), // wakeup|water|supplement|food|workout|sleep|custom
    emoji: text("emoji"),
    meta: text("meta"), // JSON: {amountMl?, note?}
    orderIndex: integer("order_index").notNull().default(0),
    isActive: integer("is_active").notNull().default(1),
    createdAt: now(),
  },
  (t) => ({ userIx: index("ix_routine_user").on(t.userId, t.orderIndex) }),
);

// Per-day check-off log for routine items.
export const routineChecks = sqliteTable(
  "routine_checks",
  {
    id: id(),
    userId: text("user_id").notNull(),
    routineItemId: text("routine_item_id").notNull(),
    logDate: text("log_date").notNull(),
    completed: integer("completed").notNull().default(1),
    checkedAt: integer("checked_at").notNull(),
  },
  (t) => ({ uq: uniqueIndex("uq_routine_check").on(t.routineItemId, t.logDate) }),
);

// Daily score snapshot (computed at night / on demand).
export const dailyScores = sqliteTable(
  "daily_scores",
  {
    userId: text("user_id").notNull(),
    logDate: text("log_date").notNull(),
    done: integer("done").notNull().default(0),
    total: integer("total").notNull().default(0),
    pct: integer("pct").notNull().default(0),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.userId, t.logDate] }) }),
);

export const weightLogs = sqliteTable(
  "weight_logs",
  {
    id: id(),
    userId: text("user_id").notNull(),
    logDate: text("log_date").notNull(),
    weightKg: real("weight_kg").notNull(),
    bodyFatPct: real("body_fat_pct"),
    createdAt: now(),
  },
  (t) => ({ uq: uniqueIndex("uq_weight_day").on(t.userId, t.logDate) }),
);
