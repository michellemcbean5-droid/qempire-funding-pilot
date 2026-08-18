ALTER TABLE `outreach_emails` ADD `authorizationStatus` enum('not_requested','awaiting_client_review','authorized','declined','revoked') DEFAULT 'not_requested' NOT NULL;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `authorizedAt` timestamp;--> statement-breakpoint
ALTER TABLE `outreach_emails` ADD `deliveryEvidenceUrl` varchar(1024);