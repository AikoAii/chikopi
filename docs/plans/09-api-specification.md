# 09 — API Specification (Elysia) (Phase 08)

## 1. Konvensi Umum API

- **Base Path:** `/api/v1` (seluruh endpoint bisnis); endpoint healthcheck tersedia di `/api/v1/health` dan `/api/v1/ready` (atau alias root `/health` untuk Docker).
- **Content-Type:** `application/json; charset=utf-8` (kecuali `POST /api/v1/admin/uploads` menggunakan `multipart/form-data`).
- **Response Envelope Standar:**
  - Sukses item tunggal / list: `{ "success": true, "data": ..., "meta"?: PaginationMeta }`
  - Error: `{ "success": false, "error": { "code": string, "message": string, "details"?: ValidationIssue[], "requestId": string } }`
- **Pagination, Filtering & Sorting Standar:**
  - Query: `?page=1&limit=20` (`limit` default `20`, max `100`), `?search=...`, `?sortBy=createdAt&sortOrder=desc`.
  - `PaginationMeta`: `{ page, limit, total, totalPages }`.
- **Standard Error Codes:** `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `ITEM_UNAVAILABLE` (`409`), `UNPROCESSABLE_ENTITY` (`422`), `INVALID_STATUS_TRANSITION` (`422`), `RATE_LIMITED` (`429`), `INTERNAL_ERROR` (`500`).

---

## 2. Public Endpoints (`/api/v1/public/*` & Health)

Seluruh endpoint publik **tidak memerlukan autentikasi**, hanya membaca data aktif (`is_active = true`, `deleted_at IS NULL`), dan tidak pernah mengekspos kolom internal (`internal_notes`, `admin_users`, dll.).

| Method | Path | Deskripsi | Query / Body Utama | Status & Catatan |
|---|---|---|---|---|
| `GET` | `/api/v1/health` | Liveness check proses Elysia | — | `200` `{ status: "ok", uptimeSeconds }` |
| `GET` | `/api/v1/ready` | Readiness check koneksi MySQL (`SELECT 1`) | — | `200` atau `503` jika DB putus |
| `GET` | `/api/v1/public/bootstrap` | Data global situs (business settings, status buka/tutup WIB, announcement banner, SEO map) | — | `200`; dipakai SSR layout & footer |
| `GET` | `/api/v1/public/home` | Data teragregasi Beranda (hero block, about snippet, 4–6 featured products, active featured promos, 4 gallery items) | — | `200`; menghindari N+1 HTTP calls saat SSR `/` |
| `GET` | `/api/v1/public/categories` | Daftar kategori aktif terurut `sort_order` | — | `200` |
| `GET` | `/api/v1/public/products` | Katalog produk aktif + kategori + harga varian minimum | `?category=slug&q=string&featured=true&page=1&limit=50` | `200` dengan pagination |
| `GET` | `/api/v1/public/products/:slug` | Detail lengkap produk aktif, semua varian, gambar, & 3 produk terkait | Param `slug` | `200` atau `404` |
| `GET` | `/api/v1/public/promotions` | Daftar promo aktif yang sedang dalam rentang `[starts_at, ends_at]` | `?featured=true` | `200` |
| `GET` | `/api/v1/public/gallery` | Daftar foto galeri aktif | `?category=ambiance\|drinks\|pastry\|events` | `200` |
| `GET` | `/api/v1/public/content/:blockKey` | Mengambil content block aktif (`about_story`, `ordering_info`, dll.) | Param `blockKey` | `200` atau `404` |
| `GET` | `/api/v1/public/seo/:pageKey` | Metadata SEO untuk halaman publik tertentu | Param `pageKey` | `200` atau `404` |
| `POST` | `/api/v1/public/orders/preview` | Validasi ulang isi keranjang lokal terhadap harga & stok DB terkini | `{ items: [{ productId, variantId?, quantity }] }` | `200` mengembalikan harga valid & flag item habis |
| `POST` | `/api/v1/public/orders` | Mengirim Pre-Order / Pickup Inquiry baru (`[ASSUMPTION-02]`) | `{ customerName, customerPhone, pickupTimePreference?, customerNotes?, items: [{ productId, variantId?, quantity, itemNotes? }] }` | `201` `{ orderCode, status, subtotalIdr, items, whatsappUrl }`; `409 ITEM_UNAVAILABLE`; `429 RATE_LIMITED` |

### Kontrak Penting `POST /api/v1/public/orders`
- Server memeriksa `business_settings.preorder_enabled`; jika `false`, kembalikan `403` (`PREORDER_DISABLED`).
- Server **menghitung ulang** `unit_price_idr`, `line_total_idr`, `total_items`, dan `subtotal_idr` di dalam transaksi DB berdasarkan `products`/`product_variants` terkini.
- Nomor telepon dinormalisasi ke format `62...` dan divalidasi panjangnya (`10`–`15` digit).
- Batas item per pesanan: `1`–`20` baris item, kuantitas `1`–`50` per baris (anti-spam/abuse).

---

## 3. Admin Authentication Endpoints (`/api/v1/admin/auth/*`)

| Method | Path | Auth | Deskripsi | Request / Response |
|---|---|---|---|---|
| `POST` | `/api/v1/admin/auth/login` | Public (Rate-limited) | Login email & password | Body: `{ email, password }` → `200` Set-Cookie `chikopi_session` (`HttpOnly`) + `{ user: { id, name, email, role } }`; `401` kredensial salah |
| `POST` | `/api/v1/admin/auth/logout` | Session (`owner\|editor\|staff`) | Logout & hapus sesi di `admin_sessions` | `200` + clear cookie |
| `GET` | `/api/v1/admin/auth/me` | Session (`owner\|editor\|staff`) | Ambil profil user sesi aktif | `200` `{ id, name, email, role, lastLoginAt }` atau `401` |
| `PATCH` | `/api/v1/admin/auth/password` | Session (`owner\|editor\|staff`) | Ganti password akun sendiri | Body: `{ currentPassword, newPassword }` → `200` (mencabut sesi lain kecuali sesi aktif) |

---

## 4. Admin Operational Endpoints (`/api/v1/admin/*`)

Seluruh endpoint di bawah ini wajib melewati middleware `auth` (`401` jika tidak login) dan `rbac` (`403` jika role tidak diizinkan).

### 4.1 Dashboard Overview
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/admin/dashboard/summary` | `owner, editor, staff` | KPI ringkas: pendingOrders, todayOrders, activeProducts, unavailableProducts, activePromos, recentOrders (5), recentActivities (khusus `owner`). |

### 4.2 Categories & Products
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/admin/categories` | `owner, editor, staff` | Daftar seluruh kategori (aktif & nonaktif) + jumlah produk. |
| `POST` | `/api/v1/admin/categories` | `owner, editor` | Buat kategori baru (`name`, `slug`, `description?`, `sortOrder`, `isActive`). |
| `PATCH` | `/api/v1/admin/categories/:id` | `owner, editor` | Ubah kategori. |
| `DELETE` | `/api/v1/admin/categories/:id` | `owner` | Hapus kategori (ditolak `409` jika masih memiliki produk). |
| `GET` | `/api/v1/admin/products` | `owner, editor, staff` | Daftar produk dengan filter `?categoryId=&isAvailable=&isActive=&isFeatured=&search=&page=&limit=`. |
| `GET` | `/api/v1/admin/products/:id` | `owner, editor, staff` | Detail produk beserta varian & daftar gambar. |
| `POST` | `/api/v1/admin/products` | `owner, editor` | Buat produk baru beserta varian & gambar awal dalam transaksi DB. |
| `PUT` | `/api/v1/admin/products/:id` | `owner, editor` | Perbarui data produk, varian, dan urutan gambar. |
| `PATCH` | `/api/v1/admin/products/:id/availability` | `owner, editor, staff` | Toggle cepat `isAvailable` (`{ isAvailable: boolean }`). |
| `PATCH` | `/api/v1/admin/products/:id/featured` | `owner, editor` | Toggle cepat `isFeatured` (`{ isFeatured: boolean }`). |
| `DELETE` | `/api/v1/admin/products/:id` | `owner` | Soft delete produk (`deleted_at = NOW()`). |

### 4.3 Orders (Pre-Order Management)
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/admin/orders` | `owner, editor, staff` | Daftar pesanan dengan filter `?status=&fromDate=&toDate=&search=&page=&limit=`. |
| `GET` | `/api/v1/admin/orders/:id` | `owner, editor, staff` | Detail pesanan lengkap termasuk `order_items` & snapshot harga. |
| `PATCH` | `/api/v1/admin/orders/:id/status` | `owner, staff` | Transisi status (`{ status, cancelledReason?, internalNotes? }`). Menolak transisi ilegal dengan `422 INVALID_STATUS_TRANSITION`. |
| `PATCH` | `/api/v1/admin/orders/:id/notes` | `owner, staff` | Update `internalNotes` tanpa mengubah status. |

### 4.4 Promotions
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/admin/promotions` | `owner, editor, staff` | Daftar promo beserta status komputasi (`scheduled`, `active`, `expired`, `inactive`). |
| `GET` | `/api/v1/admin/promotions/:id` | `owner, editor, staff` | Detail promo + produk terkait. |
| `POST` | `/api/v1/admin/promotions` | `owner, editor` | Buat promo baru (validasi `endsAt > startsAt`). |
| `PUT` | `/api/v1/admin/promotions/:id` | `owner, editor` | Update promo & daftar `productIds`. |
| `DELETE` | `/api/v1/admin/promotions/:id` | `owner` | Soft delete promo. |

### 4.5 Content Blocks, Gallery, Settings, & SEO
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `GET` | `/api/v1/admin/content-blocks` | `owner, editor` | Daftar seluruh blok konten terstruktur. |
| `PUT` | `/api/v1/admin/content-blocks/:blockKey` | `owner, editor` | Update `title`, `contentJson` (divalidasi Zod per key), dan `isActive`. |
| `GET` | `/api/v1/admin/gallery` | `owner, editor` | Daftar seluruh item galeri. |
| `POST` | `/api/v1/admin/gallery` | `owner, editor` | Tambah foto galeri baru. |
| `PATCH` | `/api/v1/admin/gallery/:id` | `owner, editor` | Update metadata/urutan/status galeri. |
| `DELETE` | `/api/v1/admin/gallery/:id` | `owner, editor` | Hapus item galeri (& bersihkan file orphan jika perlu). |
| `GET` | `/api/v1/admin/settings` | `owner, editor, staff` | Ambil `business_settings` row `id=1`. |
| `PUT` | `/api/v1/admin/settings` | `owner` | Update pengaturan bisnis, jam operasional 7 hari, & flag `preorderEnabled`. |
| `GET` | `/api/v1/admin/seo` | `owner, editor` | Daftar `seo_metadata` untuk seluruh halaman publik. |
| `PUT` | `/api/v1/admin/seo/:pageKey` | `owner, editor` | Update `metaTitle`, `metaDescription`, `ogImageUrl`, `canonicalUrl`, `noIndex`. |

### 4.6 Uploads, Users, & Audit Logs
| Method | Path | Allowed Roles | Deskripsi |
|---|---|---|---|
| `POST` | `/api/v1/admin/uploads` | `owner, editor` | Upload gambar (`multipart/form-data`, field `file` & `folder`: `products\|promotions\|gallery\|content\|seo`). Mengembalikan `{ url, width, height, sizeBytes }`. |
| `GET` | `/api/v1/admin/users` | `owner` | Daftar semua akun admin (tanpa `passwordHash`). |
| `POST` | `/api/v1/admin/users` | `owner` | Buat akun admin baru (`name`, `email`, `password`, `role`). |
| `PATCH` | `/api/v1/admin/users/:id` | `owner` | Update `name`, `role`, `isActive`, atau reset password sementara. Jika `isActive=false` atau `role` berubah, sesi aktif user dicabut otomatis. |
| `GET` | `/api/v1/admin/audit-logs` | `owner` | Daftar log aktivitas dengan filter `?entityType=&action=&actorId=&fromDate=&toDate=&page=&limit=`. |

---

## 5. Konsistensi Kontrak Shared (`@chikopi/shared`)

- Seluruh request/response DTO, enum status (`ORDER_STATUS`, `ADMIN_ROLE`, `GALLERY_CATEGORY`, `PROMO_OFFER_TYPE`), dan skema Zod untuk validasi form/API didefinisikan di `packages/shared/src/schemas/` sehingga perubahan skema langsung terdeteksi oleh TypeScript compiler di `apps/web` dan `apps/api`.
