CREATE TABLE `automation_activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`applicationBatchId` int,
	`applicationId` int,
	`outreachEmailId` int,
	`businessDocumentId` int,
	`category` enum('research','document','application','outreach','follow_up') NOT NULL,
	`stage` enum('queued','processing','awaiting_client_review','authorized','scheduled','sent_or_submitted','delivery_verified','opened','replied','failed','paused','complete') NOT NULL,
	`title` varchar(255) NOT NULL,
	`detail` text,
	`evidenceUrl` varchar(1024),
	`nextActionAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `automation_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `automation_consents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessProfileId` int NOT NULL,
	`scope` enum('document_ai_processing','application_drafting','outreach_sending','external_submission') NOT NULL,
	`isGranted` boolean NOT NULL DEFAULT false,
	`grantedAt` timestamp,
	`revokedAt` timestamp,
	`attestation` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `automation_consents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `applications` ADD `authorizationStatus` enum('not_requested','awaiting_client_review','authorized','declined','revoked') DEFAULT 'not_requested' NOT NULL;--> statement-breakpoint
ALTER TABLE `applications` ADD `authorizedAt` timestamp;--> statement-breakpoint
ALTER TABLE `applications` ADD `deliveryEvidenceUrl` varchar(1024);--> statement-breakpoint
ALTER TABLE `business_documents` ADD `parseStatus` enum('not_requested','processing','ready','unsupported','failed') DEFAULT 'not_requested' NOT NULL;--> statement-breakpoint
ALTER TABLE `business_documents` ADD `aiProcessingConsent` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `business_documents` ADD `extractedFields` json;--> statement-breakpoint
ALTER TABLE `business_documents` ADD `extractionConfidence` int;--> statement-breakpoint
ALTER TABLE `business_documents` ADD `extractionNotes` text;--> statement-breakpoint
ALTER TABLE `business_documents` ADD `parsedAt` timestamp;