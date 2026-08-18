ALTER TABLE `applications` MODIFY COLUMN `status` enum('draft','submitted','pending','approved','rejected','blocked','failed') DEFAULT 'draft';--> statement-breakpoint
ALTER TABLE `applications` ADD `exceptionReason` text;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `exceptionReason` text;