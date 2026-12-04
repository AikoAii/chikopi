# 022 — Build Admin Login (`/admin/login`), Dashboard Overview (`/admin`), & Session Guard

## 1. Title
`[M5] Build Admin Login (/admin/login), Dashboard Overview (/admin), & SSR Auth Guard`

## 2. Milestone & Labels
- **Milestone:** `M5 — Admin Dashboard`
- **Labels:** `area:admin`, `type:feature`, `priority:high`

## 3. Context
Seluruh rute admin wajib melewati proteksi sesi server-side sebelum HTML dirender (`[DECISION-02]`, `[DECISION-05]`), dan Dashboard Overview memberi ringkasan harian bagi pemilik serta staf kasir.

## 4. Objective
Mengaktifkan autentikasi penuh pada `src/middleware.ts` untuk `/admin/*`, membangun halaman `/admin/login`, `/admin` (Overview), dan `/admin/profile` (ganti password sendiri).

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [05-user-flows.md](file:///home/chikochi/Projects/chikopi/docs/plans/05-user-flows.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- `src/middleware.ts`: verifikasi sesi via `GET /api/v1/admin/auth/me` dengan meneruskan cookie; redirect ke `/admin/login?next=...` jika `401` (validasi parameter `next` hanya path lokal `/admin...` untuk mencegah *open redirect*).
- `/admin/login`: Form email & password, error generik saat `401`, pesan jeda saat `429`.
- `/admin` (Dashboard Overview): 4 KPI summary cards (`pendingOrders`, `todayOrders`, `activeProducts`/`unavailableProducts`, `activePromos`), 5 pesanan terbaru, quick actions, dan aktivitas terbaru (khusus `owner`).
- `/admin/profile`: Form ubah password akun sendiri + tombol logout.

## 7. Out of Scope
- Manajemen user lain (`026`) dan CRUD modul menu/order (`023`–`025`).

## 8. Technical Constraints & Decisions
- Validasi parameter redirect `next` wajib menolak URL eksternal (`https://...`, `//...`).
- Seluruh halaman `/admin/*` wajib menyertakan `Cache-Control: no-store` dan `X-Robots-Tag: noindex, nofollow`.

## 9. Dependencies
- `008`, `011`, `014`

## 10. Acceptance Criteria
1. Mengakses `/admin` tanpa cookie atau dengan cookie kedaluwarsa mengarahkan ke `/admin/login`.
2. Login valid menyimpan cookie `HttpOnly` dan menampilkan KPI Overview sesuai role.
3. Parameter `?next=https://evil.com` diabaikan dan diarahkan ke `/admin`.
4. Tombol logout menghapus sesi dan mencegah akses kembali dengan tombol Back browser (`no-store`).

## 11. Testing Requirements
- Playwright test login sukses/gagal, proteksi redirect `/admin`, anti-open-redirect, dan logout.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
