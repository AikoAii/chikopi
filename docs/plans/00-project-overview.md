# 00 — Project Overview: ChiKopi Digital Platform

## 1. Ringkasan Eksekutif

`[FACT]` **ChiKopi** adalah platform digital untuk coffee café yang berfokus pada kopi dan minuman, didukung kategori makanan ringan (*pastry*, *snack*, dan *light bites*). Platform ini terdiri atas dua permukaan utama (**Public Website** sebagai prioritas utama dan **Admin Dashboard** untuk operasional internal) yang terintegrasi ke satu backend dan satu sumber data utama.

`[FACT]` Spesifikasi ini disusun dengan pendekatan **Specification-Driven Development (SDD)** menggunakan stack yang ditetapkan sebagai *hard constraint*: **Astro**, **TypeScript**, **Bun**, **Elysia**, **MySQL**, **Drizzle ORM**, **Docker**, **Docker Compose**, dan **Git/GitHub**.

---

## 2. Identitas & Ruang Lingkup Produk

| Atribut | Nilai / Deskripsi | Status Epistemik |
|---|---|---|
| Nama Proyek | ChiKopi | `[FACT]` |
| Tipe Bisnis | Coffee Café (kopi, minuman, pastry/snack/light bites) | `[FACT]` |
| Tipe Produk | Café Digital Platform (Public Website + Admin Dashboard) | `[FACT]` |
| Model Operasional Awal | Single-outlet, Bahasa Indonesia (`id-ID`), mata uang `IDR` | `[ASSUMPTION-01]`, `[ASSUMPTION-04]` |
| Model Pemesanan MVP | Pre-Order / Pickup Inquiry terstruktur (+ konfirmasi WhatsApp), tanpa payment gateway & tanpa POS penuh | `[ASSUMPTION-02]` |
| Arsitektur Sistem | Bun Monorepo + Modular Monolith (Astro SSR + Elysia REST API + MySQL/Drizzle) | `[DECISION-01]`, `[DECISION-02]`, `[DECISION-03]` |

### Dua Permukaan Utama
1. **Public Website (`/` — Prioritas Utama):**
   - `[FACT]` Etalase digital mobile-first, cepat, SEO-friendly, dan nyaman dioperasikan satu tangan untuk mengenal ChiKopi, menjelajahi menu & kategori, melihat detail produk, promo/unggulan, cerita brand, galeri, jam operasional, kontak, lokasi, dan informasi pemesanan.
2. **Admin Dashboard (`/admin/*` — Internal Operations):**
   - `[FACT]` Panel pengelolaan konten dan operasional digital café tanpa menyentuh source code, dengan fokus pada alur kerja harian yang jelas, efisien, dan aman.

---

## 3. Prinsip Produk & Rekayasa

1. **User-Centered & Mobile-First:** `[FACT]` Mayoritas pelanggan mengakses website café dari ponsel sambil bergerak; seluruh antarmuka publik dirancang mulai dari viewport sempit (`360px`–`430px`) dengan ergonomi satu tangan (*thumb-zone*).
2. **SEO-First & Performance-Oriented:** `[FACT]` HTML semantik dirender di server (SSR/Hybrid), metadata dan JSON-LD terstruktur lengkap, serta minimalisasi *client-side JavaScript*.
3. **Business-Driven Scope (Anti-Bloat):** `[FACT]` Menghindari fitur tanpa kebutuhan nyata di tahap awal (seperti *payroll*, *accounting*, *inventory ERP*, atau *full POS*).
4. **Security by Design & Maintainability:** `[FACT]` Pemisahan tegas antar-layer (Presentation, API Routing, Business Service, Repository/DB), *type safety* ujung ke ujung via TypeScript & Zod, dan kontrol akses berbasis sesi & peran (RBAC).
5. **Epistemic Rigor:** Tidak ada fakta bisnis yang dikarang; setiap detail yang belum dikonfirmasi pemilik usaha ditandai eksplisit sebagai `[ASSUMPTION]` atau `[OPEN QUESTION]`.

---

## 4. Registri Epistemik Terpusat

Seluruh dokumen dalam `docs/plans/` dan `docs/issues/` merujuk ID standar di bawah ini untuk menjaga konsistensi lintas dokumen.

### 4.1 Daftar Asumsi Kerja (`[ASSUMPTION]`)

| ID | Asumsi | Alasan & Dampak Desain |
|---|---|---|
| `[ASSUMPTION-01]` | Lokasi operasi di Indonesia dengan bahasa utama antarmuka Bahasa Indonesia (`id-ID`), zona waktu `Asia/Jakarta` (WIB), dan mata uang `IDR` (integer tanpa desimal). | Menentukan format harga (`Rp 28.000`), validasi nomor telepon (`+62`/lokal), tanggal operasional, dan copywriting default. |
| `[ASSUMPTION-02]` | Pemesanan MVP berupa **Pre-Order / Pickup Inquiry** tanpa integrasi *payment gateway* maupun *full POS*. Pelanggan mengirim rincian pesanan ke sistem (tersimpan di MySQL & terlihat di Admin) dan dapat melanjutkan konfirmasi lewat WhatsApp café; pembayaran dilakukan saat ambil atau transfer/QRIS statis sesuai kesepakatan dengan staf. | Menghindari kompleksitas rekonsiliasi pembayaran & kepatuhan PCI/payment webhook pada MVP, namun tetap menyediakan struktur tabel `orders` & `order_items` yang rapi. |
| `[ASSUMPTION-03]` | Produk dapat memiliki varian harga sederhana yang umum pada menu café (misal *Hot / Iced* atau *Regular / Large*) serta catatan pelanggan per item (misal *less sugar*). | Menggunakan tabel `product_variants` opsional per produk sehingga harga tiap varian akurat dan tervalidasi di server tanpa sistem SKU/modifier bersarang yang rumit. |
| `[ASSUMPTION-04]` | MVP beroperasi untuk **1 lokasi café fisik (single-outlet)**. | `business_settings` menyimpan satu profil alamat, koordinat/link peta, dan jam operasional 7 hari. Dukungan multi-outlet disiapkan sebagai evolusi Phase 2/Future. |
| `[ASSUMPTION-05]` | Skala traffic awal berada pada kisaran café lokal/regional (100–5.000 kunjungan/hari, 1–5 staf admin bersamaan) pada satu VPS Linux via Docker Compose. | Membenarkan arsitektur *modular monolith* dan mencegah *premature microservices* atau klaster terdistribusi yang mahal. |
| `[ASSUMPTION-06]` | Pelanggan publik **tidak wajib membuat akun atau login** untuk melihat menu maupun mengajukan pre-order. | Mengurangi friksi di perangkat mobile; identifikasi pesanan menggunakan kode pesanan unik + nama + nomor WhatsApp. Akun pelanggan & loyalti ditunda ke Phase 2+. |
| `[ASSUMPTION-07]` | Data bisnis aktual (alamat, jam buka, daftar menu, harga, foto asli café/produk) akan diserahkan pemilik usaha sebelum rilis produksi. | Selama pengembangan digunakan *seed data* realistis yang diberi label jelas sebagai *sample/placeholder* agar tidak terbawa ke produksi secara tidak sengaja. |
| `[ASSUMPTION-08]` | Media gambar yang diunggah admin disimpan di volume persisten lokal backend (`/app/uploads`) setelah disanitasi dan dikonversi ke WebP, melalui abstraksi `StorageService`. | Sederhana untuk Docker Compose di 1 VPS tanpa ketergantungan object storage eksternal, namun tetap siap dimigrasi ke S3/R2 di kemudian hari. |

### 4.2 Keputusan Arsitektur & Produk Kunci (`[DECISION]`)

| ID | Keputusan | Ringkasan | Referensi Detail |
|---|---|---|---|
| `[DECISION-01]` | Bun Workspaces Monorepo (`apps/web`, `apps/api`, `packages/shared`) | Berbagi tipe DTO, skema validasi Zod, konstanta domain, dan konfigurasi TS tanpa sinkronisasi repo terpisah. | [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md) |
| `[DECISION-02]` | Satu aplikasi Astro (`apps/web`) untuk Public Website (`/`) & Admin Dashboard (`/admin/*`) | Berbagi design system & origin cookie `HttpOnly` yang sama, sementara layout, middleware, dan client JS terisolasi penuh. | [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md) |
| `[DECISION-03]` | Astro Hybrid/SSR (`output: 'server'`) dengan `@astrojs/node` dijalankan di Bun (dan opsi adapter evaluasi) + `prerender = true` selektif untuk halaman statis | Perubahan menu/harga/stok oleh admin langsung tampil tanpa rebuild, SEO HTML utuh di server, dan `/admin/*` terjaga oleh middleware server. | [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md) |
| `[DECISION-04]` | Elysia Modular Monolith (Routes → Services → Repositories → Drizzle/MySQL) | Batas tanggung jawab tegas, mudah diuji unit/integrasi, bebas overhead jaringan antar-layanan. | [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md) |
| `[DECISION-05]` | Autentikasi Admin berbasis Opaque Session di MySQL (`admin_sessions`) + `HttpOnly; SameSite=Lax; Secure` Cookie + `Bun.password` (Argon2id) | Pencabutan sesi seketika (*instant revocation*) saat logout, perubahan peran, atau penonaktifan akun. | [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md) |
| `[DECISION-06]` | Editor & Desain Editorial Hangat (*Warm Roasted Editorial*), Anti-AI-Slop | Menghindari gradasi neon/ungu generik, *glassmorphism* dekoratif, dan grid kartu seragam tanpa hierarki. | [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md) |

### 4.3 Pertanyaan Terbuka untuk Pemilik Bisnis (`[OPEN QUESTION]`)

| ID | Pertanyaan | Dampak jika Belum Terjawab |
|---|---|---|
| `[OPEN QUESTION-01]` | Apa nama legal, alamat fisik lengkap, koordinat Google Maps, nomor WhatsApp resmi, email bisnis, tautan media sosial, dan jam operasional aktual ChiKopi? | Data kontak, JSON-LD `CafeOrCoffeeShop`, dan tombol navigasi/WhatsApp memakai placeholder hingga diisi melalui Admin Settings. |
| `[OPEN QUESTION-02]` | Bagaimana daftar menu aktual, kategori final, harga IDR, opsi varian (*Hot/Iced*, ukuran), dan informasi alergen (susu, kacang, gluten)? | Menentukan *seed data* produksi dan apakah kolom alergen/tag diet wajib diisi di seluruh produk. |
| `[OPEN QUESTION-03]` | Apakah saat peluncuran pelanggan langsung bisa mengirim *pre-order/inquiry* lewat form website, atau hanya melihat menu + tombol WhatsApp langsung? | Jika hanya WhatsApp langsung, modul checkout/keranjang dapat dinonaktifkan lewat feature flag di `business_settings` tanpa menghapus skema. |
| `[OPEN QUESTION-04]` | Bagaimana mekanisme pembayaran & konfirmasi pre-order yang diinginkan (bayar di kasir saat ambil, transfer manual, atau QRIS statis/dinamis)? | Mempengaruhi teks instruksi di halaman konfirmasi pesanan dan status alur order admin. |
| `[OPEN QUESTION-05]` | Apakah sudah tersedia logo resmi (SVG/PNG), panduan warna/font eksisting, serta foto asli produk dan interior café? | Menentukan aset visual final pada fase M2/M3 sebelum launch. |
| `[OPEN QUESTION-06]` | Apakah website MVP cukup Bahasa Indonesia (`id-ID`) atau perlu bilingual (`id-ID` + `en-US`)? | Penambahan `en-US` di MVP akan memengaruhi skema DB terjemahan dan routing `/en/*`; disarankan Phase 2 jika tidak mendesak. |
| `[OPEN QUESTION-07]` | Berapa lama kebijakan retensi data pribadi pelanggan (nama & nomor WhatsApp pada `orders`) sesuai kepatuhan UU PDP Indonesia? | Menentukan jadwal anonimisasi/pembersihan data pelanggan pada pesanan lama. |
| `[OPEN QUESTION-08]` | Apa domain resmi, target hosting/VPS, serta target lokasi *off-site backup* database dan upload? | Dibutuhkan sebelum konfigurasi TLS/Caddy dan cron backup produksi pada fase M8. |

---

## 5. Peta Dokumen Perencanaan (`docs/plans/`)

| Dokumen | Fokus Utama | Fase |
|---|---|---|
| [00-project-overview.md](file:///home/chikochi/Projects/chikopi/docs/plans/00-project-overview.md) | Identitas, prinsip, registri epistemik, dan peta dokumen | Lintas Fase |
| [01-product-requirements.md](file:///home/chikochi/Projects/chikopi/docs/plans/01-product-requirements.md) | Product discovery, persona, kebutuhan fungsional (MVP/P2/Future), NFR | Phase 01 |
| [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md) | Karakter brand, voice, arah visual, aturan Anti-AI-Slop | Phase 02 |
| [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md) | Sitemap, navigasi satu tangan, spesifikasi lengkap halaman publik | Phase 03 |
| [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md) | 8 modul operasional admin, RBAC matrix, klasifikasi MVP vs Phase 2 | Phase 04 |
| [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md) | Alur end-to-end pelanggan & admin, edge cases, diagram Mermaid | Phase 05 |
| [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md) | Design tokens, grid, komponen inti, states, standar aksesibilitas | Phase 03 |
| [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md) | Monorepo, Astro rendering, layering Elysia, library & trade-off | Phase 06 |
| [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md) | Skema MySQL + Drizzle ORM, ERD Mermaid, migrasi & seeding | Phase 07 |
| [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md) | Kontrak REST API Elysia (Public vs Admin), envelope, validasi | Phase 08 |
| [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md) | Threat model, auth sesi, Argon2id, RBAC, upload security, audit | Phase 09 |
| [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md) | SEO lokal/JSON-LD, Core Web Vitals, WCAG AA, metrik verifikasi | Phase 10 |
| [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md) | Piramida pengujian, tooling, checklist keamanan/UX, Definition of Done | Phase 11 |
| [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md) | Multi-stage Docker, Compose dev/prod, CI, backup, healthcheck | Phase 12 |
| [14-implementation-roadmap.md](file:///home/chikochi/Projects/chikopi/docs/plans/14-implementation-roadmap.md) | Milestone M0–M8, dependensi, panduan model AI, risiko, roadmap lanjut | Phase 12 |
