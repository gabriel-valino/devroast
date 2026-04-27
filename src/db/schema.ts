import {
	boolean,
	integer,
	pgEnum,
	pgTable,
	real,
	text,
	timestamp,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";

export const supportedLanguageEnum = pgEnum("supported_language", [
	"javascript",
	"typescript",
	"python",
	"rust",
	"go",
	"java",
	"cpp",
	"sql",
	"html",
	"css",
	"php",
	"ruby",
	"shell",
	"json",
	"yaml",
]);

export const verdictEnum = pgEnum("verdict", [
	"needs_serious_help",
	"bad_practices",
	"mediocre",
	"decent",
	"clean_code",
]);

export const issueSeverityEnum = pgEnum("issue_severity", [
	"critical",
	"warning",
	"good",
]);

export const roasts = pgTable("roasts", {
	id: uuid().primaryKey().defaultRandom(),
	code: text().notNull(),
	language: supportedLanguageEnum().notNull(),
	lineCount: integer().notNull(),
	roastMode: boolean().notNull().default(false),
	score: real().notNull(),
	verdict: verdictEnum().notNull(),
	roastComment: text().notNull(),
	improvedCode: text(),
	createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const roastIssues = pgTable("roast_issues", {
	id: uuid().primaryKey().defaultRandom(),
	roastId: uuid()
		.notNull()
		.references(() => roasts.id, { onDelete: "cascade" }),
	severity: issueSeverityEnum().notNull(),
	title: varchar({ length: 120 }).notNull(),
	description: text().notNull(),
	order: integer().notNull(),
});
