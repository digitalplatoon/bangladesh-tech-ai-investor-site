CREATE TABLE `market_metrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`metricKey` varchar(80) NOT NULL,
	`label` varchar(180) NOT NULL,
	`latestValue` double NOT NULL,
	`latestPeriod` varchar(80) NOT NULL,
	`previousValue` double,
	`previousPeriod` varchar(80),
	`supportingValue` double,
	`evidenceState` varchar(80) NOT NULL,
	`note` text,
	`sourceName` varchar(240) NOT NULL,
	`sourceUrl` varchar(500) NOT NULL,
	`lastUpdated` timestamp NOT NULL,
	CONSTRAINT `market_metrics_id` PRIMARY KEY(`id`),
	CONSTRAINT `market_metrics_metricKey_unique` UNIQUE(`metricKey`)
);
--> statement-breakpoint
CREATE TABLE `policy_milestones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`milestoneDate` varchar(10) NOT NULL,
	`title` varchar(240) NOT NULL,
	`status` varchar(100) NOT NULL,
	`detail` text NOT NULL,
	`sourceUrl` varchar(500) NOT NULL,
	`lastUpdated` timestamp NOT NULL,
	CONSTRAINT `policy_milestones_id` PRIMARY KEY(`id`)
);
