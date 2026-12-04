# 015 — Implement Promotions, Content Blocks, Gallery, Settings, & SEO APIs

## 1. Title
`[M4] Implement Promotions, Content Blocks, Gallery, Business Settings, & SEO APIs`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `area:database`, `type:feature`, `priority:high`

## 3. Context
Halaman Beranda, Promo, Tentang, Galeri, Kontak, dan metadata SEO dikelola penuh dari Admin Dashboard dan disajikan ke SSR Public Website lewat endpoint terstruktur (termasuk endpoint agregasi `/public/bootstrap` dan `/public/home`).

## 4. Objective
Mengimplementasikan modul `promotions`, `content` (blocks & gallery), dan `settings` (business settings & SEO metadata), beserta endpoint agregasi SSR publik dan summary dashboard admin.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- `promotions`: public active promos (filter waktu UTC sekarang antara `starts_at` & `ends_at`) dan admin CRUD + relasi `promotion_products`.
- `content`: `content_blocks` tervalidasi Zod per `block_key` (`homepage_hero`, `announcement_banner`, `about_story`, `ordering_info`) & `gallery_items` CRUD.
- `settings`: `business_settings` GET/PUT (`owner` untuk PUT), komputasi status buka/tutup real-time WIB (`Asia/Jakarta`), dan `seo_metadata` GET/PUT.
- Agregasi: `GET /api/v1/public/bootstrap`, `GET /api/v1/public/home`, dan `GET /api/v1/admin/dashboard/summary`.
- Pencatatan `activity_logs` pada seluruh mutasi admin.

## 7. Out of Scope
- Manajemen user & viewer audit log (`016`).

## 8. Technical Constraints & Decisions
- Validasi ketat skema JSON `content_blocks` dan `operating_hours_json` via Zod; tidak mengizinkan HTML bebas/skrip.
- URL eksternal (`google_maps_url`, `instagram_url`, `canonical_url`) hanya menerima `http://` atau `https://`.

## 9. Dependencies
- `011`, `012`

## 10. Acceptance Criteria
1. `GET /public/promotions` hanya mengembalikan promo aktif yang sedang berjalan sesuai tanggal server.
2. `GET /public/bootstrap` mengembalikan status buka/tutup WIB yang akurat berdasarkan `operating_hours_json`.
3. `PUT /admin/settings` ditolak (`403`) untuk `editor` dan `staff`, dan berhasil (`200`) untuk `owner`.

## 11. Testing Requirements
- Unit test komputasi jam buka/tutup WIB (termasuk hari tutup & pergantian hari); integration test promo window, content blocks validation, dan RBAC settings.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
