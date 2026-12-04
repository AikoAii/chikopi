# 08 — Database Design: MySQL 8.x & Drizzle ORM (Phase 07)

## 1. Prinsip Desain Skema

- **Engine & Charset:** MySQL 8.x, `InnoDB`, charset `utf8mb4`, collation `utf8mb4_unicode_ci`.
- **Mata Uang (`[ASSUMPTION-01]`):** Harga disimpan sebagai `INT UNSIGNED` dalam satuan penuh Rupiah (`IDR`, misal `28000` untuk `Rp 28.000`) agar bebas galat pembulatan floating point.
- **Timezone:** Seluruh kolom `DATETIME(3)` / `TIMESTAMP` disimpan dalam **UTC** di MySQL dan dikonversi ke `Asia/Jakarta` (WIB) di layer tampilan/format.
- **Kebijakan Soft Delete vs Hard Delete:**
  - **Soft Delete (`deleted_at DATETIME(3) NULL`):** Diterapkan pada `products` dan `promotions` agar tidak merusak integritas riwayat/audit sambil tetap mengizinkan penyembunyian permanen dari UI operasional (`is_active = false` untuk arsip sementara; `deleted_at IS NOT NULL` untuk hapus dari daftar).
  - **Snapshot Imutabel pada Order:** `order_items` menyimpan `product_id` & `variant_id` dengan `ON DELETE SET NULL`, disertai kolom snapshot (`product_name_snapshot`, `variant_name_snapshot`, `unit_price_idr`). Perubahan harga atau penghapusan menu di masa depan tidak pernah mengubah total historis pesanan.
  - **Hard Delete Terbatas:** Hanya pada `product_images`, `product_variants` (saat diedit sebelum ada ketergantungan kritis), `gallery_items`, `admin_sessions` (expired/revoked), dan relasi `promotion_products`.
- **RBAC Tanpa Over-Engineering:** Mengingat hanya ada 3 role tetap (`owner`, `editor`, `staff`), kolom `role` disimpan sebagai `ENUM('owner', 'editor', 'staff')` pada `admin_users` dan matriks izinnya dikodekan secara eksplisit & teruji di `@chikopi/shared`, alih-alih membuat 3 tabel join RBAC dinamis yang tidak dibutuhkan di MVP.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    categories ||--o{ products : "has many"
    products ||--o{ product_variants : "has many"
    products ||--o{ product_images : "has many"
    promotions ||--o{ promotion_products : "links"
    products ||--o{ promotion_products : "featured in"
    orders ||--|{ order_items : "contains"
    products ||--o{ order_items : "referenced by"
    product_variants ||--o{ order_items : "referenced by"
    admin_users ||--o{ admin_sessions : "owns"
    admin_users ||--o{ activity_logs : "performs"
    admin_users ||--o{ content_blocks : "updates"
    admin_users ||--o{ seo_metadata : "updates"
    admin_users ||--o{ business_settings : "updates"

    categories {
        int id PK
        varchar name
        varchar slug UK
        int sort_order
        boolean is_active
    }
    products {
        int id PK
        int category_id FK
        varchar name
        varchar slug UK
        int base_price_idr
        boolean is_available
        boolean is_featured
        boolean is_active
        datetime deleted_at
    }
    product_variants {
        int id PK
        int product_id FK
        varchar name
        int price_idr
        boolean is_default
        boolean is_available
    }
    product_images {
        int id PK
        int product_id FK
        varchar image_url
        varchar alt_text
        boolean is_primary
    }
    promotions {
        int id PK
        varchar title
        varchar slug UK
        varchar promo_code
        datetime starts_at
        datetime ends_at
        boolean is_active
        datetime deleted_at
    }
    orders {
        int id PK
        varchar order_code UK
        varchar customer_name
        varchar customer_phone
        varchar status
        int total_items
        int subtotal_idr
    }
    order_items {
        int id PK
        int order_id FK
        int product_id FK
        int variant_id FK
        varchar product_name_snapshot
        int unit_price_idr
        int quantity
        int line_total_idr
    }
    admin_users {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar role
        boolean is_active
    }
    admin_sessions {
        char id PK
        int user_id FK
        char token_hash UK
        datetime expires_at
    }
    activity_logs {
        bigint id PK
        int actor_id FK
        varchar action
        varchar entity_type
        varchar entity_id
    }
```

---

## 3. Spesifikasi Detail Tabel

### 3.1 Domain Katalog (`categories`, `products`, `product_variants`, `product_images`)

#### `categories`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID kategori |
| `name` | `VARCHAR(80)` | NO | — | Nama kategori (mis. "Kopi Susu") |
| `slug` | `VARCHAR(100)` | NO | `UNIQUE` | URL slug |
| `description` | `VARCHAR(255)` | YES | `NULL` | Deskripsi singkat kategori |
| `sort_order` | `INT` | NO | `0` | Urutan tampil (ASC) |
| `is_active` | `TINYINT(1)` | NO | `1` | Tampil di publik |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | Waktu dibuat |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | Waktu diubah |
- **Index:** `idx_categories_active_sort (is_active, sort_order)`.

#### `products`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID produk |
| `category_id` | `INT UNSIGNED` | NO | `FK -> categories(id) ON DELETE RESTRICT` | Kategori induk |
| `name` | `VARCHAR(120)` | NO | — | Nama menu |
| `slug` | `VARCHAR(140)` | NO | `UNIQUE` | Slug unik (saat soft-delete, beri suffix timestamp jika perlu dipakai ulang) |
| `short_description` | `VARCHAR(240)` | NO | — | Ringkasan max 2 baris di list |
| `description` | `TEXT` | YES | `NULL` | Deskripsi lengkap / profil rasa |
| `allergen_info` | `VARCHAR(255)` | YES | `NULL` | Info alergen (susu, kacang, gluten) |
| `base_price_idr` | `INT UNSIGNED` | NO | — | Harga default IDR (atau harga minimum varian) |
| `is_available` | `TINYINT(1)` | NO | `1` | `0` = Habis Hari Ini |
| `is_featured` | `TINYINT(1)` | NO | `0` | Tampil di sorotan Beranda/Promo |
| `is_active` | `TINYINT(1)` | NO | `1` | `0` = Diarsipkan dari publik |
| `sort_order` | `INT` | NO | `0` | Urutan dalam kategori |
| `meta_title` | `VARCHAR(160)` | YES | `NULL` | Override SEO title |
| `meta_description` | `VARCHAR(320)` | YES | `NULL` | Override SEO description |
| `deleted_at` | `DATETIME(3)` | YES | `NULL` | Penanda soft delete |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Indexes:** `idx_products_public_list (deleted_at, is_active, category_id, sort_order)`, `idx_products_featured (deleted_at, is_active, is_featured)`, `idx_products_name (name)`.

#### `product_variants`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID varian |
| `product_id` | `INT UNSIGNED` | NO | `FK -> products(id) ON DELETE CASCADE` | Induk produk |
| `name` | `VARCHAR(60)` | NO | — | Contoh: `Hot`, `Iced`, `Large` |
| `price_idr` | `INT UNSIGNED` | NO | — | Harga varian IDR |
| `is_default` | `TINYINT(1)` | NO | `0` | Varian terpilih awal |
| `is_available` | `TINYINT(1)` | NO | `1` | Ketersediaan spesifik varian |
| `sort_order` | `INT` | NO | `0` | Urutan pill varian |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Index:** `idx_variants_product (product_id, sort_order)`.

#### `product_images`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID gambar |
| `product_id` | `INT UNSIGNED` | NO | `FK -> products(id) ON DELETE CASCADE` | Induk produk |
| `image_url` | `VARCHAR(255)` | NO | — | Path relatif (`/uploads/products/...webp`) |
| `alt_text` | `VARCHAR(200)` | NO | — | Alt text wajib untuk SEO & aksesibilitas |
| `is_primary` | `TINYINT(1)` | NO | `0` | Foto utama kartu/OG |
| `sort_order` | `INT` | NO | `0` | Urutan galeri produk |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Index:** `idx_product_images_product (product_id, is_primary, sort_order)`.

---

### 3.2 Domain Promosi (`promotions`, `promotion_products`)

#### `promotions`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID promo |
| `title` | `VARCHAR(140)` | NO | — | Judul promo |
| `slug` | `VARCHAR(160)` | NO | `UNIQUE` | Slug unik |
| `summary` | `VARCHAR(260)` | NO | — | Ringkasan penawaran |
| `description` | `TEXT` | YES | `NULL` | Syarat & ketentuan |
| `promo_code` | `VARCHAR(40)` | YES | `NULL` | Kode/label tampilan opsional |
| `offer_type` | `ENUM('percentage_info','fixed_info','bundle_info','announcement')` | NO | `'announcement'` | Jenis tampilan info penawaran |
| `image_url` | `VARCHAR(255)` | YES | `NULL` | Gambar banner promo |
| `alt_text` | `VARCHAR(200)` | YES | `NULL` | Alt text gambar promo |
| `starts_at` | `DATETIME(3)` | NO | — | Awal berlaku (UTC) |
| `ends_at` | `DATETIME(3)` | NO | — | Akhir berlaku (UTC) |
| `is_featured` | `TINYINT(1)` | NO | `0` | Tampil di Beranda |
| `is_active` | `TINYINT(1)` | NO | `1` | Saklar manual admin |
| `deleted_at` | `DATETIME(3)` | YES | `NULL` | Soft delete |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Index:** `idx_promotions_active_window (deleted_at, is_active, starts_at, ends_at)`.

#### `promotion_products`
| Kolom | Tipe MySQL | Null | Default / Constraint |
|---|---|---|---|
| `promotion_id` | `INT UNSIGNED` | NO | `PK, FK -> promotions(id) ON DELETE CASCADE` |
| `product_id` | `INT UNSIGNED` | NO | `PK, FK -> products(id) ON DELETE CASCADE` |

---

### 3.3 Domain Pemesanan (`orders`, `order_items`)

#### `orders`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID internal |
| `order_code` | `VARCHAR(32)` | NO | `UNIQUE` | Kode unik mis. `CHK-20261204-A7K2` |
| `customer_name` | `VARCHAR(100)` | NO | — | Nama pemesan |
| `customer_phone` | `VARCHAR(24)` | NO | — | Nomor WhatsApp ter-normalisasi (`628...`) |
| `pickup_time_preference` | `VARCHAR(60)` | YES | `NULL` | Mis. `"Secepatnya"` atau `"14:30 WIB"` |
| `customer_notes` | `VARCHAR(500)` | YES | `NULL` | Catatan umum pelanggan |
| `status` | `ENUM('pending','confirmed','preparing','ready','completed','cancelled')` | NO | `'pending'` | State machine pesanan |
| `total_items` | `INT UNSIGNED` | NO | — | Total kuantitas item |
| `subtotal_idr` | `INT UNSIGNED` | NO | — | Total harga IDR terhitung di server |
| `internal_notes` | `VARCHAR(500)` | YES | `NULL` | Catatan internal staf |
| `cancelled_reason` | `VARCHAR(255)` | YES | `NULL` | Alasan jika `cancelled` |
| `confirmed_at` | `DATETIME(3)` | YES | `NULL` | Timestamp perubahan status |
| `ready_at` | `DATETIME(3)` | YES | `NULL` | — |
| `completed_at` | `DATETIME(3)` | YES | `NULL` | — |
| `cancelled_at` | `DATETIME(3)` | YES | `NULL` | — |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Indexes:** `idx_orders_status_created (status, created_at)`, `idx_orders_phone (customer_phone)`, `idx_orders_created (created_at)`.

#### `order_items`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | ID baris item |
| `order_id` | `INT UNSIGNED` | NO | `FK -> orders(id) ON DELETE CASCADE` | Induk pesanan |
| `product_id` | `INT UNSIGNED` | YES | `FK -> products(id) ON DELETE SET NULL` | Referensi produk |
| `variant_id` | `INT UNSIGNED` | YES | `FK -> product_variants(id) ON DELETE SET NULL` | Referensi varian |
| `product_name_snapshot` | `VARCHAR(120)` | NO | — | Nama saat dibeli |
| `variant_name_snapshot` | `VARCHAR(60)` | YES | `NULL` | Nama varian saat dibeli |
| `unit_price_idr` | `INT UNSIGNED` | NO | — | Harga satuan saat dibeli |
| `quantity` | `INT UNSIGNED` | NO | — | Jumlah (`1..50`) |
| `line_total_idr` | `INT UNSIGNED` | NO | — | `unit_price_idr * quantity` |
| `item_notes` | `VARCHAR(200)` | YES | `NULL` | Catatan item (*less sugar*, dll.) |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Index:** `idx_order_items_order (order_id)`.

---

### 3.4 Domain Konten, Galeri, SEO & Pengaturan (`content_blocks`, `gallery_items`, `seo_metadata`, `business_settings`)

#### `content_blocks`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | — |
| `block_key` | `VARCHAR(64)` | NO | `UNIQUE` | `homepage_hero`, `announcement_banner`, `about_story`, `ordering_info` |
| `title` | `VARCHAR(160)` | NO | — | Judul blok |
| `content_json` | `JSON` | NO | — | Payload tervalidasi Zod per `block_key` |
| `is_active` | `TINYINT(1)` | NO | `1` | Aktif/tampil |
| `updated_by` | `INT UNSIGNED` | YES | `FK -> admin_users(id) ON DELETE SET NULL` | — |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |

#### `gallery_items`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | — |
| `title` | `VARCHAR(120)` | NO | — | Judul singkat foto |
| `category` | `ENUM('ambiance','drinks','pastry','events')` | NO | `'ambiance'` | Filter galeri |
| `image_url` | `VARCHAR(255)` | NO | — | Path file WebP |
| `alt_text` | `VARCHAR(200)` | NO | — | Alt text wajib |
| `caption` | `VARCHAR(260)` | YES | `NULL` | Caption opsional |
| `sort_order` | `INT` | NO | `0` | Urutan tampil |
| `is_active` | `TINYINT(1)` | NO | `1` | Tampil di publik |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Index:** `idx_gallery_active_cat_sort (is_active, category, sort_order)`.

#### `seo_metadata`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | — |
| `page_key` | `VARCHAR(40)` | NO | `UNIQUE` | `home`, `menu`, `promo`, `about`, `gallery`, `contact`, `privacy` |
| `meta_title` | `VARCHAR(160)` | NO | — | Title tag |
| `meta_description` | `VARCHAR(320)` | NO | — | Meta description |
| `og_image_url` | `VARCHAR(255)` | YES | `NULL` | Open Graph image |
| `canonical_url` | `VARCHAR(255)` | YES | `NULL` | Canonical override opsional |
| `no_index` | `TINYINT(1)` | NO | `0` | Kontrol `noindex` |
| `updated_by` | `INT UNSIGNED` | YES | `FK -> admin_users(id) ON DELETE SET NULL` | — |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |

#### `business_settings` (Singleton Row `id = 1`)
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `TINYINT UNSIGNED` | NO | `PK DEFAULT 1` | Singleton id=1 (`CHECK (id = 1)`) |
| `cafe_name` | `VARCHAR(100)` | NO | — | Nama usaha |
| `tagline` | `VARCHAR(200)` | YES | `NULL` | Tagline singkat |
| `address` | `VARCHAR(400)` | NO | — | Alamat lengkap |
| `address_notes` | `VARCHAR(255)` | YES | `NULL` | Patokan / parkir |
| `google_maps_url` | `VARCHAR(500)` | YES | `NULL` | Tautan Google Maps |
| `whatsapp_number` | `VARCHAR(24)` | NO | — | Format `628...` |
| `phone_number` | `VARCHAR(24)` | YES | `NULL` | Telepon |
| `email` | `VARCHAR(120)` | YES | `NULL` | Email kontak |
| `instagram_url` | `VARCHAR(255)` | YES | `NULL` | — |
| `tiktok_url` | `VARCHAR(255)` | YES | `NULL` | — |
| `operating_hours_json` | `JSON` | NO | — | Array 7 hari `{ day, isOpen, openTime, closeTime }` |
| `holiday_notice` | `VARCHAR(255)` | YES | `NULL` | Pengumuman jam khusus |
| `preorder_enabled` | `TINYINT(1)` | NO | `1` | Feature flag pre-order (`[OPEN QUESTION-03]`) |
| `whatsapp_order_template` | `TEXT` | YES | `NULL` | Template pesan WA opsional |
| `pickup_policy_text` | `TEXT` | YES | `NULL` | Info pengambilan |
| `updated_by` | `INT UNSIGNED` | YES | `FK -> admin_users(id) ON DELETE SET NULL` | — |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |

---

### 3.5 Domain Autentikasi & Audit (`admin_users`, `admin_sessions`, `activity_logs`)

#### `admin_users`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED AUTO_INCREMENT` | NO | `PK` | — |
| `name` | `VARCHAR(100)` | NO | — | Nama lengkap staf |
| `email` | `VARCHAR(160)` | NO | `UNIQUE` | Email login (disimpan lowercase) |
| `password_hash` | `VARCHAR(255)` | NO | — | Hash Argon2id (`Bun.password.hash`) |
| `role` | `ENUM('owner','editor','staff')` | NO | `'staff'` | Role RBAC |
| `is_active` | `TINYINT(1)` | NO | `1` | Akun aktif |
| `last_login_at` | `DATETIME(3)` | YES | `NULL` | Waktu login terakhir |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
| `updated_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |

#### `admin_sessions`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `CHAR(36)` | NO | `PK` | UUID sesi |
| `user_id` | `INT UNSIGNED` | NO | `FK -> admin_users(id) ON DELETE CASCADE` | Pemilik sesi |
| `token_hash` | `CHAR(64)` | NO | `UNIQUE` | SHA-256 hex dari token opaque di cookie |
| `ip_address` | `VARCHAR(45)` | YES | `NULL` | IPv4/IPv6 saat login |
| `user_agent` | `VARCHAR(255)` | YES | `NULL` | Ringkasan User-Agent |
| `expires_at` | `DATETIME(3)` | NO | — | Batas masa berlaku |
| `last_seen_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | Sliding activity update |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Indexes:** `idx_sessions_user (user_id)`, `idx_sessions_expires (expires_at)`.

#### `activity_logs`
| Kolom | Tipe MySQL | Null | Default / Constraint | Keterangan |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED AUTO_INCREMENT` | NO | `PK` | — |
| `actor_id` | `INT UNSIGNED` | YES | `FK -> admin_users(id) ON DELETE SET NULL` | Pelaku aksi |
| `actor_email_snapshot` | `VARCHAR(160)` | YES | `NULL` | Email saat aksi terjadi |
| `action` | `VARCHAR(64)` | NO | — | Mis. `product.create`, `order.status_change`, `auth.login` |
| `entity_type` | `VARCHAR(40)` | NO | — | `product`, `order`, `promotion`, `user`, `settings`, `auth` |
| `entity_id` | `VARCHAR(64)` | YES | `NULL` | ID entitas terkait |
| `summary` | `VARCHAR(255)` | NO | — | Ringkasan terbaca manusia |
| `metadata_json` | `JSON` | YES | `NULL` | Diff/detail non-sensitif |
| `ip_address` | `VARCHAR(45)` | YES | `NULL` | IP sumber |
| `created_at` | `DATETIME(3)` | NO | `CURRENT_TIMESTAMP(3)` | — |
- **Indexes:** `idx_activity_created (created_at)`, `idx_activity_entity (entity_type, entity_id)`, `idx_activity_actor (actor_id)`.

---

## 4. Strategi Drizzle Migrations & Seeding

1. **Migrasi Terkendali (Schema-as-Code):**
   - Perubahan skema di `apps/api/src/db/schema/*.ts` di-generate menjadi file SQL deterministik via `drizzle-kit generate` dan di-commit ke git.
   - **Dilarang memakai `drizzle-kit push` di staging/produksi**; seluruh lingkungan menjalankan `drizzle-kit migrate` (atau runner migrasi startup ter-lock) agar riwayat migrasi konsisten dan dapat diaudit.
2. **Idempotent Seeding (`apps/api/src/db/seed.ts`):**
   - *Essential Seed (aman untuk produksi awal):* Membuat `business_settings` row `id=1` default, `seo_metadata` untuk 7 halaman publik, `content_blocks` kerangka awal, dan 1 akun `owner` awal hanya jika tabel `admin_users` kosong (mengambil email/password dari env `SEED_OWNER_EMAIL` & `SEED_OWNER_PASSWORD` pada bootstrap pertama, bukan password hardcoded!).
   - *Demo/Sample Seed (`SEED_DEMO_DATA=true`, khusus dev/testing `[ASSUMPTION-07]`):* Mengisi contoh kategori (*Kopi Susu*, *Manual Brew*, *Non-Kopi*, *Pastry*), 8–10 contoh produk + varian, 2 promo contoh, dan beberapa foto galeri contoh yang jelas bertanda sample.

---

## 5. Trade-off Desain Database

- **Varian Terpisah vs JSON di `products`:** Memilih tabel `product_variants` relasional memudahkan validasi server-side saat `orders` dibuat (foreign key ke `variant_id` & lookup harga `price_idr` langsung via SQL) dibandingkan menyimpan harga varian dalam kolom `JSON`.
- **Single `business_settings` Row:** Memudahkan pembacaan cepat oleh SSR/API (1 query atau cache singkat) sesuai `[ASSUMPTION-04]`. Jika nanti berkembang menjadi multi-outlet, cukup menambahkan tabel `outlets` dan `outlet_id` pada `orders` & `products` pada fase migrasi terencana.
