# 021 — Build Pre-Order Cart Drawer & `/pesan` Checkout Flow

## 1. Title
`[M3] Build Pre-Order Cart Store, Floating Thumb-Zone Bar, & /pesan Checkout Flow`

## 2. Milestone & Labels
- **Milestone:** `M3 — Public Website`
- **Labels:** `area:public-web`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[ASSUMPTION-02]` dan `[ASSUMPTION-06]`, pelanggan dapat mengumpulkan item menu dari `/menu` dan `/menu/[slug]` tanpa login, melihat ringkasan di thumb-zone bar mobile, lalu mengirim pre-order / pickup inquiry di `/pesan`.

## 4. Objective
Mengimplementasikan state keranjang lokal (`localStorage`), Floating Pre-Order Summary Bar + Cart Drawer, dan halaman `/pesan` terintegrasi dengan API `orders/preview` dan `orders`.

## 5. Related Planning Documents
- [03-public-website.md](file:///home/chikochi/Projects/chikopi/docs/plans/03-public-website.md)
- [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)

## 6. Scope
- Client cart store (`apps/web/src/lib/cart-store.ts`) dengan persistensi `localStorage`, event sinkronisasi antar-island, dan penghubung tombol `+` di `/menu` & `/menu/[slug]`.
- Floating Pre-Order Bar di bottom thumb-zone mobile (muncul saat item ≥ 1) + Cart Drawer ringkas.
- Halaman `/pesan` (`noindex, nofollow`, `Cache-Control: no-store`):
  - Sinkronisasi harga & ketersediaan terbaru via `POST /api/v1/public/orders/preview` saat halaman dimuat.
  - Form minimal (nama, no. WhatsApp validasi Indonesia, perkiraan jam ambil, catatan, checkbox kebijakan privasi).
  - Handling respons `201` (kosongkan keranjang, tampilkan kode `CHK-...`, & tombol *"Konfirmasi via WhatsApp"*), handling `409 ITEM_UNAVAILABLE` (tandai item habis tanpa menghapus isi form), serta handling ketika `preorder_enabled = false`.

## 7. Out of Scope
- Payment gateway, akun pelanggan, dan halaman pelacakan status publik (`/pesan/[orderCode]` masuk Phase 2).

## 8. Technical Constraints & Decisions
- Total harga di tampilan hanyalah estimasi sebelum submit; harga final dan subtotal selalu berasal dari respons server.
- Akses ke `/pesan` jika keranjang kosong menampilkan empty state ramah menuju `/menu`.

## 9. Dependencies
- `014`, `018`

## 10. Acceptance Criteria
1. Menambah/mengubah/menghapus item bertahan setelah reload halaman (`localStorage`).
2. Mengirim form valid menghasilkan kode pesanan unik dan tautan `wa.me` berisi rincian pesanan.
3. Jika ada item habis (`409`), form tetap utuh dan item bermasalah disorot jelas.
4. Jika `preorder_enabled = false`, tombol keranjang tidak muncul dan `/pesan` menampilkan alternatif WhatsApp/kunjungan langsung.

## 11. Testing Requirements
- Playwright E2E full checkout flow (tambah menu → buka `/pesan` → submit → verifikasi layar sukses) + skenario stok konflik `409`.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
