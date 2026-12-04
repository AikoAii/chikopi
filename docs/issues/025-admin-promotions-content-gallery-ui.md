# 025 — Build Admin Promotions, Content Blocks, & Gallery Management UI

## 1. Title
`[M5] Build Admin Promotions, Content Blocks, & Gallery Management UI`

## 2. Milestone & Labels
- **Milestone:** `M5 — Admin Dashboard`
- **Labels:** `area:admin`, `type:feature`, `priority:medium`

## 3. Context
Pemilik dan editor konten membutuhkan antarmuka aman dan terstruktur untuk memperbarui promo berperiode, narasi Beranda/Tentang/Pengumuman, serta foto galeri tanpa menyentuh kode maupun menulis raw HTML.

## 4. Objective
Mengimplementasikan halaman `/admin/promotions` (+ form create/edit), `/admin/content`, dan `/admin/gallery`.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- `/admin/promotions`: Daftar promo dengan badge status komputasi (*Terjadwal*, *Aktif*, *Kedaluwarsa*, *Nonaktif*), form create/edit dengan date-time picker WIB (`startsAt`, `endsAt`), upload gambar promo, & pemilih produk terkait (`promotion_products`).
- `/admin/content`: Editor berbasis form terstruktur untuk `homepage_hero`, `announcement_banner`, `about_story`, dan `ordering_info` (tanpa WYSIWYG raw HTML).
- `/admin/gallery`: Upload foto galeri baru, edit `title`/`category`/`caption`/`alt_text`/`sort_order`, toggle aktif, dan hapus foto.

## 7. Out of Scope
- Scheduled publishing content blocks & page builder bebas (Phase 2/Future).

## 8. Technical Constraints & Decisions
- Seluruh input tanggal promo di UI menggunakan zona waktu `Asia/Jakarta` dan dikirim ke API dalam ISO-8601 UTC.
- Akses edit dibatasi untuk role `owner` & `editor`.

## 9. Dependencies
- `015`, `022`

## 10. Acceptance Criteria
1. Promo baru dengan periode aktif langsung muncul di `/promo` (dan di `/` jika `is_featured = true`).
2. Perubahan teks pada `homepage_hero` dan `about_story` langsung tercermin di halaman publik.
3. Upload foto galeri mewajibkan `alt_text` dan muncul di `/galeri` sesuai filter kategori.

## 11. Testing Requirements
- Playwright E2E edit `announcement_banner` & buat promo lalu verifikasi di halaman publik.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
