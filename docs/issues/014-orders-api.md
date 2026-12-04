# 014 — Implement Pre-Order / Pickup Inquiry API & Order State Machine

## 1. Title
`[M4] Implement Pre-Order / Pickup Inquiry API & Admin Order State Machine`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `area:database`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[ASSUMPTION-02]`, ChiKopi menyediakan alur Pre-Order / Pickup Inquiry dengan harga dihitung penuh oleh server (*server-authoritative pricing*) dan state machine status yang tervalidasi ketat.

## 4. Objective
Mengimplementasikan modul `orders` (preview, submit public, list/detail admin, transisi status, dan catatan internal).

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md)
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- `POST /api/v1/public/orders/preview`: validasi stok & harga terbaru keranjang lokal.
- `POST /api/v1/public/orders` (rate-limited): cek `business_settings.preorder_enabled` (`403` jika false), validasi item & normalisasi nomor WhatsApp (`628...`), buat `order_code` unik (`CHK-YYYYMMDD-XXXX`), simpan snapshot `order_items` & `orders` dalam transaksi, dan hasilkan URL WhatsApp siap pakai.
- `GET /api/v1/admin/orders` & `GET /api/v1/admin/orders/:id` (filter status, tanggal, pencarian kode/nama/HP).
- `PATCH /api/v1/admin/orders/:id/status`: validasi state machine (`pending` → `confirmed` → `preparing` → `ready` → `completed`, atau → `cancelled` dengan `cancelledReason` wajib), update timestamp status, catat `activity_logs`.
- `PATCH /api/v1/admin/orders/:id/notes`: update catatan internal (`owner`, `staff`).

## 7. Out of Scope
- Integrasi payment gateway atau cetak struk POS.

## 8. Technical Constraints & Decisions
- Server **wajib** mengabaikan harga dari client dan menghitung `unit_price_idr` & `subtotal_idr` dari DB terkini.
- Item habis (`is_available = false`) atau varian habis wajib mengembalikan `409 ITEM_UNAVAILABLE` dengan daftar item bermasalah.
- Transisi ilegal (mis. `completed` → `pending`) mengembalikan `422 INVALID_STATUS_TRANSITION`.

## 9. Dependencies
- `013`

## 10. Acceptance Criteria
1. `POST /public/orders` membuat pesanan dengan snapshot harga akurat dan `order_code` unik.
2. Item habis saat submit mengembalikan `409 ITEM_UNAVAILABLE` tanpa membuat row `orders`.
3. Saat `preorder_enabled = false`, submit mengembalikan `403 PREORDER_DISABLED`.
4. State machine status menolak transisi ilegal dan mewajibkan `cancelledReason` saat `cancelled`.

## 11. Testing Requirements
- Unit test state machine & normalisasi telepon; integration test submit order, server pricing integrity, stok habis (`409`), rate limit (`429`), dan transisi admin.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
