# 07 — System Architecture (Phase 06)

## 1. Evaluasi Keputusan Arsitektur Inti

### 1.1 Struktur Monorepo (`[DECISION-01]`)
**Keputusan:** Menggunakan **Bun Workspaces Monorepo** dengan struktur berikut:

```text
chikopi/
├── apps/
│   ├── web/                  # Astro SSR (Public Website + Admin Dashboard)
│   └── api/                  # Elysia REST API (Modular Monolith + Drizzle ORM)
├── packages/
│   └── shared/               # Shared TS DTO types, Zod schemas, constants, formatters
├── docs/
│   ├── plans/                # Dokumen spesifikasi SDD
│   └── issues/               # GitHub issues siap eksekusi
├── docker/                   # Dockerfiles & config reverse proxy (Caddy/Nginx)
├── compose.dev.yml
├── compose.prod.yml
├── biome.json
├── tsconfig.base.json
└── package.json              # Bun workspaces root
```

- **Alasan:** Kontrak tipe data, enum status (`ORDER_STATUS`, `ADMIN_ROLES`), skema validasi Zod, serta helper format IDR/WIB dibagikan langsung antara `apps/web` dan `apps/api` lewat `@chikopi/shared` tanpa proses publish package terpisah atau risiko *schema drift*.
- **Alternatif yang Dipertimbangkan:** Multi-repo terpisah (`chikopi-web` dan `chikopi-api`). Ditolak karena menambah friksi sinkronisasi kontrak API dan memperlambat review PR lintas frontend-backend untuk tim kecil.

### 1.2 Public Website & Admin Dashboard: Satu Aplikasi Astro vs Terpisah (`[DECISION-02]`)
| Kriteria | Satu Aplikasi Astro (`apps/web`) — **DIPILIH** | Dua Aplikasi Terpisah (`apps/web` + `apps/admin`) |
|---|---|---|
| **Keamanan Cookie & Auth** | Same-origin (`chikopi.id` dan `chikopi.id/admin`): cookie `HttpOnly; SameSite=Lax` bekerja mulus tanpa konflik cross-origin/CORS kompleks. | Membutuhkan subdomain terpisah (`admin.chikopi.id`) atau konfigurasi `SameSite=None`/domain cookie lebih sensitif. |
| **Design System & Komponen** | Berbagi langsung `tokens.css`, komponen UI dasar, dan `@chikopi/shared`. | Harus memaketkan UI library internal tambahan (`packages/ui`) di MVP. |
| **Isolasi Bundle Client** | Astro memisahkan island per halaman secara alami; bundle admin hanya dimuat di `/admin/*`. | Terisolasi otomatis secara fisik di dua repo/app. |
| **Kompleksitas Docker & Deploy** | 2 container app (`web`, `api`) + `mysql` + `proxy`. | 3 container app (`web`, `admin`, `api`) + `mysql` + `proxy`. |

- **Rekomendasi Final:** Satu aplikasi Astro (`apps/web`) dengan isolasi ketat via `PublicLayout.astro` vs `AdminLayout.astro` serta `src/middleware.ts` yang menerapkan auth guard dan `X-Robots-Tag: noindex, nofollow` khusus untuk awalan `/admin`.

### 1.3 Rendering Strategy Astro (`[DECISION-03]`)
- **Keputusan:** **Hybrid / Server Output (`output: 'server'`)** menggunakan adapter resmi `@astrojs/node` (mode `standalone`) yang dieksekusi di atas runtime **Bun** (dengan catatan verifikasi kompatibilitas runtime saat M1; alternatif cadangan: menjalankan `apps/web` runtime Node LTS atau community adapter `@nurodev/astro-bun` bila diuji stabil).
- **Mengapa tidak Pure SSG?** Perubahan harga, toggle *Habis* oleh barista, dan promo terjadwal harus langsung terlihat pelanggan tanpa menunggu rebuild/redeploy container; sementara `/admin/*` wajib melewati pengecekan sesi di server sebelum HTML dirender.
- **Peta Rendering per Rute:**
  - `export const prerender = true`: `/kebijakan-privasi`, `/404` (konten statis murni).
  - **SSR Dinamis + HTTP Cache Pendek (`Cache-Control: public, s-maxage=60, stale-while-revalidate=300`):** `/`, `/menu`, `/menu/[slug]`, `/promo`, `/tentang`, `/galeri`, `/kontak`.
  - **SSR Dinamis Tanpa Cache (`Cache-Control: private, no-store`):** `/pesan` dan seluruh `/admin/*`.

---

## 2. Evaluasi Library Pendukung (Rationale, Alternatives, Trade-offs)

| Kategori | Pilihan | Alasan Pemilihan | Alternatif | Trade-off |
|---|---|---|---|---|
| **Styling** | **Tailwind CSS v4** + CSS Custom Properties | Utility-first ringan, zero unused CSS di prod, cepat memetakan token desain. | Vanilla CSS Modules / UnoCSS | Class HTML lebih panjang; dimitigasi dengan komponen Astro terstruktur. |
| **Interactive Islands** | **Preact** (`@astrojs/preact`) | Runtime sangat kecil (~3–4 KB gzip) hanya untuk pulau interaktif (keranjang `/pesan`, form/tabel `/admin/*`). | React (~45 KB+) / Svelte / Vanilla TS | Beberapa library ekosistem React butuh `preact/compat`; di ChiKopi komponen UI dibangun internal sehingga ringan. |
| **Schema Validation** | **Zod** (`zod`) | Type inference otomatis (`z.infer`), sangat matang di Astro & TypeScript, pesan error Bahasa Indonesia terpusat di `@chikopi/shared`. | TypeBox (`@sinclair/typebox`), Valibot | Sedikit lebih besar dari Valibot (~13 KB gzip), hanya dimuat di API dan halaman dengan form interaktif. |
| **Password Hashing** | **`Bun.password` (Argon2id)** | Bawaan runtime Bun, zero native build failure di Docker, standar keamanan OWASP terkuat. | `bcrypt`, `argon2` npm | Terikat pada runtime Bun (sesuai hard constraint proyek). |
| **Image Processing** | **`sharp`** | Sangat cepat untuk validasi dimensi, penghapusan metadata EXIF berbahaya, resize, dan konversi ke WebP. | `@cf-wasm/photon`, tanpa konversi | Menambah dependensi `libvips` di image Docker API, namun menghemat bandwidth pelanggan drastis & mencegah upload payload berbahaya. |
| **Icons** | **`@lucide/astro` / `lucide-preact`** | Tree-shakeable SVG bersih bergaya editorial, konsisten antara halaman statis & island. | Heroicons, Phosphor | Hanya ikon yang diimpor yang masuk bundle. |
| **Logging** | **`pino`** | Structured JSON logging cepat dengan built-in key redaction (`password`, `cookie`, `token`). | `console.log` JSON custom | 1 dependency ringan tambahan untuk keterbacaan log produksi. |
| **Lint & Format** | **Biome** + `astro check` | Pengganti ESLint + Prettier yang super cepat untuk TS/JSON/CSS, dipadu `astro check` untuk template `.astro`. | ESLint + Prettier | Dukungan penuh file `.astro` masih bergantung pada `astro check` untuk template HTML/directive. |
| **Testing** | **`bun:test`** + **Playwright** + `@axe-core/playwright` | `bun:test` bawaan runtime sangat cepat untuk unit & API `.handle()`; Playwright menguji mobile viewport & WCAG nyata. | Vitest, Cypress | Mock API lanjutan pada `bun:test` lebih sederhana dibanding Vitest, cukup untuk modular monolith yang memakai dependency injection ringan. |

---

## 3. Arsitektur Modular Monolith Backend (`apps/api`)

`[DECISION-04]` Backend Elysia disusun sebagai **Modular Monolith** dengan pemisahan layer tegas; *presentation/route layer* dilarang keras mengakses Drizzle DB secara langsung.

```text
apps/api/src/
├── index.ts                  # Entrypoint server, graceful shutdown
├── app.ts                    # Elysia app assembly, global plugins, error handler
├── config/
│   ├── env.ts                # Validasi env via Zod (fail-fast saat startup)
│   └── database.ts           # Pool koneksi MySQL2 + instance Drizzle ORM
├── db/
│   ├── schema/               # Definisi tabel Drizzle per domain
│   ├── migrations/           # SQL migrations yang di-generate Drizzle Kit
│   └── seed.ts               # Seed data sample terpisah dari prod data
├── middleware/
│   ├── request-id.ts         # Menyematkan X-Request-Id unik & pino child logger
│   ├── auth.ts               # Resolve sesi cookie -> ctx.adminUser (401 jika invalid)
│   ├── rbac.ts               # Guard requireRole(['owner', ...]) (403 jika ditolak)
│   └── rate-limit.ts         # Sliding-window in-memory / store untuk auth & order
├── shared/
│   ├── errors.ts             # AppError hierarchy (ValidationError, NotFoundError, ConflictError, dll.)
│   ├── response.ts           # Helper envelope standar { success, data, meta, error }
│   └── storage.ts            # Interface StorageService + implementasi LocalDiskStorage
└── modules/
    ├── health/               # GET /health, GET /ready
    ├── auth/                 # login, logout, me, profile password
    ├── catalog/              # categories, products, variants, images (public & admin)
    ├── orders/               # public preview/submit & admin order state machine
    ├── promotions/           # public active promos & admin CRUD
    ├── content/              # content_blocks & gallery_items
    ├── settings/             # business_settings & seo_metadata
    ├── uploads/              # sanitasi & konversi gambar (sharp -> StorageService)
    └── users/                # admin_users CRUD & activity_logs viewer
```

### Tanggung Jawab Tiap Layer dalam Modul
1. **Routes (`*.routes.ts`):** Menerima HTTP request, memvalidasi input (params/query/body) via Zod/Elysia schema, memanggil middleware auth/RBAC, meneruskan DTO bersih ke Service, lalu membungkus hasil dengan `response.ts`. **Zero business logic & zero SQL.**
2. **Services (`*.service.ts`):** Menjalankan aturan bisnis (validasi transisi status pesanan, kalkulasi subtotal server-side, pengecekan *owner* aktif terakhir, penulisan `activity_logs` dalam transaksi). Tidak mengenal objek HTTP (`Request`/`Response`).
3. **Repositories (`*.repository.ts`):** Enkapsulasi query Drizzle ORM terhadap MySQL, mapping row ke domain DTO, dan dukungan transaksi (`db.transaction`).

---

## 4. Diagram Arsitektur Sistem

```mermaid
flowchart LR
    User["Pengunjung Mobile / Desktop"] --> Proxy["Reverse Proxy (Caddy / Nginx :80/:443)"]
    Admin["Pemilik / Staf Café"] --> Proxy

    Proxy -- "/, /menu, /admin/*" --> Web["Astro SSR Server (apps/web :4321)"]
    Proxy -- "/api/v1/*, /uploads/*" --> Api["Elysia API Server (apps/api :3000)"]

    Web -- "Internal HTTP (API_INTERNAL_URL) + Forward Cookie" --> Api
    Api -- "Drizzle ORM (mysql2 pool)" --> DB[("MySQL 8.x :3306")]
    Api -- "Read/Write WebP via StorageService" --> Vol[("Docker Volume /app/uploads")]
```

### Alur Komunikasi Astro ↔ Elysia
1. **SSR Data Fetching (Public & Admin):** Server Astro memanggil Elysia melalui jaringan internal Docker (`API_INTERNAL_URL=http://api:3000`) menggunakan fetch wrapper terpusat (`apps/web/src/lib/api-client.ts`) dengan timeout ketat (mis. `5000ms`). Untuk `/admin/*`, server Astro meneruskan header `Cookie` dari browser ke `GET /api/v1/admin/auth/me` guna memverifikasi sesi sebelum merender halaman.
2. **Client-Side Mutations (Keranjang `/pesan` & Aksi Admin):** Browser mengirim request melalui origin yang sama (`https://chikopi.id/api/v1/...`), yang diteruskan reverse proxy langsung ke `apps/api`. Ini memastikan `HttpOnly` cookie otomatis terkirim tanpa konfigurasi CORS lintas domain di produksi.

---

## 5. Kontrak Standar, Error Handling, Storage, & Caching

### 5.1 Standard Response Envelope & Error Format
- **Sukses:**
  ```json
  {
    "success": true,
    "data": {},
    "meta": { "page": 1, "limit": 20, "total": 45, "totalPages": 3 }
  }
  ```
- **Error:**
  ```json
  {
    "success": false,
    "error": {
      "code": "ITEM_UNAVAILABLE",
      "message": "Beberapa item di keranjang sedang habis.",
      "details": [{ "field": "items[0]", "message": "Es Kopi Susu Gula Aren sedang habis" }],
      "requestId": "req_01J..."
    }
  }
  ```
- Error tak terduga (`500`) **tidak pernah** membocorkan stack trace atau query SQL ke client; rincian penuh hanya dicatat oleh `pino` bersama `requestId`.

### 5.2 Environment Configuration (`config/env.ts`)
- Baik `apps/api` maupun `apps/web` memvalidasi seluruh variabel lingkungan saat boot dengan skema Zod. Aplikasi gagal start (*fail-fast*) dengan pesan jelas jika variabel krusial seperti `DATABASE_URL` atau `SESSION_SECRET` hilang/terlalu pendek.

### 5.3 Upload & Image Storage Strategy (`[ASSUMPTION-08]`)
- Admin mengunggah file ke `POST /api/v1/admin/uploads`.
- Pipeline: cek ukuran (maks 5 MB) → cek *magic bytes* (`image/jpeg`, `image/png`, `image/webp`) → proses ulang dengan `sharp` (strip EXIF/metadata, auto-rotate orientasi, resize max sisi terpanjang `1600px`, encode ke `.webp` kualitas `82`) → simpan dengan nama acak `UUIDv7/crypto.randomUUID()` ke `/app/uploads/<folder>/<uuid>.webp` via `StorageService`.
- File disajikan melalui reverse proxy (`/uploads/*`) dengan header `Cache-Control: public, max-age=31536000, immutable` (karena nama file berbasis UUID bersifat *immutable*) serta `X-Content-Type-Options: nosniff`.

### 5.4 Caching Strategy (Sederhana & Aman)
- **MVP tidak membutuhkan Redis** (`[ASSUMPTION-05]`). Beban baca MySQL untuk katalog café (< 200 menu) sangat ringan.
- **Lapisan Cache MVP:**
  1. Reverse proxy / HTTP cache header pada endpoint/halaman publik (`s-maxage=60, stale-while-revalidate=300`) untuk menyerap lonjakan kunjungan tanpa query DB berulang.
  2. Cache aset gambar & font statis (`max-age=31536000, immutable`).
  3. Di sisi API, query menu publik menggunakan indeks tepat dan *projection* kolom minimal; apabila kelak diperlukan cache in-memory atau Redis, cukup ditambahkan di layer Service tanpa mengubah kontrak API.
