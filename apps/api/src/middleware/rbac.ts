import type { AdminRole } from "@chikopi/shared";
import { ForbiddenError } from "../shared/errors.js";

export function requireRole(role: AdminRole, allowedRoles: readonly AdminRole[]): void {
  if (!allowedRoles.includes(role)) {
    throw new ForbiddenError("Anda tidak memiliki izin untuk mengakses fitur ini");
  }
}
