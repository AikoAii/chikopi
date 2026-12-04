import type { ContentBlockUpdateInput, GalleryCategory, GalleryItemInput } from "@chikopi/shared";
import { and, asc, eq } from "drizzle-orm";
import { db } from "../../config/database.js";
import { contentBlocks, galleryItems } from "../../db/schema/index.js";

export const contentRepository = {
  async findPublicContentBlock(blockKey: string) {
    const rows = await db
      .select()
      .from(contentBlocks)
      .where(and(eq(contentBlocks.blockKey, blockKey), eq(contentBlocks.isActive, true)))
      .limit(1);
    return rows[0] ?? null;
  },

  async findAllContentBlocks() {
    return db.select().from(contentBlocks).orderBy(asc(contentBlocks.blockKey));
  },

  async updateContentBlock(blockKey: string, input: ContentBlockUpdateInput, updatedBy: number) {
    await db
      .update(contentBlocks)
      .set({
        title: input.title,
        contentJson: input.contentJson,
        isActive: input.isActive,
        updatedBy,
      })
      .where(eq(contentBlocks.blockKey, blockKey));

    const rows = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.blockKey, blockKey))
      .limit(1);
    return rows[0] ?? null;
  },

  async findPublicGallery(category?: GalleryCategory) {
    const conditions = [eq(galleryItems.isActive, true)];
    if (category) conditions.push(eq(galleryItems.category, category));

    return db
      .select()
      .from(galleryItems)
      .where(and(...conditions))
      .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id));
  },

  async findAllGallery() {
    return db
      .select()
      .from(galleryItems)
      .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id));
  },

  async findGalleryById(id: number) {
    const rows = await db.select().from(galleryItems).where(eq(galleryItems.id, id)).limit(1);
    return rows[0] ?? null;
  },

  async createGalleryItem(input: GalleryItemInput) {
    const [inserted] = await db.insert(galleryItems).values({
      title: input.title,
      category: input.category,
      imageUrl: input.imageUrl,
      altText: input.altText,
      caption: input.caption ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });
    return this.findGalleryById(inserted.insertId);
  },

  async updateGalleryItem(id: number, input: Partial<GalleryItemInput>) {
    await db
      .update(galleryItems)
      .set({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
        ...(input.altText !== undefined ? { altText: input.altText } : {}),
        ...(input.caption !== undefined ? { caption: input.caption } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      })
      .where(eq(galleryItems.id, id));
    return this.findGalleryById(id);
  },

  async deleteGalleryItem(id: number) {
    await db.delete(galleryItems).where(eq(galleryItems.id, id));
  },
};
