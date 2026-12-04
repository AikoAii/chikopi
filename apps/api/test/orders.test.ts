import { describe, expect, it } from "bun:test";
import { orderStatusUpdateSchema, orderSubmitInputSchema } from "@chikopi/shared";
import { createApp } from "../src/app.js";
import { buildWhatsappOrderUrl, generateOrderCode } from "../src/modules/orders/orders.service.js";

describe("apps/api orders module", () => {
  const app = createApp();

  it("generates unique CHK-YYYYMMDD-XXXX order codes", () => {
    const code = generateOrderCode(new Date("2026-12-04T05:00:00.000Z"));
    expect(code).toMatch(/^CHK-20261204-[A-Z0-9]{4}$/);
  });

  it("builds formatted WhatsApp confirmation URL", () => {
    const url = buildWhatsappOrderUrl("6281234567890", "CHK-20261204-AB12", "Raka", 28000, [
      { productNameSnapshot: "Es Kopi Susu", variantNameSnapshot: "Regular", quantity: 1 },
    ]);
    expect(url).toStartWith("https://wa.me/6281234567890?text=");
    expect(decodeURIComponent(url)).toContain("CHK-20261204-AB12");
  });

  it("validates order submit and cancellation reason schemas", () => {
    const valid = orderSubmitInputSchema.safeParse({
      customerName: "Raka",
      customerPhone: "081234567890",
      items: [{ productId: 1, quantity: 2 }],
    });
    expect(valid.success).toBe(true);

    const missingCancelReason = orderStatusUpdateSchema.safeParse({
      status: "cancelled",
      cancelledReason: "no",
    });
    expect(missingCancelReason.success).toBe(false);
  });

  it("protects admin orders endpoints with 401 when unauthenticated", async () => {
    const res = await app.handle(new Request("http://localhost/api/v1/admin/orders"));
    expect(res.status).toBe(401);
  });
});
