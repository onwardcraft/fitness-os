import { sqliteTable, text, integer, real, unique, primaryKey } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

// Weights/lengths are stored canonically in metric (kg/cm) regardless of the
// user's display-unit preference — conversion happens at the UI edge only.

export const profiles = sqliteTable("profiles", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  sex: text("sex", { enum: ["male", "female"] }),
  birthDate: text("birth_date"), // ISO date
  heightCm: real("height_cm"),
  unitsWeight: text("units_weight", { enum: ["kg", "lb"] }).notNull().default("kg"),
  unitsLength: text("units_length", { enum: ["cm", "in"] }).notNull().default("cm"),
  timezone: text("timezone").notNull().default("UTC"),
  trainingLocation: text("training_location", { enum: ["gym", "home", "both"] }),
  sleepGoalMin: integer("sleep_goal_min"),
  waterGoalMl: integer("water_goal_ml"),
  activityLevel: text("activity_level", { enum: ["sedentary", "light", "moderate", "very_active"] }),
  dietaryPreference: text("dietary_preference", {
    enum: ["omnivore", "vegetarian", "vegan", "pescatarian", "halal", "kosher"],
  }),
  dietaryRestrictions: text("dietary_restrictions", { mode: "json" }).$type<string[]>().default([]),
  injuryFlags: text("injury_flags", { mode: "json" }).$type<string[]>().default([]),
  onboardingCompletedAt: integer("onboarding_completed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const onboardingAnswers = sqliteTable("onboarding_answers", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => user.id, { onDelete: "cascade" }),
  rawAnswers: text("raw_answers", { mode: "json" }).notNull(),
  goal: text("goal", { enum: ["build_muscle", "lose_fat", "get_stronger", "recomp", "stay_healthy"] }).notNull(),
  experienceLevel: text("experience_level", { enum: ["beginner", "intermediate", "advanced"] }).notNull(),
  frequencyDaysPerWeek: integer("frequency_days_per_week").notNull(),
  sessionDurationMin: integer("session_duration_min").notNull(),
  restDayPreference: text("rest_day_preference", { enum: ["spread_evenly", "weekend", "custom"] }).notNull(),
  supplements: text("supplements", { mode: "json" }).$type<string[]>().default([]),
  completedAt: integer("completed_at", { mode: "timestamp" }).notNull(),
});

export const equipmentInventory = sqliteTable(
  "equipment_inventory",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    context: text("context", { enum: ["gym", "home"] }).notNull(),
    equipmentKey: text("equipment_key").notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [unique().on(t.userId, t.context, t.equipmentKey)],
);

export const exercises = sqliteTable("exercises", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category", { enum: ["chest", "back", "shoulders", "legs", "arms", "core", "full_body"] }).notNull(),
  movementPattern: text("movement_pattern").notNull(),
  equipmentRequired: text("equipment_required", { mode: "json" }).$type<string[]>().notNull().default([]),
  isCompound: integer("is_compound", { mode: "boolean" }).notNull().default(false),
  difficultyLevel: text("difficulty_level", { enum: ["beginner", "intermediate", "advanced"] }).notNull(),
  contraindications: text("contraindications", { mode: "json" }).$type<string[]>().notNull().default([]),
  instructions: text("instructions").notNull().default(""),
  demoMediaUrl: text("demo_media_url"),
  createdByUserId: text("created_by_user_id").references(() => user.id, { onDelete: "cascade" }),
});

export const workoutPrograms = sqliteTable("workout_programs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  goal: text("goal").notNull(),
  splitType: text("split_type").notNull(),
  daysPerWeek: integer("days_per_week").notNull(),
  experienceLevel: text("experience_level").notNull(),
  trainingLocation: text("training_location").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(false),
  source: text("source", { enum: ["generated", "template", "custom"] }).notNull().default("generated"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const programDays = sqliteTable("program_days", {
  id: text("id").primaryKey(),
  programId: text("program_id").notNull().references(() => workoutPrograms.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dayOrder: integer("day_order").notNull(),
  weekdayHint: integer("weekday_hint"),
});

export const programDayExercises = sqliteTable("program_day_exercises", {
  id: text("id").primaryKey(),
  programDayId: text("program_day_id").notNull().references(() => programDays.id, { onDelete: "cascade" }),
  exerciseId: text("exercise_id").notNull().references(() => exercises.id),
  orderIndex: integer("order_index").notNull(),
  targetSets: integer("target_sets").notNull(),
  targetRepLow: integer("target_rep_low").notNull(),
  targetRepHigh: integer("target_rep_high").notNull(),
  targetRestSec: integer("target_rest_sec").notNull(),
  targetWeightKg: real("target_weight_kg"),
  isFallback: integer("is_fallback", { mode: "boolean" }).notNull().default(false),
});

export const routineItems = sqliteTable("routine_items", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  time: text("time").notNull(), // "HH:mm", local to the user's timezone
  title: text("title").notNull(),
  type: text("type", { enum: ["wakeup", "water", "supplement", "workout", "sleep", "custom"] }).notNull(),
  emoji: text("emoji"),
  orderIndex: integer("order_index").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  source: text("source", { enum: ["onboarding", "custom"] }).notNull().default("onboarding"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// ============================================================
// Phase 2 — core daily-use loop (training, nutrition, body, lifestyle)
// ============================================================

export const workoutSessions = sqliteTable("workout_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  programDayId: text("program_day_id").references(() => programDays.id, { onDelete: "set null" }),
  status: text("status", { enum: ["in_progress", "completed", "abandoned"] }).notNull().default("in_progress"),
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  durationSec: integer("duration_sec"),
  totalVolumeKg: real("total_volume_kg"),
  totalSets: integer("total_sets"),
});

export const exerciseLogs = sqliteTable("exercise_logs", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull().references(() => workoutSessions.id, { onDelete: "cascade" }),
  exerciseId: text("exercise_id").notNull().references(() => exercises.id),
  orderIndex: integer("order_index").notNull(),
  // Snapshotted from the program at session start so history stays stable
  // even if the program is edited later.
  targetSets: integer("target_sets").notNull(),
  targetRepLow: integer("target_rep_low").notNull(),
  targetRepHigh: integer("target_rep_high").notNull(),
  targetRestSec: integer("target_rest_sec").notNull(),
  targetWeightKg: real("target_weight_kg"),
  notes: text("notes"),
});

export const setLogs = sqliteTable(
  "set_logs",
  {
    id: text("id").primaryKey(),
    exerciseLogId: text("exercise_log_id").notNull().references(() => exerciseLogs.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").notNull().references(() => exercises.id),
    setIndex: integer("set_index").notNull(),
    weightKg: real("weight_kg").notNull(),
    reps: integer("reps").notNull(),
    rpe: real("rpe"),
    isWarmup: integer("is_warmup", { mode: "boolean" }).notNull().default(false),
    isCompleted: integer("is_completed", { mode: "boolean" }).notNull().default(false),
    // Orthogonal to isWarmup — tags a working set's style for the intermediate/
    // advanced lifters competitors already support (drop set, AMRAP, to failure).
    setType: text("set_type", { enum: ["normal", "drop", "amrap", "failure"] }).notNull().default("normal"),
    performedAt: integer("performed_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [unique().on(t.exerciseLogId, t.setIndex)],
);

export const overloadState = sqliteTable(
  "overload_state",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").notNull().references(() => exercises.id),
    bestWeightKg: real("best_weight_kg"),
    bestVolumeKg: real("best_volume_kg"),
    est1RmKg: real("est_1rm_kg"),
    consecutiveHits: integer("consecutive_hits").notNull().default(0),
    recommendation: text("recommendation", { mode: "json" }),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.exerciseId] })],
);

export const foods = sqliteTable("foods", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand"),
  servingSize: real("serving_size").notNull(),
  servingUnit: text("serving_unit").notNull(),
  calories: real("calories").notNull(),
  proteinG: real("protein_g").notNull(),
  carbsG: real("carbs_g").notNull(),
  fatG: real("fat_g").notNull(),
  isVegetarian: integer("is_vegetarian", { mode: "boolean" }).notNull().default(false),
  isVegan: integer("is_vegan", { mode: "boolean" }).notNull().default(false),
  containsGluten: integer("contains_gluten", { mode: "boolean" }).notNull().default(false),
  containsDairy: integer("contains_dairy", { mode: "boolean" }).notNull().default(false),
  containsNuts: integer("contains_nuts", { mode: "boolean" }).notNull().default(false),
  containsShellfish: integer("contains_shellfish", { mode: "boolean" }).notNull().default(false),
  containsEggs: integer("contains_eggs", { mode: "boolean" }).notNull().default(false),
  containsSoy: integer("contains_soy", { mode: "boolean" }).notNull().default(false),
  createdByUserId: text("created_by_user_id").references(() => user.id, { onDelete: "cascade" }),
});

export const meals = sqliteTable("meals", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  logDate: text("log_date").notNull(),
  mealType: text("meal_type", { enum: ["breakfast", "lunch", "dinner", "snack"] }).notNull(),
});

export const mealEntries = sqliteTable("meal_entries", {
  id: text("id").primaryKey(),
  mealId: text("meal_id").notNull().references(() => meals.id, { onDelete: "cascade" }),
  foodId: text("food_id").notNull().references(() => foods.id),
  quantity: real("quantity").notNull(), // multiplier of the food's servingSize
  // Denormalized macro snapshot at log time so later edits to `foods` don't rewrite history.
  calories: real("calories").notNull(),
  proteinG: real("protein_g").notNull(),
  carbsG: real("carbs_g").notNull(),
  fatG: real("fat_g").notNull(),
});

export const waterLogs = sqliteTable("water_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  logDate: text("log_date").notNull(),
  amountMl: integer("amount_ml").notNull(),
  loggedAt: integer("logged_at", { mode: "timestamp" }).notNull(),
});

export const weightLogs = sqliteTable(
  "weight_logs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    weightKg: real("weight_kg").notNull(),
    bodyFatPct: real("body_fat_pct"),
  },
  (t) => [unique().on(t.userId, t.logDate)],
);

export const bodyMeasurements = sqliteTable(
  "body_measurements",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    measurementType: text("measurement_type", {
      enum: ["chest", "waist", "hips", "arms", "thighs", "shoulders", "calves"],
    }).notNull(),
    valueCm: real("value_cm").notNull(),
  },
  (t) => [unique().on(t.userId, t.logDate, t.measurementType)],
);

export const progressPhotos = sqliteTable("progress_photos", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  takenAt: integer("taken_at", { mode: "timestamp" }).notNull(),
  pose: text("pose", { enum: ["front", "side", "back"] }).notNull(),
  r2Key: text("r2_key").notNull(),
  thumbnailKey: text("thumbnail_key"),
  status: text("status", { enum: ["pending", "ready"] }).notNull().default("pending"),
  isPrivate: integer("is_private", { mode: "boolean" }).notNull().default(true),
});

export const routineChecks = sqliteTable(
  "routine_checks",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    routineItemId: text("routine_item_id").notNull().references(() => routineItems.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    completed: integer("completed", { mode: "boolean" }).notNull().default(false),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (t) => [unique().on(t.routineItemId, t.logDate)],
);

export const dailyScores = sqliteTable(
  "daily_scores",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    done: integer("done").notNull(),
    total: integer("total").notNull(),
    pct: integer("pct").notNull(),
    isPeakDay: integer("is_peak_day", { mode: "boolean" }).notNull().default(false),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.logDate] })],
);

export const activityLogs = sqliteTable(
  "activity_logs",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    steps: integer("steps").notNull().default(0),
    activeMinutes: integer("active_minutes"),
    source: text("source", { enum: ["manual"] }).notNull().default("manual"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.logDate] })],
);

export const sleepLogs = sqliteTable(
  "sleep_logs",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    logDate: text("log_date").notNull(),
    durationMin: integer("duration_min").notNull(),
    sleepScore: integer("sleep_score"),
    bedtime: text("bedtime"),
    wakeTime: text("wake_time"),
    source: text("source", { enum: ["manual"] }).notNull().default("manual"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.logDate] })],
);

export const streaks = sqliteTable(
  "streaks",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    streakType: text("streak_type", { enum: ["peak_day"] }).notNull(),
    currentCount: integer("current_count").notNull().default(0),
    bestCount: integer("best_count").notNull().default(0),
    lastIncrementedDate: text("last_incremented_date"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.streakType] })],
);

// ============================================================
// Phase 3 — goals & social
// ============================================================

export const goals = sqliteTable("goals", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["weight", "lift", "streak", "custom"] }).notNull(),
  title: text("title").notNull(),
  exerciseId: text("exercise_id").references(() => exercises.id), // required for type='lift'
  targetValue: real("target_value").notNull(),
  startValue: real("start_value"), // snapshot at creation, for progress % math
  targetDate: text("target_date"),
  achievedAt: integer("achieved_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// Canonical (userIdLow, userIdHigh) ordering avoids duplicate/asymmetric rows
// for the same pair of users.
export const friendships = sqliteTable(
  "friendships",
  {
    id: text("id").primaryKey(),
    userIdLow: text("user_id_low").notNull().references(() => user.id, { onDelete: "cascade" }),
    userIdHigh: text("user_id_high").notNull().references(() => user.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["pending", "accepted", "blocked"] }).notNull().default("pending"),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => user.id),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [unique().on(t.userIdLow, t.userIdHigh)],
);

export const squads = sqliteTable("squads", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ownerUserId: text("owner_user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  inviteCode: text("invite_code").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const squadMembers = sqliteTable(
  "squad_members",
  {
    id: text("id").primaryKey(),
    squadId: text("squad_id").notNull().references(() => squads.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["owner", "member"] }).notNull().default("member"),
    joinedAt: integer("joined_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [unique().on(t.squadId, t.userId)],
);

// Combined progress is computed live from members' workout_sessions/daily_scores
// at read time — not enough scale yet to justify a stored contributions table.
export const squadGoals = sqliteTable("squad_goals", {
  id: text("id").primaryKey(),
  squadId: text("squad_id").notNull().references(() => squads.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  metricType: text("metric_type", { enum: ["workouts", "peak_days"] }).notNull(),
  targetValue: integer("target_value").notNull(),
  periodStart: text("period_start").notNull(),
  periodEnd: text("period_end").notNull(),
});

export const invites = sqliteTable("invites", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  createdByUserId: text("created_by_user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  squadId: text("squad_id").references(() => squads.id, { onDelete: "cascade" }),
  usesCount: integer("uses_count").notNull().default(0),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// Fixed-window counter for throttling sensitive endpoints (auth, invite
// redemption) directly against D1 — no separate KV/Durable Object needed.
// One row per (scope, identifier); window resets lazily on the next request
// once it has elapsed rather than via a cleanup job.
export const rateLimitBuckets = sqliteTable("rate_limit_buckets", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowStart: integer("window_start").notNull(),
});

export const reports = sqliteTable("reports", {
  id: text("id").primaryKey(),
  reporterUserId: text("reporter_user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  targetType: text("target_type", { enum: ["user", "squad"] }).notNull(),
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  note: text("note"),
  status: text("status", { enum: ["open", "reviewed"] }).notNull().default("open"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const nudges = sqliteTable("nudges", {
  id: text("id").primaryKey(),
  fromUserId: text("from_user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  toUserId: text("to_user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["nudge", "clap"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
