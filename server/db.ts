import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  businessProfiles,
  businessDocuments,
  fundingOpportunities,
  applications,
  outreachEmails,
  applicationBatches,
  InsertBusinessProfile,
  InsertBusinessDocument,
  InsertFundingOpportunity,
  InsertApplication,
  InsertOutreachEmail,
  InsertApplicationBatch,
  automationActivities,
  automationConsents,
  InsertAutomationActivity,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ─────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ─── Business Profiles ─────────────────────────────────────────────────────────
export async function getBusinessProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(businessProfiles).where(eq(businessProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertBusinessProfile(data: InsertBusinessProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getBusinessProfile(data.userId!);
  if (existing) {
    await db.update(businessProfiles).set({ ...data, updatedAt: new Date() }).where(eq(businessProfiles.userId, data.userId!));
    return (await getBusinessProfile(data.userId!))!;
  } else {
    await db.insert(businessProfiles).values(data);
    return (await getBusinessProfile(data.userId!))!;
  }
}

export async function getAllBusinessProfiles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(businessProfiles).orderBy(desc(businessProfiles.createdAt));
}

// ─── Business Documents ────────────────────────────────────────────────────────
export async function getBusinessDocuments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(businessDocuments).where(eq(businessDocuments.userId, userId)).orderBy(desc(businessDocuments.createdAt));
}

export async function insertBusinessDocument(data: InsertBusinessDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(businessDocuments).values(data);
  return Number(result[0].insertId);
}

export async function getBusinessDocumentById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(businessDocuments).where(and(eq(businessDocuments.id, id), eq(businessDocuments.userId, userId))).limit(1);
  return rows[0];
}

export async function updateBusinessDocumentExtraction(
  id: number,
  userId: number,
  update: {
    parseStatus: "not_requested" | "processing" | "ready" | "unsupported" | "failed";
    aiProcessingConsent?: boolean;
    extractedFields?: Record<string, string | number | null>;
    extractionConfidence?: number;
    extractionNotes?: string;
    parsedAt?: Date;
  }
) {
  const db = await getDb();
  if (!db) return;
  await db.update(businessDocuments).set(update).where(and(eq(businessDocuments.id, id), eq(businessDocuments.userId, userId)));
}

export async function deleteBusinessDocument(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(businessDocuments).where(and(eq(businessDocuments.id, id), eq(businessDocuments.userId, userId)));
}

// ─── Funding Opportunities ─────────────────────────────────────────────────────
export async function getFundingOpportunities(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fundingOpportunities).where(eq(fundingOpportunities.userId, userId)).orderBy(desc(fundingOpportunities.matchScore));
}

export async function insertFundingOpportunity(data: InsertFundingOpportunity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(fundingOpportunities).values(data);
}

export async function insertManyFundingOpportunities(data: InsertFundingOpportunity[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.length === 0) return;
  await db.insert(fundingOpportunities).values(data);
}

export async function updateOpportunityStatus(id: number, userId: number, status: "discovered" | "applied" | "pending" | "approved" | "rejected" | "withdrawn") {
  const db = await getDb();
  if (!db) return;
  await db.update(fundingOpportunities).set({ status, updatedAt: new Date() }).where(and(eq(fundingOpportunities.id, id), eq(fundingOpportunities.userId, userId)));
}

export async function getAllFundingOpportunities() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fundingOpportunities).orderBy(desc(fundingOpportunities.createdAt));
}

// ─── Applications ──────────────────────────────────────────────────────────────
export async function getApplications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).where(eq(applications.userId, userId)).orderBy(desc(applications.createdAt));
}

export async function insertApplication(data: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(applications).values(data);
}

export async function insertManyApplications(data: InsertApplication[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.length === 0) return;
  await db.insert(applications).values(data);
}

export async function updateApplicationStatus(id: number, userId: number, status: "draft" | "submitted" | "pending" | "approved" | "rejected" | "blocked" | "failed") {
  const db = await getDb();
  if (!db) return;
  await db.update(applications).set({ status, updatedAt: new Date() }).where(and(eq(applications.id, id), eq(applications.userId, userId)));
}

export async function updateApplicationAuthorization(
  id: number,
  userId: number,
  authorizationStatus: "not_requested" | "awaiting_client_review" | "authorized" | "declined" | "revoked"
) {
  const db = await getDb();
  if (!db) return;
  await db.update(applications).set({
    authorizationStatus,
    authorizedAt: authorizationStatus === "authorized" ? new Date() : null,
    updatedAt: new Date(),
  }).where(and(eq(applications.id, id), eq(applications.userId, userId)));
}

export async function recordApplicationDeliveryEvidence(id: number, userId: number, evidenceUrl: string) {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  await db.update(applications).set({
    deliveryEvidenceUrl: evidenceUrl,
    status: "submitted",
    submittedAt: now,
    updatedAt: now,
  }).where(and(
    eq(applications.id, id),
    eq(applications.userId, userId),
    eq(applications.authorizationStatus, "authorized")
  ));
}

export async function recordApplicationException(id: number, userId: number, status: "blocked" | "failed", exceptionReason: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(applications).set({
    status,
    exceptionReason,
    updatedAt: new Date(),
  }).where(and(eq(applications.id, id), eq(applications.userId, userId)));
}

export async function getApplicationStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, submitted: 0, approved: 0, rejected: 0, pending: 0 };
  const rows = await db.select().from(applications).where(eq(applications.userId, userId));
  return {
    total: rows.length,
    submitted: rows.filter(r => r.status === "submitted").length,
    approved: rows.filter(r => r.status === "approved").length,
    rejected: rows.filter(r => r.status === "rejected").length,
    pending: rows.filter(r => r.status === "pending").length,
  };
}

// ─── Outreach Emails ──────────────────────────────────────────────────────────
export async function getOutreachEmails(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(outreachEmails).where(eq(outreachEmails.userId, userId)).orderBy(desc(outreachEmails.createdAt));
}

export async function insertOutreachEmail(data: InsertOutreachEmail) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(outreachEmails).values(data);
}

export async function insertManyOutreachEmails(data: InsertOutreachEmail[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.length === 0) return;
  await db.insert(outreachEmails).values(data);
}

export async function updateEmailStatus(id: number, userId: number, status: "queued" | "sent" | "opened" | "replied" | "bounced" | "failed") {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  const update: Record<string, unknown> = { status, updatedAt: now };
  if (status === "sent") update.sentAt = now;
  if (status === "opened") update.openedAt = now;
  if (status === "replied") update.repliedAt = now;
  await db.update(outreachEmails).set(update).where(and(eq(outreachEmails.id, id), eq(outreachEmails.userId, userId)));
}

export async function updateOutreachAuthorization(
  id: number,
  userId: number,
  authorizationStatus: "not_requested" | "awaiting_client_review" | "authorized" | "declined" | "revoked"
) {
  const db = await getDb();
  if (!db) return;
  await db.update(outreachEmails).set({
    authorizationStatus,
    authorizedAt: authorizationStatus === "authorized" ? new Date() : null,
    updatedAt: new Date(),
  }).where(and(eq(outreachEmails.id, id), eq(outreachEmails.userId, userId)));
}

export async function recordOutreachDeliveryEvidence(id: number, userId: number, evidenceUrl: string) {
  const db = await getDb();
  if (!db) return;
  const now = new Date();
  await db.update(outreachEmails).set({
    deliveryEvidenceUrl: evidenceUrl,
    status: "sent",
    sentAt: now,
    updatedAt: now,
  }).where(and(
    eq(outreachEmails.id, id),
    eq(outreachEmails.userId, userId),
    eq(outreachEmails.authorizationStatus, "authorized")
  ));
}

export async function recordOutreachException(id: number, userId: number, status: "failed" | "bounced", exceptionReason: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(outreachEmails).set({
    status,
    exceptionReason,
    updatedAt: new Date(),
  }).where(and(eq(outreachEmails.id, id), eq(outreachEmails.userId, userId)));
}

export async function getEmailStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, sent: 0, opened: 0, replied: 0 };
  const rows = await db.select().from(outreachEmails).where(eq(outreachEmails.userId, userId));
  return {
    total: rows.length,
    sent: rows.filter(r => ["sent", "opened", "replied"].includes(r.status ?? "")).length,
    opened: rows.filter(r => r.status === "opened" || r.status === "replied").length,
    replied: rows.filter(r => r.status === "replied").length,
  };
}

// ─── Application Batches ───────────────────────────────────────────────────────
export async function getApplicationBatches(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applicationBatches).where(eq(applicationBatches.userId, userId)).orderBy(desc(applicationBatches.createdAt));
}

export async function insertApplicationBatch(data: InsertApplicationBatch) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(applicationBatches).values(data);
  return result;
}

export async function updateBatchStatus(id: number, userId: number, updates: Partial<InsertApplicationBatch>) {
  const db = await getDb();
  if (!db) return;
  await db.update(applicationBatches).set({ ...updates, updatedAt: new Date() }).where(and(eq(applicationBatches.id, id), eq(applicationBatches.userId, userId)));
}

// ─── Client Consent + Activity Evidence ─────────────────────────────────────────
export type ConsentScope = "document_ai_processing" | "application_drafting" | "outreach_sending" | "external_submission";

export async function getAutomationConsents(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(automationConsents).where(eq(automationConsents.userId, userId));
}

export async function setAutomationConsent(data: {
  userId: number;
  businessProfileId: number;
  scope: ConsentScope;
  isGranted: boolean;
  attestation?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(automationConsents).where(and(
    eq(automationConsents.userId, data.userId),
    eq(automationConsents.businessProfileId, data.businessProfileId),
    eq(automationConsents.scope, data.scope)
  )).limit(1);
  const now = new Date();
  if (existing[0]) {
    await db.update(automationConsents).set({
      isGranted: data.isGranted,
      attestation: data.attestation ?? existing[0].attestation,
      grantedAt: data.isGranted ? now : existing[0].grantedAt,
      revokedAt: data.isGranted ? null : now,
      updatedAt: now,
    }).where(eq(automationConsents.id, existing[0].id));
    return existing[0].id;
  }
  const result = await db.insert(automationConsents).values({
    ...data,
    grantedAt: data.isGranted ? now : null,
    revokedAt: data.isGranted ? null : now,
  });
  return Number(result[0].insertId);
}

export async function insertAutomationActivity(data: InsertAutomationActivity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(automationActivities).values(data);
  return Number(result[0].insertId);
}

export async function getAutomationActivities(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(automationActivities)
    .where(eq(automationActivities.userId, userId))
    .orderBy(desc(automationActivities.createdAt))
    .limit(limit);
}

// ─── Dashboard Stats ───────────────────────────────────────────────────────────
export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { opportunities: 0, applications: 0, emails: 0, approvedValue: 0 };

  const [opps, apps, emails] = await Promise.all([
    db.select().from(fundingOpportunities).where(eq(fundingOpportunities.userId, userId)),
    db.select().from(applications).where(eq(applications.userId, userId)),
    db.select().from(outreachEmails).where(eq(outreachEmails.userId, userId)),
  ]);

  const approvedApps = apps.filter(a => a.status === "approved");
  const approvedValue = approvedApps.reduce((sum, a) => sum + parseFloat(String(a.estimatedValue ?? "0")), 0);

  return {
    opportunities: opps.length,
    applications: apps.length,
    emails: emails.length,
    approvedValue,
    submitted: apps.filter(a => a.status === "submitted").length,
    approved: approvedApps.length,
    rejected: apps.filter(a => a.status === "rejected").length,
    emailsSent: emails.filter(e => ["sent", "opened", "replied"].includes(e.status ?? "")).length,
    emailsReplied: emails.filter(e => e.status === "replied").length,
    hotOpportunities: opps.filter(o => (o.matchScore ?? 0) >= 80).length,
  };
}

// ─── Admin: All Data ───────────────────────────────────────────────────────────
export async function getAdminOverview() {
  const db = await getDb();
  if (!db) return { users: [], profiles: [], applications: [], emails: [] };
  const [allUsers, allProfiles, allApps, allEmails] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)),
    db.select().from(businessProfiles).orderBy(desc(businessProfiles.createdAt)),
    db.select().from(applications).orderBy(desc(applications.createdAt)),
    db.select().from(outreachEmails).orderBy(desc(outreachEmails.createdAt)),
  ]);
  return { users: allUsers, profiles: allProfiles, applications: allApps, emails: allEmails };
}
