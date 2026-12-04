# 018 — Build Menu Catalog (`/menu`) & Product Detail (`/menu/[slug]`)

## 1. Title
`[M3] Build Menu Catalog (/menu) & Product Detail (/menu/[slug]) with Variant Selector`

## 2. Milestone & Labels
- **Milestone:** `M3 — Public Website`
- **Labels:** `area:public-web`, `type:feature`, `priority:high`

## 3. Context
Katalog menu dan detail produk adalah halaman dengan tingkat penggunaan tertinggi oleh pelanggan mobile untuk memindai harga, memilih varian (*Hot/Iced*), melihat alergen, serta menambahkan item ke pre-order.

## 4. Objective
Mengimplementasikan `apps/web/src/pages/menu/index.astro` dan `apps/web/src/pages/menu/[slug].astro` dengan ergonomi satu tangan dan SEO penuh.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- `/menu`: Search bar (`?q=`), sticky horizontal category chip bar (`?kategori=`), daftar menu bergaya editorial list (thumbnail + nama + badge *Signature*/*Habis* + deskripsi 2 baris + harga `tabular-nums` + tombol `+` cepat `44×44px` jika `preorder_enabled` & tersedia), serta empty state pencarian + tombol reset.
- `/menu/[slug]`: Breadcrumb, galeri gambar produk, harga dinamis per varian terpilih, pemilih varian (*radio pills* `≥ 44px`), info alergen, input catatan item (maks 120 char), stepper kuantitas, sticky bottom CTA bar di mobile, 3 produk terkait, serta HTTP `404` jika tidak aktif/tidak ada.
- SEO: `noindex` saat query pencarian `?q=` aktif; JSON-LD `MenuItem` + `BreadcrumbList` di `/menu/[slug]`.

## 7. Out of Scope
- Halaman keranjang `/pesan` & submit order ke API (`021`, namun tombol `+` di `/menu` & `/menu/[slug]` memanggil store cart yang didefinisikan bersama atau event kontrak `chikopi:cart-add`).

## 8. Technical Constraints & Decisions
- Dilarang nested interactive elements (`<button>` di dalam `<a>`) pada item katalog.
- Item dengan `is_available = false` tetap tampil dengan badge *"Habis Hari Ini"* dan tombol tambah nonaktif.

## 9. Dependencies
- `008`, `013`

## 10. Acceptance Criteria
1. Filter kategori dan pencarian mengembalikan hasil sesuai DB dan menampilkan empty state jelas bila tidak cocok.
2. Pemilih varian di `/menu/[slug]` memperbarui tampilan harga IDR secara akurat dan menonaktifkan varian yang `is_available = false`.
3. Produk nonaktif atau slug salah mengembalikan status HTTP `404`.
4. Target sentuh tombol `+` dan varian minimal `44×44px`.

## 11. Testing Requirements
- Playwright test filter kategori, pencarian kosong, status produk habis, pemilihan varian, dan `404` handling.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
