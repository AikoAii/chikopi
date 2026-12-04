# 027 — End-to-End Integration Hardening & Cache Strategy

## 1. Title
`[M6] End-to-End SSR/Client Integration Hardening, Cache Headers, & Error Boundaries`

## 2. Milestone & Labels
- **Milestone:** `M6 — Integration`
- **Labels:** `area:public-web`, `area:admin`, `area:backend`, `type:refactor`, `priority:high`

## 3. Context
Setelah modul Public Website (`M3`) dan Admin Dashboard (`M5`) selesai dibangun, diperlukan penyelarasan ujung ke ujung pada header caching SSR, penanganan error jaringan sementara, serta verifikasi toggle fitur pre-order.

## 4. Objective
Memastikan integrasi Astro ↔ Elysia ↔ MySQL berjalan tangguh di berbagai kondisi kegagalan parsial dan memenuhi strategi caching pada `07-system-architecture.md`.

## 5. Related Planning Documents
- [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- Penyetelan header `Cache-Control` per rute di `apps/web`: `s-maxage=60, stale-while-revalidate=300` untuk halaman katalog/konten publik, `private, no-store` untuk `/pesan` dan `/admin/*`, serta `immutable` untuk font & uploads.
- Fallback SSR yang elegan saat API mengalami timeout 5s atau `503` (menampilkan halaman ramah tanpa stack trace).
- Verifikasi sinkronisasi penuh toggle `preorder_enabled`, perubahan harga/stok menu, dan update jam operasional dari Admin ke Public.

## 7. Out of Scope
- Penambahan Redis cache (tidak diperlukan di MVP sesuai `07-system-architecture.md`).

## 8. Technical Constraints & Decisions
- Jangan pernah meng-cache respons `/admin/*`, `/pesan`, atau respons error (`>= 400`).

## 9. Dependencies
- `017`, `018`, `019`, `020`, `021`, `022`, `023`, `024`, `025`, `026`

## 10. Acceptance Criteria
1. Header `Cache-Control` di setiap rute publik, `/pesan`, `/admin/*`, dan `/uploads/*` sesuai tabel pada `07-system-architecture.md`.
2. Simulasi `apps/api` down tidak menghasilkan raw exception/stack trace pada browser pengunjung.
3. Seluruh alur Admin → Public (tambah menu, ubah stok habis, buat promo, ubah jam buka) terverifikasi sinkron.

## 11. Testing Requirements
- Integration & Playwright tests memverifikasi response headers dan graceful degradation saat API timeout.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
