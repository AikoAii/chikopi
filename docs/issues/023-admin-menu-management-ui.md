# 023 — Build Admin Menu & Category Management UI

## 1. Title
`[M5] Build Admin Menu & Category Management UI (CRUD, Variants, Image Upload, Quick Toggle)`

## 2. Milestone & Labels
- **Milestone:** `M5 — Admin Dashboard`
- **Labels:** `area:admin`, `type:feature`, `priority:high`

## 3. Context
Staf kasir membutuhkan cara sangat cepat (termasuk dari ponsel/tablet) untuk menandai menu habis, sementara pemilik/editor membutuhkan form lengkap untuk mengelola kategori, harga varian, foto WebP, dan SEO produk.

## 4. Objective
Mengimplementasikan halaman `/admin/categories`, `/admin/menu`, `/admin/menu/new`, dan `/admin/menu/[id]` terintegrasi dengan Catalog & Upload API.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- `/admin/categories`: List kategori + modal/drawer tambah & edit + konfirmasi hapus (menampilkan pesan jelas jika ditolak `409`).
- `/admin/menu`: Filter kategori/status/pencarian, quick toggle `is_available` & `is_featured` langsung di baris daftar (tampilan kartu rapi di `< 768px` untuk aksi cepat kasir `staff`).
- `/admin/menu/new` & `/admin/menu/[id]`: Form lengkap produk (auto-slug dari nama), builder dinamis varian harga (`Hot/Iced`, dll.), komponen Image Uploader ke `POST /admin/uploads` dengan preview + input `alt_text` wajib + pilih foto utama, serta bagian collapsible SEO produk.
- Penyesuaian hak akses UI: role `staff` hanya dapat melihat daftar & mengklik toggle `is_available`, tombol tambah/edit/hapus disembunyikan.

## 7. Out of Scope
- Bulk import CSV / duplikasi produk (Phase 2).

## 8. Technical Constraints & Decisions
- Unggah gambar hanya dilakukan untuk `owner`/`editor`; preview langsung menampilkan gambar `.webp` hasil server.
- Aksi hapus produk meminta konfirmasi modal eksplisit.

## 9. Dependencies
- `013`, `022`

## 10. Acceptance Criteria
1. `owner`/`editor` dapat membuat, mengedit, mengunggah foto, menambah varian, dan menghapus (soft delete) produk.
2. `staff` dapat melakukan toggle `is_available` dari mobile maupun desktop dan langsung terlihat di `/menu` publik.
3. Validasi client & server menolak simpan gambar tanpa `alt_text`.

## 11. Testing Requirements
- Playwright E2E tambah produk + varian + toggle stok habis + verifikasi tampil di `/menu` publik.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
