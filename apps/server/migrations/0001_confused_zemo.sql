CREATE TABLE `activity_logs` (
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`steps` integer DEFAULT 0 NOT NULL,
	`active_minutes` integer,
	`source` text DEFAULT 'manual' NOT NULL,
	PRIMARY KEY(`user_id`, `log_date`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `body_measurements` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`measurement_type` text NOT NULL,
	`value_cm` real NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `body_measurements_user_id_log_date_measurement_type_unique` ON `body_measurements` (`user_id`,`log_date`,`measurement_type`);--> statement-breakpoint
CREATE TABLE `daily_scores` (
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`done` integer NOT NULL,
	`total` integer NOT NULL,
	`pct` integer NOT NULL,
	`is_peak_day` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `log_date`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `exercise_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`order_index` integer NOT NULL,
	`target_sets` integer NOT NULL,
	`target_rep_low` integer NOT NULL,
	`target_rep_high` integer NOT NULL,
	`target_rest_sec` integer NOT NULL,
	`target_weight_kg` real,
	`notes` text,
	FOREIGN KEY (`session_id`) REFERENCES `workout_sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `foods` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`brand` text,
	`serving_size` real NOT NULL,
	`serving_unit` text NOT NULL,
	`calories` real NOT NULL,
	`protein_g` real NOT NULL,
	`carbs_g` real NOT NULL,
	`fat_g` real NOT NULL,
	`is_vegetarian` integer DEFAULT false NOT NULL,
	`is_vegan` integer DEFAULT false NOT NULL,
	`contains_gluten` integer DEFAULT false NOT NULL,
	`contains_dairy` integer DEFAULT false NOT NULL,
	`contains_nuts` integer DEFAULT false NOT NULL,
	`contains_shellfish` integer DEFAULT false NOT NULL,
	`contains_eggs` integer DEFAULT false NOT NULL,
	`contains_soy` integer DEFAULT false NOT NULL,
	`created_by_user_id` text,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `meal_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`meal_id` text NOT NULL,
	`food_id` text NOT NULL,
	`quantity` real NOT NULL,
	`calories` real NOT NULL,
	`protein_g` real NOT NULL,
	`carbs_g` real NOT NULL,
	`fat_g` real NOT NULL,
	FOREIGN KEY (`meal_id`) REFERENCES `meals`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`food_id`) REFERENCES `foods`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `meals` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`meal_type` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `overload_state` (
	`user_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`best_weight_kg` real,
	`best_volume_kg` real,
	`est_1rm_kg` real,
	`consecutive_hits` integer DEFAULT 0 NOT NULL,
	`recommendation` text,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `exercise_id`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `progress_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`taken_at` integer NOT NULL,
	`pose` text NOT NULL,
	`r2_key` text NOT NULL,
	`thumbnail_key` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`is_private` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `routine_checks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`routine_item_id` text NOT NULL,
	`log_date` text NOT NULL,
	`completed` integer DEFAULT false NOT NULL,
	`completed_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`routine_item_id`) REFERENCES `routine_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `routine_checks_routine_item_id_log_date_unique` ON `routine_checks` (`routine_item_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `set_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`exercise_log_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`set_index` integer NOT NULL,
	`weight_kg` real NOT NULL,
	`reps` integer NOT NULL,
	`rpe` real,
	`is_warmup` integer DEFAULT false NOT NULL,
	`is_completed` integer DEFAULT false NOT NULL,
	`performed_at` integer NOT NULL,
	FOREIGN KEY (`exercise_log_id`) REFERENCES `exercise_logs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `set_logs_exercise_log_id_set_index_unique` ON `set_logs` (`exercise_log_id`,`set_index`);--> statement-breakpoint
CREATE TABLE `sleep_logs` (
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`duration_min` integer NOT NULL,
	`sleep_score` integer,
	`bedtime` text,
	`wake_time` text,
	`source` text DEFAULT 'manual' NOT NULL,
	PRIMARY KEY(`user_id`, `log_date`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `streaks` (
	`user_id` text NOT NULL,
	`streak_type` text NOT NULL,
	`current_count` integer DEFAULT 0 NOT NULL,
	`best_count` integer DEFAULT 0 NOT NULL,
	`last_incremented_date` text,
	PRIMARY KEY(`user_id`, `streak_type`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `water_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`amount_ml` integer NOT NULL,
	`logged_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `weight_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`weight_kg` real NOT NULL,
	`body_fat_pct` real,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weight_logs_user_id_log_date_unique` ON `weight_logs` (`user_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `workout_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`program_day_id` text,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`started_at` integer NOT NULL,
	`completed_at` integer,
	`duration_sec` integer,
	`total_volume_kg` real,
	`total_sets` integer,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`program_day_id`) REFERENCES `program_days`(`id`) ON UPDATE no action ON DELETE set null
);
