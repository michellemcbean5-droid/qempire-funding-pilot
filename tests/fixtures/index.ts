/**
 * Reusable mock fixtures for tests
 */

import type { User } from "../drizzle/schema";

export const mockUser: User = {
  id: 1,
  openId: "test-user-openid",
  name: "Test User",
  email: "test@example.com",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date("2025-01-01T00:00:00Z"),
  updatedAt: new Date("2025-01-01T00:00:00Z"),
  lastSignedIn: new Date("2025-01-01T00:00:00Z"),
};

export const mockAdmin: User = {
  ...mockUser,
  openId: "admin-user-openid",
  name: "Admin User",
  email: "admin@example.com",
  role: "admin",
};

export const mockBusinessProfile = {
  id: 1,
  userId: 1,
  companyName: "Test Corp",
  industry: "Technology",
  businessType: "LLC",
  description: "A test business for development",
  website: "https://testcorp.example.com",
  yearFounded: 2020,
  employeeCount: "10-50",
  annualRevenue: "$1M - $5M",
  location: "San Francisco, CA",
  ein: "12-3456789",
  fundingNeed: "$50000",
  fundingPurpose: "Expand operations",
  fundingTypes: ["grant", "loan"],
  creditScore: "700-749",
  isOnboarded: true,
  createdAt: new Date("2025-01-01T00:00:00Z"),
  updatedAt: new Date("2025-01-01T00:00:00Z"),
};

export const mockFundingOpportunity = {
  id: 1,
  userId: 1,
  name: "Small Business Innovation Grant",
  organization: "Department of Commerce",
  type: "grant" as const,
  description: "Funding for innovative small businesses",
  amount: "$50,000 - $250,000",
  deadline: "Rolling",
  requirements: "US-based, under 500 employees",
  website: "https://example.com/grant",
  contactEmail: "grants@example.com",
  contactName: "Grant Coordinator",
  matchScore: 85,
  matchReason: "Strong alignment with technology focus",
  industry: "Technology",
  status: "discovered" as const,
  createdAt: new Date("2025-01-01T00:00:00Z"),
  updatedAt: new Date("2025-01-01T00:00:00Z"),
};

export const mockApplication = {
  id: 1,
  userId: 1,
  opportunityId: 1,
  businessProfileId: 1,
  applicationContent: "Test application content...",
  coverLetter: "Dear Funder,...",
  status: "submitted" as const,
  submittedAt: new Date("2025-01-02T00:00:00Z"),
  estimatedValue: "50000",
  notes: null,
  createdAt: new Date("2025-01-01T00:00:00Z"),
  updatedAt: new Date("2025-01-02T00:00:00Z"),
};

export const mockOutreachEmail = {
  id: 1,
  userId: 1,
  opportunityId: 1,
  applicationId: null,
  subject: "Funding Inquiry — Test Corp",
  body: "Dear Funding Team,...",
  recipientEmail: "grants@example.com",
  recipientName: "Grant Coordinator",
  status: "sent" as const,
  sentAt: new Date("2025-01-03T00:00:00Z"),
  openedAt: null,
  repliedAt: null,
  followUpStep: 1,
  nextFollowUpAt: null,
  createdAt: new Date("2025-01-03T00:00:00Z"),
  updatedAt: new Date("2025-01-03T00:00:00Z"),
};
