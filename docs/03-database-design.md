# 03 — Database Design

**Engine:** Cloudflare D1 (SQLite) · **ORM:** Drizzle · **Migrations:** drizzle-kit (forward-only, in git)
**Portability:** schema is written to also compile to Postgres (Neon scale path). SQLite-specific notes are flagged.

Conventions:
- **IDs:** `text` ULIDs (sortable, URL-safe) — `id TEXT PRIMARY KEY`.
- **Timestamps:** `integer` epoch-millis UTC (`created_at`, `updated_at`); display tz from `user_settings.timezone`.
- **Money/decimals:** weights/macros stored as `real`; all weights in **kg**, volumes in **kg·reps**, water in **ml**, measurements in **cm**, energy in **kcal**.
- **Soft delete:** `deleted_at` (nullable) on user-content tables; queries filter it out.
- **Multi-tenant:** every user-owned row carries `user_id` and is filtered by it in every query (row-level isolation at the app layer).

---

## 1. ERD

```mermaid
erDiagram
  users ||--|| user_settings : has
  users ||--o{ sessions : authenticates
  users ||--o{ workout_programs : owns
  workout_programs ||--o{ workout_days : contains
  workout_days ||--o{ day_exercises : prescribes
  exercises ||--o{ day_exercises : referenced_by
  users ||--o{ exercises : "creates (custom)"
  users ||--o{ workout_sessions : performs
  workout_programs ||--o{ workout_sessions : instantiated_from
  workout_days ||--o{ workout_sessions : based_on
  workout_sessions ||--o{ exercise_logs : includes
  exercises ||--o{ exercise_logs : of
  exercise_logs ||--o{ set_logs : has
  exercises ||--o{ overload_state : tracked_by

  users ||--o{ food_items : "creates (custom)"
  users ||--o{ meals : logs
  meals ||--o{ meal_entries : contains
  food_items ||--o{ meal_entries : references
  users ||--o{ nutrition_daily : aggregates

  users ||--o{ weight_logs : records
  users ||--o{ body_measurements : records
  users ||--o{ progress_photos : uploads

  users ||--o{ water_logs : records
  users ||--o{ sleep_logs : records
  users ||--o{ supplements : defines
  supplements ||--o{ supplement_logs : taken_as
  users ||--o{ habit_logs : records
  users ||--o{ goals : sets

  users ||--o{ analytics_daily : rolled_up
  users ||--o{ analytics_weekly : rolled_up
  users ||--o{ notifications : receives
  users ||--o{ push_subscriptions : registers
  users ||--o{ audit_logs : generates
```

---

## 2. Schema (DDL)

> SQLite dialect shown. Drizzle definitions live in `src/db/schema/*.ts`; this DDL is the source-of-truth reference.

### Identity

```sql
CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  email_verified INTEGER NOT NULL DEFAULT 0,         -- 0/1 bool
  password_hash TEXT NOT NULL,                        -- Argon2id
  image_key     TEXT,                                 -- R2 key (avatar)
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  deleted_at    INTEGER
);
CREATE UNIQUE INDEX ux_users_email ON users(lower(email)) WHERE deleted_at IS NULL;

CREATE TABLE user_settings (
  user_id          TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  age              INTEGER,
  gender           TEXT,                              -- 'male'|'female'|'other'|'prefer_not'
  height_cm        REAL,
  activity_level   TEXT,                              -- 'sedentary'..'very_active'
  experience       TEXT,                              -- 'beginner'|'intermediate'|'advanced'
  fitness_goal     TEXT,                              -- 'lose_fat'|'build_muscle'|'recomp'|'maintain'
  target_weight_kg REAL,
  target_calories  INTEGER,
  target_protein_g INTEGER,
  target_carbs_g   INTEGER,
  target_fat_g     INTEGER,
  water_goal_ml    INTEGER NOT NULL DEFAULT 4000,
  sleep_goal_min   INTEGER NOT NULL DEFAULT 480,
  steps_goal       INTEGER DEFAULT 10000,
  workout_days_goal INTEGER DEFAULT 5,
  unit_weight      TEXT NOT NULL DEFAULT 'kg',        -- display unit
  unit_measure     TEXT NOT NULL DEFAULT 'cm',
  timezone         TEXT NOT NULL DEFAULT 'UTC',
  week_start       INTEGER NOT NULL DEFAULT 1,        -- 1=Mon
  wake_time        TEXT,                              -- 'HH:MM'
  workout_time     TEXT,
  onboarding_done  INTEGER NOT NULL DEFAULT 0,
  updated_at       INTEGER NOT NULL
);

-- Better Auth tables (sessions/verification/account) — managed by adapter:
CREATE TABLE sessions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL,
  ip          TEXT,
  user_agent  TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_sessions_user ON sessions(user_id);
CREATE INDEX ix_sessions_expires ON sessions(expires_at);

CREATE TABLE verification (
  id          TEXT PRIMARY KEY,
  identifier  TEXT NOT NULL,                          -- email
  value       TEXT NOT NULL,                          -- hashed token
  purpose     TEXT NOT NULL,                          -- 'verify'|'reset'
  expires_at  INTEGER NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_verification_identifier ON verification(identifier);
```

### Training

```sql
CREATE TABLE exercises (
  id            TEXT PRIMARY KEY,
  user_id       TEXT REFERENCES users(id) ON DELETE CASCADE, -- NULL = global/library exercise
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,                         -- 'chest','back','legs','shoulders','biceps','triceps','core','cardio'
  primary_muscle TEXT,
  secondary_muscles TEXT,                              -- JSON array
  equipment     TEXT,                                  -- 'barbell','dumbbell','machine','bodyweight','cable',...
  type          TEXT NOT NULL DEFAULT 'weight_reps',   -- 'weight_reps'|'bodyweight'|'timed'|'cardio'
  is_compound   INTEGER NOT NULL DEFAULT 0,
  instructions  TEXT,
  video_url     TEXT,
  image_key     TEXT,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  deleted_at    INTEGER
);
CREATE INDEX ix_exercises_user ON exercises(user_id);
CREATE INDEX ix_exercises_category ON exercises(category);
CREATE INDEX ix_exercises_name ON exercises(name);

CREATE TABLE workout_programs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);
CREATE INDEX ix_programs_user ON workout_programs(user_id);

CREATE TABLE workout_days (
  id          TEXT PRIMARY KEY,
  program_id  TEXT NOT NULL REFERENCES workout_programs(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL,                           -- denormalized for fast filter/RLS
  name        TEXT NOT NULL,                           -- 'Push','Pull','Legs','Upper','Legs+Abs'
  day_of_week INTEGER,                                 -- 0..6, NULL if free-floating
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX ix_days_program ON workout_days(program_id);
CREATE INDEX ix_days_user_dow ON workout_days(user_id, day_of_week);

CREATE TABLE day_exercises (
  id           TEXT PRIMARY KEY,
  day_id       TEXT NOT NULL REFERENCES workout_days(id) ON DELETE CASCADE,
  exercise_id  TEXT NOT NULL REFERENCES exercises(id),
  user_id      TEXT NOT NULL,
  order_index  INTEGER NOT NULL DEFAULT 0,
  target_sets  INTEGER NOT NULL DEFAULT 3,
  target_reps  INTEGER NOT NULL DEFAULT 10,
  target_reps_max INTEGER,                             -- for rep ranges (8-12)
  target_weight_kg REAL,                               -- optional prescribed
  rest_seconds INTEGER DEFAULT 90,
  superset_group TEXT,                                 -- group key for supersets
  notes        TEXT
);
CREATE INDEX ix_dayex_day ON day_exercises(day_id, order_index);

CREATE TABLE workout_sessions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id  TEXT REFERENCES workout_programs(id),
  day_id      TEXT REFERENCES workout_days(id),
  name        TEXT,                                    -- snapshot of day name
  status      TEXT NOT NULL DEFAULT 'active',          -- 'active'|'completed'|'abandoned'
  started_at  INTEGER NOT NULL,
  completed_at INTEGER,
  duration_sec INTEGER,
  total_volume_kg REAL,                                -- denormalized summary
  total_sets  INTEGER,
  notes       TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);
CREATE INDEX ix_sessions_user_started ON workout_sessions(user_id, started_at DESC);
CREATE INDEX ix_sessions_user_status ON workout_sessions(user_id, status);

CREATE TABLE exercise_logs (
  id           TEXT PRIMARY KEY,
  session_id   TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id  TEXT NOT NULL REFERENCES exercises(id),
  user_id      TEXT NOT NULL,
  order_index  INTEGER NOT NULL DEFAULT 0,
  target_sets  INTEGER,
  target_reps  INTEGER,
  notes        TEXT,                                   -- "Felt strong today"
  created_at   INTEGER NOT NULL
);
CREATE INDEX ix_exlogs_session ON exercise_logs(session_id);
CREATE INDEX ix_exlogs_user_ex ON exercise_logs(user_id, exercise_id);

CREATE TABLE set_logs (
  id            TEXT PRIMARY KEY,
  exercise_log_id TEXT NOT NULL REFERENCES exercise_logs(id) ON DELETE CASCADE,
  user_id       TEXT NOT NULL,
  exercise_id   TEXT NOT NULL,                         -- denormalized for progression queries
  set_index     INTEGER NOT NULL,                      -- 1..n
  weight_kg     REAL,
  reps          INTEGER,
  rpe           REAL,                                  -- optional 1-10
  is_warmup     INTEGER NOT NULL DEFAULT 0,
  is_completed  INTEGER NOT NULL DEFAULT 0,
  performed_at  INTEGER NOT NULL,
  CONSTRAINT uq_set UNIQUE (exercise_log_id, set_index)
);
CREATE INDEX ix_setlogs_exlog ON set_logs(exercise_log_id);
-- Hot path for progressive overload: a user's history of one exercise, newest first
CREATE INDEX ix_setlogs_user_ex_time ON set_logs(user_id, exercise_id, performed_at DESC);

-- Materialized progression state per (user, exercise) — written by overload job
CREATE TABLE overload_state (
  user_id          TEXT NOT NULL,
  exercise_id      TEXT NOT NULL,
  best_weight_kg   REAL,
  best_volume_kg   REAL,
  est_1rm_kg       REAL,
  last_top_weight_kg REAL,
  consec_success   INTEGER NOT NULL DEFAULT 0,         -- consecutive sessions hitting target
  recommendation   TEXT,                               -- JSON {action, fromKg, toKg, reason}
  updated_at       INTEGER NOT NULL,
  PRIMARY KEY (user_id, exercise_id)
);
```

### Nutrition

```sql
CREATE TABLE food_items (
  id           TEXT PRIMARY KEY,
  user_id      TEXT REFERENCES users(id) ON DELETE CASCADE, -- NULL = global food DB
  name         TEXT NOT NULL,
  brand        TEXT,
  serving_size REAL NOT NULL DEFAULT 100,              -- base amount
  serving_unit TEXT NOT NULL DEFAULT 'g',              -- 'g'|'ml'|'piece'
  calories     REAL NOT NULL,                          -- per serving_size
  protein_g    REAL NOT NULL DEFAULT 0,
  carbs_g      REAL NOT NULL DEFAULT 0,
  fat_g        REAL NOT NULL DEFAULT 0,
  fiber_g      REAL,
  source       TEXT,                                   -- 'custom'|'seed'|'off' (OpenFoodFacts later)
  barcode      TEXT,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL,
  deleted_at   INTEGER
);
CREATE INDEX ix_food_user ON food_items(user_id);
CREATE INDEX ix_food_name ON food_items(name);
CREATE INDEX ix_food_barcode ON food_items(barcode);

CREATE TABLE meals (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date    TEXT NOT NULL,                           -- 'YYYY-MM-DD' in user tz
  meal_type   TEXT NOT NULL,                           -- 'breakfast'|'lunch'|'dinner'|'snack'
  name        TEXT,
  logged_at   INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);
CREATE INDEX ix_meals_user_date ON meals(user_id, log_date);

CREATE TABLE meal_entries (
  id           TEXT PRIMARY KEY,
  meal_id      TEXT NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  food_item_id TEXT NOT NULL REFERENCES food_items(id),
  user_id      TEXT NOT NULL,
  quantity     REAL NOT NULL,                          -- multiples of serving
  -- snapshot macros at log time (food can be edited later):
  calories     REAL NOT NULL,
  protein_g    REAL NOT NULL,
  carbs_g      REAL NOT NULL,
  fat_g        REAL NOT NULL,
  created_at   INTEGER NOT NULL
);
CREATE INDEX ix_mealentries_meal ON meal_entries(meal_id);

-- Materialized per-day nutrition totals (written on entry change + nightly verify)
CREATE TABLE nutrition_daily (
  user_id     TEXT NOT NULL,
  log_date    TEXT NOT NULL,
  calories    REAL NOT NULL DEFAULT 0,
  protein_g   REAL NOT NULL DEFAULT 0,
  carbs_g     REAL NOT NULL DEFAULT 0,
  fat_g       REAL NOT NULL DEFAULT 0,
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, log_date)
);
```

### Body

```sql
CREATE TABLE weight_logs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date    TEXT NOT NULL,                           -- one per day (enforced)
  weight_kg   REAL NOT NULL,
  body_fat_pct REAL,
  note        TEXT,
  created_at  INTEGER NOT NULL,
  CONSTRAINT uq_weight_day UNIQUE (user_id, log_date)
);
CREATE INDEX ix_weight_user_date ON weight_logs(user_id, log_date DESC);

CREATE TABLE body_measurements (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date    TEXT NOT NULL,
  waist_cm    REAL, chest_cm REAL, arms_cm REAL,
  shoulders_cm REAL, thighs_cm REAL, neck_cm REAL,
  hips_cm     REAL, calves_cm REAL, forearms_cm REAL,
  note        TEXT,
  created_at  INTEGER NOT NULL,
  CONSTRAINT uq_measure_day UNIQUE (user_id, log_date)
);
CREATE INDEX ix_measure_user_date ON body_measurements(user_id, log_date DESC);

CREATE TABLE progress_photos (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  taken_on    TEXT NOT NULL,                           -- 'YYYY-MM-DD'
  pose        TEXT NOT NULL,                           -- 'front'|'side'|'back'
  r2_key      TEXT NOT NULL,                           -- original
  thumb_key   TEXT,
  width       INTEGER, height INTEGER,
  status      TEXT NOT NULL DEFAULT 'pending',         -- 'pending'|'ready'|'failed'
  created_at  INTEGER NOT NULL,
  deleted_at  INTEGER
);
CREATE INDEX ix_photos_user_date ON progress_photos(user_id, taken_on DESC, pose);
```

### Lifestyle

```sql
CREATE TABLE water_logs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date    TEXT NOT NULL,
  amount_ml   INTEGER NOT NULL,
  logged_at   INTEGER NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_water_user_date ON water_logs(user_id, log_date);

CREATE TABLE sleep_logs (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date     TEXT NOT NULL,                          -- date of wake
  bedtime      INTEGER NOT NULL,                       -- epoch
  wake_time    INTEGER NOT NULL,
  duration_min INTEGER NOT NULL,
  quality      INTEGER,                                -- 1-5 optional
  note         TEXT,
  created_at   INTEGER NOT NULL,
  CONSTRAINT uq_sleep_day UNIQUE (user_id, log_date)
);
CREATE INDEX ix_sleep_user_date ON sleep_logs(user_id, log_date DESC);

CREATE TABLE supplements (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,                           -- Creatine, Fish Oil...
  dose        TEXT,                                    -- '5g','2000IU'
  schedule    TEXT,                                    -- JSON: times/days
  reminder_time TEXT,                                  -- 'HH:MM' optional
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_supp_user ON supplements(user_id);

CREATE TABLE supplement_logs (
  id            TEXT PRIMARY KEY,
  supplement_id TEXT NOT NULL REFERENCES supplements(id) ON DELETE CASCADE,
  user_id       TEXT NOT NULL,
  log_date      TEXT NOT NULL,
  taken         INTEGER NOT NULL DEFAULT 1,
  taken_at      INTEGER,
  CONSTRAINT uq_supp_day UNIQUE (supplement_id, log_date)
);
CREATE INDEX ix_supplog_user_date ON supplement_logs(user_id, log_date);

CREATE TABLE habit_logs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date    TEXT NOT NULL,
  habit_key   TEXT NOT NULL,                           -- 'gym'|'protein'|'water'|'sleep'|'steps'
  completed   INTEGER NOT NULL DEFAULT 0,
  value       REAL,                                    -- optional measured value
  created_at  INTEGER NOT NULL,
  CONSTRAINT uq_habit_day UNIQUE (user_id, log_date, habit_key)
);
CREATE INDEX ix_habit_user_key_date ON habit_logs(user_id, habit_key, log_date DESC);
```

### Goals, Insights, Notifications, Platform

```sql
CREATE TABLE goals (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,                           -- 'weight'|'protein'|'water'|'workout_freq'|'sleep'|'measurement'
  metric_key  TEXT,                                    -- e.g. 'waist' for measurement goals
  start_value REAL,
  target_value REAL NOT NULL,
  current_value REAL,
  unit        TEXT,
  direction   TEXT NOT NULL DEFAULT 'decrease',        -- 'increase'|'decrease'|'maintain'
  period      TEXT,                                    -- 'daily'|'weekly' for rate goals
  start_date  TEXT NOT NULL,
  target_date TEXT,
  status      TEXT NOT NULL DEFAULT 'active',          -- 'active'|'achieved'|'paused'|'failed'
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX ix_goals_user_status ON goals(user_id, status);

CREATE TABLE analytics_daily (
  user_id        TEXT NOT NULL,
  day            TEXT NOT NULL,                         -- 'YYYY-MM-DD'
  weight_kg      REAL,
  calories       REAL, protein_g REAL, carbs_g REAL, fat_g REAL,
  water_ml       INTEGER,
  sleep_min      INTEGER,
  workout_done   INTEGER NOT NULL DEFAULT 0,
  workout_volume_kg REAL,
  steps          INTEGER,
  habits_done    INTEGER, habits_total INTEGER,
  updated_at     INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE analytics_weekly (
  user_id        TEXT NOT NULL,
  week_start     TEXT NOT NULL,                         -- Monday 'YYYY-MM-DD'
  avg_weight_kg  REAL,
  avg_calories   REAL, avg_protein_g REAL,
  avg_water_ml   INTEGER, avg_sleep_min INTEGER,
  workouts_done  INTEGER,
  total_volume_kg REAL,
  nutrition_compliance_pct REAL,
  habit_compliance_pct REAL,
  updated_at     INTEGER NOT NULL,
  PRIMARY KEY (user_id, week_start)
);

CREATE TABLE notifications (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,                            -- 'workout'|'meal'|'water'|'supplement'|'report'|'system'
  title       TEXT NOT NULL,
  body        TEXT,
  scheduled_for INTEGER,
  sent_at     INTEGER,
  read_at     INTEGER,
  channel     TEXT NOT NULL DEFAULT 'push',            -- 'push'|'email'|'inapp'
  status      TEXT NOT NULL DEFAULT 'scheduled',       -- 'scheduled'|'sent'|'failed'|'read'
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_notif_user ON notifications(user_id, created_at DESC);
CREATE INDEX ix_notif_due ON notifications(status, scheduled_for);

CREATE TABLE push_subscriptions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint    TEXT NOT NULL,
  p256dh      TEXT NOT NULL,
  auth        TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  CONSTRAINT uq_push UNIQUE (user_id, endpoint)
);

CREATE TABLE audit_logs (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,
  actor_ip    TEXT,
  action      TEXT NOT NULL,                            -- 'auth.login','auth.reset','data.export','account.delete'...
  entity      TEXT,                                     -- table/entity affected
  entity_id   TEXT,
  meta        TEXT,                                     -- JSON
  created_at  INTEGER NOT NULL
);
CREATE INDEX ix_audit_user_time ON audit_logs(user_id, created_at DESC);
CREATE INDEX ix_audit_action ON audit_logs(action, created_at DESC);
```

---

## 3. Relationships (summary)

| Parent | Child | Cardinality | On delete |
|---|---|---|---|
| users | everything user-owned | 1:N | CASCADE |
| workout_programs | workout_days | 1:N | CASCADE |
| workout_days | day_exercises | 1:N | CASCADE |
| exercises | day_exercises / exercise_logs | 1:N | RESTRICT (library) |
| workout_sessions | exercise_logs | 1:N | CASCADE |
| exercise_logs | set_logs | 1:N | CASCADE |
| meals | meal_entries | 1:N | CASCADE |
| food_items | meal_entries | 1:N | RESTRICT |
| supplements | supplement_logs | 1:N | CASCADE |

---

## 4. Indexing strategy (rationale)

Indexes are chosen around the **three hottest read patterns**:

1. **"Show today's everything"** → composite `(user_id, log_date)` on `meals`, `water_logs`, `habit_logs`, `supplement_logs`; `(user_id, day)` PK on `analytics_daily`. Single index seek per widget.
2. **"Progressive overload for exercise X"** → `ix_setlogs_user_ex_time (user_id, exercise_id, performed_at DESC)` answers "last N sets of this exercise" without a scan; `overload_state` PK gives O(1) recommendation read.
3. **"History / charts"** → `(user_id, started_at DESC)` on sessions, `(user_id, log_date DESC)` on weight/measure/sleep for range scans that are already sorted.

Covering/denormalized columns (`set_logs.exercise_id`, `workout_days.user_id`) avoid joins on hot paths. Unique constraints (`uq_weight_day`, `uq_sleep_day`, `uq_supp_day`, `uq_habit_day`, `uq_set`) enforce one-per-day/one-per-set integrity at the DB, not just app, layer.

---

## 5. Constraints & data integrity
- **Uniqueness:** `lower(email)`; one weight/sleep/measurement row per user per day; one supplement/habit log per key per day; one set per `(exercise_log, set_index)`.
- **FK + cascade:** deleting a user/session/meal cleanly removes children; library `exercises`/`food_items` are RESTRICT so logged history can't be orphaned (soft-delete instead).
- **Check-style validation** is enforced in the **Zod layer** shared by API + forms (SQLite CHECK support is limited): weights ≥ 0, reps 0–100, water 0–5000ml/entry, macros ≥ 0, dates ISO.
- **Snapshots:** `meal_entries` and `exercise_logs` snapshot the macro/target values at log time so later edits to the food/exercise library don't rewrite history.

---

## 6. Optimization recommendations
1. **Materialize aggregates** (`nutrition_daily`, `analytics_daily/weekly`, `overload_state`) via event + Cron; never aggregate raw rows on dashboard read. This is the single biggest D1 performance lever.
2. **Event-driven, not read-driven** progression: recompute on session-complete, store result, read it cheaply.
3. **Debounced writes** for live set ticks (Durable Object batches every ~2s) to limit D1 write volume.
4. **Archive cold data:** sessions/logs older than ~18 months can be rolled to summary + cold export in R2 if a single user's row counts grow large.
5. **Read replication:** enable D1 read replicas for analytics reads as user count grows.
6. **Pagination everywhere:** cursor pagination on history endpoints (`performed_at`/`id` ULID) — never `OFFSET` on large sets.
7. **Seed data:** ship a curated global `exercises` library (~150 movements) and `food_items` starter set (the Indian/whole-foods list from the brief: chicken breast, eggs, whey, curd, oats, rice, chapati, potato, banana, apple, peanut butter, almonds, cashews, …) so day-1 UX needs no custom entry.
8. **Scale path:** the identical Drizzle schema targets Neon Postgres; on migration, add Postgres CHECK constraints, partial indexes, and consider `BRIN` on time columns + materialized views replacing the manual aggregate tables.

---

## 7. Backup & retention
- **D1 Time Travel:** 30-day point-in-time restore (default) — covers accidental deletes/bad migrations.
- **Nightly logical export:** Cron job dumps each table to R2 (versioned, lifecycle-expired after N days) for off-D1 durability.
- **User export:** on-demand "download my data" → JSON/CSV bundle to R2 (signed URL) — also satisfies GDPR portability.
- **Account deletion:** soft-delete → 30-day grace → hard purge job (CASCADE) + R2 object delete + audit entry.
