# 013 — Implement Catalog API (Categories, Products, Variants, Images)

## 1. Title
`[M4] Implement Catalog API (Public & Admin CRUD for Categories, Products, Variants, Images)`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `area:database`, `type:feature`, `priority:high`

## 3. Context
Domain katalog adalah jantung platform ChiKopi yang melayani halaman `/menu` & `/menu/[slug]` di sisi publik serta manajemen menu/stok cepat di Admin Dashboard.

## 4. Objective
Mengimplementasikan modul `catalog` di `apps/api` (Routes, Service, Repository) beserta skema Zod bersama di `@chikopi/shared`.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- Skema Zod di `@chikopi/shared` untuk Category, Product, Variant, ProductImage.
- **Public endpoints:**
  - `GET /api/v1/public/categories`
  - `GET /api/v1/public/products` (filter `category`, `q`, `featured`, pagination)
  - `GET /api/v1/public/products/:slug` (detail lengkap + varian + gambar + 3 produk terkait)
- **Admin endpoints:**
  - `GET/POST/PATCH/DELETE /api/v1/admin/categories` (tolak delete `409` bila masih punya produk aktif/non-deleted)
  - `GET/POST/PUT/DELETE /api/v1/admin/products` (soft delete `deleted_at`, update varian & gambar dalam transaksi DB)
  - `PATCH /api/v1/admin/products/:id/availability` (boleh diakses `owner`, `editor`, `staff`)
  - `PATCH /api/v1/admin/products/:id/featured` (`owner`, `editor`)
- Pencatatan `activity_logs` untuk setiap mutasi katalog.

## 7. Out of Scope
- UI katalog (`018`) dan UI admin menu (`023`).

## 8. Technical Constraints & Decisions
- Wajib mematuhi pemisahan layer Routes → Service → Repository.
- Produk yang di-soft-delete atau `is_active = false` tidak boleh muncul di endpoint publik.

## 9. Dependencies
- `011`, `012`

## 10. Acceptance Criteria
1. Endpoint publik memfilter kategori, kata kunci, & featured dengan pagination akurat.
2. `POST`/`PUT` produk menyimpan produk, varian, & gambar secara atomik dalam transaksi DB.
3. `PATCH .../availability` dapat dijalankan oleh `staff` sementara `DELETE` hanya oleh `owner`.
4. Slug duplikat mengembalikan `409 Conflict`.

## 11. Testing Requirements
- Integration tests CRUD kategori & produk, soft delete visibility, toggle availability oleh `staff`, serta penolakan hapus kategori berproduk.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
