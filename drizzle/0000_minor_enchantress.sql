CREATE TABLE `intake_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`customer_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`preferred_contact` text NOT NULL,
	`device_type` text NOT NULL,
	`brand` text NOT NULL,
	`model` text NOT NULL,
	`service_type` text NOT NULL,
	`urgency` text NOT NULL,
	`budget` text NOT NULL,
	`backup_status` text NOT NULL,
	`description` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_intake_requests_status_created_at` ON `intake_requests` (`status`,`created_at`);