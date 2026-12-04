import { promotionInputSchema } from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { promotionsService } from "./promotions.service.js";

export const promotionsRoutes = new Elysia({ prefix: "/api/v1" })
  .get("/public/promotions", async ({ query }) => {
    const items = await promotionsService.listPublicPromotions(query.featured === "true");
    return ok(items);
  })
  .get("/admin/promotions", async ({ request }) => {
    await requireAdminAuth(request);
    const items = await promotionsService.listAdminPromotions();
    return ok(items);
  })
  .get("/admin/promotions/:id", async ({ params, request }) => {
    await requireAdminAuth(request);
    const item = await promotionsService.getAdminPromotionById(Number(params.id));
    return ok(item);
  })
  .post("/admin/promotions", async ({ body, request, set }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = promotionInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data promo tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await promotionsService.createPromotion(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    set.status = 201;
    return ok(created);
  })
  .put("/admin/promotions/:id", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = promotionInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data promo tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await promotionsService.updatePromotion(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .delete("/admin/promotions/:id", async ({ params, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    await promotionsService.deletePromotion(
      Number(params.id),
      admin,
      extractClientIp(request.headers),
    );
    return ok({ deleted: true });
  });
