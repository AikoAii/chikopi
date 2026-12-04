import { type AuthenticatedAdmin, authService } from "../modules/auth/auth.service.js";
import { UnauthorizedError } from "../shared/errors.js";

export const SESSION_COOKIE_NAME = "chikopi_session";

export function extractSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === SESSION_COOKIE_NAME) {
      const value = rest.join("=").trim();
      return value || null;
    }
  }
  return null;
}

export async function requireAdminAuth(request: Request): Promise<AuthenticatedAdmin> {
  const token = extractSessionCookie(request.headers.get("cookie"));
  if (!token) {
    throw new UnauthorizedError();
  }
  const admin = await authService.resolveSession(token);
  if (!admin) {
    throw new UnauthorizedError("Sesi tidak valid atau telah berakhir");
  }
  return admin;
}
