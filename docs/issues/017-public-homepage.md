# 017 — Build Public Homepage (`/`) with SSR & Editorial Sections

## 1. Title
`[M3] Build Public Homepage (/) with SSR API Integration & Editorial Layout`

## 2. Milestone & Labels
- **Milestone:** `M3 — Public Website`
- **Labels:** `area:public-web`, `type:feature`, `priority:high`

## 3. Context
Beranda (`/`) adalah pintu utama ChiKopi yang harus menampilkan kesan editorial hangat, status buka/tutup hari ini, menu unggulan, promo aktif, cuplikan cerita, galeri, serta lokasi dengan performa mobile tinggi.

## 4. Objective
Mengimplementasikan halaman `apps/web/src/pages/index.astro` menggunakan data SSR dari `GET /api/v1/public/bootstrap` dan `GET /api/v1/public/home`.

## 5. Related Planning Documents
- [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- Implementasi berurutan: Announcement strip (jika aktif), Editorial Hero (1 CTA utama ke `/menu` + 1 sekunder ke `/kontak` + gambar hero `fetchpriority="high"`), Seksi Menu Unggulan (4–6 item), Seksi Promo Aktif (hilang anggun jika kosong), Cuplikan Tentang Kami, Cuplikan Galeri (4 foto), dan Ringkasan Lokasi/Jam Buka.
- Injeksi metadata SEO dinamis & JSON-LD `CafeOrCoffeeShop` + `WebSite`.
- Fallback ramah jika API sementara tidak merespons (tidak crash `500` mentah).

## 7. Out of Scope
- Halaman katalog `/menu` (`018`) dan alur keranjang `/pesan` (`021`).

## 8. Technical Constraints & Decisions
- Patuhi Anti-AI-Slop Guardrails: hero tidak memaksa `100vh` penuh di mobile agar seksi berikutnya mengintip, tanpa neon gradient/glassmorphism dekoratif.
- Zero JS framework berat di Beranda (hanya HTML/CSS + script kecil drawer/cart indicator).

## 9. Dependencies
- `008`, `013`, `015`

## 10. Acceptance Criteria
1. Seluruh konten Beranda ter-render dari Elysia API di server (HTML penuh pada view-source).
2. Jika tidak ada promo aktif, seksi promo tidak tampil sebagai kotak kosong.
3. Tidak ada CLS pada gambar hero & thumbnail berkat `width`/`height`/`aspect-ratio` eksplisit.
4. Lolos `@axe-core/playwright` dan viewport `360px` tanpa horizontal overflow.

## 11. Testing Requirements
- Playwright check render SSR, mobile viewport `360×800`, serta JSON-LD validasi struktur.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
