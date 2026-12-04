import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app.js";
import { extractSessionCookie } from "../src/middleware/auth.js";
import { verifyCsrfOrigin } from "../src/middleware/csrf.js";
import { createRateLimiter } from "../src/middleware/rate-limit.js";
import { requireRole } from "../src/middleware/rbac.js";
import { generateOpaqueToken, hashSessionToken } from "../src/modules/auth/auth.service.js";

describe("apps/api auth & security middleware", () => {
  const app = createApp();

  it("hashes opaque session tokens deterministically with SHA-256", () => {
    const token = generateOpaqueToken();
    expect(token).toHaveLength(64);
    const hash1 = hashSessionToken(token);
    const hash2 = hashSessionToken(token);
    expect(hash1).toHaveLength(64);
    expect(hash1).toBe(hash2);
  });

  it("extracts chikopi_session cookie cleanly", () => {
    expect(extractSessionCookie("foo=1; chikopi_session=abc123; bar=2")).toBe("abc123");
    expect(extractSessionCookie("foo=1")).toBeNull();
    expect(extractSessionCookie(null)).toBeNull();
  });

  it("enforces RBAC role checks", () => {
    expect(() => requireRole("owner", ["owner", "editor"])).not.toThrow();
    expect(() => requireRole("staff", ["owner"])).toThrow("Anda tidak memiliki izin");
  });

  it("enforces sliding-window rate limiting", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2, keyPrefix: "test" });
    limiter.check("127.0.0.1");
    limiter.check("127.0.0.1");
    expect(() => limiter.check("127.0.0.1")).toThrow("Terlalu banyak percobaan");
  });

  it("blocks cross-origin cookie mutations via CSRF origin check", () => {
    const req = new Request("http://localhost/api/v1/admin/auth/logout", {
      method: "POST",
      headers: {
        cookie: "chikopi_session=abc",
        origin: "https://evil.example",
      },
    });
    expect(() => verifyCsrfOrigin(req)).toThrow("Origin tidak diizinkan");
  });

  it("returns 401 on GET /api/v1/admin/auth/me without session cookie", async () => {
    const res = await app.handle(new Request("http://localhost/api/v1/admin/auth/me"));
    expect(res.status).toBe(401);
  });
});
