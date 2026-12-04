# 11 — SEO, Performance & Accessibility (Phase 10)

## 1. Strategi SEO (Public Website)

### 1.1 Fondasi Teknis & Semantic HTML
- Seluruh halaman publik dirender di server (**Astro SSR / Prerender**) sehingga mesin pencari menerima HTML konten lengkap pada respons pertama (tidak bergantung pada client-side hydration).
- Struktur semantik konsisten di setiap halaman: satu `<h1>` per halaman, hierarki heading berurutan (`h1` → `h2` → `h3`), serta landmark `<header>`, `<nav>`, `<main>`, dan `<footer>`.
- **Metadata Dinamis per Halaman:** Mengambil `meta_title`, `meta_description`, `og_image_url`, `canonical_url`, dan `no_index` dari `seo_metadata` (atau dari field produk untuk `/menu/[slug]`), dengan fallback aman jika belum diisi admin.

### 1.2 Dynamic `sitemap.xml` & `robots.txt`
- `GET /robots.txt`:
  - Mengizinkan crawling halaman publik (`Allow: /`).
  - Memblokir `/admin/`, `/api/`, dan parameter pencarian `/menu?q=*` (`Disallow: /admin/`, `Disallow: /api/`).
  - Menyertakan baris `Sitemap: https://<domain>/sitemap.xml`.
- `GET /sitemap.xml` (endpoint SSR dinamis di Astro):
  - Memasukkan halaman statis terindeks (`/`, `/menu`, `/promo`, `/tentang`, `/galeri`, `/kontak`, `/kebijakan-privasi`) + seluruh URL `/menu/[slug]` produk aktif (`is_active = true`, `deleted_at IS NULL`) beserta `lastmod` dari `updated_at` DB.
  - Mengecualikan halaman yang diset `no_index = true` di `seo_metadata` serta halaman `/pesan` dan `/admin/*`.

### 1.3 Structured Data (JSON-LD)
- **Beranda (`/`) & Kontak (`/kontak`):** `CafeOrCoffeeShop` (turunan `FoodEstablishment` / `LocalBusiness`) berisi `name`, `url`, `telephone`, `address`, `openingHoursSpecification` (dihasilkan dari `business_settings.operating_hours_json`), `servesCuisine: ["Coffee", "Pastry"]`, dan `hasMenu` (`https://<domain>/menu`).
- **Penting (Epistemic Integrity):** Atribut alamat, telepon, dan jam buka hanya dirender di JSON-LD apabila data aktual sudah diisi valid di `business_settings` (`[OPEN QUESTION-01]`) agar tidak mengirimkan data dummy ke Google Search.
- **Detail Produk (`/menu/[slug]`):** `MenuItem` + `Offer` (`priceCurrency: "IDR"`, `price`, `availability` dipetakan ke `InStock` / `OutOfStock` sesuai `is_available`) + `BreadcrumbList`.

### 1.4 Local SEO, Internal Linking, & Alt Text
- Menautkan kata kunci kategori alami dari Beranda → `/menu?kategori=...` dan dari Promo → `/menu/[slug]`.
- Setiap foto produk dan galeri mewajibkan `alt_text` deskriptif di level skema DB dan form admin (gambar tanpa `alt_text` tidak lolos validasi submit form).

---

## 2. Strategi Performance & Core Web Vitals

### 2.1 Target Terukur (Mobile 4G Profile)
| Metrik | Target Baik | Batas Gagal PR |
|---|---|---|
| **LCP (Largest Contentful Paint)** | ≤ 2.5 detik | > 3.0 detik |
| **INP (Interaction to Next Paint)** | ≤ 200 ms | > 250 ms |
| **CLS (Cumulative Layout Shift)** | ≤ 0.1 | > 0.1 |
| **Client JS Budget (Halaman Publik Statis/Katalog)** | ≤ 25 KB gzip (maksimal pulau kecil cart bar) | > 50 KB gzip |
| **TTFB Halaman Publik SSR** | ≤ 300 ms (proxy cache hit) / ≤ 600 ms (cache miss) | > 800 ms |

### 2.2 Taktik Optimasi
1. **Optimasi Gambar:**
   - Upload admin otomatis dikonversi `sharp` ke WebP (`max 1600px`), lalu pada markup HTML memakai `width`, `height`, dan `aspect-ratio` eksplisit untuk **CLS = 0**.
   - Gambar *above-the-fold* (Hero Beranda, foto utama Detail Produk) memakai `loading="eager"` dan `fetchpriority="high"`; gambar di bawah lipatan (menu list bawah, galeri) memakai `loading="lazy"` dan `decoding="async"`.
2. **Minimalisasi JavaScript:**
   - Halaman `/`, `/tentang`, `/promo`, dan `/kontak` berjalan hampir 100% sebagai HTML + CSS murni (hanya skrip sangat kecil untuk drawer navigasi mobile & pembaca state cart badge).
   - Pulau interaktif Preact hanya dimuat dengan directive `client:idle` atau `client:visible` pada halaman yang membutuhkannya (`/pesan`, `/galeri` lightbox, `/admin/*`).
3. **Self-Hosted Fonts & Caching:**
   - Font `Fraunces` dan `Plus Jakarta Sans` di-host lokal (`/fonts/*.woff2`) dengan `font-display: swap` dan `<link rel="preload">` khusus untuk font body/display utama agar bebas network round-trip ke server font eksternal.
   - Header `Cache-Control` berjenjang sesuai spesifikasi [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md).

---

## 3. Strategi Accessibility (WCAG 2.1 Level AA)

1. **Kontras Warna:** Seluruh pasangan warna di `tokens.css` ([06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)) memenuhi minimal 4.5:1 untuk teks normal dan 3:1 untuk teks besar/kontrol UI.
2. **Keyboard Navigation & Focus Management:**
   - *Skip-to-content link* di setiap halaman.
   - Seluruh drawer, modal, dan lightbox galeri mendukung navigasi `Tab`/`Shift+Tab`, penutupan via `Esc`, *focus trapping* saat terbuka, serta pengembalian fokus ke elemen pemicu saat ditutup.
3. **Touch Targets (Mobile Ergonomics):**
   - Seluruh tombol, tautan navigasi mobile, radio pill varian, dan tombol `+` keranjang memiliki area sentuh minimal `44×44px` dengan jarak antar-target minimal `8px`.
4. **Form & Live Regions:**
   - Semua input punya `<label>` eksplisit; error ditautkan lewat `aria-describedby` dan `aria-invalid="true"`.
   - Penambahan item ke keranjang dan notifikasi toast memakai `aria-live="polite"`.
5. **Reduced Motion:**
   - `@media (prefers-reduced-motion: reduce)` menonaktifkan transisi geser/animasi agar aman bagi pengguna dengan sensitivitas vestibular.

---

## 4. Matriks Verifikasi & Pengujian

| Aspek | Alat / Metode Verifikasi | Kapan Dijalankan |
|---|---|---|
| **SEO On-Page & JSON-LD** | Playwright check tag `<title>`, `<meta description>`, `canonical`, `robots.txt`, `sitemap.xml`, + Google Rich Results validator manual saat staging | Setiap PR fitur publik & sebelum M8 |
| **Performance & CWV** | Lighthouse CI (preset Mobile) terhadap build Docker lokal/staging (target skor Performance ≥ 90, SEO ≥ 95) | M7 & setiap perubahan layout/asset besar |
| **Accessibility** | `@axe-core/playwright` otomatis di seluruh rute publik & `/admin/login` (0 pelanggaran `critical`/`serious`) + audit manual keyboard-only navigation | Setiap PR UI & M7 |
