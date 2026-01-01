ALTER TABLE `patients` ADD `passwordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `patients` ADD `isPasswordSet` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `patients` ADD `lastLogin` timestamp;--> statement-breakpoint
ALTER TABLE `patients` ADD CONSTRAINT `patients_email_unique` UNIQUE(`email`);