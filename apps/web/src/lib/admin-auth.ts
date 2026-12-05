export function sanitizeAdminNextPath(raw: string | null | undefined): string {
  if (!raw) return "/admin";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/admin") || trimmed.startsWith("//")) {
    return "/admin";
  }
  return trimmed;
}
