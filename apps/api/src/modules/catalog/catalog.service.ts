import type { CategoryInput, ProductInput } from "@chikopi/shared";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { catalogRepository } from "./catalog.repository.js";

export const catalogService = {
  async listPublicCategories() {
    return catalogRepository.findPublicCategories();
  },

  async listPublicProducts(filters: {
    categorySlug?: string;
    q?: string;
    featured?: boolean;
    page: number;
    limit: number;
  }) {
    return catalogRepository.findPublicProducts(filters);
  },

  async getPublicProductBySlug(slug: string) {
    const product = await catalogRepository.findPublicProductBySlug(slug);
    if (!product) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    return product;
  },

  async listAdminCategories() {
    return catalogRepository.findAllCategories();
  },

  async createCategory(input: CategoryInput, actor: AuthenticatedAdmin, ip: string) {
    const existing = await catalogRepository.findCategoryBySlug(input.slug);
    if (existing) {
      throw new ConflictError("Slug kategori sudah digunakan");
    }
    const created = await catalogRepository.createCategory(input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "category.create",
      entityType: "category",
      entityId: String(created?.id ?? ""),
      summary: `Menambahkan kategori ${input.name}`,
      ipAddress: ip,
    });
    return created;
  },

  async updateCategory(
    id: number,
    input: Partial<CategoryInput>,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const current = await catalogRepository.findCategoryById(id);
    if (!current) {
      throw new NotFoundError("Kategori tidak ditemukan");
    }
    if (input.slug && input.slug !== current.slug) {
      const conflict = await catalogRepository.findCategoryBySlug(input.slug);
      if (conflict) {
        throw new ConflictError("Slug kategori sudah digunakan");
      }
    }
    const updated = await catalogRepository.updateCategory(id, input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "category.update",
      entityType: "category",
      entityId: String(id),
      summary: `Memperbarui kategori ${updated?.name ?? current.name}`,
      ipAddress: ip,
    });
    return updated;
  },

  async deleteCategory(id: number, actor: AuthenticatedAdmin, ip: string) {
    const current = await catalogRepository.findCategoryById(id);
    if (!current) {
      throw new NotFoundError("Kategori tidak ditemukan");
    }
    const productCount = await catalogRepository.countActiveProductsInCategory(id);
    if (productCount > 0) {
      throw new ConflictError("Kategori tidak dapat dihapus karena masih memiliki produk");
    }
    await catalogRepository.deleteCategory(id);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "category.delete",
      entityType: "category",
      entityId: String(id),
      summary: `Menghapus kategori ${current.name}`,
      ipAddress: ip,
    });
  },

  async listAdminProducts(filters: {
    categoryId?: number;
    isAvailable?: boolean;
    isActive?: boolean;
    isFeatured?: boolean;
    search?: string;
    page: number;
    limit: number;
  }) {
    return catalogRepository.findAdminProducts(filters);
  },

  async getAdminProductById(id: number) {
    const product = await catalogRepository.findAdminProductById(id);
    if (!product) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    return product;
  },

  async createProduct(input: ProductInput, actor: AuthenticatedAdmin, ip: string) {
    const category = await catalogRepository.findCategoryById(input.categoryId);
    if (!category) {
      throw new NotFoundError("Kategori tidak ditemukan");
    }
    const existingSlug = await catalogRepository.findProductBySlugAny(input.slug);
    if (existingSlug) {
      throw new ConflictError("Slug produk sudah digunakan");
    }

    const created = await catalogRepository.createProduct(input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "product.create",
      entityType: "product",
      entityId: String(created?.id ?? ""),
      summary: `Menambahkan menu ${input.name}`,
      ipAddress: ip,
    });
    return created;
  },

  async updateProduct(id: number, input: ProductInput, actor: AuthenticatedAdmin, ip: string) {
    const current = await catalogRepository.findAdminProductById(id);
    if (!current) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    if (input.slug !== current.slug) {
      const conflict = await catalogRepository.findProductBySlugAny(input.slug);
      if (conflict) {
        throw new ConflictError("Slug produk sudah digunakan");
      }
    }

    const updated = await catalogRepository.updateProduct(id, input);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "product.update",
      entityType: "product",
      entityId: String(id),
      summary: `Memperbarui menu ${input.name}`,
      ipAddress: ip,
    });
    return updated;
  },

  async toggleAvailability(
    id: number,
    isAvailable: boolean,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const current = await catalogRepository.findAdminProductById(id);
    if (!current) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    await catalogRepository.updateProductAvailability(id, isAvailable);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "product.availability",
      entityType: "product",
      entityId: String(id),
      summary: `Mengubah ketersediaan ${current.name} menjadi ${isAvailable ? "Tersedia" : "Habis"}`,
      ipAddress: ip,
    });
    return { id, isAvailable };
  },

  async toggleFeatured(id: number, isFeatured: boolean, actor: AuthenticatedAdmin, ip: string) {
    const current = await catalogRepository.findAdminProductById(id);
    if (!current) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    await catalogRepository.updateProductFeatured(id, isFeatured);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "product.featured",
      entityType: "product",
      entityId: String(id),
      summary: `Mengubah status unggulan ${current.name}`,
      ipAddress: ip,
    });
    return { id, isFeatured };
  },

  async deleteProduct(id: number, actor: AuthenticatedAdmin, ip: string) {
    const current = await catalogRepository.findAdminProductById(id);
    if (!current) {
      throw new NotFoundError("Produk tidak ditemukan");
    }
    const archivedSlug = `${current.slug}-deleted-${Date.now()}`.slice(0, 140);
    await catalogRepository.softDeleteProduct(id, archivedSlug);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "product.delete",
      entityType: "product",
      entityId: String(id),
      summary: `Menghapus menu ${current.name}`,
      ipAddress: ip,
    });
  },
};
