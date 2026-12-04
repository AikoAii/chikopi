# 008 — Build `PublicLayout` (Mobile Thumb-Zone Nav) & `AdminLayout`

## 1. Title
`[M2] Build PublicLayout (One-Handed Mobile Nav) & AdminLayout Shells`

## 2. Milestone & Labels
- **Milestone:** `M2 — Design System`
- **Labels:** `area:public-web`, `area:admin`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[DECISION-02]` dan `03-public-website.md`, Public Website dan Admin Dashboard memakai layout yang terpisah total agar client bundle, navigasi thumb-zone mobile, serta sidebar operasional admin tetap bersih dan terisolasi.

## 4. Objective
Mengimplementasikan `PublicLayout.astro` (header ringkas, mobile bottom bar + drawer navigasi, floating cart bar slot, footer editorial, SEO `<head>` slots) dan `AdminLayout.astro` (sidebar desktop, mobile topbar drawer, user info & logout trigger).

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- `PublicLayout.astro`: `<head>` metadata + canonical + JSON-LD slot, skip-link, announcement banner opsional, top header (`56px`) dengan indikator buka/tutup, mobile bottom bar (`Beranda`, `Menu`, `Promo`, `Lokasi`) dengan `safe-area-inset-bottom`, navigation drawer untuk tautan sekunder, slot floating cart summary bar, dan footer.
- `AdminLayout.astro`: `<meta name="robots" content="noindex, nofollow">`, sidebar navigasi 8 modul sesuai role user (menyembunyikan menu yang tidak diizinkan role tersebut), top bar dengan tombol lihat situs publik & logout.

## 7. Out of Scope
- Integrasi live data API pada tiap halaman (`M3`/`M5`).

## 8. Technical Constraints & Decisions
- Navigasi drawer mobile di `PublicLayout` menggunakan skrip vanilla JS sangat ringan (< 2 KB) tanpa memuat Preact.
- Target sentuh bottom nav & drawer links wajib `≥ 44×44px` (`48px` untuk bottom bar).

## 9. Dependencies
- `007`

## 10. Acceptance Criteria
1. Tidak ada horizontal overflow pada viewport `360px` untuk `PublicLayout` maupun `AdminLayout`.
2. Skip-link dan navigasi drawer berfungsi penuh menggunakan keyboard saja (`Tab`, `Enter`, `Esc`).
3. `AdminLayout` menampilkan/menyembunyikan link sidebar sesuai role (`owner`, `editor`, `staff`).

## 11. Testing Requirements
- Verifikasi Playwright layout pada `360×800` dan `1280×800` serta `@axe-core/playwright` landmark check.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
