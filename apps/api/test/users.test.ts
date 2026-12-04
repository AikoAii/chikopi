import { describe, expect, it } from "bun:test";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@chikopi/shared";
import { createApp } from "../src/app.js";

describe("apps/api users & audit logs", () => {
  const app = createApp();

  it("validates admin user creation and update schemas", () => {
    const valid = adminUserCreateSchema.safeParse({
      name: "Barista Senior",
      email: "Staff@ChiKopi.id",
      password: "StrongPassphrase123",
      role: "staff",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("staff@chikopi.id");
    }

    const shortPass = adminUserUpdateSchema.safeParse({ newPassword: "short" });
    expect(shortPass.success).toBe(false);
  });

  it("protects /admin/users and /admin/audit-logs with 401 when unauthenticated", async () => {
    const r1 = await app.handle(new Request("http://localhost/api/v1/admin/users"));
    expect(r1.status).toBe(401);

    const r2 = await app.handle(new Request("http://localhost/api/v1/admin/audit-logs"));
    expect(r2.status).toBe(401);
  });
});
