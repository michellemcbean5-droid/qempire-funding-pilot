import { vi } from "vitest";

// =============================================================================
// Global Test Setup
# =============================================================================

// Mock console methods during tests to reduce noise
// Uncomment to suppress logs:
// vi.spyOn(console, "log").mockImplementation(() => {});
// vi.spyOn(console, "warn").mockImplementation(() => {});
// vi.spyOn(console, "error").mockImplementation(() => {});

// Set consistent timezone for date-based tests
process.env.TZ = "UTC";

// Set test environment variables if not present
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "test-jwt-secret-for-vitest-only";
}
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "mysql://test:test@localhost:3306/test";
}
if (!process.env.VITE_APP_ID) {
  process.env.VITE_APP_ID = "test-app-id";
}
if (!process.env.OAUTH_SERVER_URL) {
  process.env.OAUTH_SERVER_URL = "https://test.auth.server";
}
if (!process.env.OWNER_OPEN_ID) {
  process.env.OWNER_OPEN_ID = "test-owner";
}
