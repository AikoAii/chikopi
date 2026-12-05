import { defineMiddleware } from "astro:middleware";
import type { AdminRole } from "@chikopi/shared";
import { apiFetch } from "./lib/api-client.js";
import { resolveCacheControl } from "./lib/cache.js";

interface MeResponse {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  lastLoginAt: string | null;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search, searchParams } = context.url;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const cookie = context.request.headers.get("cookie");
    if (!cookie || !cookie.includes("chikopi_session=")) {
      const nextParam = encodeURIComponent(`${pathname}${search}`);
      return context.redirect(`/admin/login?next=${nextParam}`);
    }

    try {
      const user = await apiFetch<MeResponse>("/api/v1/admin/auth/me", { cookie });
      context.locals.adminUser = user;
    } catch {
      const nextParam = encodeURIComponent(`${pathname}${search}`);
      return context.redirect(`/admin/login?next=${nextParam}`);
    }
  }

  const response = await next();

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (pathname.startsWith("/admin")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  const cacheControl = resolveCacheControl(pathname, response.status, searchParams.has("q"));
  if (cacheControl && !response.headers.has("Cache-Control")) {
    response.headers.set("Cache-Control", cacheControl);
  }

  return response;
});
