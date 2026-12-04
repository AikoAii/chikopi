# 007 — Build Core Shared UI Primitives

## 1. Title
`[M2] Build Core Shared UI Primitives (Button, Input, Badge, MenuRow, Drawer, Table, Toast)`

## 2. Milestone & Labels
- **Milestone:** `M2 — Design System`
- **Labels:** `area:public-web`, `area:admin`, `type:feature`, `priority:high`

## 3. Context
Public Website dan Admin Dashboard berbagi komponen UI dasar agar konsisten secara visual, memenuhi WCAG AA, dan memiliki ergonomi sentuh mobile (`≥ 44×44px`).

## 4. Objective
Membangun set komponen UI inti yang dapat dipakai di halaman Astro statis maupun island Preact tanpa duplikasi styling.

## 5. Related Planning Documents
- [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)
- [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md)
- [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md)

## 6. Scope
- Komponen Astro (zero client JS): `Button`, `Badge`, `MenuItemRow` (tanpa nested interactive element), `Alert/EmptyState`, `ResponsiveImage` (aspect-ratio eksplisit).
- Komponen Preact (untuk pulau interaktif): `FormField` (label + error `aria-describedby`), `Drawer/Sheet` (focus trap, `Esc` close), `ConfirmModal`, `DataTable` (auto-stacked card di `< 768px`), `ToastRegion` (`aria-live`).
- Halaman preview internal dev `/_design-system` (hanya aktif saat `DEV=true`) untuk verifikasi visual semua states.

## 7. Out of Scope
- Logika bisnis domain menu/order (`M3`/`M5`).

## 8. Technical Constraints & Decisions
- Dilarang menempatkan `<button>` di dalam `<a>` pada `MenuItemRow`.
- Input mobile wajib memiliki `font-size ≥ 16px` untuk mencegah auto-zoom iOS Safari.
- Patuh penuh pada Anti-AI-Slop Guardrails (no excessive border-radius, no decorative glassmorphism).

## 9. Dependencies
- `006`

## 10. Acceptance Criteria
1. Seluruh komponen mendukung props & state lengkap (`default`, `hover`, `focus-visible`, `disabled`, `loading`, `error`).
2. `Drawer/Sheet` dan `ConfirmModal` mendukung keyboard trap, penutupan `Esc`, dan pengembalian fokus.
3. Halaman `/_design-system` lolos scan `@axe-core/playwright` dengan 0 pelanggaran `critical`/`serious`.

## 11. Testing Requirements
- Uji keyboard navigation & viewport `360px` vs `1280px` pada halaman preview komponen.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
