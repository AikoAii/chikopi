import { changePasswordSchema, loginSchema } from "@chikopi/shared";
import { Elysia } from "elysia";
import { env } from "../../config/env.js";
import { SESSION_COOKIE_NAME, requireAdminAuth } from "../../middleware/auth.js";
import { createRateLimiter, extractClientIp } from "../../middleware/rate-limit.js";
import { ValidationError } from "../../shared/errors.js";
import { ok } from "../../shared/response.js";
import { SESSION_TTL_MS, authService } from "./auth.service.js";

export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  keyPrefix: "admin-login",
});

export const authRoutes = new Elysia({ prefix: "/api/v1/admin/auth" })
  .post("/login", async ({ body, request, cookie }) => {
    const ip = extractClientIp(request.headers);
    loginRateLimiter.check(ip);

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data login tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }

    const result = await authService.login(
      parsed.data.email,
      parsed.data.password,
      ip,
      request.headers.get("user-agent"),
    );

    cookie[SESSION_COOKIE_NAME].set({
      value: result.rawToken,
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });

    return ok({ user: result.user });
  })
  .post("/logout", async ({ request, cookie }) => {
    const admin = await requireAdminAuth(request);
    const ip = extractClientIp(request.headers);
    await authService.logout(admin, ip);

    cookie[SESSION_COOKIE_NAME].set({
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });

    return ok({ loggedOut: true });
  })
  .get("/me", async ({ request }) => {
    const admin = await requireAdminAuth(request);
    return ok({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt,
    });
  })
  .patch("/password", async ({ body, request }) => {
    const admin = await requireAdminAuth(request);
    const ip = extractClientIp(request.headers);

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Data kata sandi tidak valid",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      );
    }

    await authService.changePassword(
      admin,
      parsed.data.currentPassword,
      parsed.data.newPassword,
      ip,
    );

    return ok({ updated: true });
  });
