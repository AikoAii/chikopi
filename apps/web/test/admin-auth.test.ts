import { describe, expect, it } from "bun:test";
import { sanitizeAdminNextPath } from "../src/lib/admin-auth.js";

describe("apps/web admin auth helpers", () => {
  it("allows local /admin paths and blocks open redirects", () => {
    expect(sanitizeAdminNextPath("/admin/orders")).toBe("/admin/orders");
    expect(sanitizeAdminNextPath("/admin/menu?page=2")).toBe("/admin/menu?page=2");
    expect(sanitizeAdminNextPath("https://evil.example")).toBe("/admin");
    expect(sanitizeAdminNextPath("//evil.example")).toBe("/admin");
    expect(sanitizeAdminNextPath("/menu")).toBe("/admin");
    expect(sanitizeAdminNextPath(null)).toBe("/admin");
  });
});
