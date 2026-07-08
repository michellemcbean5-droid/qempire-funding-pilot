CREATE TABLE `application_batches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessProfileId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`totalApplications` int DEFAULT 0,
	`submittedCount` int DEFAULT 0,
	`approvedCount` int DEFAULT 0,
	`rejectedCount` int DEFAULT 0,
	`pendingCount` int DEFAULT 0,
	`totalEstimatedValue` decimal(18,2),
	`status` enum('running','completed','failed','paused') DEFAULT 'running',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `application_batches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`opportunityId` int NOT NULL,
	`businessProfileId` int NOT NULL,
	`applicationContent` text,
	`coverLetter` text,
	`status` enum('draft','submitted','pending','approved','rejected') DEFAULT 'draft',
	`submittedAt` timestamp,
	`estimatedValue` decimal(15,2),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `business_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessProfileId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`fileUrl` varchar(1024) NOT NULL,
	`mimeType` varchar(128),
	`fileSize` int,
	`docType` enum('business_plan','tax_return','financial_statement','bank_statement','articles_of_incorporation','pitch_deck','other') DEFAULT 'other',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `business_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `business_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companyName` varchar(255) NOT NULL,
	`industry` varchar(128),
	`businessType` varchar(128),
	`description` text,
	`website` varchar(512),
	`yearFounded` int,
	`employeeCount` varchar(64),
	`annualRevenue` varchar(64),
	`location` varchar(255),
	`ein` varchar(32),
	`fundingNeed` varchar(64),
	`fundingPurpose` text,
	`fundingTypes` json DEFAULT ('[]'),
	`creditScore` varchar(32),
	`isOnboarded` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `business_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `funding_opportunities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(512) NOT NULL,
	`organization` varchar(512),
	`type` enum('grant','loan','vc_investor','angel','accelerator') NOT NULL,
	`description` text,
	`amount` varchar(128),
	`deadline` varchar(128),
	`requirements` text,
	`website` varchar(1024),
	`contactEmail` varchar(320),
	`contactName` varchar(255),
	`matchScore` int DEFAULT 0,
	`matchReason` text,
	`industry` varchar(128),
	`status` enum('discovered','applied','pending','approved','rejected','withdrawn') DEFAULT 'discovered',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `funding_opportunities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `outreach_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`opportunityId` int NOT NULL,
	`applicationId` int,
	`subject` varchar(512) NOT NULL,
	`body` text NOT NULL,
	`recipientEmail` varchar(320),
	`recipientName` varchar(255),
	`status` enum('queued','sent','opened','replied','bounced','failed') DEFAULT 'queued',
	`sentAt` timestamp,
	`openedAt` timestamp,
	`repliedAt` timestamp,
	`followUpStep` int DEFAULT 1,
	`nextFollowUpAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `outreach_emails_id` PRIMARY KEY(`id`)
);
