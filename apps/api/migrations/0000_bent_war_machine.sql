CREATE TABLE `auth_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_sessions_user` ON `auth_sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `day_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`day_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`user_id` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`target_sets` integer DEFAULT 3 NOT NULL,
	`target_reps` integer DEFAULT 10 NOT NULL,
	`target_weight_kg` real,
	`rest_seconds` integer DEFAULT 90
);
--> statement-breakpoint
CREATE INDEX `ix_dayex_day` ON `day_exercises` (`day_id`,`order_index`);--> statement-breakpoint
CREATE TABLE `exercise_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`user_id` text NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`target_sets` integer,
	`target_reps` integer,
	`notes` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_exlog_session` ON `exercise_logs` (`session_id`);--> statement-breakpoint
CREATE TABLE `exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`primary_muscle` text,
	`equipment` text,
	`is_compound` integer DEFAULT 0 NOT NULL,
	`instructions` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_ex_category` ON `exercises` (`category`);--> statement-breakpoint
CREATE TABLE `food_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`name` text NOT NULL,
	`serving_size` real DEFAULT 100 NOT NULL,
	`serving_unit` text DEFAULT 'g' NOT NULL,
	`calories` real NOT NULL,
	`protein_g` real DEFAULT 0 NOT NULL,
	`carbs_g` real DEFAULT 0 NOT NULL,
	`fat_g` real DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_food_name` ON `food_items` (`name`);--> statement-breakpoint
CREATE TABLE `meal_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`meal_id` text NOT NULL,
	`food_item_id` text NOT NULL,
	`user_id` text NOT NULL,
	`quantity` real NOT NULL,
	`calories` real NOT NULL,
	`protein_g` real NOT NULL,
	`carbs_g` real NOT NULL,
	`fat_g` real NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `meals` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`meal_type` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_meals_user_date` ON `meals` (`user_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `overload_state` (
	`user_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`best_weight_kg` real,
	`best_volume_kg` real,
	`est_1rm_kg` real,
	`recommendation` text,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `exercise_id`)
);
--> statement-breakpoint
CREATE TABLE `set_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`exercise_log_id` text NOT NULL,
	`user_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`set_index` integer NOT NULL,
	`weight_kg` real,
	`reps` integer,
	`rpe` real,
	`is_warmup` integer DEFAULT 0 NOT NULL,
	`is_completed` integer DEFAULT 0 NOT NULL,
	`performed_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_set_exlog` ON `set_logs` (`exercise_log_id`);--> statement-breakpoint
CREATE INDEX `ix_set_user_ex_time` ON `set_logs` (`user_id`,`exercise_id`,`performed_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_set` ON `set_logs` (`exercise_log_id`,`set_index`);--> statement-breakpoint
CREATE TABLE `user_settings` (
	`user_id` text PRIMARY KEY NOT NULL,
	`age` integer,
	`gender` text,
	`height_cm` real,
	`fitness_goal` text,
	`activity_level` text,
	`experience` text,
	`target_weight_kg` real,
	`target_calories` integer DEFAULT 2200,
	`target_protein_g` integer DEFAULT 160,
	`target_carbs_g` integer DEFAULT 220,
	`target_fat_g` integer DEFAULT 70,
	`water_goal_ml` integer DEFAULT 4000 NOT NULL,
	`sleep_goal_min` integer DEFAULT 480 NOT NULL,
	`unit_weight` text DEFAULT 'kg' NOT NULL,
	`timezone` text DEFAULT 'UTC' NOT NULL,
	`onboarding_done` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT 0 NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ux_users_email` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `water_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`amount_ml` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_water_user_date` ON `water_logs` (`user_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `weight_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`weight_kg` real NOT NULL,
	`body_fat_pct` real,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_weight_day` ON `weight_logs` (`user_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `workout_days` (
	`id` text PRIMARY KEY NOT NULL,
	`program_id` text NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`day_of_week` integer,
	`order_index` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_days_user_dow` ON `workout_days` (`user_id`,`day_of_week`);--> statement-breakpoint
CREATE TABLE `workout_programs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`is_active` integer DEFAULT 1 NOT NULL,
	`is_archived` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workout_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`day_id` text,
	`name` text,
	`status` text DEFAULT 'active' NOT NULL,
	`started_at` integer NOT NULL,
	`completed_at` integer,
	`duration_sec` integer,
	`total_volume_kg` real,
	`total_sets` integer,
	`notes` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_sess_user_started` ON `workout_sessions` (`user_id`,`started_at`);