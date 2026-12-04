# 024 — Build Admin Order Management UI

## 1. Title
`[M5] Build Admin Order Management UI (Status Tabs, Detail View, Transitions, WhatsApp Link)`

## 2. Milestone & Labels
- **Milestone:** `M5 — Admin Dashboard`
- **Labels:** `area:admin`, `type:feature`, `priority:high`

## 3. Context
Staf kasir dan pemilik perlu memantau pre-order masuk (`pending`), melihat rincian varian/catatan pelanggan, memindahkan status secara bertahap hingga selesai diambil, serta menghubungi pelanggan via WhatsApp bila perlu konfirmasi.

## 4. Objective
Mengimplementasikan halaman `/admin/orders` dan `/admin/orders/[id]` terintegrasi penuh dengan Orders API.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- `/admin/orders`: Tab status (`Semua`, `Pending`, `Confirmed`, `Preparing`, `Ready`, `Completed`, `Cancelled`), filter tanggal & pencarian kode/nama/HP, daftar responsif (tabel desktop + kartu mobile).
- `/admin/orders/[id]`: Informasi pemesan & waktu pickup, rincian `order_items` (nama snapshot, varian, qty, catatan item, harga), tombol transisi status yang hanya menampilkan status berikutnya yang valid sesuai state machine, modal alasan wajib saat membatalkan (`cancelled`), form catatan internal staf, serta tombol **"Chat WhatsApp Pelanggan"**.
- Role `editor` hanya dapat melihat daftar & detail (tombol ubah status disembunyikan).

## 7. Out of Scope
- Ekspor CSV & notifikasi real-time push/webhook (Phase 2).

## 8. Technical Constraints & Decisions
- Tidak menampilkan tombol transisi mundur/ilegal di UI; tetap tangani `422` dari API dengan toast error jelas jika terjadi perubahan paralel oleh staf lain.

## 9. Dependencies
- `014`, `022`

## 10. Acceptance Criteria
1. Kasir (`staff`) dapat memfilter pesanan `pending` dan memprosesnya hingga `completed`.
2. Pembatalan pesanan mewajibkan pengisian alasan sebelum submit.
3. Role `editor` hanya mendapatkan tampilan read-only pada detail pesanan.

## 11. Testing Requirements
- Playwright E2E memproses order `pending` → `confirmed` → `ready` → `completed` dan menguji pembatalan dengan alasan.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
