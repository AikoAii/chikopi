import {
  orderNotesUpdateSchema,
  orderPreviewInputSchema,
  orderStatusUpdateSchema,
  orderSubmitInputSchema,
} from "@chikopi/shared";
import { Elysia } from "elysia";
import { requireAdminAuth } from "../../middleware/auth.js";
import { createRateLimiter, extractClientIp } from "../../middleware/rate-limit.js";
import { requireRole } from "../../middleware/rbac.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { ordersService } from "./orders.service.js";

const orderPreviewLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 60,
  keyPrefix: "order-preview",
});

const orderSubmitLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  keyPrefix: "order-submit",
});

export const ordersRoutes = new Elysia({ prefix: "/api/v1" })
  .post("/public/orders/preview", async ({ body, request }) => {
    orderPreviewLimiter.check(extractClientIp(request.headers));
    const parsed = orderPreviewInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data keranjang tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const result = await ordersService.previewOrder(parsed.data.items);
    return ok(result);
  })
  .post("/public/orders", async ({ body, request, set }) => {
    orderSubmitLimiter.check(extractClientIp(request.headers));
    const parsed = orderSubmitInputSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data pesanan tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const created = await ordersService.submitOrder(parsed.data);
    set.status = 201;
    return ok(created);
  })
  .get("/admin/orders", async ({ query, request }) => {
    await requireAdminAuth(request);
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const { items, total } = await ordersService.listAdminOrders({
      status: query.status?.trim() || undefined,
      fromDate: query.fromDate?.trim() || undefined,
      toDate: query.toDate?.trim() || undefined,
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
  .get("/admin/orders/:id", async ({ params, request }) => {
    await requireAdminAuth(request);
    const order = await ordersService.getAdminOrderById(Number(params.id));
    return ok(order);
  })
  .patch("/admin/orders/:id/status", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "staff"]);
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data perubahan status tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }
    const updated = await ordersService.transitionOrderStatus(
      Number(params.id),
      parsed.data,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  })
  .patch("/admin/orders/:id/notes", async ({ params, body, request }) => {
    const admin = await requireAdminAuth(request);
    requireRole(admin.role, ["owner", "staff"]);
    const parsed = orderNotesUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Catatan internal tidak valid");
    }
    const updated = await ordersService.updateOrderNotes(
      Number(params.id),
      parsed.data.internalNotes,
      admin,
      extractClientIp(request.headers),
    );
    return ok(updated);
  });
