import { describe, expect, it } from "bun:test";
import { resolveCacheControl } from "../src/lib/cache.js";

describe("apps/web cache-control strategy", () => {
  it("applies no-store to /admin/*, /pesan, search queries, and errors", () => {
    expect(resolveCacheControl("/admin/orders", 200, false)).toBe("private, no-store");
    expect(resolveCacheControl("/pesan", 200, false)).toBe("private, no-store");
    expect(resolveCacheControl("/menu", 200, true)).toBe("private, no-store");
    expect(resolveCacheControl("/", 500, false)).toBe("private, no-store");
  });

  it("applies short s-maxage to public SSR catalog/content pages", () => {
    expect(resolveCacheControl("/", 200, false)).toBe(
      "public, s-maxage=60, stale-while-revalidate=300",
    );
    expect(resolveCacheControl("/menu/es-kopi-susu", 200, false)).toBe(
      "public, s-maxage=60, stale-while-revalidate=300",
    );
  });
});
