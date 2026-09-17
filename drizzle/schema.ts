import { boolean, double, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Public contact requests from international investors seeking the full briefing materials. */
export const investorInquiries = mysqlTable("investor_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("fullName", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  organisation: varchar("organisation", { length: 180 }),
  country: varchar("country", { length: 120 }),
  investmentFocus: varchar("investmentFocus", { length: 120 }).notNull(),
  message: text("message"),
  requestedMaterials: varchar("requestedMaterials", { length: 180 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InvestorInquiry = typeof investorInquiries.$inferSelect;
export type InsertInvestorInquiry = typeof investorInquiries.$inferInsert;

/** Source-backed values that drive the public investor dashboard and can be refreshed without code changes. */
export const marketMetrics = mysqlTable("market_metrics", {
  id: int("id").autoincrement().primaryKey(),
  metricKey: varchar("metricKey", { length: 80 }).notNull().unique(),
  label: varchar("label", { length: 180 }).notNull(),
  latestValue: double("latestValue").notNull(),
  latestPeriod: varchar("latestPeriod", { length: 80 }).notNull(),
  previousValue: double("previousValue"),
  previousPeriod: varchar("previousPeriod", { length: 80 }),
  supportingValue: double("supportingValue"),
  evidenceState: varchar("evidenceState", { length: 80 }).notNull(),
  note: text("note"),
  sourceName: varchar("sourceName", { length: 240 }).notNull(),
  sourceUrl: varchar("sourceUrl", { length: 500 }).notNull(),
  lastUpdated: timestamp("lastUpdated").notNull(),
});

export const policyMilestones = mysqlTable("policy_milestones", {
  id: int("id").autoincrement().primaryKey(),
  milestoneDate: varchar("milestoneDate", { length: 10 }).notNull(),
  title: varchar("title", { length: 240 }).notNull(),
  status: varchar("status", { length: 100 }).notNull(),
  detail: text("detail").notNull(),
  sourceUrl: varchar("sourceUrl", { length: 500 }).notNull(),
  lastUpdated: timestamp("lastUpdated").notNull(),
});

/** Curated StartBD products shown in the public ecosystem portfolio. */
export const portfolioProjects = mysqlTable("portfolio_projects", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 140 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  canonicalUrl: varchar("canonicalUrl", { length: 500 }),
  category: varchar("category", { length: 120 }).notNull(),
  marketScope: varchar("marketScope", { length: 120 }).notNull(),
  status: mysqlEnum("status", ["live", "building", "pilot", "incubation", "paused", "archived"]).notNull(),
  shortDescription: text("shortDescription").notNull(),
  proofText: text("proofText"),
  evidenceUrl: varchar("evidenceUrl", { length: 500 }),
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  sortOrder: int("sortOrder").notNull().default(0),
  isPublic: boolean("isPublic").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortfolioProject = typeof portfolioProjects.$inferSelect;
export type InsertPortfolioProject = typeof portfolioProjects.$inferInsert;
