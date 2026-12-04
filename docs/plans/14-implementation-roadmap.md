# 14 — Implementation Roadmap & Execution Plan (Phase 12)

## 1. Peta Milestone (`M0` – `M8`) & Dependensi

Proyek dieksekusi bertahap mengikuti *Specification-Driven Development*. Setelah `M1` selesai, pengerjaan **M2 (Design System)** dan **M4 (Backend & Database)** dapat berjalan paralel sebelum bertemu di integrasi **M3**, **M5**, dan **M6**.

```mermaid
flowchart LR
    M0["M0: Planning & Spec"] --> M1["M1: Scaffolding"]
    M1 --> M2["M2: Design System"]
    M1 --> M4["M4: Backend & Database"]
    M2 --> M3["M3: Public Website"]
    M4 --> M3
    M2 --> M5["M5: Admin Dashboard"]
    M4 --> M5
    M3 --> M6["M6: Integration"]
    M5 --> M6
    M6 --> M7["M7: Quality Assurance"]
    M7 --> M8["M8: Deployment"]
```

---

## 2. Daftar Issue per Milestone (`docs/issues/`)

| Milestone | ID Issue | Judul Ringkas | Dependensi |
|---|---|---|---|
| **M0 — Planning & Specification** | `001` | Validasi spesifikasi SDD & pengumpulan data bisnis (`[OPEN QUESTION-01..08]`) | — |
| **M1 — Project Scaffolding** | `002` | Inisialisasi Bun workspaces monorepo, TS base, Biome, & `@chikopi/shared` | `001` |
| | `003` | Inisialisasi `apps/api` Elysia, Zod env, Pino logger, & health/ready endpoints | `002` |
| | `004` | Inisialisasi `apps/web` Astro SSR, Tailwind CSS v4, & base middleware | `002` |
| | `005` | Setup Docker Compose development (`compose.dev.yml`) dengan MySQL 8.4 | `003`, `004` |
| **M2 — Design System** | `006` | Implementasi design tokens (`tokens.css`), font self-hosted, & gaya editorial | `004` |
| | `007` | Bangun komponen UI inti (Button, Input, Badge, MenuRow, Drawer, Table, Toast) | `006` |
| | `008` | Bangun `PublicLayout` (one-handed mobile nav) & `AdminLayout` | `007` |
| **M4 — Backend & Database** | `009` | Implementasi Drizzle ORM MySQL schema & migrasi SQL awal | `003`, `005` |
| | `010` | Implementasi idempotent seeding (essential bootstrap & optional demo data) | `009` |
| | `011` | Implementasi Admin Auth (Argon2id, opaque sessions), RBAC, CSRF, & rate limit | `009`, `010` |
| | `012` | Implementasi pipeline Upload Gambar aman (magic bytes, `sharp` WebP, `StorageService`) | `011` |
| | `013` | Implementasi Catalog API (public & admin CRUD categories, products, variants, images) | `011`, `012` |
| | `014` | Implementasi Pre-Order API (`orders/preview`, submit server pricing, admin state machine) | `013` |
| | `015` | Implementasi Promotions, Content Blocks, Gallery, Business Settings, & SEO APIs | `011`, `012` |
| | `016` | Implementasi Admin Users management & Activity Audit Logs API | `011` |
| **M3 — Public Website** | `017` | Bangun Public Homepage (`/`) terintegrasi SSR API & seksi editorial | `008`, `013`, `015` |
| | `018` | Bangun Katalog Menu (`/menu`) & Detail Produk (`/menu/[slug]`) dengan varian & filter | `008`, `013` |
| | `019` | Bangun halaman Promo (`/promo`), Tentang (`/tentang`), Galeri (`/galeri`), Privasi, & 404 | `008`, `015` |
| | `020` | Bangun Kontak/Lokasi/Jam Buka (`/kontak`) & Local SEO (`sitemap.xml`, `robots.txt`, JSON-LD) | `008`, `013`, `015` |
| | `021` | Bangun Pre-Order Cart Drawer (`localStorage`) & alur checkout `/pesan` | `014`, `018` |
| **M5 — Admin Dashboard** | `022` | Bangun Admin Login (`/admin/login`), Dashboard Overview (`/admin`), & session guard | `008`, `011`, `014` |
| | `023` | Bangun UI Manajemen Menu & Kategori (CRUD, varian, upload foto, toggle cepat stok) | `013`, `022` |
| | `024` | Bangun UI Manajemen Order (tab status, detail, transisi status, tautan WhatsApp) | `014`, `022` |
| | `025` | Bangun UI Manajemen Promo, Content Blocks, & Galeri | `015`, `022` |
| | `026` | Bangun UI Business Settings, SEO Management, Users/RBAC, & Audit Log Viewer | `015`, `016`, `022` |
| **M6 — Integration** | `027` | Hardening integrasi SSR-API, error boundaries, HTTP cache headers, & feature flag pre-order | `017`–`026` |
| **M7 — Quality Assurance** | `028` | Suite automated unit & API/DB integration tests (`bun:test`) | `014`, `016`, `027` |
| | `029` | Suite Playwright E2E, mobile responsiveness, CWV/Lighthouse, & axe-core accessibility | `027` |
| | `030` | Eksekusi audit keamanan (OWASP checklist, upload bypass test, dependency audit) | `027`, `028` |
| **M8 — Deployment** | `031` | Multi-stage Dockerfiles (`api` & `web`), `compose.prod.yml`, & config Caddy proxy | `027` |
| | `032` | GitHub Actions CI pipeline, skrip backup/restore DB & uploads, & runbook rilis | `028`, `029`, `030`, `031` |

---

## 3. Panduan Pemilihan Model AI per Jenis Tugas

Mengacu pada standar seleksi kapabilitas model di workspace:

| Profil Kapabilitas Model | Issue / Tugas yang Tepat | Alasan |
|---|---|---|
| **High-Reasoning / Architecture Profile** | `001`, `009`, `011`, `012`, `014`, `027`, `030`, serta *final independent code review* lintas modul kritis | Membutuhkan penalaran relasi data, state machine, race condition, keamanan sesi/upload, dan kepatuhan spesifikasi menyeluruh. |
| **Balanced Profile** | `002`–`005`, `008`, `010`, `013`, `015`, `016`, `017`–`026`, `028`, `029`, `031`, `032` | Implementasi CRUD terstruktur, halaman Astro SSR, pulau Preact, konfigurasi Docker/CI, dan review PR rutin. |
| **Economical Profile** | `006`, `007` (slicing komponen UI setelah token & spesifikasi fix), penulisan test unit repetitif, pembaruan dokumentasi minor | Pola berulang dengan aturan desain & skema yang sudah sangat eksplisit. |

---

## 4. Risiko Teknis Utama & Mitigasi

| Risiko | Dampak | Probabilitas | Mitigasi |
|---|---|---|---|
| Kompatibilitas native module (`sharp`) atau adapter Astro di container Bun Linux | Build Docker atau SSR gagal saat M1/M4 | Sedang | Gunakan base image `oven/bun:1-debian` (bukan Alpine musl) dan uji build Docker `sharp` + `@astrojs/node` sedini mungkin di `003`/`004`/`012`. |
| Keterlambatan aset foto & data menu/lokasi asli pemilik (`[OPEN QUESTION-01..05]`) | Launch tertunda atau placeholder bocor ke produksi | Tinggi | Pisahkan `SEED_DEMO_DATA=false` untuk produksi dan siapkan Admin Dashboard lebih awal agar pemilik bisa langsung menginput data tanpa developer. |
| Spam pada endpoint publik `POST /public/orders` | Data sampah memenuhi Admin Orders | Sedang | Rate limiting IP ketat, validasi format telepon `628...`, batas jumlah item, serta opsi mematikan `preorder_enabled` secara instan di Business Settings. |
| *AI-Slop drift* pada implementasi UI | Tampilan web terasa generik dan kehilangan karakter ChiKopi | Sedang | Cantumkan pemeriksaan Anti-AI-Slop Guardrails ([02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)) sebagai syarat wajib review PR di `M2`, `M3`, dan `M5`. |

---

## 5. Roadmap Pasca-MVP (Phase 2 & Future)

- **Phase 2 (Setelah 1–3 bulan operasional stabil):**
  - Halaman pelacakan status pre-order pelanggan (`/pesan/[orderCode]`).
  - Notifikasi real-time pesanan baru (Web Push / Email / WhatsApp Business API).
  - Ekspor laporan CSV & ringkasan menu terlaris mingguan.
  - Dukungan bilingual (`id-ID` / `en-US`) bila dikonfirmasi pemilik (`[OPEN QUESTION-06]`).
  - Two-Factor Authentication (TOTP) untuk role `owner`.
- **Future (Ekspansi Bisnis):**
  - Integrasi Payment Gateway (QRIS Dinamis / E-Wallet).
  - Dukungan Multi-Outlet (`[ASSUMPTION-04]`).
  - Program loyalti pelanggan opsional (`[ASSUMPTION-06]`).
