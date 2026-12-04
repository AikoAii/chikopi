import {
  categoryInputSchema,
  productInputSchema,
  toggleAvailabilitySchema,
  toggleFeaturedSchema,
} from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { catalogService } from "./catalog.service.js";

function parsePageLimit(query: Record<string, string | undefined>, defaultLimit = 20) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || defaultLimit));
  return { page, limit };
}

export const catalogRoutes = new Elysia({ prefix: "/api/v1" })
  // === Public Catalog Endpoints ===
  .get("/public/categories", async () => {
    const items = await catalogService.listPublicCategories();
    return ok(items);
  })
  .get("/public/products", async ({ query }) => {
    const { page, limit } = parsePageLimit(query, 50);
    const { items, total } = await catalogService.listPublicProducts({
      categorySlug: query.category?.trim() || undefined,
      q: query.q?.trim() || undefined,
      featured: query.featured === "true",
      page,
      limit,
    });
    return ok(items, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  })
  .get("/public/products/:slug", async ({ params }) => {
    const product = await catalogService.getPublicProductBySlug(params.slug);
    return ok(product);
  })

  // === Admin Categories ===
  .get("/admin/categories", async ({ request }) => {
    await requireAdminAuth(request);
    const items = await catalogService.listAdminCategories();
    return ok(items);
  })
  .post("/admin/categories", async ({ body, request, set }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data kategori tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await catalogService.createCategory(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    set.status = 201;
    return ok(created);
  })
  .patch("/admin/categories/:id", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = categoryInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data kategori tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await catalogService.updateCategory(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .delete("/admin/categories/:id", async ({ params, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    await catalogService.deleteCategory(Number(params.id), admin, extractClientIp(request.headers));
    return ok({ deleted: true });
  })

  // === Admin Products ===
  .get("/admin/products", async ({ query, request }) => {
    await requireAdminAuth(request);
    const { page, limit } = parsePageLimit(query, 20);
    const { items, total } = await catalogService.listAdminProducts({
      categoryId: query.categoryId ? Number(query.categoryId) : undefined,
      isAvailable: query.isAvailable !== undefined ? query.isAvailable === "true" : undefined,
      isActive: query.isActive !== undefined ? query.isActive === "true" : undefined,
      isFeatured: query.isFeatured !== undefined ? query.isFeatured === "true" : undefined,
      search: query.search?.trim() || undefined,
      page,
      limit,
    });
    return ok(items, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  })
  .get("/admin/products/:id", async ({ params, request }) => {
    await requireAdminAuth(request);
    const product = await catalogService.getAdminProductById(Number(params.id));
    return ok(product);
  })
  .post("/admin/products", async ({ body, request, set }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data produk tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await catalogService.createProduct(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    set.status = 201;
    return ok(created);
  })
  .put("/admin/products/:id", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data produk tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await catalogService.updateProduct(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .patch("/admin/products/:id/availability", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor", "staff"]);
    const parsed = toggleAvailabilitySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Payload ketersediaan tidak valid");
    }
    const res = await catalogService.toggleAvailability(
      Number(params.id),
      parsed.data.isAvailable,
      admin,
      extractClientIp(request.headers),
    );
    return ok(res);
  })
  .patch("/admin/products/:id/featured", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = toggleFeaturedSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Payload featured tidak valid");
    }
    const res = await catalogService.toggleFeatured(
      Number(params.id),
      parsed.data.isFeatured,
      admin,
      extractClientIp(request.headers),
    );
    return ok(res);
  })
  .delete("/admin/products/:id", async ({ params, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    await catalogService.deleteProduct(Number(params.id), admin, extractClientIp(request.headers));
    return ok({ deleted: true });
  });
