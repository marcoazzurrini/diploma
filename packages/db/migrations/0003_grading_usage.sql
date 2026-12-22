CREATE TABLE `grading_usage` (
	`user_id` text PRIMARY KEY NOT NULL,
	`day` integer NOT NULL,
	`requests` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
