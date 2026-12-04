# 010 — Implement Idempotent Database Seeding

## 1. Title
`[M4] Implement Idempotent Database Seeding (Essential Bootstrap & Sample Demo Data)`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:database`, `area:backend`, `type:feature`, `priority:high`

## 3. Context
Sistem membutuhkan *essential seed* agar `business_settings`, `seo_metadata`, `content_blocks`, dan akun `owner` pertama tersedia saat aplikasi baru dijalankan, serta *sample demo seed* terpisah (`SEED_DEMO_DATA=true`) untuk pengembangan lokal tanpa membocorkan data dummy ke produksi.

## 4. Objective
Membangun `apps/api/src/db/seed.ts` yang idempoten dan memisahkan dengan tegas data bootstrap esensial dari data demo pengembangan.

## 5. Related Planning Documents
- [00-project-overview.md](file:///home/chikochi/Projects/chikopi/docs/plans/00-project-overview.md)
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- Essential seed:
  - Row `business_settings` (`id = 1`) default.
  - Row `seo_metadata` untuk 7 `page_key` (`home`, `menu`, `promo`, `about`, `gallery`, `contact`, `privacy`).
  - Row `content_blocks` (`homepage_hero`, `announcement_banner`, `about_story`, `ordering_info`).
  - Pembuatan akun `owner` awal hanya jika `admin_users` kosong, memakai `SEED_OWNER_EMAIL` & `SEED_OWNER_PASSWORD` (hash Argon2id via `Bun.password.hash`).
- Optional Demo seed (`SEED_DEMO_DATA=true`):
  - Contoh kategori, contoh produk + varian, dan contoh promo yang diberi label jelas sebagai sample (`[ASSUMPTION-07]`).

## 7. Out of Scope
- Endpoint CRUD admin (`013`–`016`).

## 8. Technical Constraints & Decisions
- Dilarang hardcode password default lemah atau kredensial produksi di source code.
- Script wajib idempoten: menjalankan `bun run db:seed` berkali-kali tidak boleh menduplikasi baris atau menimpa perubahan admin yang sudah ada.

## 9. Dependencies
- `009`

## 10. Acceptance Criteria
1. Menjalankan `db:seed` 2 kali berturut-turut tidak menghasilkan error maupun duplikasi data.
2. Saat `SEED_DEMO_DATA=false`, tidak ada produk/promo contoh yang dimasukkan.
3. Akun `owner` awal tersimpan dengan hash Argon2id valid dan hanya dibuat bila `admin_users` kosong.

## 11. Testing Requirements
- Integration test menjalankan seed 2x terhadap MySQL test dan memverifikasi jumlah row & hash password.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
