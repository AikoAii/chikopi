import {
  GALLERY_CATEGORY,
  type GalleryCategory,
  contentBlockUpdateSchema,
  galleryItemInputSchema,
} from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { contentService } from "./content.service.js";

export const contentRoutes = new Elysia({ prefix: "/api/v1" })
  .get("/public/content/:blockKey", async ({ params }) => {
    const block = await contentService.getPublicBlock(params.blockKey);
    return ok(block);
  })
  .get("/public/gallery", async ({ query }) => {
    const cat = query.category?.trim();
    const validCat =
      cat && (GALLERY_CATEGORY as readonly string[]).includes(cat)
        ? (cat as GalleryCategory)
        : undefined;
    const items = await contentService.listPublicGallery(validCat);
    return ok(items);
  })
  .get("/admin/content-blocks", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const blocks = await contentService.listAdminBlocks();
    return ok(blocks);
  })
  .put("/admin/content-blocks/:blockKey", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = contentBlockUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data konten tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await contentService.updateBlock(
      params.blockKey,
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .get("/admin/gallery", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const items = await contentService.listAdminGallery();
    return ok(items);
  })
  .post("/admin/gallery", async ({ body, request, set }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = galleryItemInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data galeri tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await contentService.createGalleryItem(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    set.status = 201;
    return ok(created);
  })
  .patch("/admin/gallery/:id", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = galleryItemInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Data galeri tidak valid");
    }
    const updated = await contentService.updateGalleryItem(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .delete("/admin/gallery/:id", async ({ params, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    await contentService.deleteGalleryItem(
      Number(params.id),
      admin,
      extractClientIp(request.headers),
    );
    return ok({ deleted: true });
  });
