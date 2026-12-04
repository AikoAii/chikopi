import type { ContentBlockUpdateInput, GalleryCategory, GalleryItemInput } from "@chikopi/shared";
import { NotFoundError } from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { contentRepository } from "./content.repository.js";

export const contentService = {
  async getPublicBlock(blockKey: string) {
    const block = await contentRepository.findPublicContentBlock(blockKey);
    if (!block) throw new NotFoundError("Konten tidak ditemukan");
    return block;
  },

  async listAdminBlocks() {
    return contentRepository.findAllContentBlocks();
  },

  async updateBlock(
    blockKey: string,
    input: ContentBlockUpdateInput,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const updated = await contentRepository.updateContentBlock(blockKey, input, actor.id);
    if (!updated) throw new NotFoundError("Blok konten tidak ditemukan");
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "content.update",
      entityType: "content_block",
      entityId: blockKey,
      summary: `Memperbarui blok konten ${blockKey}`,
      ipAddress: ip,
    });
    return updated;
  },

  async listPublicGallery(category?: GalleryCategory) {
    return contentRepository.findPublicGallery(category);
  },

  async listAdminGallery() {
    return contentRepository.findAllGallery();
  },

  async createGalleryItem(input: GalleryItemInput, actor: AuthenticatedAdmin, ip: string) {
    const created = await contentRepository.createGalleryItem(input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "gallery.create",
      entityType: "gallery",
      entityId: String(created?.id ?? ""),
      summary: `Menambahkan foto galeri ${input.title}`,
      ipAddress: ip,
    });
    return created;
  },

  async updateGalleryItem(
    id: number,
    input: Partial<GalleryItemInput>,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const current = await contentRepository.findGalleryById(id);
    if (!current) throw new NotFoundError("Foto galeri tidak ditemukan");
    const updated = await contentRepository.updateGalleryItem(id, input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "gallery.update",
      entityType: "gallery",
      entityId: String(id),
      summary: `Memperbarui foto galeri ${updated?.title ?? current.title}`,
      ipAddress: ip,
    });
    return updated;
  },

  async deleteGalleryItem(id: number, actor: AuthenticatedAdmin, ip: string) {
    const current = await contentRepository.findGalleryById(id);
    if (!current) throw new NotFoundError("Foto galeri tidak ditemukan");
    await contentRepository.deleteGalleryItem(id);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "gallery.delete",
      entityType: "gallery",
      entityId: String(id),
      summary: `Menghapus foto galeri ${current.title}`,
      ipAddress: ip,
    });
  },
};
