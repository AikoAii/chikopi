import type { APIRoute } from "astro";
import { apiFetch } from "../lib/api-client.js";
import { type PublicProductSummary, fetchBootstrapSafe } from "../lib/public-api.js";

export const GET: APIRoute = async ({ url }) => {
  const origin = url.origin;
  const [bootstrap, products] = await Promise.all([
    fetchBootstrapSafe(),
    apiFetch<PublicProductSummary[]>("/api/v1/public/products?limit=100").catch(
      () => [] as PublicProductSummary[],
    ),
  ]);

  const staticRoutes: Array<{ path: string; key: string }> = [
    { path: "/", key: "home" },
    { path: "/menu", key: "menu" },
    { path: "/promo", key: "promo" },
    { path: "/tentang", key: "about" },
    { path: "/galeri", key: "gallery" },
    { path: "/kontak", key: "contact" },
    { path: "/kebijakan-privasi", key: "privacy" },
  ];

  const urls: string[] = [];
  for (const r of staticRoutes) {
    if (bootstrap.seo[r.key]?.noIndex) continue;
    urls.push(`<url><loc>${origin}${r.path}</loc></url>`);
  }

  for (const p of products) {
    urls.push(`<url><loc>${origin}/menu/${encodeURIComponent(p.slug)}</loc></url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300",
    },
  });
};
