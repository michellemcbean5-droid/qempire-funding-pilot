import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock database and AI functions
vi.mock("./db", () => ({
  getBusinessProfile: vi.fn().mockResolvedValue(null),
  upsertBusinessProfile: vi.fn().mockResolvedValue({ id: 1, userId: 1, companyName: "Test Corp", isOnboarded: false }),
  getBusinessDocuments: vi.fn().mockResolvedValue([]),
  getFundingOpportunities: vi.fn().mockResolvedValue([]),
  insertManyFundingOpportunities: vi.fn().mockResolvedValue(undefined),
  updateOpportunityStatus: vi.fn().mockResolvedValue(undefined),
  getApplications: vi.fn().mockResolvedValue([]),
  getApplicationStats: vi.fn().mockResolvedValue({ total: 0, submitted: 0, approved: 0, rejected: 0, pending: 0 }),
  getApplicationBatches: vi.fn().mockResolvedValue([]),
  insertManyApplications: vi.fn().mockResolvedValue(undefined),
  updateApplicationStatus: vi.fn().mockResolvedValue(undefined),
  getOutreachEmails: vi.fn().mockResolvedValue([]),
  getEmailStats: vi.fn().mockResolvedValue({ total: 0, sent: 0, opened: 0, replied: 0 }),
  insertManyOutreachEmails: vi.fn().mockResolvedValue(undefined),
  updateEmailStatus: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({ opportunities: 0, applications: 0, emails: 0, approvedValue: 0 }),
  getAdminOverview: vi.fn().mockResolvedValue({ users: [], profiles: [], applications: [], emails: [] }),
  getAllUsers: vi.fn().mockResolvedValue([]),
  getAllBusinessProfiles: vi.fn().mockResolvedValue([]),
  getAllFundingOpportunities: vi.fn().mockResolvedValue([]),
  insertApplicationBatch: vi.fn().mockResolvedValue(undefined),
  updateUserRole: vi.fn().mockResolvedValue(undefined),
  insertBusinessDocument: vi.fn().mockResolvedValue(undefined),
  getBusinessDocumentById: vi.fn().mockResolvedValue(undefined),
  updateBusinessDocumentExtraction: vi.fn().mockResolvedValue(undefined),
  deleteBusinessDocument: vi.fn().mockResolvedValue(undefined),
  getAutomationConsents: vi.fn().mockResolvedValue([]),
  setAutomationConsent: vi.fn().mockResolvedValue(1),
  insertAutomationActivity: vi.fn().mockResolvedValue(1),
  getAutomationActivities: vi.fn().mockResolvedValue([]),
  updateApplicationAuthorization: vi.fn().mockResolvedValue(undefined),
  recordApplicationDeliveryEvidence: vi.fn().mockResolvedValue(undefined),
  updateOutreachAuthorization: vi.fn().mockResolvedValue(undefined),
  recordOutreachDeliveryEvidence: vi.fn().mockResolvedValue(undefined),
  recordApplicationException: vi.fn().mockResolvedValue(undefined),
  recordOutreachException: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./ai", () => ({
  discoverFundingOpportunities: vi.fn().mockResolvedValue([]),
  generateApplicationContent: vi.fn().mockResolvedValue({
    applicationContent: "Test application content",
    coverLetter: "Test cover letter",
    estimatedValue: 50000,
  }),
  generateOutreachEmail: vi.fn().mockResolvedValue({
    subject: "Test Subject",
    body: "Test email body",
  }),
  generateBusinessSummary: vi.fn().mockResolvedValue("Test business summary"),
  extractBusinessCredentialsFromPdf: vi.fn().mockResolvedValue({ status: "ready", fields: {}, confidence: 90, notes: "Ready" }),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "/manus-storage/test-key" }),
  storageGetSignedUrl: vi.fn().mockResolvedValue("https://example.com/test.pdf"),
}));

function createUserCtx(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("auth router", () => {
  it("returns null for unauthenticated user", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user for authenticated user", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.email).toBe("test@example.com");
  });
});

describe("business router", () => {
  it("returns null profile for new user", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const profile = await caller.business.getProfile();
    expect(profile).toBeNull();
  });

  it("upserts business profile successfully", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.business.upsertProfile({
      companyName: "Test Corp",
      industry: "Technology",
    });
    expect(result).toBeDefined();
    expect(result.companyName).toBe("Test Corp");
  });

  it("returns empty documents list", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const docs = await caller.business.getDocuments();
    expect(Array.isArray(docs)).toBe(true);
    expect(docs.length).toBe(0);
  });
});

describe("funding router", () => {
  it("returns empty opportunities list", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const opps = await caller.funding.getOpportunities();
    expect(Array.isArray(opps)).toBe(true);
  });
});

describe("applications router", () => {
  it("returns empty applications list", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const apps = await caller.applications.getAll();
    expect(Array.isArray(apps)).toBe(true);
  });

  it("returns zero stats for new user", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.applications.getStats();
    expect(stats.total).toBe(0);
    expect(stats.approved).toBe(0);
  });
});

describe("outreach router", () => {
  it("returns empty emails list", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const emails = await caller.outreach.getEmails();
    expect(Array.isArray(emails)).toBe(true);
  });

  it("returns zero email stats", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.outreach.getStats();
    expect(stats.total).toBe(0);
    expect(stats.replied).toBe(0);
  });
});

describe("admin router", () => {
  it("throws FORBIDDEN for non-admin user", async () => {
    const ctx = createUserCtx("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.getOverview()).rejects.toThrow("Admin access required.");
  });

  it("returns overview for admin user", async () => {
    const ctx = createUserCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const overview = await caller.admin.getOverview();
    expect(overview).toBeDefined();
    expect(Array.isArray(overview.users)).toBe(true);
    expect(Array.isArray(overview.applications)).toBe(true);
  });

  it("returns all users for admin", async () => {
    const ctx = createUserCtx("admin");
    const caller = appRouter.createCaller(ctx);
    const users = await caller.admin.getAllUsers();
    expect(Array.isArray(users)).toBe(true);
  });
});

describe("dashboard router", () => {
  it("returns stats for authenticated user", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.dashboard.getStats();
    expect(stats).toBeDefined();
    expect(typeof stats.opportunities).toBe("number");
  });
});

describe("automation router", () => {
  it("returns an empty verifiable activity timeline for a new client", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    const timeline = await caller.automation.getTimeline();
    expect(timeline.activities).toEqual([]);
    expect(timeline.applications).toEqual([]);
    expect(timeline.emails).toEqual([]);
  });

  it("returns empty consent history until a client has opted in", async () => {
    const ctx = createUserCtx();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.automation.getConsents()).resolves.toEqual([]);
  });
});

describe("delivery evidence safeguards", () => {
  beforeEach(() => {
    vi.mocked(db.getApplications).mockResolvedValue([]);
    vi.mocked(db.getOutreachEmails).mockResolvedValue([]);
  });

  it("rejects application delivery evidence until a draft is authorized", async () => {
    vi.mocked(db.getApplications).mockResolvedValue([{ id: 7, authorizationStatus: "awaiting_client_review" }] as any);
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.applications.recordDeliveryEvidence({ id: 7, evidenceUrl: "https://provider.example/receipt" }))
      .rejects.toThrow("Authorize this draft");
  });

  it("records authorized application delivery evidence", async () => {
    vi.mocked(db.getApplications).mockResolvedValue([{ id: 8, authorizationStatus: "authorized" }] as any);
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.applications.recordDeliveryEvidence({ id: 8, evidenceUrl: "https://provider.example/receipt" })).resolves.toEqual({ success: true });
    expect(db.recordApplicationDeliveryEvidence).toHaveBeenCalledWith(8, 1, "https://provider.example/receipt");
  });

  it("rejects outreach delivery evidence until the message is authorized", async () => {
    vi.mocked(db.getOutreachEmails).mockResolvedValue([{ id: 9, authorizationStatus: "awaiting_client_review" }] as any);
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.outreach.recordDeliveryEvidence({ id: 9, evidenceUrl: "https://provider.example/receipt" }))
      .rejects.toThrow("Authorize this outreach draft");
  });

  it("records an application exception with its recovery reason", async () => {
    vi.mocked(db.getApplications).mockResolvedValue([{ id: 10, authorizationStatus: "authorized" }] as any);
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.applications.recordException({ id: 10, status: "blocked", exceptionReason: "The provider portal requires a manual identity review." }))
      .resolves.toEqual({ success: true });
    expect(db.recordApplicationException).toHaveBeenCalledWith(10, 1, "blocked", "The provider portal requires a manual identity review.");
  });

  it("records a bounced outreach exception with its recovery reason", async () => {
    vi.mocked(db.getOutreachEmails).mockResolvedValue([{ id: 11, followUpStep: 1 }] as any);
    const caller = appRouter.createCaller(createUserCtx());
    await expect(caller.outreach.recordException({ id: 11, status: "bounced", exceptionReason: "The funder address returned a permanent bounce." }))
      .resolves.toEqual({ success: true });
    expect(db.recordOutreachException).toHaveBeenCalledWith(11, 1, "bounced", "The funder address returned a permanent bounce.");
  });
});
