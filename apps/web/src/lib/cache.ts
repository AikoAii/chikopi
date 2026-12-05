export function resolveCacheControl(
  pathname: string,
  status: number,
  hasSearchQuery: boolean,
): string | null {
  if (status >= 400 || pathname.startsWith("/admin") || pathname === "/pesan") {
    return "private, no-store";
  }
  if (hasSearchQuery) {
    return "private, no-store";
  }
  if (
    pathname === "/" ||
    pathname.startsWith("/menu") ||
    pathname === "/promo" ||
    pathname === "/tentang" ||
    pathname === "/galeri" ||
    pathname === "/kontak"
  ) {
    return "public, s-maxage=60, stale-while-revalidate=300";
  }
  return null;
}
