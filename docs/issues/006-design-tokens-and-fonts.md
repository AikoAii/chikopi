# 006 — Implement Design Tokens, Self-Hosted Fonts, & Base Styles

## 1. Title
`[M2] Implement Design Tokens, Self-Hosted Fonts, & Editorial Base Styles`

## 2. Milestone & Labels
- **Milestone:** `M2 — Design System`
- **Labels:** `area:public-web`, `area:admin`, `type:feature`, `priority:high`

## 3. Context
Sesuai [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md) dan [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md), ChiKopi menerapkan arah desain *Warm Roasted Editorial* dengan palet terverifikasi WCAG AA, tipografi `Fraunces` + `Plus Jakarta Sans`, dan aturan Anti-AI-Slop.

## 4. Objective
Mengimplementasikan CSS custom properties (`tokens.css`), pemetaan `@theme` Tailwind v4, font self-hosted `.woff2`, serta gaya dasar aksesibilitas (skip-link, focus-visible, reduced-motion).

## 5. Related Planning Documents
- [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- `apps/web/src/styles/tokens.css` berisi seluruh token warna, tipografi, spasi, radius, shadow, dan durasi motion.
- `apps/web/src/styles/global.css` berisi `@theme` Tailwind v4, `:focus-visible`, `.tabular-nums`, `.skip-link`, dan `@media (prefers-reduced-motion: reduce)`.
- Asset font self-hosted `Fraunces` & `Plus Jakarta Sans` (WOFF2 subset Latin) di `apps/web/public/fonts/` beserta `@font-face` (`font-display: swap`).

## 7. Out of Scope
- Komponen UI interaktif (`007`) dan layout halaman (`008`).

## 8. Technical Constraints & Decisions
- Dilarang memuat font dari CDN eksternal saat runtime (`fonts.googleapis.com`) agar bebas latensi & pelacakan pihak ketiga.
- Seluruh pasangan warna teks/latar wajib memenuhi rasio kontras minimum 4.5:1 (normal) / 3:1 (besar).

## 9. Dependencies
- `004`

## 10. Acceptance Criteria
1. Token CSS dan utility Tailwind bekerja di file `.astro` maupun `.tsx` (Preact).
2. Font `Fraunces` dan `Plus Jakarta Sans` dimuat lokal dari `/fonts/*.woff2` tanpa request eksternal.
3. Aturan `prefers-reduced-motion` dan `:focus-visible` terverifikasi aktif.

## 11. Testing Requirements
- Audit DevTools Network (0 request font eksternal) dan verifikasi kontras warna di halaman preview token.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md) serta lulus pemeriksaan Anti-AI-Slop.
