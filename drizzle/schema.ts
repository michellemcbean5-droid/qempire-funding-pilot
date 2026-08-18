import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  json,
  decimal,
} from "drizzle-orm/mysql-core";

// ─── Core Users ────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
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

// ─── Business Profiles ─────────────────────────────────────────────────────────
export const businessProfiles = mysqlTable("business_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 128 }),
  businessType: varchar("businessType", { length: 128 }),
  description: text("description"),
  website: varchar("website", { length: 512 }),
  yearFounded: int("yearFounded"),
  employeeCount: varchar("employeeCount", { length: 64 }),
  annualRevenue: varchar("annualRevenue", { length: 64 }),
  location: varchar("location", { length: 255 }),
  ein: varchar("ein", { length: 32 }),
  fundingNeed: varchar("fundingNeed", { length: 64 }),
  fundingPurpose: text("fundingPurpose"),
  fundingTypes: json("fundingTypes").$type<string[]>().default([]),
  creditScore: varchar("creditScore", { length: 32 }),
  isOnboarded: boolean("isOnboarded").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BusinessProfile = typeof businessProfiles.$inferSelect;
export type InsertBusinessProfile = typeof businessProfiles.$inferInsert;

// ─── Business Documents ────────────────────────────────────────────────────────
export const businessDocuments = mysqlTable("business_documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  businessProfileId: int("businessProfileId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 1024 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }),
  fileSize: int("fileSize"),
  docType: mysqlEnum("docType", [
    "business_plan",
    "tax_return",
    "financial_statement",
    "bank_statement",
    "articles_of_incorporation",
    "pitch_deck",
    "other",
  ]).default("other"),
  parseStatus: mysqlEnum("parseStatus", ["not_requested", "processing", "ready", "unsupported", "failed"]).default("not_requested").notNull(),
  aiProcessingConsent: boolean("aiProcessingConsent").default(false).notNull(),
  extractedFields: json("extractedFields").$type<Record<string, string | number | null>>(),
  extractionConfidence: int("extractionConfidence"),
  extractionNotes: text("extractionNotes"),
  parsedAt: timestamp("parsedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BusinessDocument = typeof businessDocuments.$inferSelect;
export type InsertBusinessDocument = typeof businessDocuments.$inferInsert;

// ─── Funding Opportunities ─────────────────────────────────────────────────────
export const fundingOpportunities = mysqlTable("funding_opportunities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 512 }).notNull(),
  organization: varchar("organization", { length: 512 }),
  type: mysqlEnum("type", ["grant", "loan", "vc_investor", "angel", "accelerator"]).notNull(),
  description: text("description"),
  amount: varchar("amount", { length: 128 }),
  deadline: varchar("deadline", { length: 128 }),
  requirements: text("requirements"),
  website: varchar("website", { length: 1024 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactName: varchar("contactName", { length: 255 }),
  matchScore: int("matchScore").default(0),
  matchReason: text("matchReason"),
  industry: varchar("industry", { length: 128 }),
  status: mysqlEnum("status", ["discovered", "applied", "pending", "approved", "rejected", "withdrawn"]).default("discovered"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FundingOpportunity = typeof fundingOpportunities.$inferSelect;
export type InsertFundingOpportunity = typeof fundingOpportunities.$inferInsert;

// ─── Applications ──────────────────────────────────────────────────────────────
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  opportunityId: int("opportunityId").notNull(),
  businessProfileId: int("businessProfileId").notNull(),
  applicationContent: text("applicationContent"),
  coverLetter: text("coverLetter"),
  status: mysqlEnum("status", ["draft", "submitted", "pending", "approved", "rejected", "blocked", "failed"]).default("draft"),
  authorizationStatus: mysqlEnum("authorizationStatus", ["not_requested", "awaiting_client_review", "authorized", "declined", "revoked"]).default("not_requested").notNull(),
  authorizedAt: timestamp("authorizedAt"),
  deliveryEvidenceUrl: varchar("deliveryEvidenceUrl", { length: 1024 }),
  exceptionReason: text("exceptionReason"),
  submittedAt: timestamp("submittedAt"),
  estimatedValue: decimal("estimatedValue", { precision: 15, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

// ─── Outreach Emails ──────────────────────────────────────────────────────────
export const outreachEmails = mysqlTable("outreach_emails", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  opportunityId: int("opportunityId").notNull(),
  applicationId: int("applicationId"),
  subject: varchar("subject", { length: 512 }).notNull(),
  body: text("body").notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }),
  recipientName: varchar("recipientName", { length: 255 }),
  status: mysqlEnum("status", ["queued", "sent", "opened", "replied", "bounced", "failed"]).default("queued"),
  authorizationStatus: mysqlEnum("authorizationStatus", ["not_requested", "awaiting_client_review", "authorized", "declined", "revoked"]).default("not_requested").notNull(),
  authorizedAt: timestamp("authorizedAt"),
  deliveryEvidenceUrl: varchar("deliveryEvidenceUrl", { length: 1024 }),
  exceptionReason: text("exceptionReason"),
  sentAt: timestamp("sentAt"),
  openedAt: timestamp("openedAt"),
  repliedAt: timestamp("repliedAt"),
  followUpStep: int("followUpStep").default(1),
  nextFollowUpAt: timestamp("nextFollowUpAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OutreachEmail = typeof outreachEmails.$inferSelect;
export type InsertOutreachEmail = typeof outreachEmails.$inferInsert;

// ─── Bulk Application Batches ──────────────────────────────────────────────────
export const applicationBatches = mysqlTable("application_batches", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  businessProfileId: int("businessProfileId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  totalApplications: int("totalApplications").default(0),
  submittedCount: int("submittedCount").default(0),
  approvedCount: int("approvedCount").default(0),
  rejectedCount: int("rejectedCount").default(0),
  pendingCount: int("pendingCount").default(0),
  totalEstimatedValue: decimal("totalEstimatedValue", { precision: 18, scale: 2 }),
  status: mysqlEnum("status", ["running", "completed", "failed", "paused"]).default("running"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ApplicationBatch = typeof applicationBatches.$inferSelect;
export type InsertApplicationBatch = typeof applicationBatches.$inferInsert;

// ─── Client Automation Consent ─────────────────────────────────────────────────
export const automationConsents = mysqlTable("automation_consents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  businessProfileId: int("businessProfileId").notNull(),
  scope: mysqlEnum("scope", ["document_ai_processing", "application_drafting", "outreach_sending", "external_submission"]).notNull(),
  isGranted: boolean("isGranted").default(false).notNull(),
  grantedAt: timestamp("grantedAt"),
  revokedAt: timestamp("revokedAt"),
  attestation: text("attestation"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AutomationConsent = typeof automationConsents.$inferSelect;
export type InsertAutomationConsent = typeof automationConsents.$inferInsert;

// ─── Automation Activity and Evidence ──────────────────────────────────────────
export const automationActivities = mysqlTable("automation_activities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  applicationBatchId: int("applicationBatchId"),
  applicationId: int("applicationId"),
  outreachEmailId: int("outreachEmailId"),
  businessDocumentId: int("businessDocumentId"),
  category: mysqlEnum("category", ["research", "document", "application", "outreach", "follow_up"]).notNull(),
  stage: mysqlEnum("stage", ["queued", "processing", "awaiting_client_review", "authorized", "scheduled", "sent_or_submitted", "delivery_verified", "opened", "replied", "failed", "paused", "complete"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  detail: text("detail"),
  evidenceUrl: varchar("evidenceUrl", { length: 1024 }),
  nextActionAt: timestamp("nextActionAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AutomationActivity = typeof automationActivities.$inferSelect;
export type InsertAutomationActivity = typeof automationActivities.$inferInsert;
