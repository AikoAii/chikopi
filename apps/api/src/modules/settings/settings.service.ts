import type {
  BusinessSettingsUpdateInput,
  OperatingHour,
  SeoMetadataUpdateInput,
} from "@chikopi/shared";
import { and, count, desc, eq, gte, isNull, lte } from "drizzle-orm";
import { db } from "../../config/database.js";
import {
  activityLogs,
  businessSettings,
  contentBlocks,
  galleryItems,
  orders,
  products,
  promotions,
  seoMetadata,
} from "../../db/schema/index.js";
import { NotFoundError } from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { catalogRepository } from "../catalog/catalog.repository.js";
import { promotionsRepository } from "../promotions/promotions.repository.js";

const WIB_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function computeOpenStatusWib(
  operatingHours: OperatingHour[],
  now = new Date(),
): { isOpenNow: boolean; statusLabel: string; todayHours: OperatingHour | null } {
  const wibFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = wibFormatter.formatToParts(now);
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const weekdayShort = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const dayName = WIB_DAYS[weekdayMap[weekdayShort] ?? 1];
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const currentTime = `${hour}:${minute}`;

  const todayHours =
    operatingHours.find((h) => h.day.toLowerCase() === dayName.toLowerCase()) ?? null;
  if (!todayHours || !todayHours.isOpen) {
    return { isOpenNow: false, statusLabel: "Tutup Hari Ini", todayHours };
  }

  const isOpenNow = currentTime >= todayHours.openTime && currentTime < todayHours.closeTime;
  const statusLabel = isOpenNow
    ? `Buka • s.d. ${todayHours.closeTime} WIB`
    : `Tutup • Buka ${todayHours.openTime} WIB`;

  return { isOpenNow, statusLabel, todayHours };
}

export const settingsService = {
  async getBusinessSettings() {
    const rows = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.id, 1))
      .limit(1);
    return rows[0] ?? null;
  },

  async updateBusinessSettings(
    input: BusinessSettingsUpdateInput,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    await db
      .update(businessSettings)
      .set({
        ...input,
        updatedBy: actor.id,
      })
      .where(eq(businessSettings.id, 1));

    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "settings.update",
      entityType: "settings",
      entityId: "1",
      summary: "Memperbarui pengaturan bisnis ChiKopi",
      ipAddress: ip,
    });

    return this.getBusinessSettings();
  },

  async listSeoMetadata() {
    return db.select().from(seoMetadata);
  },

  async getSeoByPageKey(pageKey: string) {
    const rows = await db
      .select()
      .from(seoMetadata)
      .where(eq(seoMetadata.pageKey, pageKey))
      .limit(1);
    if (!rows[0]) throw new NotFoundError("Metadata SEO tidak ditemukan");
    return rows[0];
  },

  async updateSeoByPageKey(
    pageKey: string,
    input: SeoMetadataUpdateInput,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const existing = await db
      .select({ id: seoMetadata.id })
      .from(seoMetadata)
      .where(eq(seoMetadata.pageKey, pageKey))
      .limit(1);
    if (existing.length === 0) throw new NotFoundError("Metadata SEO tidak ditemukan");

    await db
      .update(seoMetadata)
      .set({
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
        ogImageUrl: input.ogImageUrl ?? null,
        canonicalUrl: input.canonicalUrl ?? null,
        noIndex: input.noIndex,
        updatedBy: actor.id,
      })
      .where(eq(seoMetadata.pageKey, pageKey));

    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "seo.update",
      entityType: "seo",
      entityId: pageKey,
      summary: `Memperbarui SEO halaman ${pageKey}`,
      ipAddress: ip,
    });

    return this.getSeoByPageKey(pageKey);
  },

  async getPublicBootstrap() {
    const [settings, announcementRows, seoRows] = await Promise.all([
      this.getBusinessSettings(),
      db
        .select()
        .from(contentBlocks)
        .where(
          and(eq(contentBlocks.blockKey, "announcement_banner"), eq(contentBlocks.isActive, true)),
        )
        .limit(1),
      db.select().from(seoMetadata),
    ]);

    const hours = (settings?.operatingHoursJson as OperatingHour[] | undefined) ?? [];
    const openStatus = computeOpenStatusWib(hours);

    return {
      settings,
      openStatus,
      announcementBanner: announcementRows[0] ?? null,
      seo: Object.fromEntries(seoRows.map((s) => [s.pageKey, s])),
    };
  },

  async getPublicHome() {
    const [heroRows, aboutRows, featuredProducts, activePromos, gallery] = await Promise.all([
      db.select().from(contentBlocks).where(eq(contentBlocks.blockKey, "homepage_hero")).limit(1),
      db.select().from(contentBlocks).where(eq(contentBlocks.blockKey, "about_story")).limit(1),
      catalogRepository.findPublicProducts({ featured: true, page: 1, limit: 6 }),
      promotionsRepository.findPublicActivePromotions(true),
      db.select().from(galleryItems).where(eq(galleryItems.isActive, true)).limit(4),
    ]);

    return {
      hero: heroRows[0] ?? null,
      about: aboutRows[0] ?? null,
      featuredProducts: featuredProducts.items,
      featuredPromotions: activePromos.slice(0, 2),
      galleryPreview: gallery,
    };
  },

  async getDashboardSummary(actor: AuthenticatedAdmin) {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const [
      [{ pendingOrders }],
      [{ todayOrders }],
      [{ activeProducts }],
      [{ unavailableProducts }],
      [{ activePromos }],
      recentOrders,
      recentActivities,
    ] = await Promise.all([
      db.select({ pendingOrders: count() }).from(orders).where(eq(orders.status, "pending")),
      db.select({ todayOrders: count() }).from(orders).where(gte(orders.createdAt, startOfDay)),
      db
        .select({ activeProducts: count() })
        .from(products)
        .where(and(isNull(products.deletedAt), eq(products.isActive, true))),
      db
        .select({ unavailableProducts: count() })
        .from(products)
        .where(
          and(
            isNull(products.deletedAt),
            eq(products.isActive, true),
            eq(products.isAvailable, false),
          ),
        ),
      db
        .select({ activePromos: count() })
        .from(promotions)
        .where(
          and(
            isNull(promotions.deletedAt),
            eq(promotions.isActive, true),
            lte(promotions.startsAt, now),
            gte(promotions.endsAt, now),
          ),
        ),
      db.select().from(orders).orderBy(desc(orders.createdAt)).limit(5),
      actor.role === "owner"
        ? db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(10)
        : Promise.resolve([]),
    ]);

    return {
      kpis: {
        pendingOrders,
        todayOrders,
        activeProducts,
        unavailableProducts,
        activePromos,
      },
      recentOrders,
      recentActivities,
    };
  },
};
