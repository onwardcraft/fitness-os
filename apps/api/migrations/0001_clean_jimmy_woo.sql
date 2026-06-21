CREATE TABLE `daily_scores` (
	`user_id` text NOT NULL,
	`log_date` text NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`total` integer DEFAULT 0 NOT NULL,
	`pct` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `log_date`)
);
--> statement-breakpoint
CREATE TABLE `routine_checks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`routine_item_id` text NOT NULL,
	`log_date` text NOT NULL,
	`completed` integer DEFAULT 1 NOT NULL,
	`checked_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_routine_check` ON `routine_checks` (`routine_item_id`,`log_date`);--> statement-breakpoint
CREATE TABLE `routine_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`time` text NOT NULL,
	`title` text NOT NULL,
	`type` text NOT NULL,
	`emoji` text,
	`meta` text,
	`order_index` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ix_routine_user` ON `routine_items` (`user_id`,`order_index`);