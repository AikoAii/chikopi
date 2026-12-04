# 029 — Implement Playwright E2E, Mobile Responsiveness, CWV, & Accessibility Tests

## 1. Title
`[M7] Implement Playwright E2E, Mobile Responsiveness, Lighthouse/CWV, & axe-core Suite`

## 2. Milestone & Labels
- **Milestone:** `M7 — Quality Assurance`
- **Labels:** `area:public-web`, `area:admin`, `type:feature`, `priority:high`

## 3. Context
Prioritas utama ChiKopi adalah pengalaman pengguna mobile yang cepat, nyaman satu tangan, dan aksesibel (WCAG 2.1 AA), serta alur operasional admin yang bebas bug.

## 4. Objective
Membangun suite Playwright E2E + `@axe-core/playwright` + audit Core Web Vitals (Lighthouse) yang dapat dijalankan lokal dan di CI.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)
- [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md)

## 6. Scope
- Setup `@playwright/test` dan `@axe-core/playwright` di `apps/web` (atau `tests/e2e`).
- E2E Customer journeys (viewport `390×844` & `1280×800`):
  - Jelajah `/`, filter `/menu`, pilih varian `/menu/[slug]`, tambah ke keranjang, submit di `/pesan`, dan verifikasi kode pesanan muncul.
  - Verifikasi 0 horizontal overflow di viewport `360px` pada seluruh rute publik.
- E2E Admin journeys: login → buat/toggle menu → verifikasi refleksi di `/menu` → proses pesanan masuk hingga `completed`.
- Audit `@axe-core/playwright` pada seluruh rute publik & `/admin/login` (0 pelanggaran `critical`/`serious`).
- Lighthouse audit mobile pada build produksi lokal (verifikasi target LCP ≤ 2.5s, CLS ≤ 0.1, SEO ≥ 95).

## 7. Out of Scope
- Load/stress testing berskala ribuan RPS di luar profil `[ASSUMPTION-05]`.

## 8. Technical Constraints & Decisions
- Test E2E berjalan melawan full stack (MySQL + API + Web SSR) dengan seed terisolasi.

## 9. Dependencies
- `027`

## 10. Acceptance Criteria
1. Seluruh skenario Playwright E2E lulus pada mobile & desktop.
2. Scan `axe-core` melaporkan 0 pelanggaran `critical` dan `serious` di seluruh halaman target.
3. Audit Lighthouse memenuhi target Core Web Vitals & SEO pada `11-seo-performance-accessibility.md`.

## 11. Testing Requirements
- Eksekusi `bun run test:e2e` lengkap tanpa test `skip`/`fixme`.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
