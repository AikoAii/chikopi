import { businessSettingsUpdateSchema, seoMetadataUpdateSchema } from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { settingsService } from "./settings.service.js";

export const settingsRoutes = new Elysia({ prefix: "/api/v1" })
  .get("/public/bootstrap", async () => {
    const data = await settingsService.getPublicBootstrap();
    return ok(data);
  })
  .get("/public/home", async () => {
    const data = await settingsService.getPublicHome();
    return ok(data);
  })
  .get("/public/seo/:pageKey", async ({ params }) => {
    const seo = await settingsService.getSeoByPageKey(params.pageKey);
    return ok(seo);
  })
  .get("/admin/dashboard/summary", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    const summary = await settingsService.getDashboardSummary(admin);
    return ok(summary);
  })
  .get("/admin/settings", async ({ request }) => {
    await requireAdminAuth(request);
    const settings = await settingsService.getBusinessSettings();
    return ok(settings);
  })
  .put("/admin/settings", async ({ body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    const parsed = businessSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data pengaturan bisnis tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await settingsService.updateBusinessSettings(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .get("/admin/seo", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const list = await settingsService.listSeoMetadata();
    return ok(list);
  })
  .put("/admin/seo/:pageKey", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "editor"]);
    const parsed = seoMetadataUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data SEO tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await settingsService.updateSeoByPageKey(
      params.pageKey,
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  });
