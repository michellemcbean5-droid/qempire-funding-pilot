# Test Suite

This directory contains additional tests, test utilities, and fixtures for the FundingPilot application.

## Existing Tests

The primary test suite is co-located with the source code:

- `server/funding.test.ts` — tRPC router unit tests (15 tests)
- `server/auth.logout.test.ts` — Auth router tests

These are picked up automatically by Vitest via `vitest.config.ts`.

## Test Structure

```
tests/
├── unit/           # Pure function tests (no DB/LLM)
├── integration/    # API endpoint tests (with mocked DB)
├── e2e/            # End-to-end tests (future: Playwright)
├── fixtures/       # Test data and mock objects
├── setup.ts        # Global test setup
└── README.md       # This file
```

## Running Tests

```bash
# Run all tests (including co-located server tests)
pnpm test

# Run in watch mode
pnpm vitest

# Run specific file
pnpm vitest server/funding.test.ts

# Run with coverage (requires @vitest/coverage-v8)
pnpm vitest --coverage
```

## Writing Tests

### Unit Tests

Test pure utility functions in isolation:

```typescript
import { describe, it, expect } from "vitest";
import { formatCurrency } from "../client/src/lib/utils";

describe("formatCurrency", () => {
  it("formats USD correctly", () => {
    expect(formatCurrency(50000)).toBe("$50,000.00");
  });
});
```

### Integration Tests

Test tRPC routers with mocked dependencies:

```typescript
import { describe, it, expect, vi } from "vitest";
import { appRouter } from "../server/routers";

vi.mock("../server/db", () => ({
  getBusinessProfile: vi.fn().mockResolvedValue({ id: 1, companyName: "Test" }),
}));

describe("business router integration", () => {
  it("returns profile for authenticated user", async () => {
    const caller = appRouter.createCaller(mockContext);
    const profile = await caller.business.getProfile();
    expect(profile?.companyName).toBe("Test");
  });
});
```

## Test Utilities

Use `tests/fixtures/` for reusable mock data:

```typescript
// tests/fixtures/user.ts
export const mockUser = {
  id: 1,
  openId: "test-user",
  email: "test@example.com",
  name: "Test User",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

export const mockAdmin = { ...mockUser, role: "admin" };
```

## CI/CD

Tests run automatically on:
- Every pull request
- Every push to `main` or `develop`

See `.github/workflows/ci.yml` for the full pipeline.
