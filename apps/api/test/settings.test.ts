import { describe, expect, it } from "bun:test";
import { promotionInputSchema, seoMetadataUpdateSchema } from "@chikopi/shared";
import { createApp } from "../src/app.js";
import { computePromoStatus } from "../src/modules/promotions/promotions.service.js";
import { computeOpenStatusWib } from "../src/modules/settings/settings.service.js";

describe("apps/api promotions, content, settings & SEO", () => {
  const app = createApp();

  it("computes WIB open/close status accurately", () => {
    const hours = [
      { day: "Senin", isOpen: true, openTime: "08:00", closeTime: "22:00" },
      { day: "Minggu", isOpen: false, openTime: "08:00", closeTime: "22:00" },
    ];

    // 2026-12-07 is Monday; 03:00 UTC = 10:00 WIB (Open)
    const openRes = computeOpenStatusWib(hours, new Date("2026-12-07T03:00:00.000Z"));
    expect(openRes.isOpenNow).toBe(true);
    expect(openRes.statusLabel).toContain("Buka");

    // 2026-12-06 is Sunday (Closed)
    const closedRes = computeOpenStatusWib(hours, new Date("2026-12-06T03:00:00.000Z"));
    expect(closedRes.isOpenNow).toBe(false);
    expect(closedRes.statusLabel).toBe("Tutup Hari Ini");
  });

  it("computes promo status based on active flag and date window", () => {
    const now = Date.now();
    expect(
      computePromoStatus({
        isActive: false,
        startsAt: new Date(now - 1000),
        endsAt: new Date(now + 10000),
      }),
    ).toBe("inactive");
    expect(
      computePromoStatus({
        isActive: true,
        startsAt: new Date(now + 10000),
        endsAt: new Date(now + 20000),
      }),
    ).toBe("scheduled");
    expect(
      computePromoStatus({
        isActive: true,
        startsAt: new Date(now - 10000),
        endsAt: new Date(now + 10000),
      }),
    ).toBe("active");
  });

  it("validates promotion date range and SEO URL schemes", () => {
    const invalidPromo = promotionInputSchema.safeParse({
      title: "Promo Pagi",
      slug: "promo-pagi",
      summary: "Diskon pagi",
      startsAt: "2026-12-10T00:00:00.000Z",
      endsAt: "2026-12-05T00:00:00.000Z",
    });
    expect(invalidPromo.success).toBe(false);

    const invalidSeo = seoMetadataUpdateSchema.safeParse({
      metaTitle: "ChiKopi",
      metaDescription: "Deskripsi",
      canonicalUrl: "javascript:alert(1)",
    });
    expect(invalidSeo.success).toBe(false);
  });

  it("protects admin settings, seo, and promotions endpoints with 401", async () => {
    const r1 = await app.handle(new Request("http://localhost/api/v1/admin/settings"));
    expect(r1.status).toBe(401);
    const r2 = await app.handle(new Request("http://localhost/api/v1/admin/seo"));
    expect(r2.status).toBe(401);
    const r3 = await app.handle(new Request("http://localhost/api/v1/admin/promotions"));
    expect(r3.status).toBe(401);
  });
});
