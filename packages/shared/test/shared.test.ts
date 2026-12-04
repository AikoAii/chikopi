import { describe, expect, it } from "bun:test";
import {
  formatIdr,
  formatWibDateTime,
  isValidOrderTransition,
  normalizeIndonesiaPhone,
} from "../src/index.js";

describe("@chikopi/shared formatters & state machine", () => {
  it("formats IDR amounts cleanly", () => {
    expect(formatIdr(28000)).toBe("Rp 28.000");
    expect(formatIdr(0)).toBe("Rp 0");
    expect(formatIdr(-500)).toBe("Rp 0");
  });

  it("formats WIB date-time", () => {
    const formatted = formatWibDateTime("2026-12-04T03:30:00.000Z");
    expect(formatted).toContain("WIB");
    expect(formatted).toContain("10");
  });

  it("normalizes Indonesian phone numbers to 628...", () => {
    expect(normalizeIndonesiaPhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeIndonesiaPhone("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeIndonesiaPhone("81234567890")).toBe("6281234567890");
    expect(normalizeIndonesiaPhone("12345")).toBeNull();
    expect(normalizeIndonesiaPhone("0211234567")).toBeNull();
  });

  it("enforces order status state machine transitions", () => {
    expect(isValidOrderTransition("pending", "confirmed")).toBe(true);
    expect(isValidOrderTransition("pending", "cancelled")).toBe(true);
    expect(isValidOrderTransition("pending", "completed")).toBe(false);
    expect(isValidOrderTransition("completed", "pending")).toBe(false);
    expect(isValidOrderTransition("cancelled", "confirmed")).toBe(false);
  });
});
