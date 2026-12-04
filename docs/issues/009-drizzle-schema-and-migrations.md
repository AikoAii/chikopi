# 009 — Implement Drizzle ORM MySQL Schema & Initial Migrations

## 1. Title
`[M4] Implement Drizzle ORM MySQL 8.x Schema & Initial Migrations`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:database`, `area:backend`, `type:feature`, `priority:high`

## 3. Context
Skema database ChiKopi terdiri dari 15 tabel relasional yang mencakup domain katalog, promosi, pemesanan snapshot, konten/galeri/SEO/pengaturan, serta autentikasi/audit.

## 4. Objective
Mendefinisikan seluruh skema tabel menggunakan Drizzle ORM (`mysql-core`) di `apps/api/src/db/schema/` dan men-generate migrasi SQL deterministik pertama.

## 5. Related Planning Documents
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)

## 6. Scope
- Implementasi file skema Drizzle untuk: `categories`, `products`, `product_variants`, `product_images`, `promotions`, `promotion_products`, `orders`, `order_items`, `content_blocks`, `gallery_items`, `seo_metadata`, `business_settings`, `admin_users`, `admin_sessions`, dan `activity_logs`.
- Definisi foreign keys, `ON DELETE` rules, unique constraints, composite indexes, dan `deleted_at` sesuai `08-database-design.md`.
- Konfigurasi `drizzle.config.ts` dan skrip `db:generate` & `db:migrate`.
- Generate file SQL migrasi awal dan verifikasi eksekusinya terhadap MySQL 8.4 dev.

## 7. Out of Scope
- Seed data (`010`) dan logic service/repository (`011`–`016`).

## 8. Technical Constraints & Decisions
- Wajib memakai integer `INT UNSIGNED` untuk harga IDR (`[ASSUMPTION-01]`), bukan `FLOAT`/`DECIMAL`.
- Dilarang memakai `drizzle-kit push` pada pipeline deploy; wajib memakai migrasi SQL terkontrol (`drizzle-kit migrate`).

## 9. Dependencies
- `003`, `005`

## 10. Acceptance Criteria
1. `bun run --filter @chikopi/api db:migrate` berjalan sukses pada database MySQL kosong.
2. Seluruh tabel, indeks, dan foreign key di MySQL cocok 100% dengan spesifikasi pada `08-database-design.md`.
3. `tsc --noEmit` lulus dengan tipe Drizzle terinferensi bersih.

## 11. Testing Requirements
- Uji migrasi bersih pada container MySQL test (migrate up dari kondisi kosong).

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
