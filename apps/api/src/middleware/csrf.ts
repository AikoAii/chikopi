import { env } from "../config/env.js";
import { ForbiddenError } from "../shared/errors.js";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([new URL(env.APP_ORIGIN).origin]);
  for (const raw of env.CORS_ORIGINS.split(",")) {
    const trimmed = raw.trim();
    if (trimmed) {
      try {
        origins.add(new URL(trimmed).origin);
      } catch {
        // Ignore invalid origin entries
      }
    }
  }
  return origins;
}

export function verifyCsrfOrigin(request: Request): void {
  if (!MUTATING_METHODS.has(request.method.toUpperCase())) {
    return;
  }

  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader || !cookieHeader.includes("chikopi_session=")) {
    return;
  }

  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");
  const candidate = originHeader ?? refererHeader;

  if (!candidate) {
    throw new ForbiddenError("Origin header diperlukan untuk permintaan ini");
  }

  let requestOrigin: string;
  try {
    requestOrigin = new URL(candidate).origin;
  } catch {
    throw new ForbiddenError("Origin tidak valid");
  }

  const allowed = getAllowedOrigins();
  if (!allowed.has(requestOrigin)) {
    throw new ForbiddenError("Origin tidak diizinkan");
  }
}
