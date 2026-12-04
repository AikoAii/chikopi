import { Elysia } from "elysia";
import { checkDatabaseReady } from "../../config/database.js";
import { ok } from "../../shared/response.js";

const startedAt = Date.now();

export const healthRoutes = new Elysia({ prefix: "/api/v1" })
  .get("/health", () => {
    const uptimeSeconds = Math.floor((Date.now() - startedAt) / 1000);
    return ok({
      status: "ok",
      uptimeSeconds,
    });
  })
  .get("/ready", async ({ set }) => {
    const dbReady = await checkDatabaseReady();
    if (!dbReady) {
      set.status = 503;
      return {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "Database tidak terjangkau",
        },
      };
    }

    return ok({
      status: "ready",
      database: "connected",
    });
  });
