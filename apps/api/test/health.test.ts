import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app.js";
import { parseApiEnv } from "../src/config/env.js";
import { REDACT_PATHS } from "../src/middleware/request-id.js";

describe("apps/api skeleton", () => {
  const app = createApp();

  it("returns 200 and standard envelope on GET /api/v1/health", async () => {
    const res = await app.handle(new Request("http://localhost/api/v1/health"));
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-Id")).toStartWith("req_");

    const body = (await res.json()) as {
      success: boolean;
      data: { status: string; uptimeSeconds: number };
    };
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
    expect(typeof body.data.uptimeSeconds).toBe("number");
  });

  it("preserves incoming X-Request-Id header", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/v1/health", {
        headers: { "X-Request-Id": "req_custom_123" },
      }),
    );
    expect(res.headers.get("X-Request-Id")).toBe("req_custom_123");
  });

  it("returns 404 standard error envelope for unknown route", async () => {
    const res = await app.handle(new Request("http://localhost/api/v1/unknown-route"));
    expect(res.status).toBe(404);

    const body = (await res.json()) as {
      success: boolean;
      error: { code: string; message: string; requestId: string };
    };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.error.requestId).toBeTruthy();
  });

  it("fails fast when required env variables are missing", () => {
    expect(() => parseApiEnv({})).toThrow("Invalid API environment configuration");
  });

  it("configures pino redaction for sensitive fields", () => {
    expect(REDACT_PATHS).toContain("password");
    expect(REDACT_PATHS).toContain("token");
    expect(REDACT_PATHS).toContain("cookie");
    expect(REDACT_PATHS).toContain("authorization");
  });
});
