# 001 — Finalize Planning Specifications & Resolve Business Open Questions

## 1. Title
`[M0] Finalize Planning Specifications & Resolve Business Open Questions`

## 2. Milestone & Labels
- **Milestone:** `M0 — Planning & Specification`
- **Labels:** `type:documentation`, `priority:high`

## 3. Context
Seluruh dokumen spesifikasi arsitektur, produk, UI/UX, database, API, keamanan, pengujian, dan deployment telah disusun di `docs/plans/`, namun sejumlah fakta bisnis aktual ChiKopi masih ditandai sebagai `[OPEN QUESTION-01..08]` dan `[ASSUMPTION-01..08]`.

## 4. Objective
Melakukan tinjauan formal bersama pemilik usaha untuk mengonfirmasi seluruh pertanyaan terbuka, memutakhirkan dokumen `docs/plans/` bila ada perubahan ruang lingkup, serta menetapkan baseline spesifikasi siap implementasi.

## 5. Related Planning Documents
- [00-project-overview.md](file:///home/chikochi/Projects/chikopi/docs/plans/00-project-overview.md)
- [01-product-requirements.md](file:///home/chikochi/Projects/chikopi/docs/plans/01-product-requirements.md)
- [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)
- [14-implementation-roadmap.md](file:///home/chikochi/Projects/chikopi/docs/plans/14-implementation-roadmap.md)

## 6. Scope
- Review `[OPEN QUESTION-01]` s.d. `[OPEN QUESTION-08]` bersama pemilik bisnis.
- Konfirmasi daftar menu awal, kebijakan pre-order vs WhatsApp langsung, aset logo/foto, serta domain target.
- Perbarui status `[ASSUMPTION]` menjadi `[FACT]` pada `00-project-overview.md` dan dokumen terkait untuk poin yang telah dikonfirmasi.
- Buka PR dokumentasi awal pada branch `docs/001-baseline-specs`.

## 7. Out of Scope
- Penulisan kode aplikasi, setup database, atau konfigurasi Docker produksi.

## 8. Technical Constraints & Decisions
- Terapkan epistemic rigor: tidak ada detail bisnis yang dikarang jika belum terkonfirmasi.
- Perubahan ruang lingkup yang berdampak ke skema DB atau endpoint wajib diperbarui di `08-database-design.md` dan `09-api-specification.md` sebelum `M1`/`M4` dimulai.

## 9. Dependencies
- Tidak ada (Issue pembuka fase `M0`).

## 10. Acceptance Criteria
1. Seluruh `[OPEN QUESTION-01..08]` memiliki jawaban tertulis atau keputusan penundaan yang eksplisit.
2. Tidak ada kontradiksi antar-dokumen pada `docs/plans/00..14`.
3. Baseline dokumen perencanaan di-merge ke `main` melalui PR yang telah direview.

## 11. Testing Requirements
- Audit konsistensi tautan Markdown internal dan validitas sintaks diagram Mermaid pada `docs/plans/`.

## 12. Definition of Done
- Sesuai standar DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md) untuk perubahan dokumentasi, beserta approval pemilik/reviewer.
