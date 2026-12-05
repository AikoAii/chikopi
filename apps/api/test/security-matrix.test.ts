import { describe, expect, it } from "bun:test";
import { ORDER_STATUS, isValidOrderTransition } from "@chikopi/shared";
import { requireRole } from "../src/middleware/rbac.js";
import { uploadsService } from "../src/modules/uploads/uploads.service.js";

describe("apps/api security & state machine matrix", () => {
  it("enforces complete RBAC role matrix", () => {
    expect(() => requireRole("owner", ["owner"])).not.toThrow();
    expect(() => requireRole("editor", ["owner"])).toThrow();
    expect(() => requireRole("staff", ["owner"])).toThrow();

    expect(() => requireRole("owner", ["owner", "editor"])).not.toThrow();
    expect(() => requireRole("editor", ["owner", "editor"])).not.toThrow();
    expect(() => requireRole("staff", ["owner", "editor"])).toThrow();

    expect(() => requireRole("staff", ["owner", "staff"])).not.toThrow();
    expect(() => requireRole("editor", ["owner", "staff"])).toThrow();
  });

  it("enforces exhaustive order status transition matrix", () => {
    const allowed: Record<string, string[]> = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    for (const from of ORDER_STATUS) {
      for (const to of ORDER_STATUS) {
        expect(isValidOrderTransition(from, to)).toBe(allowed[from].includes(to));
      }
    }
  });

  it("rejects empty file uploads", async () => {
    const empty = new File([], "empty.png", { type: "image/png" });
    await expect(uploadsService.processAndSaveImage(empty, "products")).rejects.toThrow(
      "Ukuran file harus antara 1 byte",
    );
  });
});
