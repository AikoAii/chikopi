# 019 — Build Promo (`/promo`), About (`/tentang`), Gallery (`/galeri`), Privacy, & 404 Pages

## 1. Title
`[M3] Build Promo (/promo), About (/tentang), Gallery (/galeri), Privacy, & 404 Pages`

## 2. Milestone & Labels
- **Milestone:** `M3 — Public Website`
- **Labels:** `area:public-web`, `type:feature`, `priority:medium`

## 3. Context
Selain katalog menu, pengunjung baru mengenal karakter dan suasana ChiKopi melalui halaman Promo, Tentang Kami, dan Galeri, serta mengakses informasi privasi dan error page yang rapi.

## 4. Objective
Mengimplementasikan halaman `/promo`, `/tentang`, `/galeri` (beserta lightbox aksesibel), `/kebijakan-privasi`, dan `/404`.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- `/promo`: Daftar promo aktif berperiode (tanggal diformat WIB), kode/label promo, syarat ringkas, daftar produk unggulan, serta empty state ramah jika belum ada promo aktif.
- `/tentang`: Narasi editorial dari `content_blocks` (`about_story`) dalam lebar baca maksimal `65ch`, foto ruang/seduh, dan CTA ke `/menu` & `/kontak`.
- `/galeri`: Filter kategori (`Semua`, `Suasana`, `Minuman`, `Pastry`, `Acara`), grid foto terukur dengan `alt_text` & `caption`, dan pulau lightbox ringan (`client:idle`) yang mendukung keyboard (`Esc`, ArrowLeft/Right) dan focus trap.
- `/kebijakan-privasi` & `/404`: Konten statis terstruktur (`prerender = true` untuk `/kebijakan-privasi`).

## 7. Out of Scope
- Pengelolaan konten dari Admin (`025`).

## 8. Technical Constraints & Decisions
- Lightbox hanya dimuat di `/galeri` (`client:idle`), nol dampak ke bundle halaman lain.
- Tidak menampilkan teks promo kadaluarsa di halaman publik.

## 9. Dependencies
- `008`, `015`

## 10. Acceptance Criteria
1. `/promo` hanya menampilkan promo aktif saat ini; saat kosong menampilkan pesan jujur & link `/menu`.
2. `/galeri` memfilter foto per kategori dan lightbox dapat dibuka/navigasi/ditutup sepenuhnya dengan keyboard.
3. `/404` merespons status HTTP `404` dengan tautan kembali ke `/` dan `/menu`.

## 11. Testing Requirements
- Playwright test navigasi keyboard lightbox (`/galeri`), empty state `/promo`, dan `@axe-core/playwright`.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
