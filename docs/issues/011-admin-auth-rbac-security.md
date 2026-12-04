# 011 — Implement Admin Auth, Sessions, RBAC Middleware, CSRF, & Rate Limiting

## 1. Title
`[M4] Implement Admin Auth (Argon2id + Opaque Sessions), RBAC, CSRF Origin Check, & Rate Limit`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[DECISION-05]` dan `10-security-and-auth.md`, Admin Dashboard mengandalkan sesi opaque di MySQL (`admin_sessions`) dengan token ter-hash SHA-256, cookie `HttpOnly`, RBAC 3 role (`owner`, `editor`, `staff`), proteksi CSRF origin, serta rate limiter.

## 4. Objective
Mengimplementasikan modul autentikasi admin serta middleware keamanan inti yang melindungi seluruh rute `/api/v1/admin/*`.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- `modules/auth`: `POST /login`, `POST /logout`, `GET /me`, `PATCH /password` (mematuhi pemisahan Routes → Service → Repository).
- `middleware/auth.ts`: ekstrak cookie `chikopi_session`, hash SHA-256, cek `admin_sessions` + `admin_users.is_active`, tolak `401` bila invalid/expired.
- `middleware/rbac.ts`: helper `requireRole(['owner', ...])` mengembalikan `403` bila tidak berhak.
- `middleware/csrf.ts`: cek header `Origin`/`Referer` pada mutasi ber-cookie terhadap `APP_ORIGIN` / `CORS_ORIGINS`.
- `middleware/rate-limit.ts`: sliding window rate limiter untuk `POST /admin/auth/login` (10 req / 15 menit) dan rute publik sensitif.
- Pencatatan `activity_logs` untuk `auth.login`, `auth.login_failed`, `auth.logout`, `auth.password_change`.

## 7. Out of Scope
- Halaman UI `/admin/login` (`022`) dan CRUD user lain (`016`).

## 8. Technical Constraints & Decisions
- Wajib memakai `Bun.password` (`argon2id`).
- Cookie wajib `HttpOnly`, `SameSite=Lax`, dan `Secure` saat `NODE_ENV=production`.
- Pesan gagal login wajib generik (`"Email atau kata sandi salah"`) untuk mencegah user enumeration.

## 9. Dependencies
- `009`, `010`

## 10. Acceptance Criteria
1. Login valid mengembalikan `200`, menyetel cookie `HttpOnly`, dan menyimpan hanya `token_hash` di `admin_sessions`.
2. Logout menghapus sesi di DB sehingga cookie lama langsung mengembalikan `401`.
3. `PATCH /password` memvalidasi password lama dan mencabut seluruh sesi lain user tersebut.
4. Mutasi tanpa `Origin` yang cocok (ketika memakai cookie) ditolak dengan `403`; login berulang melebihi batas mengembalikan `429`.

## 11. Testing Requirements
- Integration tests lengkap untuk login sukses/gagal, logout, expired session, user inactive (`401`), RBAC (`403`), CSRF origin mismatch, dan rate limit (`429`).

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
