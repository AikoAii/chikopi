import type { PromotionInput } from "@chikopi/shared";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { promotionsRepository } from "./promotions.repository.js";

export function computePromoStatus(promo: {
  isActive: boolean;
  startsAt: Date;
  endsAt: Date;
}): "inactive" | "scheduled" | "active" | "expired" {
  if (!promo.isActive) return "inactive";
  const now = Date.now();
  if (now < promo.startsAt.getTime()) return "scheduled";
  if (now > promo.endsAt.getTime()) return "expired";
  return "active";
}

export const promotionsService = {
  async listPublicPromotions(featuredOnly = false) {
    return promotionsRepository.findPublicActivePromotions(featuredOnly);
  },

  async listAdminPromotions() {
    const rows = await promotionsRepository.findAllAdminPromotions();
    return rows.map((row) => ({
      ...row,
      computedStatus: computePromoStatus(row),
    }));
  },

  async getAdminPromotionById(id: number) {
    const promo = await promotionsRepository.findPromotionById(id);
    if (!promo) throw new NotFoundError("Promo tidak ditemukan");
    return {
      ...promo,
      computedStatus: computePromoStatus(promo),
    };
  },

  async createPromotion(input: PromotionInput, actor: AuthenticatedAdmin, ip: string) {
    const existing = await promotionsRepository.findPromotionBySlugAny(input.slug);
    if (existing) throw new ConflictError("Slug promo sudah digunakan");

    const created = await promotionsRepository.createPromotion(input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "promotion.create",
      entityType: "promotion",
      entityId: String(created?.id ?? ""),
      summary: `Membuat promo ${input.title}`,
      ipAddress: ip,
    });
    return created;
  },

  async updatePromotion(id: number, input: PromotionInput, actor: AuthenticatedAdmin, ip: string) {
    const current = await promotionsRepository.findPromotionById(id);
    if (!current) throw new NotFoundError("Promo tidak ditemukan");

    if (input.slug !== current.slug) {
      const conflict = await promotionsRepository.findPromotionBySlugAny(input.slug);
      if (conflict) throw new ConflictError("Slug promo sudah digunakan");
    }

    const updated = await promotionsRepository.updatePromotion(id, input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "promotion.update",
      entityType: "promotion",
      entityId: String(id),
      summary: `Memperbarui promo ${input.title}`,
      ipAddress: ip,
    });
    return updated;
  },

  async deletePromotion(id: number, actor: AuthenticatedAdmin, ip: string) {
    const current = await promotionsRepository.findPromotionById(id);
    if (!current) throw new NotFoundError("Promo tidak ditemukan");

    const archivedSlug = `${current.slug}-deleted-${Date.now()}`.slice(0, 160);
    await promotionsRepository.softDeletePromotion(id, archivedSlug);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "promotion.delete",
      entityType: "promotion",
      entityId: String(id),
      summary: `Menghapus promo ${current.title}`,
      ipAddress: ip,
    });
  },
};
