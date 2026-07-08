import { describe, it, expect } from "vitest";
import { mockUser, mockAdmin } from "../fixtures";

describe("fixtures", () => {
  it("provides a valid mock user", () => {
    expect(mockUser.id).toBe(1);
    expect(mockUser.role).toBe("user");
    expect(mockUser.email).toBe("test@example.com");
  });

  it("provides a valid mock admin", () => {
    expect(mockAdmin.id).toBe(1);
    expect(mockAdmin.role).toBe("admin");
    expect(mockAdmin.email).toBe("admin@example.com");
  });
});
