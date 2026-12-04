import { describe, expect, it } from "bun:test";
import { type ApiClientError, apiFetch } from "../src/lib/api-client.js";

describe("apps/web api-client", () => {
  it("parses successful ApiResponse payload", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ success: true, data: { status: "ok" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })) as unknown as typeof fetch;

    try {
      const data = await apiFetch<{ status: string }>("/api/v1/health", {
        baseUrl: "http://127.0.0.1:3000",
      });
      expect(data.status).toBe("ok");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("throws ApiClientError with status and code on API error", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          success: false,
          error: { code: "NOT_FOUND", message: "Menu tidak ditemukan", requestId: "req_1" },
        }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      )) as unknown as typeof fetch;

    try {
      await expect(
        apiFetch("/api/v1/public/products/missing", { baseUrl: "http://127.0.0.1:3000" }),
      ).rejects.toMatchObject({
        statusCode: 404,
        code: "NOT_FOUND",
      } satisfies Partial<ApiClientError>);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
