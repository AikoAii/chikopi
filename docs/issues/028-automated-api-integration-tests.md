# 028 — Implement Automated Unit & API/DB Integration Test Suite

## 1. Title
`[M7] Implement Comprehensive Unit & API/DB Integration Test Suite (bun:test)`

## 2. Milestone & Labels
- **Milestone:** `M7 — Quality Assurance`
- **Labels:** `area:backend`, `area:database`, `type:feature`, `priority:high`

## 3. Context
Sesuai [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md), logika bisnis dan keamanan backend harus dilindungi oleh test suite otomatis yang berjalan cepat terhadap MySQL test database terisolasi.

## 4. Objective
Melengkapi dan menstandarkan test runner `bun:test` di `packages/shared` dan `apps/api` dengan setup/teardown DB test yang deterministik.

## 5. Related Planning Documents
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)
- [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md)

## 6. Scope
- Test harness MySQL terisolasi (auto-migrate & truncate antar-suite).
- Verifikasi skenario kritis:
  - Server-authoritative order pricing & snapshot `order_items` tetap utuh meski produk diubah/dihapus.
  - Race condition stok habis (`409 ITEM_UNAVAILABLE`) & state machine order (`422`).
  - Matriks lengkap RBAC (`owner`, `editor`, `staff`) di seluruh endpoint `/api/v1/admin/*`.
  - Keamanan upload (magic bytes, tolak SVG, limit ukuran), CSRF origin check, dan rate limiting.

## 7. Out of Scope
- Playwright E2E browser tests (`029`).

## 8. Technical Constraints & Decisions
- Dilarang me-skip atau melonggarkan assertion agar test lulus.
- Test tidak boleh bergantung pada data eksternal atau memodifikasi DB development.

## 9. Dependencies
- `014`, `016`, `027`

## 10. Acceptance Criteria
1. `bun test` menjalankan seluruh unit & integration test di root dan lulus 100%.
2. Seluruh skenario wajib pada bagian 3 di `12-testing-strategy.md` tercakup.

## 11. Testing Requirements
- `bun test` pada `packages/shared` dan `apps/api` berjalan bersih pada fresh MySQL test container.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
