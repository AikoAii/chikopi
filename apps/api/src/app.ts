import { ERROR_CODES } from "@chikopi/shared";
import { Elysia } from "elysia";
import { verifyCsrfOrigin } from "./middleware/csrf.js";
import { logger, resolveRequestId } from "./middleware/request-id.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { catalogRoutes } from "./modules/catalog/catalog.routes.js";
import { contentRoutes } from "./modules/content/content.routes.js";
import { healthRoutes } from "./modules/health/health.routes.js";
import { ordersRoutes } from "./modules/orders/orders.routes.js";
import { promotionsRoutes } from "./modules/promotions/promotions.routes.js";
import { settingsRoutes } from "./modules/settings/settings.routes.js";
import { uploadsRoutes } from "./modules/uploads/uploads.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { AppError } from "./shared/errors.js";
import { fail } from "./shared/response.js";

export function createApp() {
  return new Elysia()
    .derive(({ request, set }) => {
      const requestId = resolveRequestId(request.headers);
      set.headers["X-Request-Id"] = requestId;
      const reqLogger = logger.child({ requestId });
      return { requestId, log: reqLogger };
    })
    .onBeforeHandle(({ request }) => {
      verifyCsrfOrigin(request);
    })
    .onError(({ code, error, set, requestId, log }) => {
      const reqId = requestId ?? `req_${crypto.randomUUID()}`;
      set.headers["X-Request-Id"] = reqId;

      if (error instanceof AppError) {
        set.status = error.statusCode;
        return fail(error.code, error.message, reqId, error.details);
      }

      if (code === "NOT_FOUND") {
        set.status = 404;
        return fail(ERROR_CODES.NOT_FOUND, "Endpoint tidak ditemukan", reqId);
      }

      if (code === "VALIDATION") {
        set.status = 400;
        return fail(ERROR_CODES.VALIDATION_ERROR, "Permintaan tidak valid", reqId);
      }

      const activeLog = log ?? logger;
      activeLog.error({ err: error, requestId: reqId }, "Unhandled server error");
      set.status = 500;
      return fail(ERROR_CODES.INTERNAL_ERROR, "Terjadi kesalahan internal server", reqId);
    })
    .use(healthRoutes)
    .use(authRoutes)
    .use(uploadsRoutes)
    .use(catalogRoutes)
    .use(ordersRoutes)
    .use(promotionsRoutes)
    .use(contentRoutes)
    .use(settingsRoutes)
    .use(usersRoutes);
}

export type App = ReturnType<typeof createApp>;
