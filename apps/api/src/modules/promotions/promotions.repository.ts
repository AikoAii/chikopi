import type { PromotionInput } from "@chikopi/shared";
import { and, desc, eq, gte, isNull, lte } from "drizzle-orm";
import { db } from "../../config/database.js";
import { promotionProducts, promotions } from "../../db/schema/index.js";

export const promotionsRepository = {
  async findPublicActivePromotions(featuredOnly = false) {
    const now = new Date();
    const conditions = [
      isNull(promotions.deletedAt),
      eq(promotions.isActive, true),
      lte(promotions.startsAt, now),
      gte(promotions.endsAt, now),
    ];
    if (featuredOnly) {
      conditions.push(eq(promotions.isFeatured, true));
    }

    return db
      .select()
      .from(promotions)
      .where(and(...conditions))
      .orderBy(desc(promotions.isFeatured), desc(promotions.startsAt));
  },

  async findAllAdminPromotions() {
    return db
      .select()
      .from(promotions)
      .where(isNull(promotions.deletedAt))
      .orderBy(desc(promotions.createdAt));
  },

  async findPromotionById(id: number) {
    const rows = await db
      .select()
      .from(promotions)
      .where(and(eq(promotions.id, id), isNull(promotions.deletedAt)))
      .limit(1);
    const promo = rows[0];
    if (!promo) return null;

    const linked = await db
      .select({ productId: promotionProducts.productId })
      .from(promotionProducts)
      .where(eq(promotionProducts.promotionId, promo.id));

    return {
      ...promo,
      productIds: linked.map((r) => r.productId),
    };
  },

  async findPromotionBySlugAny(slug: string) {
    const rows = await db.select().from(promotions).where(eq(promotions.slug, slug)).limit(1);
    return rows[0] ?? null;
  },

  async createPromotion(input: PromotionInput) {
    const promoId = await db.transaction(async (tx) => {
      const [inserted] = await tx.insert(promotions).values({
        title: input.title,
        slug: input.slug,
        summary: input.summary,
        description: input.description ?? null,
        promoCode: input.promoCode ?? null,
        offerType: input.offerType,
        imageUrl: input.imageUrl ?? null,
        altText: input.altText ?? null,
        startsAt: new Date(input.startsAt),
        endsAt: new Date(input.endsAt),
        isFeatured: input.isFeatured,
        isActive: input.isActive,
      });

      const id = inserted.insertId;
      if (input.productIds.length > 0) {
        await tx.insert(promotionProducts).values(
          input.productIds.map((productId) => ({
            promotionId: id,
            productId,
          })),
        );
      }
      return id;
    });

    return this.findPromotionById(promoId);
  },

  async updatePromotion(id: number, input: PromotionInput) {
    await db.transaction(async (tx) => {
      await tx
        .update(promotions)
        .set({
          title: input.title,
          slug: input.slug,
          summary: input.summary,
          description: input.description ?? null,
          promoCode: input.promoCode ?? null,
          offerType: input.offerType,
          imageUrl: input.imageUrl ?? null,
          altText: input.altText ?? null,
          startsAt: new Date(input.startsAt),
          endsAt: new Date(input.endsAt),
          isFeatured: input.isFeatured,
          isActive: input.isActive,
        })
        .where(eq(promotions.id, id));

      await tx.delete(promotionProducts).where(eq(promotionProducts.promotionId, id));
      if (input.productIds.length > 0) {
        await tx.insert(promotionProducts).values(
          input.productIds.map((productId) => ({
            promotionId: id,
            productId,
          })),
        );
      }
    });

    return this.findPromotionById(id);
  },

  async softDeletePromotion(id: number, archivedSlug: string) {
    await db
      .update(promotions)
      .set({ deletedAt: new Date(), isActive: false, slug: archivedSlug })
      .where(eq(promotions.id, id));
  },
};
