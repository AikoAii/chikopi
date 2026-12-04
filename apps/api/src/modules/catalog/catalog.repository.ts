import type { CategoryInput, ProductInput } from "@chikopi/shared";
import { and, asc, count, eq, isNull, like, ne, or } from "drizzle-orm";
import { db } from "../../config/database.js";
import { categories, productImages, productVariants, products } from "../../db/schema/index.js";

export const catalogRepository = {
  async findPublicCategories() {
    return db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        sortOrder: categories.sortOrder,
      })
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id));
  },

  async findAllCategories() {
    const rows = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        sortOrder: categories.sortOrder,
        isActive: categories.isActive,
        createdAt: categories.createdAt,
        updatedAt: categories.updatedAt,
      })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.id));

    return rows;
  },

  async findCategoryById(id: number) {
    const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return rows[0] ?? null;
  },

  async findCategoryBySlug(slug: string) {
    const rows = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
    return rows[0] ?? null;
  },

  async createCategory(input: CategoryInput) {
    const [inserted] = await db.insert(categories).values({
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });
    return this.findCategoryById(inserted.insertId);
  },

  async updateCategory(id: number, input: Partial<CategoryInput>) {
    await db
      .update(categories)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      })
      .where(eq(categories.id, id));
    return this.findCategoryById(id);
  },

  async countActiveProductsInCategory(categoryId: number) {
    const [{ total }] = await db
      .select({ total: count() })
      .from(products)
      .where(and(eq(products.categoryId, categoryId), isNull(products.deletedAt)));
    return total;
  },

  async deleteCategory(id: number) {
    await db.delete(categories).where(eq(categories.id, id));
  },

  async findPublicProducts(filters: {
    categorySlug?: string;
    q?: string;
    featured?: boolean;
    page: number;
    limit: number;
  }) {
    const conditions = [
      isNull(products.deletedAt),
      eq(products.isActive, true),
      eq(categories.isActive, true),
    ];

    if (filters.categorySlug) {
      conditions.push(eq(categories.slug, filters.categorySlug));
    }
    if (filters.featured) {
      conditions.push(eq(products.isFeatured, true));
    }
    if (filters.q) {
      const pattern = `%${filters.q}%`;
      const searchCond = or(like(products.name, pattern), like(products.shortDescription, pattern));
      if (searchCond) conditions.push(searchCond);
    }

    const whereClause = and(...conditions);

    const [{ total }] = await db
      .select({ total: count() })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause);

    const offset = (filters.page - 1) * filters.limit;
    const rows = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: products.name,
        slug: products.slug,
        shortDescription: products.shortDescription,
        basePriceIdr: products.basePriceIdr,
        isAvailable: products.isAvailable,
        isFeatured: products.isFeatured,
        sortOrder: products.sortOrder,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .orderBy(asc(categories.sortOrder), asc(products.sortOrder), asc(products.id))
      .limit(filters.limit)
      .offset(offset);

    const items = await Promise.all(
      rows.map(async (row) => {
        const imgs = await db
          .select({
            imageUrl: productImages.imageUrl,
            altText: productImages.altText,
            isPrimary: productImages.isPrimary,
          })
          .from(productImages)
          .where(eq(productImages.productId, row.id))
          .orderBy(asc(productImages.sortOrder))
          .limit(1);

        return {
          ...row,
          primaryImage: imgs[0] ?? null,
        };
      }),
    );

    return { items, total };
  },

  async findPublicProductBySlug(slug: string) {
    const rows = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        name: products.name,
        slug: products.slug,
        shortDescription: products.shortDescription,
        description: products.description,
        allergenInfo: products.allergenInfo,
        basePriceIdr: products.basePriceIdr,
        isAvailable: products.isAvailable,
        isFeatured: products.isFeatured,
        metaTitle: products.metaTitle,
        metaDescription: products.metaDescription,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(products.slug, slug),
          isNull(products.deletedAt),
          eq(products.isActive, true),
          eq(categories.isActive, true),
        ),
      )
      .limit(1);

    const product = rows[0];
    if (!product) return null;

    const [variants, images, related] = await Promise.all([
      db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, product.id))
        .orderBy(asc(productVariants.sortOrder), asc(productVariants.id)),
      db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, product.id))
        .orderBy(asc(productImages.sortOrder), asc(productImages.id)),
      db
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          shortDescription: products.shortDescription,
          basePriceIdr: products.basePriceIdr,
          isAvailable: products.isAvailable,
        })
        .from(products)
        .where(
          and(
            eq(products.categoryId, product.categoryId),
            ne(products.id, product.id),
            isNull(products.deletedAt),
            eq(products.isActive, true),
          ),
        )
        .orderBy(asc(products.sortOrder))
        .limit(3),
    ]);

    return { ...product, variants, images, related };
  },

  async findAdminProducts(filters: {
    categoryId?: number;
    isAvailable?: boolean;
    isActive?: boolean;
    isFeatured?: boolean;
    search?: string;
    page: number;
    limit: number;
  }) {
    const conditions = [isNull(products.deletedAt)];
    if (filters.categoryId !== undefined)
      conditions.push(eq(products.categoryId, filters.categoryId));
    if (filters.isAvailable !== undefined)
      conditions.push(eq(products.isAvailable, filters.isAvailable));
    if (filters.isActive !== undefined) conditions.push(eq(products.isActive, filters.isActive));
    if (filters.isFeatured !== undefined)
      conditions.push(eq(products.isFeatured, filters.isFeatured));
    if (filters.search) {
      const pattern = `%${filters.search}%`;
      const cond = or(like(products.name, pattern), like(products.slug, pattern));
      if (cond) conditions.push(cond);
    }

    const whereClause = and(...conditions);
    const [{ total }] = await db.select({ total: count() }).from(products).where(whereClause);

    const offset = (filters.page - 1) * filters.limit;
    const items = await db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        name: products.name,
        slug: products.slug,
        basePriceIdr: products.basePriceIdr,
        isAvailable: products.isAvailable,
        isFeatured: products.isFeatured,
        isActive: products.isActive,
        sortOrder: products.sortOrder,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .orderBy(asc(products.sortOrder), asc(products.id))
      .limit(filters.limit)
      .offset(offset);

    return { items, total };
  },

  async findAdminProductById(id: number) {
    const rows = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), isNull(products.deletedAt)))
      .limit(1);
    const product = rows[0];
    if (!product) return null;

    const [variants, images] = await Promise.all([
      db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, product.id))
        .orderBy(asc(productVariants.sortOrder)),
      db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, product.id))
        .orderBy(asc(productImages.sortOrder)),
    ]);

    return { ...product, variants, images };
  },

  async findProductBySlugAny(slug: string) {
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    return rows[0] ?? null;
  },

  async createProduct(input: ProductInput) {
    const productId = await db.transaction(async (tx) => {
      const [inserted] = await tx.insert(products).values({
        categoryId: input.categoryId,
        name: input.name,
        slug: input.slug,
        shortDescription: input.shortDescription,
        description: input.description ?? null,
        allergenInfo: input.allergenInfo ?? null,
        basePriceIdr: input.basePriceIdr,
        isAvailable: input.isAvailable,
        isFeatured: input.isFeatured,
        isActive: input.isActive,
        sortOrder: input.sortOrder,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
      });

      const id = inserted.insertId;

      if (input.variants.length > 0) {
        await tx.insert(productVariants).values(
          input.variants.map((v) => ({
            productId: id,
            name: v.name,
            priceIdr: v.priceIdr,
            isDefault: v.isDefault,
            isAvailable: v.isAvailable,
            sortOrder: v.sortOrder,
          })),
        );
      }

      if (input.images.length > 0) {
        await tx.insert(productImages).values(
          input.images.map((img) => ({
            productId: id,
            imageUrl: img.imageUrl,
            altText: img.altText,
            isPrimary: img.isPrimary,
            sortOrder: img.sortOrder,
          })),
        );
      }

      return id;
    });

    return this.findAdminProductById(productId);
  },

  async updateProduct(id: number, input: ProductInput) {
    await db.transaction(async (tx) => {
      await tx
        .update(products)
        .set({
          categoryId: input.categoryId,
          name: input.name,
          slug: input.slug,
          shortDescription: input.shortDescription,
          description: input.description ?? null,
          allergenInfo: input.allergenInfo ?? null,
          basePriceIdr: input.basePriceIdr,
          isAvailable: input.isAvailable,
          isFeatured: input.isFeatured,
          isActive: input.isActive,
          sortOrder: input.sortOrder,
          metaTitle: input.metaTitle ?? null,
          metaDescription: input.metaDescription ?? null,
        })
        .where(eq(products.id, id));

      await tx.delete(productVariants).where(eq(productVariants.productId, id));
      if (input.variants.length > 0) {
        await tx.insert(productVariants).values(
          input.variants.map((v) => ({
            productId: id,
            name: v.name,
            priceIdr: v.priceIdr,
            isDefault: v.isDefault,
            isAvailable: v.isAvailable,
            sortOrder: v.sortOrder,
          })),
        );
      }

      await tx.delete(productImages).where(eq(productImages.productId, id));
      if (input.images.length > 0) {
        await tx.insert(productImages).values(
          input.images.map((img) => ({
            productId: id,
            imageUrl: img.imageUrl,
            altText: img.altText,
            isPrimary: img.isPrimary,
            sortOrder: img.sortOrder,
          })),
        );
      }
    });

    return this.findAdminProductById(id);
  },

  async updateProductAvailability(id: number, isAvailable: boolean) {
    await db.update(products).set({ isAvailable }).where(eq(products.id, id));
  },

  async updateProductFeatured(id: number, isFeatured: boolean) {
    await db.update(products).set({ isFeatured }).where(eq(products.id, id));
  },

  async softDeleteProduct(id: number, archivedSlug: string) {
    await db
      .update(products)
      .set({ deletedAt: new Date(), isActive: false, slug: archivedSlug })
      .where(eq(products.id, id));
  },
};
