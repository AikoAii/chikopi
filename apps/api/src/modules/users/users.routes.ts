import { adminUserCreateSchema, adminUserUpdateSchema } from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { usersService } from "./users.service.js";

export const usersRoutes = new Elysia({ prefix: "/api/v1/admin" })
  .get("/users", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    const users = await usersService.listUsers();
    return ok(users);
  })
  .post("/users", async ({ body, request, set }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    const parsed = adminUserCreateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data pengguna tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await usersService.createUser(
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    set.status = 201;
    return ok(created);
  })
  .patch("/users/:id", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    const parsed = adminUserUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data pembaruan pengguna tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await usersService.updateUser(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .get("/audit-logs", async ({ query, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner"]);
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const { items, total } = await usersService.listAuditLogs({
      entityType: query.entityType?.trim() || undefined,
      action: query.action?.trim() || undefined,
      actorId: query.actorId ? Number(query.actorId) : undefined,
      fromDate: query.fromDate?.trim() || undefined,
      toDate: query.toDate?.trim() || undefined,
      page,
      limit,
    });
    return ok(items, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  });
