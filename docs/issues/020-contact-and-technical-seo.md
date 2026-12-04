# 020 — Build Contact/Location (`/kontak`) & Technical SEO (`sitemap.xml`, `robots.txt`)

## 1. Title
`[M3] Build Contact, Location, Hours (/kontak) & Dynamic sitemap.xml, robots.txt, JSON-LD`

## 2. Milestone & Labels
- **Milestone:** `M3 — Public Website`
- **Labels:** `area:public-web`, `type:feature`, `priority:high`

## 3. Context
Pelanggan membutuhkan informasi akurat mengenai lokasi, rute Google Maps, jam operasional 7 hari, status buka/tutup real-time WIB, kontak WhatsApp, serta cara pemesanan, sementara mesin pencari memerlukan `sitemap.xml`, `robots.txt`, dan JSON-LD lokal yang akurat.

## 4. Objective
Mengimplementasikan halaman `/kontak` serta endpoint teknis SEO `sitemap.xml` dan `robots.txt` di `apps/web`.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- `/kontak`: Status buka/tutup real-time (`Asia/Jakarta`), tabel jam buka 7 hari (baris hari ini disorot), `holiday_notice` bila ada, alamat & patokan, tombol besar **"Buka di Google Maps"** & **"Chat WhatsApp"**, tautan sosmed, dan blok panduan pemesanan (`ordering_info`).
- JSON-LD `CafeOrCoffeeShop` dengan `openingHoursSpecification` (hanya merender field yang valid/terisi, tidak menyebarkan data dummy).
- `src/pages/robots.txt.ts`: mengizinkan publik, memblokir `/admin/`, `/api/`, dan tautan `Sitemap:`.
- `src/pages/sitemap.xml.ts`: XML dinamis mencakup halaman terindeks (menghormati flag `no_index` di `seo_metadata`) + semua `/menu/[slug]` produk aktif beserta `lastmod`.

## 7. Out of Scope
- Embed iframe peta Google Maps langsung saat initial load (jika ada embed opsional, harus pakai pola *click-to-load facade* agar tidak merusak CWV).

## 8. Technical Constraints & Decisions
- Seluruh waktu dihitung berdasarkan timezone `Asia/Jakarta` (`[ASSUMPTION-01]`).
- `/pesan` dan `/admin/*` dilarang masuk ke `sitemap.xml`.

## 9. Dependencies
- `008`, `013`, `015`

## 10. Acceptance Criteria
1. `/kontak` menyorot hari ini dengan benar sesuai WIB dan menampilkan tombol Maps & WhatsApp aktif.
2. `GET /sitemap.xml` menghasilkan XML valid berisi halaman publik & produk aktif, mengecualikan `/pesan`, `/admin/*`, dan halaman berflag `no_index`.
3. `GET /robots.txt` memblokir `/admin/` & `/api/` dan mencantumkan URL sitemap valid.

## 11. Testing Requirements
- Integration/Playwright check status kode & struktur XML `/sitemap.xml`, `/robots.txt`, serta parse JSON-LD di `/kontak`.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
